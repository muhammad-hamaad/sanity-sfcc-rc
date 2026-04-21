import React from 'react'
import PropTypes from 'prop-types'
import {PortableText} from '@portabletext/react'

const portableTextComponents = {
    block: {
        h1: ({children}) => <h1>{children}</h1>,
        h2: ({children}) => <h2>{children}</h2>,
        h3: ({children}) => <h3>{children}</h3>,
        h4: ({children}) => <h4>{children}</h4>,
        h5: ({children}) => <h5>{children}</h5>,
        h6: ({children}) => <h6>{children}</h6>,
        normal: ({children}) => <p>{children}</p>
    },
    marks: {
        link: ({children, value}) => {
            const isExternal = value?.href?.startsWith('http')
            return (
                <a
                    href={value?.href}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                >
                    {children}
                </a>
            )
        }
    }
}

const PromotionalContent = ({value}) => {
    if (!value) return null
    const arrayValue = Array.isArray(value) ? value : [value]
    return <PortableText value={arrayValue} components={portableTextComponents} />
}

PromotionalContent.propTypes = {
    value: PropTypes.oneOfType([PropTypes.array, PropTypes.object])
}

export default PromotionalContent
