import groq, {defineQuery} from 'groq'

const IMAGE_FRAGMENT = groq`{
  asset->{ _id, url, metadata { lqip, dimensions } },
  alt,
  hotspot,
  crop
}`

const LINK_FRAGMENT = groq`{
  type,
  url,
  ctaText,
  hideCTA,
  openInNewTab,
  type == "internal" => {
    reference->{
      _type,
      "slug": slug.current,
      "categoryId": store.categoryId,
      "productId": store.productId
    }
  }
}`

export const HOMEPAGE_QUERY = defineQuery(`*[_type == "page" && _id == $id][0]{
  "hero": pageBuilder[_type == "hero"][0]{
    _key,
    bannerHeading,
    bannerDescription,
    "imageDesktop": imageDesktop ${IMAGE_FRAGMENT},
    "imageMobile": imageMobile ${IMAGE_FRAGMENT},
    "link": link ${LINK_FRAGMENT}
  },
  "marketingTiles": pageBuilder[_type == "marketingTileList"][0].tiles[]{
    _key,
    tileContent,
    "tileImageDesktop": tileImageDesktop ${IMAGE_FRAGMENT},
    "tileImageMobile": tileImageMobile ${IMAGE_FRAGMENT},
    "linkTypeWithoutCTA": linkTypeWithoutCTA ${LINK_FRAGMENT}
  }
}`)

export const CATEGORY_QUERY = defineQuery(
    `*[_type == "category" && store.categoryId == $categoryId][0]{
  "hero": hero {
    _key,
    bannerHeading,
    bannerDescription,
    "imageDesktop": imageDesktop ${IMAGE_FRAGMENT},
    "imageMobile": imageMobile ${IMAGE_FRAGMENT},
    "link": link ${LINK_FRAGMENT}
  },
  "categoryMarketingTiles": marketingTileCustomSortList.tiles[]{
    _key,
    tileContent,
    position,
    "tileImageDesktop": tileImageDesktop ${IMAGE_FRAGMENT},
    "tileImageMobile": tileImageMobile ${IMAGE_FRAGMENT},
    "linkTypeWithoutCTA": linkTypeWithoutCTA ${LINK_FRAGMENT}
  }
}`
)

export const PRODUCT_QUERY = defineQuery(`*[_type == "product" && _id == $id][0]{
  marketingContent {
    ContentDescription,
    "imageDesktop": imageDesktop ${IMAGE_FRAGMENT},
    "imageMobile": imageMobile ${IMAGE_FRAGMENT},
    _type,
    "link": link ${LINK_FRAGMENT}
  },
  promotionalContent
}`)
