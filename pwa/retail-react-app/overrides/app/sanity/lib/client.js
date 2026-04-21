import {createClient} from '@sanity/client'
import {getConfig} from '@salesforce/pwa-kit-runtime/utils/ssr-config'

/**
 * Browser-side Sanity client.
 * Stega is disabled by default — it is only enabled dynamically
 * inside the Presentation tool by SanityVisualEditing.
 * Lazy-initialized because getConfig() isn't available at module eval time on the client.
 */
let _client
export const getClient = () => {
    if (!_client) {
        const config = getConfig()
        _client = createClient({
            projectId: config.app.SANITY_STUDIO_PROJECT_ID,
            dataset: config.app.SANITY_STUDIO_DATASET,
            useCdn: true,
            apiVersion: config.app.SANITY_STUDIO_API_VERSION,
            stega: {
                enabled: false,
                studioUrl: config.app.SANITY_STUDIO_URL
            }
        })
    }
    return _client
}
