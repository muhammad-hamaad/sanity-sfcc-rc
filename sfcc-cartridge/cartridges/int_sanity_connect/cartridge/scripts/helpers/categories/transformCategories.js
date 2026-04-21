'use strict';

var transformationHelpers = require('*/cartridge/scripts/helpers/utils/transformationHelpers');

/**
 * Transforms a category into the format expected by Sanity Sync API Payload.
 * @param {Object} category The category object.
 * @param {Object} categoryAttributesMapping The category attributes mapping.
 * @returns {Object} The transformed category object.
 */
module.exports = function transformCategories(category, categoryAttributesMapping) {
    var transformedCategoryObject = transformationHelpers.buildMappedData(category, categoryAttributesMapping);
    var parentCategoryId = transformationHelpers.getParentCategoryId(category);
    transformedCategoryObject.parentCategoryId = parentCategoryId;

    return {
        data: transformedCategoryObject
    };
};
