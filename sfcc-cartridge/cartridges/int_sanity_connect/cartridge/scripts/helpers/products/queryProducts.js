'use strict';

var ProductSearchModel = require('dw/catalog/ProductSearchModel');
var ProductSearchHit = require('dw/catalog/ProductSearchHit');
var CatalogMgr = require('dw/catalog/CatalogMgr');
var Logger = require('dw/system/Logger');
var syncTimestampHelper = require('*/cartridge/scripts/helpers/utils/syncTimestampHelper');

/**
 * Returns the product types to fetch.
 * @returns {string[]} An array of product types to fetch.
 */
function getHitTypes() {
    var result = [
        // Ignore:
        // ProductSearchHit.HIT_TYPE_PRODUCT_BUNDLE
        // ProductSearchHit.HIT_TYPE_VARIATION_GROUP
        // ProductSearchHit.HIT_TYPE_PRODUCT_SET

        // Only allow for these product types to be returned
        ProductSearchHit.HIT_TYPE_SIMPLE,
        ProductSearchHit.HIT_TYPE_PRODUCT_MASTER // variation master product
    ];
    
    return result;
}

/**
 * Reads and parses the last product sync timestamp.
 *
 * @returns {Date|null} A valid Date instance if available; otherwise null.
 */
function getLastProductSyncDateTime() {
    var lastSyncDateTime = syncTimestampHelper.getSanityProductFeedLastSyncDateTime();
    if (!lastSyncDateTime) {
        return null;
    }

    var parsedDate = new Date(lastSyncDateTime);
    if (isNaN(parsedDate.getTime())) {
        Logger.warn('Product Sync: Invalid last sync timestamp "{0}". Running as full sync.', lastSyncDateTime);
        return null;
    }

    return parsedDate;
}

/**
 * Creates a lazy iterator that filters hits by modified timestamp.
 * Uses lookahead and never stores all hits in memory, so it scales for large catalogs.
 *
 * @param {dw.util.Iterator} sourceHits Source ProductSearchHit iterator.
 * @param {Date|null} cutoffDate Include products modified on/after this date. Null means no cutoff.
 * @returns {{hasNext: Function, next: Function}}
 */
function createFilteredHitIterator(sourceHits, cutoffDate) {
    var nextMatch = null;

    function findNextMatch() {
        if (nextMatch) {
            return true;
        }

        while (sourceHits && sourceHits.hasNext()) {
            var hit = sourceHits.next();
            var product = hit && hit.getProduct ? hit.getProduct() : null;
            if (!product) {
                continue;
            }

            if (!cutoffDate || product.lastModified >= cutoffDate) {
                nextMatch = hit;
                return true;
            }
        }

        return false;
    }

    return {
        hasNext: function () {
            return findNextMatch();
        },
        next: function () {
            if (!findNextMatch()) {
                return null;
            }

            var current = nextMatch;
            nextMatch = null;
            return current;
        }
    };
}

/**
 * Creates and executes a ProductSearchModel with shared refinements.
 *
 * @param {dw.catalog.Catalog} siteCatalog Site catalog.
 * @param {Object} args Query args.
 * @returns {dw.catalog.ProductSearchModel}
 */
function buildSearchModel(siteCatalog, args) {
    var psm = new ProductSearchModel();
    psm.setCategoryID(siteCatalog.getRoot().getID());
    psm.setRecursiveCategorySearch(true);

    /**
     * Filter only orderable products.
     *
     * Defaults to `true`, so that the cartridge only sends master products that have
     * at least one variant in stock. This is good for performance, since it avoids
     * sending products that are not orderable.
     *
     * If set to `false`, master products with all variants out of stock will be returned.
     * Note that this will heavily impact performance.
     */
    psm.setOrderableProductsOnly(!args.includeMasterProductsOutOfStock);
    psm.addHitTypeRefinement(getHitTypes());
    psm.search();

    return psm;
}

/**
 * Counts filtered search hits without storing them in memory.
 *
 * @param {dw.util.Iterator} hits Product search hit iterator.
 * @param {Date|null} cutoffDate Include products modified on/after this date.
 * @returns {number}
 */
function countFilteredHits(hits, cutoffDate) {
    var count = 0;
    while (hits && hits.hasNext()) {
        var hit = hits.next();
        var product = hit && hit.getProduct ? hit.getProduct() : null;
        if (!product) {
            continue;
        }

        if (!cutoffDate || product.lastModified >= cutoffDate) {
            count++;
        }
    }

    return count;
}
  
/**
 * Searches for given products search Hit types in the site catalog.
 *
 * @returns {dw.catalog.ProductSearchModel|null} The product search model with results,
 *   or null if no site catalog is configured.
 */
function queryProducts(args) {
    args = args || {};

    var siteCatalog = CatalogMgr.getSiteCatalog();
    if (!siteCatalog) {
        return null;
    }

    var psm = buildSearchModel(siteCatalog, args);

    if (args.ingestionStrategy !== 'DELTA') {
        return psm;
    }

    var cutoffDate = getLastProductSyncDateTime();
    var deltaCount = countFilteredHits(
        buildSearchModel(siteCatalog, args).getProductSearchHits(),
        cutoffDate
    );
    var searchHits = psm.getProductSearchHits();
    var filteredHits = createFilteredHitIterator(searchHits, cutoffDate);

    Logger.info(
        'Product Sync: DELTA mode enabled. lastSyncDateTime={0}, deltaCount={1}',
        cutoffDate ? cutoffDate.toISOString() : 'none (full stream)',
        deltaCount
    );

    // Keep the interface expected by sanityProductSync while using a scalable iterator.
    return {
        getProductSearchHits: function () {
            return filteredHits;
        },
        getCount: function () {
            return deltaCount;
        }
    };
}

module.exports = queryProducts;
