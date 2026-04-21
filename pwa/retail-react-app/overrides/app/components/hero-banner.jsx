import React from 'react'
import PropTypes from 'prop-types'
import {Box, Image, Button, Text} from '@salesforce/retail-react-app/app/components/shared/ui'
import {getResponsiveImage} from '../sanity/lib/image'
import {resolveLink} from '../sanity/lib/utils'
import SanityLink from '../sanity/components/SanityLink'

const HeroBanner = ({heroData}) => {
    if (!heroData) return null

    const heroImages = getResponsiveImage(heroData.imageDesktop, heroData.imageMobile)
    const resolved = resolveLink(heroData.link)
    const imageSrc = heroImages?.desktopImageURL
    const altText = heroImages?.mobileAlt || heroImages?.desktopAlt

    return (
        <Box
            width="100%"
            position="relative"
            overflow="hidden"
            aspectRatio={{base: '4 / 5', md: '16 / 7', lg: '16 / 6'}}
        >
            <Box as="picture" width="100%" height="100%">
                {heroImages?.mobileImageURL && (
                    <source media="(max-width: 768px)" srcSet={heroImages.mobileImageURL} />
                )}
                <Image src={imageSrc} alt={altText} objectFit="cover" width="100%" height="100%" />
            </Box>

            <Box position="absolute" inset={0} backgroundColor="rgba(0, 0, 0, 0.3)" />

            {heroData.link?.hideCTA && resolved && (
                <SanityLink link={heroData.link} position="absolute" inset={0} zIndex={1} />
            )}

            <Box
                position="absolute"
                top="50%"
                left="5%"
                transform="translateY(-50%)"
                textAlign="left"
                px={{base: 4, md: 0}}
                maxW="600px"
                zIndex={20}
            >
                <Text
                    as="h1"
                    fontSize={{base: '28px', md: '40px', lg: '60px'}}
                    fontWeight="bold"
                    color="white"
                    mb={4}
                >
                    {heroData.bannerHeading}
                </Text>

                <Text fontSize={{base: '16px', md: '18px', lg: '22px'}} color="white" mb="32px">
                    {heroData.bannerDescription}
                </Text>

                {!heroData.link?.hideCTA && resolved && (
                    <SanityLink link={heroData.link}>
                        <Button
                            px={{base: 6, md: 10}}
                            py={3}
                            backgroundColor="brand.primary"
                            color="white"
                            width={{base: 'full', md: 'auto'}}
                        >
                            {heroData.link?.ctaText || 'Get Started'}
                        </Button>
                    </SanityLink>
                )}
            </Box>
        </Box>
    )
}

HeroBanner.propTypes = {
    heroData: PropTypes.object
}

export default HeroBanner
