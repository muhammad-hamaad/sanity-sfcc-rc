'use strict';

var CustomObjectMgr = require('dw/object/CustomObjectMgr');
var Transaction = require('dw/system/Transaction');

const CUSTOM_OBJECT_TYPE = 'sanityProductFeedLastSyncInfo';



/**
 * Gets the localized type for the data type.
 * @param {string} dataType The SFCC data type.
 * @returns {string} type of the localized field.
 */
function getLocalizedType(dataType) {
    dataType = dataType ? dataType.toLowerCase() : '';
    switch (dataType) {
      case 'string':
        return 'internationalizedArrayStringValue';
      case 'html':
      case 'text':
        return 'internationalizedArrayTextValue';
      default:
        return 'internationalizedArrayStringValue';
    }
}

/**
 * Checks if the value is not null, not 'null', and not empty.
 * @param {string} value The value to check.
 * @returns {boolean} True if the value is not null, not 'null', and not empty, false otherwise.
 */
function hasValue(value) {
  if (value == null || value === 'null' || value === '') return false;
  if (Array.isArray(value) && value.length === 0) return false;
  return true;
}

function toBoolean(value) {
  return value === true || value === 'true';
}

/**
 * Gets the system or custom attribute object from the category.
 * @param {Object} sfccObject The SFCC object.
 * @param {string} key The attribute key.
 * @param {boolean} isCustom Whether the attribute is custom.
 * @returns {Object} The attribute value object.
 */
function getSystemOrCustomAttr(sfccObject, key, isCustom) {
  return isCustom && sfccObject.custom && Object.prototype.hasOwnProperty.call(sfccObject.custom, key) ? sfccObject.custom[key] : sfccObject[key];
}

/**
 * Normalizes the reference value.
 * @param {Object} value The value to normalize.
 * @param {Object} mappingEntry The mapping entry.
 * @returns {Object} The normalized reference value object.
 */
function normalizeReference(value, mappingEntry) {
    if (!hasValue(value)) {
        return null;
    }

    if (typeof value === 'object' && value._type === 'reference' && value._ref) {
        return value;
    }

    return {
        _type: 'reference',
        _ref: value,
        _weak: mappingEntry && mappingEntry.weak === true
    };
}

/**
 * Resolves the field value based on the mapping entry.
 * @param {string} value The value to resolve.
 * @param {Object} mappingEntry The mapping entry.
 * @returns {Object} The resolved value object.
 */
function resolveFieldValue(value, mappingEntry) {
    if (!hasValue(value)) {
      return null;
    }

    if (mappingEntry && (mappingEntry.isReference || mappingEntry.reference)) {
      return normalizeReference(value, mappingEntry);
    }

    // Convert comma-separated string to array for array data type
    if (mappingEntry && mappingEntry.dataType && mappingEntry.dataType.toLowerCase() === 'array') {
      if (Array.isArray(value)) return value;
      if (typeof value === 'string') return value.split(',');
      return [value];
    }

    return value;
}

/**
 * Gets the parent category reference.
 * @param {Object} data The category data.
 * @returns {Object} The parent category reference object.
 */
function getParentCategoryReference(data) {
    return {
        _type: 'reference',
        _ref: 'sfcc-category-' + data.parentCategoryId,
        _weak: true
    };
}

/**
 * Builds the store fields for the category.
 * @param {Object} data The category data.
 * @param {Object} attributeMappings The attribute mappings.
 * @param {string} lang The language.
 * @param {boolean} sendLocalizedAttributesOnly Whether to send only localized attributes.
 * @returns {Object} The store fields.
 */
function buildCreateStoreFields(data, attributeMappings, lang, sendLocalizedAttributesOnly) {
    var store = {};
    var onlyLocalized = sendLocalizedAttributesOnly === true;

    Object.keys(attributeMappings || {}).forEach(function mapField(sfccKey) {
        var mappingEntry = attributeMappings[sfccKey] || {};
        if (onlyLocalized && !mappingEntry.localized) {
            return;
        }
        var sanityKey = mappingEntry.sanityName || sfccKey;
        var value = resolveFieldValue(data[sanityKey], mappingEntry);

        if (!hasValue(value)) {
            return;
        }


        if (mappingEntry.localized) {
            store[sanityKey] = [
            {
                language: lang,
                _type: getLocalizedType(mappingEntry.dataType),
                value: value
            }
            ];
        } else {
            store[sanityKey] = value;
        }

        if (data.parentCategoryId) {
            store.parentCategory = getParentCategoryReference(data);
        }
    });

    // default value for isDeleted field
    // if (!Object.prototype.hasOwnProperty.call(store, 'isDeleted')) {
    //     store.isDeleted = false;
    // }

    return store;
}

