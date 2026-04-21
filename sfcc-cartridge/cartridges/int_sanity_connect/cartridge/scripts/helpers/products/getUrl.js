var URLUtils = require('dw/web/URLUtils');
var Site = require('dw/system/Site');

/**
 * Parses the product URL.
 *
 * @param {string} productId The product ID.
 * @returns The url.
 */
module.exports = function getURL(productId) {
    if (!empty(Site.current.getCustomPreferenceValue('pwaSanityBaseUrl'))) {
        var pwaSanityProductBaseUrl = Site.current.getCustomPreferenceValue('pwaSanityBaseUrl');
        // Remove protocol (http/https) and any forward slashes from base URL
        pwaSanityProductBaseUrl = pwaSanityProductBaseUrl.replace(/^https?:\/\//, '').replace(/\//g, '');
        return 'https://' + pwaSanityProductBaseUrl + '/product/' + productId;
    } else {
        return null;
    }
};
