import {defineField, defineType} from 'sanity'

export const linkType = defineType({
  name: 'link',
  type: 'object',
  title: 'Link',
  fields: [
    defineField({
      name: 'type',
      type: 'string',
      title: 'Type',
      description: 'Choose whether this links to a document in the Studio or an external URL.',
      options: {list: ['internal', 'external'], layout: 'radio'},
    }),

    defineField({
      name: 'url',
      type: 'string',
      title: 'URL',
      description: 'Full URL including https://.',
      hidden: ({parent}) => (parent as {type?: string})?.type !== 'external',
      validation: (Rule) =>
        Rule.custom((value, context) => {
          const parent = context.parent as {type?: string}

          // Only validate when type is external
          if (parent?.type !== 'external') {
            return true
          }

          if (!value?.trim()) {
            return 'URL is required'
          }

          const urlRegex =
            /^(https?:\/\/)([\w.-]+)(:[0-9]+)?(\/[\w\-._~:/?#[\]@!$&'()*+,;=%]*)?$/

          return urlRegex.test(value)
            ? true
            : 'Please enter a valid URL (must start with http:// or https://)'
        }),
    }),

    defineField({
      name: 'reference',
      type: 'reference',
      title: 'Reference',
      description: 'Select an internal document to link to.',
      to: [
        {type: 'page'},
        {type: 'product'},
        {type: 'category'},
      ],
      hidden: ({parent}) => (parent as {type?: string})?.type !== 'internal',
    }),

    defineField({
      name: 'ctaText',
      title: 'CTA Button Text',
      type: 'string',
      description: 'Label shown on the call-to-action button.',
      hidden: ({parent}) => (parent as {hideCTA?: boolean})?.hideCTA === true,
    }),

    defineField({
      name: 'hideCTA',
      type: 'boolean',
      title: 'Hide CTA Button',
      description:
        'When enabled the link has no visible button — useful for hero banners where the entire area is clickable.',
      initialValue: false,
    }),

    defineField({
      name: 'openInNewTab',
      type: 'boolean',
      title: 'Open in New Tab',
      description: 'Open external links in a new browser tab.',
      hidden: ({parent}) => (parent as {type?: string})?.type !== 'external',
    }),
  ],

  validation: (Rule) =>
    Rule.required().custom((link) => {
      const obj = link as {
        type?: string
        url?: string
        reference?: {_ref?: string}
        ctaText?: string
        hideCTA?: boolean
      }

      if (!obj?.type) {
        return 'Link type is required'
      }

      if (!obj.hideCTA && !obj?.ctaText?.trim()) {
        return 'CTA Button Text is required'
      }

      if (obj.type === 'external' && !obj.url?.trim()) {
        return 'URL is required for external links'
      }

      if (obj.type === 'internal' && !obj.reference?._ref) {
        return 'Reference is required for internal links'
      }

      return true
    }),
})
