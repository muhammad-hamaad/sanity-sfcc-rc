# Sanity Studio — SFCC integration

A Sanity Studio preconfigured for the Salesforce Commerce Cloud integration. It uses the [`@sanity/sfcc`](https://www.npmjs.com/package/@sanity/sfcc) plugin to provide SFCC-aware building blocks for `product` and `category` document types, alongside marketing schemas (hero, marketing tiles, text-with-illustration, etc.) that editors can use to enrich the synced catalog.

## What's included

- [`@sanity/sfcc`](https://www.npmjs.com/package/@sanity/sfcc) — store fields, preview configs, structure builders, and the custom document actions that keep SFCC-managed documents consistent.
- [`presentationTool`](https://www.sanity.io/docs/presentation) — wired up to the PWA Kit app for Visual Editing and live preview.
- [`sanity-plugin-internationalized-array`](https://www.sanity.io/plugins/internationalized-array) — required, because the SFCC store fields use its `internationalizedArrayString` and `internationalizedArrayText` types for localized catalog data. The configured languages should match the locales used by the cartridge's sync jobs.
- Schemas for `product`, `category`, `page`, and associated marketing/content objects in [`schemaTypes/`](./schemaTypes).

## Getting started

### Prerequisites

- Node.js 18+ and npm 9+
- A Sanity project and dataset
- The SFCC cartridge deployed and running its initial sync, so there is data to edit (see [`../sfcc-cartridge/README.md`](../sfcc-cartridge/README.md))

### Environment variables

Create a `.env` file in this folder with:

```sh
SANITY_STUDIO_PROJECT_ID=your-project-id
SANITY_STUDIO_DATASET=production
SANITY_STUDIO_PREVIEW_URL=http://localhost:3000
```

### Run locally

```sh
npm install
npm run dev
```

### Deploy

```sh
npx sanity login
npm run deploy
```

## Further reading

- [Sanity Connect for Salesforce Commerce Cloud](https://www.sanity.io/docs/apis-and-sdks/sanity-connect-for-salesforce-commerce-cloud) — see **Part 2: Set up your Sanity Studio** for the full plugin/configuration walkthrough.
- [Sanity Connect for SFCC — configuration reference](https://www.sanity.io/docs/apis-and-sdks/sanity-connect-sfcc-configuration-reference).
- [Sanity Studio documentation](https://www.sanity.io/docs/studio).
