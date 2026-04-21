'use strict';

var Logger = require('dw/system/Logger');
var syncConfig = require('*/cartridge/scripts/config/sfccToSanitySyncConfig');
var transformProduct = require('*/cartridge/scripts/helpers/products/transformProducts');
var categoryAndProductsUtils = require('*/cartridge/scripts/helpers/utils/categoryAndProductsUtils');
var getURL = require('*/cartridge/scripts/helpers/products/getUrl');

function buildMutationsForDocument(documentId, documentType, data, mapping, lang) {
    var ids = [documentId, 'drafts.' + documentId];

    var store = categoryAndProductsUtils.buildCreateStoreFields(data, mapping, lang);

    // Add non-mapped fields (variants, variationAttributes, productType)
    if (data.variants && data.variants.length) {
        store.variants = data.variants;
    }
    if (data.variationAttributes && data.variationAttributes.length) {
        store.variationAttributes = data.variationAttributes;
    }
    if (data.productType) {
        store.productType = data.productType;
    }

    var mutations = [
        {
            createIfNotExists: {
                _id: documentId,
                _type: documentType,
                store: store
            }
        }
    ];

    Object.keys(mapping || {}).forEach(function (sfccKey) {
        var mappingEntry = mapping[sfccKey] || {};
        if (!mappingEntry.localized) return;

        var sanityKey = mappingEntry.sanityName || sfccKey;
        var value = data[sanityKey];
        if (!categoryAndProductsUtils.hasValue(value)) return;

        mutations = mutations.concat(categoryAndProductsUtils.buildLocalizedMutations(sanityKey, value, mappingEntry, ids, lang));
    });

    var patchSet = categoryAndProductsUtils.buildNonLocalizedPatchSet(data, mapping);

    // Add non-mapped fields to patch set as well
    if (data.variants && data.variants.length) {
        patchSet['store.variants'] = data.variants;
    }
    if (data.variationAttributes && data.variationAttributes.length) {
        patchSet['store.variationAttributes'] = data.variationAttributes;
    }
    if (data.productType) {
        patchSet['store.productType'] = data.productType;
    }

    if (data.productUrl) {
        patchSet['store.productUrl'] = data.productUrl;
    }

    mutations.push({
        patch: {
            query: '*[_id in $ids]',
            params: { ids: ids },
            set: patchSet
        }
    });

    return mutations;
}

/**
 * Builds the product sync API payload.
 * @param {Object} product The product object.
 * @param {Object} productAttributesMapping The product attributes mapping.
 * @param {Object} options The options object.
 * @param {boolean} sendLocalizedAttributesOnly Whether to send localized attributes only.
 * @returns {Object} The product sync API payload.
 */
module.exports = function buildProductSyncApiPayload(product, productAttributesMapping, options, sendLocalizedAttributesOnly) {
    var opts = options || {};
    var documentId = opts.documentId;
    var lang = opts.locale;
    var documentIdPrefix = opts.documentIdPrefix || 'sfcc-product-';
    var documentType = opts.documentType || 'product';
    var mapping = productAttributesMapping || syncConfig.getServiceConfig(documentType).attributeMappings;

    // DEBUG: Log mapping keys to verify attribute mappings are loaded
    var mappingKeys = Object.keys(mapping || {});
    Logger.error('Product Sync DEBUG [{0}]: Mapping has {1} attributes: {2}',
        [product.ID, mappingKeys.length, mappingKeys.join(', ')]);

    var transformed = transformProduct(product, mapping, sendLocalizedAttributesOnly);
    var data = transformed && transformed.data ? transformed.data : {};
    var productType = transformed && transformed.productType ? transformed.productType : 'Simple';

    // DEBUG: Log transformed data keys
    var dataKeys = Object.keys(data);
    Logger.error('Product Sync DEBUG [{0}]: Transformed data has {1} fields: {2}',
        [product.ID, dataKeys.length, dataKeys.join(', ')]);

    // Add productType to the data so it gets stored in Sanity
    data.productType = productType;

    // For Master products, add variant references and variationAttributes to the data
    var variants = !sendLocalizedAttributesOnly && transformed && transformed.variants ? transformed.variants : [];
    if (productType === 'Master' && variants.length > 0) {
        data.variants = categoryAndProductsUtils.buildVariantReferences(variants, documentIdPrefix);
        data.variationAttributes = transformed.variationAttributes || [];
    }

    // Build mutations for the main product
    var mutations = buildMutationsForDocument(documentId, documentType, data, mapping, lang);

    // Build mutations for each variant (only for Master products)
    if (productType === 'Master') {
        for (var i = 0; i < variants.length; i++) {
            var variant = variants[i];
            variant.data.productType = 'Variant';
            var variantDocumentId = documentIdPrefix + variant.id;
            var variantMutations = buildMutationsForDocument(variantDocumentId, documentType, variant.data, mapping, lang);
            mutations = mutations.concat(variantMutations);
        }
    }

    return {
        mutations: mutations
    };
};
