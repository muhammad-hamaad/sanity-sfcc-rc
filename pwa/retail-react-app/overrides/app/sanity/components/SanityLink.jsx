import React from 'react'
import PropTypes from 'prop-types'
import {Link} from '@salesforce/retail-react-app/app/components/shared/ui'
import {Link as RouterLink} from 'react-router-dom'
import {resolveLink} from '../lib/utils'

/**
 * Renders a Sanity link object as either an internal RouterLink or an external anchor.
 * Centralises all link-rendering logic so components don't duplicate it.
 */
const SanityLink = ({link, children, ...rest}) => {
    const resolved = resolveLink(link)
    if (!resolved) return children || null

    if (resolved.isExternal) {
        return (
            <Link
                href={resolved.href}
                target={resolved.target}
                rel={resolved.rel}
                isExternal
                _hover={{textDecoration: 'none'}}
                {...rest}
            >
                {children}
            </Link>
        )
    }

    return (
        <Link
            as={RouterLink}
            to={resolved.href}
            target={resolved.target}
            rel={resolved.rel}
            _hover={{textDecoration: 'none'}}
            {...rest}
        >
            {children}
        </Link>
    )
}

SanityLink.propTypes = {
    link: PropTypes.object,
    children: PropTypes.node
}

export default SanityLink
