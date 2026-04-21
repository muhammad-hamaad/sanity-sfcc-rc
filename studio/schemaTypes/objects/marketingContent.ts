import {defineField, defineType} from 'sanity'

export const marketingContent = defineType({
  name: 'marketingContent',
  title: 'Marketing Content',
  type: 'object',
  fields: [
    defineField({
      name: 'contentTitle',
      title: 'Heading',
      type: 'string',
      description: 'Optional heading displayed above the marketing content.',
    }),
    defineField({
      name: 'ContentDescription',
      title: 'Description',
      type: 'array',
      description: 'Rich text body for the marketing block.',
      of: [{type: 'block'}],
    }),
    defineField({
      name: 'imageDesktop',
      title: 'Desktop Image',
      type: 'image',
      description: 'Primary image displayed on desktop viewports.',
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
      name: 'imageMobile',
      type: 'image',
      description: 'Image displayed on mobile viewports. Falls back to desktop if empty.',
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
      name: 'link',
      title: 'Link',
      type: 'link',
      description: 'Optional link or CTA associated with this marketing block.',
    }),
  ],
})
