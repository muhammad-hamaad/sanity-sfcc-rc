import React, {useRef} from 'react'
import PropTypes from 'prop-types'
import {Box, IconButton, Image} from '@chakra-ui/react'
import {ChevronLeftIcon, ChevronRightIcon} from '@chakra-ui/icons'
import {getResponsiveImage} from '../sanity/lib/image'
import SanityLink from '../sanity/components/SanityLink'

const MarketingCarousel = ({tiles = []}) => {
    const scrollRef = useRef(null)

    const showCarouselMobile = tiles.length >= 3
    const showCarouselDesktop = tiles.length > 4

    const scroll = (direction) => {
        if (!scrollRef.current) return
        const container = scrollRef.current
        const tile = container.firstChild
        if (!tile) return

        const gap = parseInt(getComputedStyle(container).gap) || 16
        const scrollAmount = tile.offsetWidth + gap

        container.scrollBy({
            left: direction === 'left' ? -scrollAmount : scrollAmount,
            behavior: 'smooth'
        })
    }

    const desktopTileWidth =
        tiles.length <= 4
            ? `calc((100% - ${(tiles.length - 1) * 16}px) / ${tiles.length})`
            : `calc((100% - 3 * 16px) / 4)`

    return (
        <Box position="relative" width="100%">
            {(showCarouselMobile || showCarouselDesktop) && (
                <>
                    <IconButton
                        icon={<ChevronLeftIcon />}
                        aria-label="Scroll left"
                        position="absolute"
                        left="0"
                        top="50%"
                        transform="translateY(-50%)"
                        zIndex="2"
                        display={{
                            base: showCarouselMobile ? 'block' : 'none',
                            md: showCarouselDesktop ? 'block' : 'none'
                        }}
                        onClick={() => scroll('left')}
                    />
                    <IconButton
                        icon={<ChevronRightIcon />}
                        aria-label="Scroll right"
                        position="absolute"
                        right="0"
                        top="50%"
                        transform="translateY(-50%)"
                        zIndex="2"
                        display={{
                            base: showCarouselMobile ? 'block' : 'none',
                            md: showCarouselDesktop ? 'block' : 'none'
                        }}
                        onClick={() => scroll('right')}
                    />
                </>
            )}

            <Box
                ref={scrollRef}
                width="100%"
                overflowX="auto"
                display="flex"
                justifyContent={showCarouselMobile ? 'flex-start' : 'center'}
                gap={4}
                px={{base: 12, md: 0}}
                py={6}
                scrollSnapType="x mandatory"
                sx={{
                    scrollbarWidth: 'none',
                    '&::-webkit-scrollbar': {display: 'none'}
                }}
                flexWrap="nowrap"
            >
                {tiles.map((tile) => {
                    const images = getResponsiveImage(tile?.tileImageDesktop, tile?.tileImageMobile)
                    const mobileSrc = images?.mobileImageURL || images?.desktopImageURL
                    const desktopSrc = images?.desktopImageURL || images?.mobileImageURL

                    return (
                        <Box
                            key={tile._key}
                            flex="0 0 auto"
                            width={{base: '80%', md: desktopTileWidth}}
                            scrollSnapAlign="start"
                            position="relative"
                        >
                            <SanityLink link={tile.linkTypeWithoutCTA}>
                                {/* Mobile tile */}
                                <Box
                                    display={{base: 'flex', md: 'none'}}
                                    width="100%"
                                    height="150px"
                                    overflow="hidden"
                                    borderRadius="md"
                                    position="relative"
                                >
                                    {mobileSrc && (
                                        <Image
                                            src={mobileSrc}
                                            alt={images?.mobileAlt || 'Marketing tile'}
                                            width="100%"
                                            height="100%"
                                            objectFit="cover"
                                        />
                                    )}
                                    {tile?.tileContent && (
                                        <Box
                                            position="absolute"
                                            top="50%"
                                            left="50%"
                                            transform="translate(-50%, -50%)"
                                            color="white"
                                            fontWeight="bold"
                                            bg="rgba(0,0,0,0.6)"
                                            px={3}
                                            py={1}
                                            borderRadius="md"
                                            textAlign="center"
                                            whiteSpace="normal"
                                            maxWidth="80%"
                                        >
                                            {tile.tileContent}
                                        </Box>
                                    )}
                                </Box>

                                {/* Desktop tile */}
                                <Box
                                    display={{base: 'none', md: 'flex'}}
                                    width="100%"
                                    height="300px"
                                    minHeight="300px"
                                    overflow="hidden"
                                    borderRadius="md"
                                    position="relative"
                                >
                                    {desktopSrc && (
                                        <Image
                                            src={desktopSrc}
                                            alt={images?.desktopAlt || 'Marketing tile'}
                                            width="100%"
                                            height="100%"
                                            objectFit="cover"
                                        />
                                    )}
                                    {tile?.tileContent && (
                                        <Box
                                            position="absolute"
                                            top="50%"
                                            left="50%"
                                            transform="translate(-50%, -50%)"
                                            color="white"
                                            fontWeight="bold"
                                            bg="rgba(0,0,0,0.6)"
                                            px={3}
                                            py={1}
                                            borderRadius="md"
                                            textAlign="center"
                                            whiteSpace="normal"
                                            maxWidth="80%"
                                        >
                                            {tile.tileContent}
                                        </Box>
                                    )}
                                </Box>
                            </SanityLink>
                        </Box>
                    )
                })}
            </Box>
        </Box>
    )
}

MarketingCarousel.propTypes = {
    tiles: PropTypes.array
}

export default MarketingCarousel
