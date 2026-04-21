'use strict';

var CatalogMgr = require('dw/catalog/CatalogMgr');

/**
 * Creates an iterator over the catalog category tree. Uses the native dw.util.Iterator
 * from Category.getSubCategories().iterator() (SFCC Script API). Does not collect
 * categories into an array; yields one category at a time.
 *
 * @returns {Object} Iterator-like object with hasNext() and next(). next() returns the next
 *   dw.catalog.Category or null when exhausted.
 */
function createCategoryIterator() {
    var root = CatalogMgr.getSiteCatalog().getRoot();
    if (!root) {
        return {
            hasNext: function () { return false; },
            next: function () { return null; }
        };
    }

    /** @type {dw.util.Iterator[]} Stack of native iterators from getSubCategories().iterator() */
    var iteratorStack = [];
    var rootReturned = false;
    var lookahead = null; // next category to return, or null if not yet computed

    /**
     * Advances using the native iterator at the top of the stack; pushes child
     * iterator when a category has subcategories. Returns the next category or null.
     * @returns {dw.catalog.Category|null}
     */
    function advanceFromNativeIterator() {
        while (iteratorStack.length > 0) {
            var it = iteratorStack[iteratorStack.length - 1];
            if (!it.hasNext()) {
                iteratorStack.pop();
                continue;
            }
            var category = it.next();
            var subCategories = category.getSubCategories();
            var subIter = subCategories.iterator();
            if (subIter.hasNext()) {
                iteratorStack.push(subIter);
            }
            return category;
        }
        return null;
    }

    function hasNext() {
        if (!rootReturned) {
            return true;
        }
        if (lookahead !== null) {
            return true;
        }
        lookahead = advanceFromNativeIterator();
        return lookahead !== null;
    }

    function next() {
        if (!rootReturned) {
            rootReturned = true;
            var subCategories = root.getSubCategories();
            var subIter = subCategories.iterator();
            if (subIter.hasNext()) {
                iteratorStack.push(subIter);
            }
            return root;
        }
        if (lookahead !== null) {
            var cat = lookahead;
            lookahead = null;
            return cat;
        }
        return advanceFromNativeIterator();
    }

    return {
        hasNext: hasNext,
        next: next
    };
}

/**
 * Counts categories by traversing the catalog with an iterator.
 * Does not collect or return any categories; only returns the count.
 *
 * @returns {number} Total number of categories (root + all subcategories).
 */
function countCategories() {
    var iter = createCategoryIterator();
    var count = 0;
    while (iter.hasNext()) {
        iter.next();
        count += 1;
    }
    return count;
}

module.exports.createCategoryIterator = createCategoryIterator;
module.exports.countCategories = countCategories;
