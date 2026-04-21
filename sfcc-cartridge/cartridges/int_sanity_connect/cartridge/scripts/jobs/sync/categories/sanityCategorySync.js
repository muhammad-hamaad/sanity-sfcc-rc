'use strict';

var Logger = require('dw/system/Logger');
var Status = require('dw/system/Status');

var syncConfig = require('*/cartridge/scripts/config/sfccToSanitySyncConfig');
var buildCategoryApiPayload = require('*/cartridge/scripts/helpers/api/categorySyncApiPayload');


var performSanityConnectRequest = require('*/cartridge/scripts/helpers/api/performSanityConnectRequest');
var queryCategories = require('*/cartridge/scripts/helpers/categories/queryCategories');

var categoryIterator = null;
var totalCategoryCount = 0;
var chunks = 0;
var processedAll = true;
var processedCount = 0;
var failedCount = 0;
var serviceConfig;

var locale;
var lang = 'en';
var documentIdPrefix = 'sfcc-category-';
var documentType = 'category';
var sendLocalizedAttributesOnly = false;
var log = Logger.getLogger('int_sanity_connect', 'sanityCategorySync');

/**
 * @param {import('../types').SyncJobBaseParameters} rawParameters
 * @param {dw.job.JobStepExecution} stepExecution
*/
module.exports.beforeStep = function (rawParameters) {
    var prefs = syncConfig.getPreferences();
    var params = rawParameters || {};
    serviceConfig = syncConfig.getServiceConfig('category');
    locale = params.locale || 'default';
    lang = locale;
    documentIdPrefix = params.documentIdPrefix || 'sfcc-category-';
    documentType = serviceConfig.documentType || 'category';
    sendLocalizedAttributesOnly = params.sendLocalizedAttributesOnly === true || params.sendLocalizedAttributesOnly === 'true';

    var stepEnabled = params.isEnabled !== false && params.isEnabled !== 'false';
    if (!stepEnabled) {
        log.info('Sanity Category Sync job step is currently disabled (isEnabled=false).');
        return new Status(Status.OK, 'OK', 'Sanity category sync job step is disabled.');
    }

    if (prefs.isEnabled === false) {
        return new Status(Status.OK, 'OK', 'Sanity category sync is disabled.');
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

    totalCategoryCount = queryCategories.countCategories();
    categoryIterator = queryCategories.createCategoryIterator();

    return new Status(Status.OK, 'OK', 'Sanity category sync initialized.');
};

module.exports.getTotalCount = function () {
    return totalCategoryCount;
};

module.exports.read = function () {
    if (!categoryIterator || !categoryIterator.hasNext()) {
        return null;
    }
    return categoryIterator.next();
};

/**
 * @param {dw.catalog.Category} category
 */
module.exports.process = function process(category) {
    if (!category) {
        return null;
    }

    log.info('Category to be processed ID={0}', [category.ID]);

    var documentId = documentIdPrefix + category.ID;
    return buildCategoryApiPayload(category, serviceConfig.attributeMappings, {
        documentId: documentId,
        locale: lang,
        documentType: documentType,
        sendLocalizedAttributesOnly: sendLocalizedAttributesOnly
    });
};

/** will make the API call to send categories to the API */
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
        log.error('Category Sync: Error sending chunk: {0}', (e && e.message) ? e.message : String(e));
        return false;
    }
};

/**
 * Executes after processing of every chunk
 */
module.exports.afterChunk = function () {
    chunks++;
    log.info('Category Sync: Chunk {0} processed successfully', [chunks]);
};

module.exports.afterStep = function () {
    if (!processedAll || failedCount > 0) {
        return new Status(
            Status.ERROR,
            'ERROR',
            'Sanity category sync failed for ' + failedCount + ' of ' + processedCount + ' categories.'
        );
    }

    return new Status(
        Status.OK,
        'OK',
        'Sanity category sync completed for ' + processedCount + ' categories.'
    );
};