/**
 * Builds the localized mutations for the category.
 * @param {string} sanityKey The sanity attribute key/id.
 * @param {string} value The attribute value.
 * @param {Object} mappingEntry The attribute mapping entry.
 * @param {string[]} ids The Sanity document IDs.
 * @param {string} lang The language key.
 * @returns {Object} The Sanity PATCH mutation payload.
 */
function buildLocalizedMutations(sanityKey, value, mappingEntry, ids, lang) {
  var fieldPath = 'store.' + sanityKey;
  var insertPath = fieldPath + '[-1]';
  var setKey = fieldPath + '[language=="' + lang + '"].value';
  var localizedType = getLocalizedType(mappingEntry.dataType);
  var insertItem = {
    language: lang,
    _type: localizedType,
    value: value
  };

  var setPayload = {};
  setPayload[setKey] = value;

  var setIfMissingPayload = {};
  setIfMissingPayload[fieldPath] = [];

  return [
    {
      patch: {
        query: '*[_id in $ids && !defined(' + fieldPath + '[language==$lang][0].language)]',
        params: {
          ids: ids,
          lang: lang
        },
        setIfMissing: setIfMissingPayload,
        insert: {
          after: insertPath,
          items: [insertItem]
        }
      }
    },
    {
      patch: {
        query: '*[_id in $ids && defined(' + fieldPath + '[language==$lang][0].language)]',
        params: {
          ids: ids,
          lang: lang
        },
        set: setPayload
      }
    }
  ];
}

/**
 * Builds the non-localized patch set for the category.
 * @param {Object} data The category data.
 * @param {Object} attributeMappings The attribute mappings.
 * @returns {Object} The non-localized patch set.
 * The non-localized patch set is a set of mutations that will be applied to the category.
 * It is used to set the non-localized attributes of the category.
 */
function buildNonLocalizedPatchSet(data, attributeMappings) {
    var setPayload = {};

    Object.keys(attributeMappings || {}).forEach(function mapField(sfccKey) {
        var mappingEntry = attributeMappings[sfccKey] || {};
        if (mappingEntry.localized) {
            return;
        }

        var sanityKey = mappingEntry.sanityName || sfccKey;
        var value = resolveFieldValue(data[sanityKey], mappingEntry);

        if (!hasValue(value)) {
            return;
        }

        setPayload['store.' + sanityKey] = value;
    });

    // commented this as we are not setting the default value for isDeleted field in the store
    // if (!Object.prototype.hasOwnProperty.call(setPayload, 'store.isDeleted')) {
    //     setPayload['store.isDeleted'] = false;
    // }

    if (data.parentCategoryId) {
        setPayload['store.parentCategory'] = getParentCategoryReference(data);
    }
    return setPayload;
}

/**
 * Builds an array of weak Sanity references for product variants.
 * @param {Array} variants - Array of variant objects with id property.
 * @param {string} documentIdPrefix - Prefix for the Sanity document ID.
 * @returns {Array} Array of Sanity reference objects.
 */
function buildVariantReferences(variants, documentIdPrefix) {
    if (!variants || !variants.length) return [];

    return variants.map(function (variant) {
        return {
            _type: 'reference',
            _ref: documentIdPrefix + variant.id,
            _weak: true
        };
    });
}

module.exports = {
    hasValue: hasValue,
    toBoolean: toBoolean,
    getLocalizedType: getLocalizedType,
    resolveFieldValue: resolveFieldValue,
    getParentCategoryReference: getParentCategoryReference,
    getSystemOrCustomAttr: getSystemOrCustomAttr,
    buildLocalizedMutations: buildLocalizedMutations,
    buildCreateStoreFields: buildCreateStoreFields,
    buildNonLocalizedPatchSet: buildNonLocalizedPatchSet,
    buildVariantReferences: buildVariantReferences
};
