/*
 * Copyright (c) 2023, Salesforce, Inc.
 * All rights reserved.
 * SPDX-License-Identifier: BSD-3-Clause
 * For full license text, see the LICENSE file in the repo root or https://opensource.org/licenses/BSD-3-Clause
 */

import React from 'react'
import PropTypes from 'prop-types'
import {
    Accordion,
    AccordionItem,
    AccordionButton,
    AccordionPanel,
    AccordionIcon,
    Box,
    Stack,
    Image
} from '@salesforce/retail-react-app/app/components/shared/ui'
import {useIntl} from 'react-intl'
import {getResponsiveImage} from '../../../sanity/lib/image'
import SanityLink from '../../../sanity/components/SanityLink'
import PromotionalContent from '../../../components/promotional-content'

const InformationAccordion = ({product, marketingContent}) => {
    const {formatMessage} = useIntl()
    if (!marketingContent) {
        return null
    }
    const images = getResponsiveImage(marketingContent?.imageDesktop, marketingContent?.imageMobile)
    const mobileSrc = images?.mobileImageURL || images?.desktopImageURL
    const desktopSrc = images?.desktopImageURL || images?.mobileImageURL
    const mobileAlt = images?.mobileAlt || images?.desktopAlt
    const desktopAlt = images?.desktopAlt || images?.mobileAlt

    return (
        <Stack direction="row" spacing={[0, 0, 0, 16]}>
            <Accordion allowMultiple maxWidth={'896px'} flex={[1, 1, 1, 5]}>
                {/* Details */}
                <AccordionItem>
                    <h2>
                        <AccordionButton height="64px">
                            <Box flex="1" textAlign="left" fontWeight="bold" fontSize="lg">
                                {formatMessage({
                                    defaultMessage: 'Product Detail',
                                    id: 'product_detail.accordion.button.product_detail'
                                })}
                            </Box>
                            <AccordionIcon />
                        </AccordionButton>
                    </h2>
                    <AccordionPanel mb={6} mt={4}>
                        <div
                            dangerouslySetInnerHTML={{
                                __html: product?.longDescription
                            }}
                        />
                    </AccordionPanel>
                </AccordionItem>

                {/* Size & Fit */}
                <AccordionItem>
                    <h2>
                        <AccordionButton height="64px">
                            <Box flex="1" textAlign="left" fontWeight="bold" fontSize="lg">
                                {formatMessage({
                                    defaultMessage: 'Size & Fit',
                                    id: 'product_detail.accordion.button.size_fit'
                                })}
                            </Box>
                            <AccordionIcon />
                        </AccordionButton>
                    </h2>
                    <AccordionPanel mb={6} mt={4}>
                        {formatMessage({
                            defaultMessage: 'Coming Soon',
                            id: 'product_detail.accordion.message.coming_soon'
                        })}
                    </AccordionPanel>
                </AccordionItem>

                {/* Reviews */}
                <AccordionItem>
                    <h2>
                        <AccordionButton height="64px">
                            <Box flex="1" textAlign="left" fontWeight="bold" fontSize="lg">
                                {formatMessage({
                                    defaultMessage: 'Reviews',
                                    id: 'product_detail.accordion.button.reviews'
                                })}
                            </Box>
                            <AccordionIcon />
                        </AccordionButton>
                    </h2>
                    <AccordionPanel mb={6} mt={4}>
                        {formatMessage({
                            defaultMessage: 'Coming Soon',
                            id: 'product_detail.accordion.message.coming_soon'
                        })}
                    </AccordionPanel>
                </AccordionItem>

                {/* Questions */}
                <AccordionItem>
                    <h2>
                        <AccordionButton height="64px">
                            <Box flex="1" textAlign="left" fontWeight="bold" fontSize="lg">
                                {formatMessage({
                                    defaultMessage: 'Questions',
                                    id: 'product_detail.accordion.button.questions'
                                })}
                            </Box>
                            <AccordionIcon />
                        </AccordionButton>
                    </h2>
                    <AccordionPanel mb={6} mt={4}>
                        {formatMessage({
                            defaultMessage: 'Coming Soon',
                            id: 'product_detail.accordion.message.coming_soon'
                        })}
                    </AccordionPanel>
                </AccordionItem>
            </Accordion>
            <Box flex={4} display="flex" alignItems="center" justifyContent="center">
                <SanityLink link={marketingContent?.link}>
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
                                alt={mobileAlt || desktopAlt}
                                width="100%"
                                height="100%"
                                objectFit="cover"
                            />
                        )}
                        <Box
                            position="absolute"
                            top="0"
                            left="0"
                            width="100%"
                            height="100%"
                            display="flex"
                            alignItems="center"
                            justifyContent="center"
                            color="white"
                            textAlign="center"
                            px={4}
                        >
                            <PromotionalContent value={marketingContent?.ContentDescription} />
                        </Box>
                    </Box>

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
                                alt={desktopAlt || mobileAlt}
                                width="100%"
                                height="100%"
                                objectFit="cover"
                            />
                        )}
                        <Box
                            position="absolute"
                            top="0"
                            left="0"
                            width="100%"
                            height="100%"
                            display="flex"
                            alignItems="center"
                            justifyContent="center"
                            color="black"
                            textAlign="center"
                            px={4}
                        >
                            <PromotionalContent value={marketingContent?.ContentDescription} />
                        </Box>
                    </Box>
                </SanityLink>
            </Box>
        </Stack>
    )
}

InformationAccordion.propTypes = {
    product: PropTypes.object,
    marketingContent: PropTypes.object
}

export default InformationAccordion
