'use strict';

var Logger = require('dw/system/Logger');
var Status = require('dw/system/Status');

var syncConfig = require('*/cartridge/scripts/config/sfccToSanitySyncConfig');
var performSanityConnectRequest = require('*/cartridge/scripts/helpers/api/performSanityConnectRequest');
var parseSfccIds = require('*/cartridge/scripts/helpers/deleteFeed/parseSfccIds');
var buildSanityDocumentIds = require('*/cartridge/scripts/helpers/deleteFeed/buildSanityDocumentIds');
var buildSoftDeleteMutationPayload = require('*/cartridge/scripts/helpers/deleteFeed/buildSoftDeleteMutationPayload');

var chunks = [];
var currentChunkIndex = 0;
var processedAll = true;
var processedChunkCount = 0;
var failedChunkCount = 0;
var prefs;
var serviceConfig;
var feedType;
var chunkSize;
var totalIdCount;

/**
 * Splits an array into chunks of a given size.
 *
 * @param {string[]} arr - Array to chunk.
 * @param {number} size - Chunk size.
 * @returns {string[][]} Array of chunks.
 */
function chunkArray(arr, size) {
    if (!Array.isArray(arr) || size < 1) {
        return [];
    }
    var result = [];
    for (var i = 0; i < arr.length; i += size) {
        result.push(arr.slice(i, i + size));
    }
    return result;
}

/**
 * @param {Object} rawParameters - Job step parameters (feedType, sfccIds, chunkSize).
 * @returns {dw.system.Status}
 */
module.exports.beforeStep = function (rawParameters) {
    var params = rawParameters || {};
    var log = Logger.getLogger('SanityDeleteFeedByType', 'sanity');

    prefs = syncConfig.getPreferences();
    serviceConfig = syncConfig.getServiceConfig(params.feedType === 'product' ? 'product' : 'category');
    feedType = params.feedType;
    var chunkSizeParam = params.chunkSize;
    if (typeof chunkSizeParam === 'string') {
        chunkSizeParam = parseInt(chunkSizeParam, 10);
    }
    chunkSize = (typeof chunkSizeParam === 'number' && !isNaN(chunkSizeParam) && chunkSizeParam > 0)
        ? chunkSizeParam
        : 20;

    if (!feedType || (feedType !== 'product' && feedType !== 'category')) {
        log.error('Sanity Delete Feed: Invalid or missing feedType. Must be "product" or "category".');
        return new Status(Status.ERROR, 'ERROR', 'Invalid or missing feedType.');
    }

    if (!params.sfccIds || typeof params.sfccIds !== 'string' || !params.sfccIds.trim() || params.sfccIds.length > 1000) {
        log.error('Sanity Delete Feed: Missing or empty sfccIds parameter or sfccIds length is greater than 1000.');
        return new Status(Status.ERROR, 'ERROR', 'Missing or empty sfccIds.');
    }

    if (prefs.isEnabled === false) {
        return new Status(Status.OK, 'OK', 'Sanity sync is disabled.');
    }

    if (!prefs.token) {
        log.error('Sanity Delete Feed: Missing Sanity bearer token.');
        return new Status(Status.ERROR, 'ERROR', 'Missing Sanity bearer token.');
    }

    if (!serviceConfig.url) {
        log.error('Sanity Delete Feed: Missing Sanity service URL.');
        return new Status(Status.ERROR, 'ERROR', 'Missing Sanity service URL.');
    }

    var idList = parseSfccIds(params.sfccIds);
    totalIdCount = idList.length;

    if (totalIdCount === 0) {
        log.info('Sanity Delete Feed: No valid IDs to process.');
        return new Status(Status.OK, 'OK', 'No valid IDs to process.');
    }

    chunks = chunkArray(idList, chunkSize);
    currentChunkIndex = 0;

    log.info('Sanity Delete Feed: feedType={0}, total IDs={1}, chunkSize={2}, number of chunks={3}', [
        feedType,
        totalIdCount,
        chunkSize,
        chunks.length
    ]);

    return new Status(Status.OK, 'OK', 'Sanity delete feed by type initialized.');
};

