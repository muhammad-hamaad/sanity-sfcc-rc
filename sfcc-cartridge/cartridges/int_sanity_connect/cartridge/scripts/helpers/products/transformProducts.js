'use strict';

var Logger = require('dw/system/Logger');
var transformationHelpers = require('*/cartridge/scripts/helpers/utils/transformationHelpers');
var getURL = require('*/cartridge/scripts/helpers/products/getUrl');
var getImage = require('*/cartridge/scripts/helpers/products/getImage');

/**
 * Gets the value of a product attribute.
 * @param {Object} product The product object.
 * @param {string} key The attribute key.
 * @returns {string | null} The attribute value.
 */
function getProductValue(product, key) {
    if (!product || !key) return null;

    try {
        if (key === 'productUrl' && getURL(product.ID)) {
            return getURL(product.ID);
        }

        // --- Short Description (HTML, localized) ---
        if (key === 'shortDescription' && typeof product.getShortDescription === 'function') {
            var sd = product.getShortDescription();
            if (sd) {
                if (typeof sd.getMarkup === 'function') return String(sd.getMarkup());
                if (sd.markup) return String(sd.markup);
            }
            return null;
        }

        // --- Long Description (HTML, localized) ---
        if (key === 'longDescription' && typeof product.getLongDescription === 'function') {
            var ld = product.getLongDescription();
            if (ld) {
                if (typeof ld.getMarkup === 'function') return String(ld.getMarkup());
                if (ld.markup) return String(ld.markup);
            }
            return null;
        }

        // get the image from the product
        if (key === 'image' && getImage(product)) {
            return getImage(product);
        }

        // --- Normal Attributes ---
        var value = product[key];

        if (value !== null && typeof value !== 'undefined') {

            // RichText objects
            if (value && typeof value.getMarkup === 'function') {
                return String(value.getMarkup());
            }

            // URL attributes
            if (typeof value.getAbsURL === 'function') {
                return String(value.getAbsURL());
            }
            if (typeof value.getURL === 'function') {
                return String(value.getURL());
            }

            // EnumValue objects (Enum of Strings)
            if (typeof value.getValue === 'function' && typeof value.getDisplayValue === 'function') {
                return String(value.getValue());
            }

            // Collections / Arrays (refinementColor, tvType, variationAttributes)
            if (typeof value.toArray === 'function') {
                return value.toArray().map(function (item) {
                    return typeof item.getValue === 'function' ? String(item.getValue()) : String(item);
                }).join(',');
            }

            if (Array.isArray(value)) {
                return value.map(function (item) {
                    return typeof item.getValue === 'function' ? String(item.getValue()) : String(item);
                }).join(',');
            }

            // Dates → ISO string
            return transformationHelpers.toIsoString(value);
        }

    } catch (e) {
        Logger.debug('Skipped product property "' + key + '": ' + String(e));
    }

    // --- Custom Attributes ---
    try {
        if (product.custom) {
            var customValue = product.custom[key];

            if (customValue !== null && typeof customValue !== 'undefined') {

                // EnumValue objects (Enum of Strings)
                if (typeof customValue.getValue === 'function' && typeof customValue.getDisplayValue === 'function') {
                    return String(customValue.getValue());
                }

                // Collections (Set of Strings, Set of Enums)
                if (typeof customValue.toArray === 'function') {
                    return customValue.toArray().map(function (item) {
                        return typeof item.getValue === 'function' ? String(item.getValue()) : String(item);
                    }).join(',');
                }

                if (Array.isArray(customValue)) {
                    return customValue.map(function (item) {
                        return typeof item.getValue === 'function' ? String(item.getValue()) : String(item);
                    }).join(',');
                }

                return transformationHelpers.toIsoString(customValue);
            }
        }
    } catch (e) {
        Logger.debug('Skipped custom attribute "' + key + '": ' + String(e));
    }

    return null;
}

/**
 * Builds the mapped data for a product.
 * @param {Object} product The product object.
 * @param {Object} productAttributesMapping The product attributes mapping.
 * @param {boolean} sendLocalizedAttributesOnly Whether to send localized attributes only.
 * @returns {Object} The mapped data for the product.
 */
function buildMappedData(product, productAttributesMapping, sendLocalizedAttributesOnly) {
    var data = {};

    // If sendLocalizedAttributesOnly is true, filter mapping keys to only include those with localized: true
    var mappingKeys;
    if (sendLocalizedAttributesOnly === true) {
        mappingKeys = productAttributesMapping
            ? Object.keys(productAttributesMapping).filter(function(key) {
                var mappingEntry = productAttributesMapping[key];
                return mappingEntry && (mappingEntry.localized === true || mappingEntry.localized === 'true');
            })
            : [];
    } else {
        mappingKeys = productAttributesMapping ? Object.keys(productAttributesMapping) : [];
    }

    mappingKeys.forEach(function (key) {
        var mappingEntry = productAttributesMapping[key] || {};
        var dataKey = mappingEntry.sanityName || key;
        var dataType = mappingEntry.dataType || 'string';
        var value;

        // Special cases that need custom handling beyond standard attribute reading
        if (key === 'productUrl' || key === 'image' || key === 'shortDescription' || key === 'longDescription') {
            value = getProductValue(product, key);
        } else {
            value = transformationHelpers.getSfccAttributeValue(product, key, dataType);
        }

        if (value !== null && typeof value !== 'undefined' && value !== '') {
            data[dataKey] = value;
        }
    });

    return data;
}

/**
 * Transforms a product object into a Sanity product object.
 * @param {Object} product The product object.
 * @param {Object} productAttributesMapping The product attributes mapping.
 * @param {boolean} sendLocalizedAttributesOnly Whether to send localized attributes only.
 * @returns {Object} The transformed product object.
 */
module.exports = function transformProducts(product, productAttributesMapping, sendLocalizedAttributesOnly) {
    var productType = product.master ? 'Master' : (product.variant ? 'Variant' : 'Simple');
    Logger.info('Product ID: ' + product.ID + ' | Type: ' + productType);

    var transformedProductObject = buildMappedData(product, productAttributesMapping, sendLocalizedAttributesOnly);

    var result = {
        data: transformedProductObject,
        productType: productType,
        variants: [],
        variationAttributes: []
    };

    // Handle variants and variation attributes for master products
    if (product.master && !sendLocalizedAttributesOnly) {
        // Extract variation attribute IDs
        var variationModel = product.getVariationModel();
        if (variationModel) {
            var productVariationAttributes = variationModel.getProductVariationAttributes();
            if (productVariationAttributes && productVariationAttributes.length > 0) {
                for (var a = 0; a < productVariationAttributes.length; a++) {
                    result.variationAttributes.push(productVariationAttributes[a].getAttributeID());
                }
            }
        }

        // Extract variants
        var variants = product.getVariants();
        if (variants && variants.length > 0) {
            for (var i = 0; i < variants.length; i++) {
                var variant = variants[i];
                if (variant.isOnline()) {
                    var variantData = buildMappedData(variant, productAttributesMapping);
                    result.variants.push({
                        id: variant.ID,
                        data: variantData
                    });
                }
            }
            Logger.info('Product ' + product.ID + ': Transformed ' + result.variants.length + ' variant(s) | Variation Attributes: ' + result.variationAttributes.join(', '));
        }
    }

    return result;
};