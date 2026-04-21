import {HomeIcon} from '@sanity/icons'
import {categoryStructure, productStructure} from '@sanity/sfcc'
import type {ListItemBuilder, StructureResolver} from 'sanity/structure'

const apiVersion = process.env.SANITY_STUDIO_API_VERSION || '2026-02-24'

// import categories from './categoryStructure'
// import colorThemes from './colorThemeStructure'
// import home from './homeStructure'
// import pages from './pageStructure'
// import products from './productStructure'
// import settings from './settingStructure'

/**
 * Structure overrides
 *
 * Sanity Studio automatically lists document types out of the box.
 * With this custom structure we achieve things like showing the `home`
 * and `settings` document types as singletons, and grouping product details
 * and variants for easy editorial access.
 *
 * You can customize this even further as your schema types progress.
 * To learn more about structure builder, visit our docs:
 * https://www.sanity.io/docs/overview-structure-builder
 */

// If you add document types to structure manually, you can add them to this function to prevent duplicates in the root pane
const hiddenDocTypes = (listItem: ListItemBuilder) => {
  const id = listItem.getId()

  if (!id) {
    return false
  }

  return !['category', 'media.tag', 'page', 'product', 'settings'].includes(id)
}

export const structure: StructureResolver = (S, context) =>
  S.list()
    .title('Content')
    .items([
      S.listItem()
        .title('Home')
        .schemaType('page')
        .icon(HomeIcon)
        .child(S.editor().title('Home').schemaType('page').documentId('home-page')),
      S.listItem()
        .title('Pages')
        .schemaType('page')
        .child(
          S.documentTypeList('page')
            .filter('_type == "page" && _id != "home-page"')
            .apiVersion(apiVersion),
        ),
      S.divider(),
      categoryStructure(S, context),
      productStructure(S, context),
      // S.divider(),
      // colorThemes(S, context),
      // S.divider(),
      // settings(S, context),
      S.divider(),
      ...S.documentTypeListItems().filter(hiddenDocTypes),
    ])
