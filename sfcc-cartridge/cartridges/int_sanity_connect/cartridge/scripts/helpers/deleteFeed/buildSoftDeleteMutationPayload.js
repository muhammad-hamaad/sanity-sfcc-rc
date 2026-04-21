'use strict';

/**
 * Builds a Sanity PATCH mutation payload to set isDeleted to true for the given document IDs.
 *
 * @param {string[]} sanityDocumentIds - Array of Sanity document IDs (e.g. sfcc-product-123).
 * @returns {{ mutations: Array<{ patch: { query: string, set: { isDeleted: boolean } } }> }} Payload for Sanity mutate API.
 */
function buildSoftDeleteMutationPayload(sanityDocumentIds) {
    if (!Array.isArray(sanityDocumentIds) || sanityDocumentIds.length === 0) {
        return { mutations: [] };
    }

    
    var idPairs = [];
    sanityDocumentIds.forEach(function (id) {
        idPairs.push(id);
        idPairs.push('drafts.' + id);
    });
    var quotedIds = idPairs.map(function (id) {
        return "'" + id.replace(/'/g, "\\'") + "'";
    });
    var query = '*[_id in [' + quotedIds.join(', ') + ']]';

    return {
        mutations: [
            {
                patch: {
                    query: query,
                    set: {
                        "store.isDeleted": true
                    }
                }
            }
        ]
    };
}

module.exports = buildSoftDeleteMutationPayload;
