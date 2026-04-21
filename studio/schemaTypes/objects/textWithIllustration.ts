import {defineField, defineType} from 'sanity'

export const textWithIllustrationType = defineType({
  name: 'textWithIllustration',
  type: 'object',
  title: 'Text with Illustration',
  fields: [
    defineField({
      name: 'heading',
      type: 'string',
      description: 'Primary headline for this section.',
    }),
    defineField({
      name: 'tagline',
      type: 'string',
      description: 'Short tagline displayed alongside the heading.',
    }),
    defineField({
      name: 'excerpt',
      type: 'text',
      description: 'Brief body text summarising the section.',
    }),
    defineField({
      name: 'image',
      type: 'image',
      description: 'Illustration displayed next to the text content.',
      options: {hotspot: true},
      fields: [
        defineField({
          name: 'alt',
          type: 'string',
          title: 'Alternative Text',
          description: 'Accessible description of the image.',
        }),
      ],
    }),
  ],
})
