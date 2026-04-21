'use strict';

var Logger = require('dw/system/Logger');
var Status = require('dw/system/Status');

var syncConfig = require('*/cartridge/scripts/config/sfccToSanitySyncConfig');
var buildProductApiPayload = require('*/cartridge/scripts/helpers/api/productSyncApiPayload');
var performSanityConnectRequest = require('*/cartridge/scripts/helpers/api/performSanityConnectRequest');
var queryProducts = require('*/cartridge/scripts/helpers/products/queryProducts');
var syncTimestampHelper = require('*/cartridge/scripts/helpers/utils/syncTimestampHelper');

var productSearchHits = null;
var productSearchModel = null;
var chunks = 0;
var processedAll = true;
var processedCount = 0;
var failedCount = 0;
var serviceConfig;
var sendLocalizedAttributesOnly = false;

var locale;
var lang = 'en';
var documentIdPrefix = 'sfcc-product-';
var documentType = 'product';
var log = Logger.getLogger('int_sanity_connect', 'sanityProductSync');

/**
 * @param {import('../types').SyncJobBaseParameters} rawParameters
 * @param {dw.job.JobStepExecution} stepExecution
 */
module.exports.beforeStep = function (rawParameters) {
    var params = rawParameters || {};
    var prefs = syncConfig.getPreferences();
    serviceConfig = syncConfig.getServiceConfig('product');
    locale = params.locale || 'default';
    lang = locale;
    documentIdPrefix = params.documentIdPrefix || 'sfcc-product-';
    documentType = serviceConfig.documentType || 'product';
    sendLocalizedAttributesOnly = params.sendLocalizedAttributesOnly === true || params.sendLocalizedAttributesOnly === 'true';

    var stepEnabled = params.isEnabled !== false && params.isEnabled !== 'false';
    if (!stepEnabled) {
        log.info('Sanity Category Sync job step is currently disabled (isEnabled=false).');
        return new Status(Status.OK, 'OK', 'Sanity category sync job step is disabled.');
    }

    if (prefs.isEnabled === false) {
        return new Status(Status.OK, 'OK', 'Sanity product sync is disabled.');
    }

    if (!prefs.token || !prefs.projectId || !prefs.sanityApiHostUrl || !prefs.sanityVersion || !prefs.dataset || !prefs.sanityApiQueryParams) {
        log.error('Missing Sanity bearer token or projectId or sanityApiHostUrl or sanityVersion or dataset or sanityApiQueryParams.')
        return new Status(Status.OK, 'OK', 'Missing Sanity bearer token or projectId or sanityApiHostUrl or sanityVersion or dataset or sanityApiQueryParams.');
    }

    if (!serviceConfig.url) {
        return new Status(Status.OK, 'OK', 'Missing Sanity service URL.');
    }

    // setting locale to get respective locale's values else defaults
    request.setLocale(locale);
    productSearchModel = queryProducts({
        includeMasterProductsOutOfStock: params.includeMasterProductsOutOfStock,
        ingestionStrategy: params.ingestionStrategy
    });

    productSearchHits = productSearchModel ? productSearchModel.getProductSearchHits() : null;

    return new Status(Status.OK, 'OK', 'Sanity product sync initialized.');
};

module.exports.getTotalCount = function () {
    return productSearchModel ? productSearchModel.getCount() : 0;
};

module.exports.read = function () {
    if (!productSearchHits || !productSearchHits.hasNext()) {
        return null;
    }

    var productSearchHit = productSearchHits.next();
    var product = productSearchHit.getProduct();

    // Only return online products
    if (product && product.isOnline()) {
        return product;
    }

    // If product is not online, recursively get next product
    return module.exports.read();
};

/**
 * @param {dw.catalog.Product} product
 */
module.exports.process = function process(product) {
    if (!product) {
        return null;
    }

    log.info('Product Sync DEBUG: MATCHED product ID={0} | online={1} | master={2} | variant={3}',
        [product.ID, product.isOnline(), product.master, product.variant]);

    try {
        var documentId = documentIdPrefix + product.ID;
        var mutations = buildProductApiPayload(product, serviceConfig.attributeMappings, {
            documentId: documentId,
            documentIdPrefix: documentIdPrefix,
            locale: lang,
            documentType: documentType,
            sendLocalizedAttributesOnly: sendLocalizedAttributesOnly
        });
        return mutations;
    } catch (e) {
        var errMsg = e instanceof Error ? e.message : String(e);
        log.error('Product Sync DEBUG: EXCEPTION in buildProductApiPayload: {0}', [errMsg]);
        return null;
    }
};

/** will make the API call to send products to the API - sends chunk of products in single API call */
module.exports.write = function write(items) {
    if (!items || !items.length) {
        return true;
    }

    var mutations = [];
    for (var i = 0; i < items.length; i++) {
        var item = items[i];
        if (item && item.mutations && item.mutations.length) {
            mutations = mutations.concat(item.mutations);
        }
    };

    if (!mutations.length) {
        processedCount += items.length;
        return true;
    }

    try {
        var payload = JSON.stringify({ mutations: mutations });
        var payloadSizeBytes = payload.length;
        var maxSizeBytes = 4 * 1024 * 1024; // 4MB in bytes

        if (payloadSizeBytes >= maxSizeBytes) {
            throw new Error('Sanity category sync: Payload size (' + payloadSizeBytes + ' bytes) exceeds 4MB limit!');
        }

        var prefs = syncConfig.getPreferences();
        performSanityConnectRequest({
            url: serviceConfig.url,
            payload: payload,
            token: prefs.token
        });
        processedCount += items.length;
        return true;
    } catch (e) {
        processedAll = false;
        failedCount += items.length;
        log.error('Category Sync: Error sending chunk: {0}', e && e.message ? e.message : e);
        return false;
    }
};

/**
 * Executes after processing of every chunk
 */
exports.afterChunk = function () {
    chunks++;
    log.info('Product Sync: Chunk {0} processed successfully', [chunks]);
};

module.exports.afterStep = function () {
    if (!processedAll || failedCount > 0) {
        return new Status(
            Status.ERROR,
            'ERROR',
            'Sanity product sync failed for ' + failedCount + ' of ' + (processedCount + failedCount) + ' products.'
        );
    }

    // Save last sync timestamp for delta sync to use
    syncTimestampHelper.setSanityProductFeedLastSyncDateTime();

    return new Status(
        Status.OK,
        'OK',
        'Sanity product sync completed for ' + processedCount + ' products.'
    );
};
