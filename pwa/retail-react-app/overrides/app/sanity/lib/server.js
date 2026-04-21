import {createClient} from '@sanity/client'
import {getConfig} from '@salesforce/pwa-kit-runtime/utils/ssr-config'

const getBaseConfig = () => {
    const config = getConfig()
    return {
        projectId: config.app.SANITY_STUDIO_PROJECT_ID,
        dataset: config.app.SANITY_STUDIO_DATASET,
        apiVersion: config.app.SANITY_STUDIO_API_VERSION,
        stega: {enabled: false}
    }
}

/**
 * Server-side client for published content.
 * No token, CDN-backed, perspective: 'published'.
 */
export const createPublishedClient = () =>
    createClient({
        ...getBaseConfig(),
        useCdn: true,
        perspective: 'published'
    })

/**
 * Server-side client for preview (drafts / Content Releases).
 * Uses a Viewer token, bypasses CDN, and accepts an arbitrary perspective
 * which can be 'drafts' or a stacked release array like ['releaseId', 'drafts'].
 */
export const createPreviewClient = (token, perspective = 'drafts') =>
    createClient({
        ...getBaseConfig(),
        useCdn: false,
        token,
        perspective
    })
