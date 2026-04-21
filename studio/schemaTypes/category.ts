import {PackageIcon} from '@sanity/icons'
import {sfccCategoryPreview, sfccCategoryStoreField, sfccRenderMembers} from '@sanity/sfcc'
import {defineArrayMember, defineField, defineType} from 'sanity'

export const categoryType = defineType({
  name: 'category',
  title: 'Category',
  type: 'document',
  icon: PackageIcon,
  groups: [
    {
      name: 'editorial',
      title: 'Editorial',
      default: true,
    },
    {
      name: 'sfcc',
      title: 'Salesforce',
    },
  ],
  renderMembers: sfccRenderMembers,
  fields: [
    defineField({
      name: 'name',
      title: 'Name',
      description: 'Display name for this category, shown in navigation and headings.',
      type: 'string',
      group: 'editorial',
    }),
    defineField({
      name: 'hero',
      title: 'Category Banner',
      description: 'Full-width banner displayed at the top of the category page.',
      type: 'hero',
      group: 'editorial',
    }),
    defineField({
      name: 'marketingTileCustomSortList',
      title: 'Marketing Tiles',
      description:
        'Promotional tiles shown on the category page. Drag to reorder or set a custom position.',
      type: 'marketingTileCustomSortList',
      group: 'editorial',
    }),
    defineField({
      name: 'offers',
      title: 'Offers',
      description: 'Time-limited offers or deals to highlight on the category page.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({
              name: 'heading',
              description: 'Short headline for the offer.',
              type: 'string',
            }),
            defineField({
              name: 'description',
              description: 'Brief summary of the offer terms or details.',
              type: 'text',
            }),
            defineField({
              name: 'image',
              description: 'Supporting image for the offer.',
              type: 'image',
            }),
          ],
        }),
      ],
      group: 'editorial',
    }),

    sfccCategoryStoreField,
  ],
  preview: sfccCategoryPreview,
})
