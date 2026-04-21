import imageUrlBuilder from '@sanity/image-url'
import {getConfig} from '@salesforce/pwa-kit-runtime/utils/ssr-config'

// Lazy-init the image URL builder — getConfig() isn't available at module
// eval time on the client.
let builder
export const urlFor = (source) => {
    if (!builder) {
        const config = getConfig()
        builder = imageUrlBuilder({
            projectId: config.app.SANITY_STUDIO_PROJECT_ID,
            dataset: config.app.SANITY_STUDIO_DATASET
        })
    }
    return builder.image(source).auto('format')
}

/**
 * Build responsive image data from Sanity image objects.
 * Falls back mobile to desktop when mobile is absent.
 */
export const getResponsiveImage = (desktopImage, mobileImage, opts = {}) => {
    const {width} = opts

    const buildUrl = (img) => {
        if (!img?.asset) return null
        const url = urlFor(img)
        return width ? url.width(width).url() : url.url()
    }

    const desktopImageURL = buildUrl(desktopImage)
    const mobileImageURL = buildUrl(mobileImage) || desktopImageURL

    return {
        desktopImageURL,
        mobileImageURL,
        desktopAlt: desktopImage?.alt,
        mobileAlt: mobileImage?.alt || desktopImage?.alt
    }
}
