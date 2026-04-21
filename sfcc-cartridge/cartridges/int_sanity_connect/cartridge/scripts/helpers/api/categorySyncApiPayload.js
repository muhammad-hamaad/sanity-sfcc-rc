'use strict';

var syncConfig = require('*/cartridge/scripts/config/sfccToSanitySyncConfig');
var transformCategory = require('*/cartridge/scripts/helpers/categories/transformCategories');
var categoryAndProductsUtils = require('*/cartridge/scripts/helpers/utils/categoryAndProductsUtils');

/**
 * Builds Sanity mutations payload for a category.
 * @param {Object} category SFCC category object.
 * @param {Object} categoryAttributesMapping Mapping of SFCC -> Sanity fields.
 * @param {Object} options Options.
 * @param {string} options.documentId Sanity document id.
 * @param {string} options.lang Language key for localized fields.
 * @param {boolean} [options.sendLocalizedAttributesOnly] When true, only localized attributes are included in the payload.
 * @returns {Object} Mutations payload.
 */
module.exports = function buildCategorySyncApiPayload(category, categoryAttributesMapping, options) {
    var opts = options || {};
    var documentId = opts.documentId;
    var lang = opts.locale;
    var documentType = opts.documentType || 'category';
    var sendLocalizedAttributesOnly = opts.sendLocalizedAttributesOnly === true;
    var mapping = categoryAttributesMapping;

    if (!mapping) {
        mapping = syncConfig.getServiceConfig(documentType).attributeMappings;
    }

    var transformed = transformCategory(category, mapping);
    var data = transformed && transformed.data ? transformed.data : {};
    var ids = [documentId, 'drafts.' + documentId];
    var mutations = [{
        createIfNotExists: {
        _id: documentId,
        _type: documentType,
        store: categoryAndProductsUtils.buildCreateStoreFields(data, mapping, lang, sendLocalizedAttributesOnly)
        }
    }];

    Object.keys(mapping || {}).forEach(function addLocalized(sfccKey) {
        var mappingEntry = mapping[sfccKey] || {};
        if (!mappingEntry.localized) {
            return;
        }

        var sanityKey = mappingEntry.sanityName || sfccKey;
        var value = data[sanityKey];
        if (!categoryAndProductsUtils.hasValue(value)) {
            return;
        }

        // This line builds and adds mutations for each localized field in the category,
        // ensuring the correct Sanity document fields are updated for multiple languages.
        mutations = mutations.concat(categoryAndProductsUtils.buildLocalizedMutations(sanityKey, value, mappingEntry, ids, lang));
    });

    if (!sendLocalizedAttributesOnly) {
        mutations.push({
            patch: {
            query: '*[_id in $ids]',
            params: {
                ids: ids
            },
            set: categoryAndProductsUtils.buildNonLocalizedPatchSet(data, mapping)
            }
        });
    }

    return {
        mutations: mutations
    };
};
