import {defineField, defineType} from 'sanity'

export const linkTypeWithoutCTA = defineType({
  name: 'linkTypeWithoutCTA',
  type: 'object',
  title: 'Link Without CTA',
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
      }

      if (!obj?.type) {
        return 'Link type is required'
      }

      if (obj.type === 'external') {
        if (!obj.url?.trim()) {
          return 'URL is required for external links'
        }
        return true
      }

      if (obj.type === 'internal') {
        if (!obj.reference?._ref) {
          return 'Reference is required for internal links'
        }
        return true
      }

      return 'Invalid link configuration'
    }),

  preview: {
    select: {
      type: 'type',
      url: 'url',
      reference: 'reference.title',
    },

    prepare({type, url, reference}) {
      return {
        subtitle:
          type === 'external' ? `External → ${url}` : `Internal → ${reference || 'No reference'}`,
      }
    },
  },
})