/**
 * @returns {number} Total number of chunks to process.
 */
module.exports.getTotalCount = function () {
    return chunks.length;
};

/**
 * @returns {string[]|null} Next chunk of SFCC IDs, or null when done.
 */
module.exports.read = function () {
    if (currentChunkIndex >= chunks.length) {
        return null;
    }
    var chunk = chunks[currentChunkIndex];
    currentChunkIndex += 1;
    return chunk;
};

/**
 * Converts a chunk of SFCC IDs to a Sanity soft-delete mutation payload.
 *
 * @param {string[]} sfccIdsChunk - One chunk of SFCC IDs.
 * @returns {Object|null} Sanity mutation payload or null if chunk is empty.
 */
module.exports.process = function (sfccIdsChunk) {
    // If sfccIdsChunk is not an Array but is array-like (has length), coerce it using SFCC native APIs.
    var ArrayList = require('dw/util/ArrayList');
    if (sfccIdsChunk && typeof sfccIdsChunk === 'object' && !Array.isArray(sfccIdsChunk)) {
        if (typeof sfccIdsChunk.length === 'number' && sfccIdsChunk.length >= 0) {
            var arrayList = new ArrayList();
            for (var i = 0; i < sfccIdsChunk.length; i++) {
                arrayList.add(sfccIdsChunk[i]);
            }
            sfccIdsChunk = arrayList.toArray();
        } else {
            return null;
        }
    }
    if (!sfccIdsChunk || !Array.isArray(sfccIdsChunk) || sfccIdsChunk.length === 0) {
        return null;
    }

    var sanityDocumentIds = buildSanityDocumentIds(sfccIdsChunk, feedType);
    if (sanityDocumentIds.length === 0) {
        return null;
    }

    return buildSoftDeleteMutationPayload(sanityDocumentIds);
};

/**
 * Sends one chunk's mutation payload to Sanity via performSanityConnectRequest.
 *
 * @param {Object[]} items - Array of one mutation payload object per chunk (from process).
 * @returns {boolean} true on success, false on failure (step will fail).
 */
module.exports.write = function (items) {
    var log = Logger.getLogger('SanityDeleteFeedByType', 'sanity');

    if (!items || items.length === 0) {
        return true;
    }

    var payload = items[0];
    if (!payload || !payload.mutations || payload.mutations.length === 0) {
        processedChunkCount += 1;
        return true;
    }

    try {
        performSanityConnectRequest({
            url: serviceConfig.url,
            payload: JSON.stringify(payload),
            token: prefs.token
        });
        processedChunkCount += 1;
        log.info('Sanity Delete Feed: Chunk index {0}/{1} processed successfully. Document IDs in chunk: {2}', [
            processedChunkCount,
            chunks.length,
            payload.mutations[0].patch ? payload.mutations[0].patch.query : 'N/A'
        ]);
        return true;
    } catch (e) {
        processedAll = false;
        failedChunkCount += 1;
        log.error('Sanity Delete Feed: Error sending chunk to Sanity: {0}', e && e.message ? e.message : String(e));
        throw e;
    }
};

/**
 * @returns {dw.system.Status}
 */
module.exports.afterStep = function () {
    var log = Logger.getLogger('SanityDeleteFeedByType', 'sanity');

    if (!processedAll || failedChunkCount > 0) {
        log.error('Sanity Delete Feed: Completed with errors. Failed chunks: {0}, Processed chunks: {1}', [
            failedChunkCount,
            processedChunkCount
        ]);
        return new Status(
            Status.ERROR,
            'ERROR',
            'Sanity soft delete failed for ' + failedChunkCount + ' of ' + chunks.length + ' chunks.'
        );
    }

    log.info('Sanity Delete Feed: Completed successfully. feedType={0}, total IDs={1}, chunks processed={2}', [
        feedType,
        totalIdCount,
        processedChunkCount
    ]);
    return new Status(
        Status.OK,
        'OK',
        'Sanity soft delete completed for ' + totalIdCount + ' ' + feedType + '(s) in ' + processedChunkCount + ' chunk(s).'
    );
};
