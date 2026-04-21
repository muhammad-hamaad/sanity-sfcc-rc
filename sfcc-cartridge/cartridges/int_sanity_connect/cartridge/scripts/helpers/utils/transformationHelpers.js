'use strict';

var Logger = require('dw/system/Logger');
var categoryAndProductsUtils = require('*/cartridge/scripts/helpers/utils/categoryAndProductsUtils');

/**
 * Converts a date to an ISO string if it is a Date object.
 * @param {Date} value The date to convert.
 * @returns {*} The ISO string if the date is a Date object, otherwise the original value or null if parameter is null, undefined or empty.
 */
function toIsoString(value) {
    try {
        if (!value) return null;

        // Only handle Date fields for ISO conversion
        if (Object.prototype.toString.call(value) === '[object Date]') {
            return value.toISOString();
        }

        return value;
    } catch (e) {
        Logger.info("Error converting date to ISO string: " + String(e));
        return '';
    }
}

/**
 * Gets the attribute value by data type.
 * @param {Object} sfccObject The SFCC object.
 * @param {string} key The attribute key.
 * @param {string} dataType The data type.
 * @param {boolean} isCustom Whether the attribute is custom.
 * @returns {Object} The attribute value object.
 */
function getAttrValueByDataType(sfccObject, key, dataType, isCustom) {
    try {
        var sfccAttr = categoryAndProductsUtils.getSystemOrCustomAttr(sfccObject, key, isCustom);
        dataType = dataType.toLowerCase();
        switch (dataType) {
            case 'image':
                const imgUrlObj = sfccAttr ? sfccAttr.getAbsURL() : null;
                return imgUrlObj ? imgUrlObj.toString() : null;
            case 'string':
            case 'number':
            case 'html':
            case 'text':
                return isCustom && sfccAttr ? String(sfccObject.custom[key]) : String(sfccObject[key]);
            case 'date':
                return isCustom && sfccAttr ? toIsoString(sfccObject.custom[key]) : toIsoString(sfccObject[key]);
            case 'boolean':
                return isCustom && sfccAttr ? categoryAndProductsUtils.toBoolean(sfccObject.custom[key]) : categoryAndProductsUtils.toBoolean(sfccObject[key]);
            case 'enum':
                return isCustom && sfccAttr ? getSfccEnumAttributeValue(sfccObject.custom[key]) : getSfccEnumAttributeValue(sfccObject[key]);
            case 'set':
                return isCustom && sfccAttr ? getValuesOfSfccAttributeOfTypeSet(sfccObject.custom[key]) : getValuesOfSfccAttributeOfTypeSet(sfccObject[key]);
            case 'array':
                var arrSource = isCustom && sfccAttr ? sfccObject.custom[key] : sfccObject[key];
                if (!arrSource) return [];
                if (typeof arrSource.toArray === 'function') {
                    return arrSource.toArray().map(function (item) {
                        return typeof item.getValue === 'function' ? item.getValue() : item;
                    });
                }
                if (Array.isArray(arrSource)) return arrSource;
                return [arrSource];
            default:
                return isCustom && sfccAttr ? String(sfccObject.custom[key]) : String(sfccObject[key]);
        }
    } catch (e) {
        Logger.info("Error getting attribute value by data type of product: {0} and attribute is: {1} ", String(sfccObject.ID), String(key));
        return null;
    }
}

/**
 * Gets the sfcc's enum attribute value.
 * @param {Object} sfccEnumAttribute The SFCC enum attribute object.
 * @returns {string} The enum attribute value.
 */
function getSfccEnumAttributeValue(sfccEnumAttribute) {
    try {
        if (!sfccEnumAttribute) {
            return '';
        }
        return sfccEnumAttribute.value || null;
    } catch (e) {
        Logger.info("getSfccEnumAttributeValue(): Error getting sfcc enum attribute value: " + String(sfccEnumAttribute.ID));
        return '';
    }
}

/**
 * Gets the values of the sfcc attribute of type set.
 * @param {Object} sfccAttributeOfTypeSet The SFCC attribute of type set object.
 * @returns {Object} The values of the sfcc attribute of type set object.
 */
function getValuesOfSfccAttributeOfTypeSet(sfccAttributeOfTypeSet) {
    try {
        if (!sfccAttributeOfTypeSet) {
            return [];
        }

        var result = [];
        sfccAttributeOfTypeSet.forEach(function (item) {
            result.push(item);
        });
        return result;
    } catch (e) {
        Logger.info("getValuesOfSfccAttributeOfTypeSet(): Error getting values of sfcc attribute of type set: " + String(e));
        return [];
    }
}

/** 
 * Gets the sfcc's attribute value by key and data type (for custom or system attributes only).
 * @param {Object} sfccObject The SFCC object.
 * @param {string} key The attribute key.
 * @param {string} dataType The data type.
 * @returns {Object} The attribute value object.
 */
function getSfccAttributeValue(sfccObject, key, dataType) {
    try {
        if (!sfccObject || !key || !dataType) {
            return null;
        }

        const isCustom = sfccObject.custom && Object.prototype.hasOwnProperty.call(sfccObject.custom, key);

        if (Object.prototype.hasOwnProperty.call(sfccObject, key) || Object.prototype.hasOwnProperty.call(sfccObject.custom, key)) {            
            const attrValue = getAttrValueByDataType(sfccObject, key, dataType, isCustom);
            return attrValue;
        }

        return null;
    } catch (e) {
        Logger.info("getSfccAttributeValue(): Error getting sfcc attribute value: " + String(sfccObject.ID));
        return null;
    }
}

/**
 * Builds the mapped data for the category.
 * @param {Object} category The category object.
 * @param {Object} categoryAttributesMapping The category attributes mapping.
 * @returns {Object} The mapped data object.
 */
function buildMappedData(category, categoryAttributesMapping) {
    try {
        var data = {};
        var mappingKeys = categoryAttributesMapping ? Object.keys(categoryAttributesMapping) : [];

        mappingKeys.forEach(function addMappedValue(key) {
            var mappingEntry = categoryAttributesMapping[key] || {};
            var dataKey = mappingEntry.sanityName || key;
            var dataType = mappingEntry.dataType || 'String';
            var value = getSfccAttributeValue(category, key, dataType);
            if (value !== null && typeof value !== 'undefined') {
                data[dataKey] = value;
            }
        });

        return data;
    } catch (e) {
        throw new Error("buildMappedData(): Error building mapped data: " + String(category.ID));
    }
}

/**
 * Gets the parent category id from the category.
 * @param {Object} category The category object.
 * @returns {string} The parent category id.
 */
function getParentCategoryId(category) {
    var parentCategory = category.parent ? category.parent.ID : null;
    return parentCategory;
}

module.exports = {
    toIsoString: toIsoString,
    getAttrValueByDataType: getAttrValueByDataType,
    getSfccAttributeValue: getSfccAttributeValue,
    buildMappedData: buildMappedData,
    getParentCategoryId: getParentCategoryId,
    getValuesOfSfccAttributeOfTypeSet: getValuesOfSfccAttributeOfTypeSet
}
