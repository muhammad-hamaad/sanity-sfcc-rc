# Sanity Connect for Salesforce Commerce Cloud

A reference implementation that pairs **Salesforce B2C Commerce Cloud** with **Sanity** so that your team can enrich your SFCC catalog with editorial content — rich text, media, localized copy, and whatever custom fields you need — without touching SFCC directly. The enriched content is then available to any frontend that can query Sanity's APIs, including the PWA Kit storefront in this repo.

## Architecture

The integration has three parts, each in its own package:

- **SFCC Cartridge** — [`sfcc-cartridge/`](./sfcc-cartridge/) — the `int_sanity_connect` cartridge, which runs inside your B2C Commerce instance and pushes products and categories into Sanity.
- **Sanity Studio** — [`studio/`](./studio/) — a Studio preconfigured with the [`@sanity/sfcc`](https://www.npmjs.com/package/@sanity/sfcc) plugin, giving editors SFCC-aware schemas, structure, and UI.
- **PWA Kit storefront** — [`pwa/retail-react-app/`](./pwa/retail-react-app/) — a reference PWA Kit app that fetches Sanity-enriched content at runtime, with draft mode and Visual Editing wired in.

```mermaid
flowchart LR
    SFCC[SFCC B2C Commerce] -->|int_sanity_connect jobs| Sanity[(Sanity Content Lake)]
    Studio[Sanity Studio + @sanity/sfcc] <-->|edit / publish| Sanity
    Sanity -->|GROQ| PWA[PWA Kit Storefront]
    Studio -->|Presentation / Visual Editing| PWA
```

The cartridge performs an initial full catalog sync and then keeps Sanity up to date as products and categories change in SFCC. Each product and category becomes a Sanity document carrying read-only commerce fields alongside editable fields your editors control. The storefront merges that enriched content with live product data from the Salesforce Commerce API at request time.

> The PWA Kit app in this repo is an example, not a template. Study it as a reference for the patterns; don't treat it as a drop-in starting point for production.

## Prerequisites

- A Salesforce B2C Commerce instance with Business Manager access and permissions to manage cartridge paths, import metadata, configure services, and run jobs.
- A Sanity project and dataset, plus an API token with **Editor** write access. [Create a new project](https://www.sanity.io/get-started).
- Node.js 18+ and npm 9+ for the Studio and PWA Kit workspaces.

## Getting started

The recommended setup order follows the main docs:

1. **Install the cartridge** — follow [`sfcc-cartridge/README.md`](./sfcc-cartridge/README.md) to deploy `int_sanity_connect`, import metadata, configure site preferences, and run the full catalog sync.
2. **Set up the Studio** — follow [`studio/README.md`](./studio/README.md) to run and deploy a Studio preconfigured for SFCC.
3. **Run the PWA Kit app** — follow [`pwa/retail-react-app/README.MD`](./pwa/retail-react-app/README.MD) to start the reference storefront and connect it to your Sanity project.

Each sub-README is intentionally light — it covers what the package is and the minimum you need to work with it locally. Setup detail, configuration options, and troubleshooting live in the Sanity docs linked below.

## Further reading

- [Sanity Connect for Salesforce Commerce Cloud](https://www.sanity.io/docs/apis-and-sdks/sanity-connect-for-salesforce-commerce-cloud) — the canonical documentation for the integration.
- [Sanity Connect for SFCC — configuration reference](https://www.sanity.io/docs/apis-and-sdks/sanity-connect-sfcc-configuration-reference) — full list of site preferences, attribute mappings, and job step parameters.
- [`@sanity/sfcc` on npm](https://www.npmjs.com/package/@sanity/sfcc) — the Studio plugin.
- [`sanity-io/sanity-sfcc`](https://github.com/sanity-io/sanity-sfcc) — upstream connector repository.
- [PWA Kit overview](https://developer.salesforce.com/docs/commerce/pwa-kit-managed-runtime/guide/pwa-kit-overview.html) and the [B2C Commerce job framework](https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/b2c-jobs.html) for framework-level background.
