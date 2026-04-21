export function getPreviewToken() {
    if (typeof document === 'undefined') return null
    const match = document.cookie.match(/(?:^|;\s*)__sanity_preview=([^;]*)/)
    return match ? decodeURIComponent(match[1]) : null
}

export function getPreviewPerspective(token) {
    if (!token) return null
    try {
        const payload = token.slice(0, token.indexOf('.'))
        const data = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')))
        return data.p || null
    } catch {
        return null
    }
}
