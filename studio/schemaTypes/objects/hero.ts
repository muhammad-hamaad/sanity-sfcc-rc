import {defineField, defineType} from 'sanity'

export const heroType = defineType({
  name: 'hero',
  title: 'Hero Banner',
  type: 'object',
  fields: [
    defineField({
      name: 'bannerHeading',
      type: 'string',
      description: 'Primary headline displayed over the banner image.',
    }),
    defineField({
      name: 'bannerDescription',
      type: 'string',
      description: 'Supporting text shown beneath the heading.',
    }),
    defineField({
      name: 'imageDesktop',
      title: 'Desktop Image',
      type: 'image',
      description: 'Banner image displayed on desktop viewports.',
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
      description: 'Banner image displayed on mobile viewports. Falls back to desktop if empty.',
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
      title: 'Banner Link',
      type: 'link',
      description: 'Optional link applied to the banner or shown as a CTA button.',
    }),
  ],
})
