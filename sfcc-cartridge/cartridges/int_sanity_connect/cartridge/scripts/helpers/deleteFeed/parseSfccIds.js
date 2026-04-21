'use strict';

/**
 * Parses a comma-separated string of SFCC IDs into an array of trimmed non-empty IDs.
 *
 * @param {string} sfccIds - Comma-separated SFCC Product IDs or Category IDs.
 * @returns {string[]} Array of trimmed ID strings; empty array if input is empty/falsy.
 */
function parseSfccIds(sfccIds) {
    if (!sfccIds || typeof sfccIds !== 'string') {
        return [];
    }

    return sfccIds
        .split(',')
        .map(function (id) {
            return id.trim();
        })
        .filter(function (id) {
            return id.length > 0;
        });
}

module.exports = parseSfccIds;
