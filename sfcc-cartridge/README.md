# `int_sanity_connect` — SFCC cartridge

The `int_sanity_connect` cartridge runs inside your Salesforce B2C Commerce instance and synchronizes categories and products to Sanity using the B2C Commerce jobs framework. Each SFCC product and category becomes a Sanity document carrying the read-only commerce fields that editors can then enrich in Sanity Studio.

The cartridge source lives in [`cartridges/int_sanity_connect/`](./cartridges/int_sanity_connect/), with metadata (services, jobs, custom object types, site preference groups) in [`cartridges/int_sanity_connect/metadata/`](./cartridges/int_sanity_connect/metadata/).

## Setup overview

The full walkthrough is in the [docs](https://www.sanity.io/docs/apis-and-sdks/sanity-connect-for-salesforce-commerce-cloud) — this README only covers the shape of the work so you know what you're looking at.

1. **Deploy the cartridge.** Add `int_sanity_connect` to your SFCC codebase alongside your other cartridges and push it to your instance using your normal deployment flow (CI/CD, WebDAV, or UX Studio).
2. **Update the cartridge path.** In Business Manager, go to **Administration → Sites → Manage Sites**, select your site, open **Settings**, and add the cartridge to the path (e.g. `int_sanity_connect:app_storefront_base`). Order matters if you override logic elsewhere.
3. **Import the metadata.** Zip the `metadata/` folder and import it via **Administration → Site Development → Site Import & Export**. This registers the `sanity.http.api` service, the `sanityProductFeedLastSyncInfo` custom object, the `Sanity` site preference group, and the sync jobs.
4. **Configure site preferences.** Go to **Merchant Tools → Site Preferences → Custom Preferences → Sanity** and set at minimum:
    - `sanityProjectId` — your Sanity project ID
    - `sanityDataset` — your target dataset (e.g. `production`)
    - `sanityBearerToken` — a Sanity API token with write access
    - `isSanityIntegrationEnabled` — set to `true`
5. **Run the full sync.** Under **Administration → Operations → Jobs**, run `FULL_Sanity_Export_Categories_and_Products` once to seed Sanity.
6. **Schedule the delta sync.** Schedule `DELTA_Sanity_Export_Categories_and_Products` to keep Sanity in sync with ongoing catalog changes. It uses the timestamp on `sanityProductFeedLastSyncInfo` to only send products modified since the last successful run.

> **Keep your bearer token secure.** `sanityBearerToken` is stored as a Password-type preference and masked in Business Manager. Use a dedicated token for the cartridge and rotate it via [sanity.io/manage](https://www.sanity.io/manage) if it's ever exposed.
>
> **Note.** The full sync creates one Sanity document per product, variant, and category. This counts towards your Sanity plan's document limit.

## Further reading

- [Sanity Connect for Salesforce Commerce Cloud](https://www.sanity.io/docs/apis-and-sdks/sanity-connect-for-salesforce-commerce-cloud) — see **Part 1: Install the SFCC Cartridge** for the full step-by-step setup.
- [Sanity Connect for SFCC — configuration reference](https://www.sanity.io/docs/apis-and-sdks/sanity-connect-sfcc-configuration-reference) — full list of site preferences, attribute mappings, and job step parameters.
- [B2C Commerce job framework](https://developer.salesforce.com/docs/commerce/b2c-commerce/guide/b2c-jobs.html).
