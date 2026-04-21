import {createQueryStore} from '@sanity/react-loader'
import {useQuery as useReactQuery} from '@tanstack/react-query'
import {createPublishedClient} from './server'

const {useLiveMode, useQuery, loadQuery, setServerClient} = createQueryStore({
    client: false,
    ssr: true
})

// Set the default published client at module init time on the server.
// This MUST happen in the app bundle (not ssr.js) so it targets the same
// module instance of @sanity/react-loader that the components use.
if (typeof window === 'undefined') {
    setServerClient(createPublishedClient())
}

export {useLiveMode, loadQuery, setServerClient}

export const useSanityQuery = (query, params, {enabled = true} = {}) => {
    const isServer = typeof window === 'undefined'

    const {data: initial} = useReactQuery({
        queryKey: ['sanity', query, params],
        queryFn: async () => {
            if (isServer) {
                return loadQuery(query, params)
            }
            const res = await fetch('/api/sanity/query', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({query, params})
            })
            if (!res.ok) throw new Error('Sanity query failed')
            return res.json()
        },
        enabled
    })

    const liveData = useQuery(query, params, {initial: enabled ? initial : undefined})

    return {data: enabled ? liveData.data : undefined}
}
