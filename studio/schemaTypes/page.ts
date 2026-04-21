import {DocumentsIcon} from '@sanity/icons'
import {defineArrayMember, defineField, defineType} from 'sanity'

export const pageType = defineType({
  name: 'page',
  type: 'document',
  title: 'Page',
  icon: DocumentsIcon,
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      description: 'The page title, used in navigation and as the browser tab heading.',
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      description: 'URL-friendly identifier generated from the title. Must be 3-96 characters.',
      options: {
        source: 'title',
        maxLength: 96,
      },
      validation: (Rule) =>
        Rule.required().custom((value) => {
          if (!value?.current) {
            return 'Slug is required'
          }

          if (value.current.length < 3) {
            return 'Slug must be at least 3 characters'
          }

          if (value.current.length > 96) {
            return 'Slug must be 96 characters or less'
          }

          return true
        }),
    }),

    defineField({
      name: 'pageBuilder',
      type: 'array',
      title: 'Page builder',
      description: 'Add and arrange content sections to build out the page.',
      of: [
        defineArrayMember({
          name: 'hero',
          type: 'hero',
        }),
        defineArrayMember({
          name: 'marketingTileList',
          type: 'marketingTileList',
        }),
      ],
    }),
  ],
})
