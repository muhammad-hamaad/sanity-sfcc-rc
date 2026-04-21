import {useLiveMode} from '../lib/queryStore'
import {getClient} from '../lib/client'
import {enableVisualEditing} from '@sanity/visual-editing'
import {useState, useRef} from 'react'

const isIframe = typeof window !== 'undefined' && window.self !== window.top

// Call enableVisualEditing at module init so the Comlink handshake
// completes before React hydrates — the Presentation tool connects
// via postMessage which doesn't need the DOM.
let visualEditingCleanup = null
if (isIframe) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    visualEditingCleanup = enableVisualEditing({
        history: {
            subscribe: (navigate) => {
                const url = () => `${location.pathname}${location.search}`
                const emit = (type) => navigate({type, url: url()})

                emit('replace')

                const onPopState = () => emit('push')
                window.addEventListener('popstate', onPopState)

                // Patch pushState/replaceState so React Router navigations
                // (which don't fire popstate) are forwarded to Presentation.
                const orig = {push: history.pushState, replace: history.replaceState}
                history.pushState = function (...a) {
                    orig.push.apply(this, a)
                    emit('push')
                }
                history.replaceState = function (...a) {
                    orig.replace.apply(this, a)
                    emit('replace')
                }

                return () => {
                    window.removeEventListener('popstate', onPopState)
                    history.pushState = orig.push
                    history.replaceState = orig.replace
                }
            },
            update: (update) => {
                switch (update.type) {
                    case 'push':
                        return window.history.pushState(null, '', update.url)
                    case 'pop':
                        return window.history.back()
                    case 'replace':
                        return window.history.replaceState(null, '', update.url)
                    default:
                        throw new Error(`Unknown update type: ${update.type}`)
                }
            }
        }
    })
}

/**
 * Activates live mode for Sanity data, but ONLY when the app
 * is running inside the Sanity Presentation tool iframe.
 */
export default function SanityVisualEditing() {
    const [isPresentation, setIsPresentation] = useState(isIframe)
    const stegaClientRef = useRef(null)

    if (!stegaClientRef.current && isPresentation) {
        stegaClientRef.current = getClient().withConfig({
            stega: {enabled: true}
        })
    }

    useLiveMode({
        client: isPresentation ? stegaClientRef.current : getClient(),
        onPerspective: () => {
            if (!isPresentation) setIsPresentation(true)
        }
    })

    return null
}
