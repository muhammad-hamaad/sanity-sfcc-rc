var Logger = require('dw/system/Logger');
var customPrefs = require('*/cartridge/scripts/config/sfccToSanitySyncConfig').getPreferences();
var logger = Logger.getLogger('int_sanity_connect', 'sanityProductSync');

/**
 * Parses one image from a product.
 *
 * @param {dw.catalog.Product} product The product.
 * @returns {string | null} The parsed image.
 */
module.exports = function getImage(product) {
    var image;
    var siteBaseUrlForImages = customPrefs.siteBaseUrlForImages;
    var isExternalImage = customPrefs.isExternalImage;
    siteBaseUrlForImages = siteBaseUrlForImages.replace(/^https?:\/\//, '').replace(/\//g, '');

    /**
     * We set this index to 0 because we want to get the first image.
     * If you want to get a different image, you can change this index.
     */
    var imageIndex = 0;

    /**
     * Media types to scan. The first image found will be used.
     * If you want to use a different image, you can change the order of the media types or
     * add more media types to the list.
     */
    var viewTypes = [
        'Product',
        'large',
        'grid',
        'default'
    ];

    var imageProduct = product;
    // Try to resolve the best variant for image:
    if (product.variationModel) {
        if (product.variationModel.selectedVariant) {
            imageProduct = product.variationModel.selectedVariant;
        } else if (product.variationModel.defaultVariant) {
            imageProduct = product.variationModel.defaultVariant;
        } else if (product.variationModel.variants && product.variationModel.variants.length > 0) {
            // .variants may be an Array or ArrayList depending on context
            imageProduct = product.variationModel.variants[0];
        } else {
            logger.info('No variants found for product: ' + product.ID);
            return '';
        }
    }

    for (var i = 0; i < viewTypes.length; i += 1) {
        image = imageProduct.getImage(viewTypes[i], imageIndex);
        if (image) break;
    }

    if (!image) return null;

    if (isExternalImage) {
        return image.getURL().toString();
    }

    var imageUrl = 'https://' + siteBaseUrlForImages + image.getURL().toString();

    return imageUrl;
};
