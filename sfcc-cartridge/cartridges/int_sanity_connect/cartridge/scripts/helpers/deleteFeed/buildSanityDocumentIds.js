'use strict';

var DOCUMENT_ID_PREFIX = {
    product: 'sfcc-product-',
    category: 'sfcc-category-'
};

/**
 * Builds Sanity document IDs from SFCC IDs based on feed type.
 *
 * @param {string[]} sfccIds - Array of SFCC Product IDs or Category IDs.
 * @param {string} feedType - One of 'product' or 'category'.
 * @returns {string[]} Array of Sanity document IDs (e.g. sfcc-product-123, sfcc-category-456).
 */
function buildSanityDocumentIds(sfccIds, feedType) {
    if (!Array.isArray(sfccIds) || !feedType) {
        return [];
    }

    var prefix = DOCUMENT_ID_PREFIX[feedType];
    if (!prefix) {
        return [];
    }

    return sfccIds.map(function (id) {
        return prefix + id;
    });
}

module.exports = buildSanityDocumentIds;
