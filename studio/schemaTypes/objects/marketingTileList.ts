import {defineField, defineType} from 'sanity'

export const marketingTileList = defineType({
  name: 'marketingTileList',
  title: 'Marketing Tile List',
  type: 'object',
  fields: [
    defineField({
      name: 'tiles',
      title: 'Tiles',
      type: 'array',
      description: 'Add promotional tiles. Drag to reorder.',
      of: [{type: 'marketingTile'}],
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
