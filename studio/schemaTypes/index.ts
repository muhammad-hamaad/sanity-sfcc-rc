import {categoryType} from './category'
import {heroType} from './objects/hero'
import {linkType} from './objects/linkType'
import {linkTypeWithoutCTA} from './objects/linkTypeWithoutCTA'
import {marketingContent} from './objects/marketingContent'
import {marketingTile} from './objects/marketingTile'
import {marketingTileCustomSort} from './objects/marketingTileCustomSort'
import {marketingTileCustomSortList} from './objects/marketingTileCustomSortList'
import {marketingTileList} from './objects/marketingTileList'
import {textWithIllustrationType} from './objects/textWithIllustration'
import {pageType} from './page'
import {productType} from './product'

export const schemaTypes = [
  pageType,
  heroType,
  textWithIllustrationType,
  marketingTile,
  marketingTileList,
  linkType,
  linkTypeWithoutCTA,
  marketingTileCustomSort,
  marketingTileCustomSortList,
  marketingContent,
  productType,
  categoryType,
]
