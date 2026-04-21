'use strict';
var CustomObjectMgr = require('dw/object/CustomObjectMgr');
var Transaction = require('dw/system/Transaction');

const CUSTOM_OBJECT_TYPE = 'sanityProductFeedLastSyncInfo';
const CUSTOM_OBJECT_KEY = 'productFeedSync';

/**
 * Gets the last sync date time for the sanity product feed.
 * @returns {string} The last sync date time iso string format.
 */
function getSanityProductFeedLastSyncDateTime() {
    try {
        var obj = CustomObjectMgr.getCustomObject(
            CUSTOM_OBJECT_TYPE,
            CUSTOM_OBJECT_KEY
        );
        return obj && obj.custom ? obj.custom.sanityProductFeedLastSyncDateTime : '';
    } catch (e) {
        throw new Error('Error getting sanity product feed last sync date time: ' + (e && e.message ? e.message : String(e)));
    }
}

/**
 * Sets the last sync date time in ISO String format for the sanity product feed.
 */
function setSanityProductFeedLastSyncDateTime() {
    try {
        Transaction.wrap(function () {
          var obj = CustomObjectMgr.getCustomObject(CUSTOM_OBJECT_TYPE, CUSTOM_OBJECT_KEY);
          if (!obj) {
            obj = CustomObjectMgr.createCustomObject(CUSTOM_OBJECT_TYPE, CUSTOM_OBJECT_KEY);
          }
          obj.custom.sanityProductFeedLastSyncDateTime = new Date().toISOString();
      });
    } catch (e) {
        throw new Error('Error setting sanity product feed last sync date time: ' + (e && e.message ? e.message : String(e)));
    }
}

module.exports = {
    getSanityProductFeedLastSyncDateTime: getSanityProductFeedLastSyncDateTime,
    setSanityProductFeedLastSyncDateTime: setSanityProductFeedLastSyncDateTime
};
