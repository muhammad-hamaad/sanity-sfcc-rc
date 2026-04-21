import {TagIcon} from '@sanity/icons'
import {sfccProductPreview, sfccProductStoreField, sfccRenderMembers} from '@sanity/sfcc'
import {defineField, defineType} from 'sanity'

export const productType = defineType({
  name: 'product',
  title: 'Product',
  type: 'document',
  icon: TagIcon,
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
      name: 'marketingContent',
      title: 'Marketing Content',
      description: 'Hero imagery, headlines, and links displayed on the product detail page.',
      type: 'marketingContent',
      group: 'editorial',
    }),
    defineField({
      name: 'promotionalContent',
      title: 'Promotional Content',
      description: 'Rich text used for promotions, callouts, or seasonal messaging.',
      type: 'array',
      of: [{type: 'block'}],
      group: 'editorial',
    }),

    sfccProductStoreField,
  ],
  preview: sfccProductPreview,
})
