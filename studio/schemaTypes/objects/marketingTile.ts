import {defineField, defineType} from 'sanity'

export const marketingTile = defineType({
  name: 'marketingTile',
  title: 'Marketing Tile',
  type: 'object',
  fields: [
    defineField({
      name: 'tileContent',
      title: 'Content',
      type: 'string',
      description: 'Short text or headline displayed on the tile.',
    }),
    defineField({
      name: 'tileImageDesktop',
      title: 'Desktop Image',
      type: 'image',
      description: 'Tile image displayed on desktop viewports.',
      options: {hotspot: true},
      validation: (Rule) =>
        Rule.custom((value) => {
          if (!value?.asset) {
            return 'Desktop image is required'
          }
          return true
        }),
      fields: [
        defineField({
          name: 'alt',
          title: 'Alternative Text',
          type: 'string',
          description: 'Accessible description of the desktop image.',
        }),
      ],
    }),
    defineField({
      name: 'tileImageMobile',
      title: 'Mobile Image',
      type: 'image',
      description: 'Tile image displayed on mobile viewports. Falls back to desktop if empty.',
      options: {hotspot: true},
      fields: [
        defineField({
          name: 'alt',
          title: 'Alternative Text',
          type: 'string',
          description: 'Accessible description of the mobile image.',
        }),
      ],
    }),
    defineField({
      name: 'linkTypeWithoutCTA',
      title: 'Link',
      type: 'linkTypeWithoutCTA',
      description: 'Optional link that makes the entire tile clickable.',
    }),
  ],
})
