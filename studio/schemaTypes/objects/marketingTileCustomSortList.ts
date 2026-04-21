import {defineField, defineType} from 'sanity'

export const marketingTileCustomSortList = defineType({
  name: 'marketingTileCustomSortList',
  title: 'Marketing Tile List',
  type: 'object',
  fields: [
    defineField({
      name: 'tiles',
      title: 'Tiles',
      type: 'array',
      description:
        'Add promotional tiles. Each tile has a position that controls its placement in the product grid.',
      of: [{type: 'marketingTileCustomSort'}],
    }),
  ],
  preview: {
    prepare() {
      return {
        title: 'Marketing Tiles',
      }
    },
  },
})
