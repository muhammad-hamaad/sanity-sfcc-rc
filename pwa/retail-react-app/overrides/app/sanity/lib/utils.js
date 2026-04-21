import {stegaClean} from '@sanity/client/stega'

/**
 * Resolve a Sanity link object into a route-ready shape.
 * Handles both internal references (category, product, page) and external URLs.
 */
export const resolveLink = (link) => {
    if (!link) return null

    const type = stegaClean(link.type)
    const {url, reference, openInNewTab} = link
    const target = openInNewTab ? '_blank' : undefined
    const rel = openInNewTab ? 'noopener noreferrer' : undefined

    if (type === 'external' && url) {
        return {isExternal: true, href: url, target, rel}
    }

    if (type === 'internal' && reference) {
        const refType = stegaClean(reference._type)
        let href = null

        switch (refType) {
            case 'category':
                href = `/category/${reference.categoryId}`
                break
            case 'product':
                href = `/product/${reference.productId}`
                break
            case 'page':
                href = `/${reference.slug}`
                break
        }

        if (href) {
            return {isExternal: false, href, target, rel}
        }
    }

    return null
}

/**
 * Insert Sanity marketing tiles into a product list at their configured positions.
 * Positions are 1-based (SFRA convention).
 */
export const insertTilesByPosition = (baseArray, tiles) => {
    if (!Array.isArray(baseArray)) return baseArray
    if (!Array.isArray(tiles) || !tiles.length) return baseArray

    const result = [...baseArray]
    const sortedTiles = [...tiles].sort((a, b) => (a.position || 1) - (b.position || 1))

    sortedTiles.forEach((tile) => {
        const index = Math.max(0, (tile.position || 1) - 1)
        result.splice(index, 0, tile)
    })

    return result
}
