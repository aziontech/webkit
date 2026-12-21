---
title: "Website"
description: "A company website: a home page, pricing, a product page, a blog and a contact form under one header and footer."
install: "npx @aziontech/ui add flow/site"
url: "https://design.azion.run/product-ui/demos/site"
md_url: "https://design.azion.run/product-ui/demos/site.md"
demo_url: "https://design.azion.run/demos/site"
---

# Website

> A company website: a home page, pricing, a product page, a blog and a contact form under one header and footer. Every page is drawn from page JSON, so the content changes without touching the layout.

- Install: `npx @aziontech/ui add flow/site` (24 files)
- Open: https://design.azion.run/demos/site
- MCP: `search_demos("website")`

## When to use

- You build a public website with a home page, plans, product pages and a blog.
- Your content comes from a CMS that can send each page as a list of sections.
- Visitors should move from any page to a sign-up or a talk with sales.

## When not to use

- The pages explain how to use the product: start from `flow/docs`.
- The visitor is signed in and works on their own resources: start from `flow/home`.

## Steps

1. **Website**, `/site`. Read what the platform does, then follow the header, the footer or a button to another page. Contact in the header opens the contact form. Page: `src/pages/site/site-home-page.vue`. Blocks: [`page/page-home`](../../blocks/page/page-home.md), [`shell/shell-site`](../../blocks/shell/shell-site.md).
2. **The azion.com home**, `/site/azion`. See the azion.com home built from the same page block, with its own sections. SQL Database in the product list opens the product page. Page: `src/pages/site/site-azion-home-page.vue`. Blocks: [`page/page-home`](../../blocks/page/page-home.md), [`shell/shell-site`](../../blocks/shell/shell-site.md).
3. **Pricing**, `/site/pricing`. Switch between Monthly and Annual, then compare the plans row by row. Talk to sales opens the contact page. Page: `src/pages/site/site-pricing-page.vue`. Blocks: [`page/page-pricing`](../../blocks/page/page-pricing.md), [`shell/shell-site`](../../blocks/shell/shell-site.md).
4. **SQL Database**, `/site/products/sql-database`. Learn what the product does, how teams use it and how to start. Docs opens the docs demo. Page: `src/pages/site/site-product-page.vue`. Blocks: [`page/page-product`](../../blocks/page/page-product.md), [`shell/shell-site`](../../blocks/shell/shell-site.md).
5. **Blog**, `/site/blog`. Pick a category or search the articles; each one opens on azion.com. Enter an email and select Subscribe to see the newsletter form send and confirm. Page: `src/pages/site/site-blog-page.vue`. Blocks: [`page/page-blog`](../../blocks/page/page-blog.md), [`shell/shell-site`](../../blocks/shell/shell-site.md).
6. **Contact**, `/site/contact`. Fill in the form and select Contact sales. Empty required fields are named one by one, and a valid form ends in a thank you message. Page: `src/pages/site/site-contact-page.vue`. Blocks: [`page/page-contact`](../../blocks/page/page-contact.md), [`shell/shell-site`](../../blocks/shell/shell-site.md).

## Adapt it

- Replace the page JSON. Home, pricing, product, blog and contact read a `src/blocks/page-*.sample.ts` file, and the Azion home reads `src/lib/azion-home.ts`. Pass your own as `page`, with its `hero` and `sections`.
- Set the menus and the footer in `src/pages/site/site-layout-page.vue`, through `navigation` and `footer`.
- The forms send nothing. Post the values from `send` in `src/pages/site/site-contact-page.vue` and `subscribe` in `src/pages/site/site-blog-page.vue`. If a request fails, set `failed` so the form shows its error.
- Delete `src/lib/site-links.ts` when your data has your own addresses. It only turns the azion.com links of the sample into the pages of this demo.

## Blocks

- [`page/page-home`](../../blocks/page/page-home.md): The site home page as data: `SitePage` renders the page JSON `{ hero, sections }` in `sample.ts`, each entry `{ _id, props }` seeded from its section's site JSON.
- [`shell/shell-site`](../../blocks/shell/shell-site.md): The website shell: `SiteLayout` composed once in the app around RouterView, so the chrome is never rebuilt per page.
- [`page/page-pricing`](../../blocks/page/page-pricing.md): The pricing page as data: `SitePage` renders the page JSON in `sample.ts`.
- [`page/page-product`](../../blocks/page/page-product.md): A product page as data, in the product pattern (SD-22): `SitePage` renders the page JSON in `sample.ts`: a large title-band hero, highlights on its rule, three features, four use cases, the integrations with code, the client quotes, the FAQ and the primary closing band.
- [`page/page-blog`](../../blocks/page/page-blog.md): The blog list as data: `SitePage` renders the page JSON in `sample.ts`: a medium title-band hero, the featured articles after a small gap, the article index with its category filter, search and Load more, and the newsletter sign-up that closes the page.
- [`page/page-contact`](../../blocks/page/page-contact.md): The contact page as data: `SitePage` renders the page JSON in `sample.ts`: the sales form opening, the contact channels and the FAQ.

## Files

The command writes 24 files: the pages and shared files below, the copies of 6 blocks and their parts, and one file of routes.

### Pages

- `src/pages/site/site-azion-home-page.vue`
- `src/pages/site/site-blog-page.vue`
- `src/pages/site/site-contact-page.vue`
- `src/pages/site/site-home-page.vue`
- `src/pages/site/site-layout-page.vue`
- `src/pages/site/site-pricing-page.vue`
- `src/pages/site/site-product-page.vue`

### Shared files

- `src/lib/azion-home.ts`
- `src/lib/in-app-links.ts`
- `src/lib/site-links.ts`

