# Brand marks

> Client, analyst, partner and framework marks drawn as theme-aware SVG.

Pass the name where a component asks for a mark (`Marquee` `marks`, `QuoteTabs` `mark`, `ClientQuotesSection` `mark`); the label is the accessible name. A `recognition` entry is an analyst firm, a review site or one of its badges: its logo files are for the Azion team (Marketing › Recognitions, `@aziontech/ui/assets/recognition-registry`) and it stays out of the public Brand marks gallery; a `wordmark` recognition (the G2 Leader and High Performer badges) renders as its label in plain text until its badge file ships. A `client` entry is an Azion client: its logo is for the Azion team (Marketing › Client logos) and stays out of the public Brand marks gallery.

68 names. These are the only values the components accept. An unknown name is not drawn as a mark: `Marquee` prints it as a typographic wordmark, the quote components show no mark. The MCP tool `list_assets({ kind: "brandMarks" })` returns the same list (with a `query` to filter), and `catalog.json#assets.brandMarks` points at it as data.

Used by: [ClientQuotesSection](../components/client-quotes-section.md), [Hero](../components/hero.md), [HeroFormSection](../components/hero-form-section.md), [HeroSection](../components/hero-section.md), [Marquee](../components/marquee.md), [QuoteTabs](../components/quote-tabs.md), [SitePage](../components/site-page.md), [TemplateGallerySection](../components/template-gallery-section.md).

## Usage

```vue
<script setup>
  import Marquee from '@aziontech/ui/marquee'
</script>

<template>
  <Marquee :marks="['itau', 'magalu', 'netshoes']" />
</template>
```

## Names

| Name | Description | Drawn as |
| --- | --- | --- |
| `agibank` | Agibank | Mark (client, Azion team only) |
| `amazon-kinesis` | Amazon Kinesis | Mark |
| `amazon-s3` | Amazon S3 | Mark |
| `america-movil` | América Móvil | Mark (client, Azion team only) |
| `angular` | Angular | Mark |
| `anthropic` | Anthropic | Mark |
| `astro` | Astro | Mark |
| `aws` | AWS | Mark |
| `axur` | Axur | Mark (client, Azion team only) |
| `azure` | Azure | Mark |
| `bigquery` | Google BigQuery | Mark |
| `caixa` | Caixa | Mark (client, Azion team only) |
| `cloudflare-workers` | Cloudflare Workers | Mark |
| `coca-cola` | Coca-Cola | Mark (client, Azion team only) |
| `contabilizei` | Contabilizei | Mark (client, Azion team only) |
| `dafiti` | Dafiti | Mark (client, Azion team only) |
| `datadog` | Datadog | Mark |
| `docusaurus` | Docusaurus | Mark |
| `drizzle` | Drizzle | Mark |
| `elastic` | Elastic | Mark |
| `eleventy` | Eleventy | Mark |
| `equinix` | Equinix | Mark |
| `exame` | Exame | Mark (client, Azion team only) |
| `forrester` | Forrester | Mark (recognition, Azion team only) |
| `fourbank` | Fourbank | Mark (client, Azion team only) |
| `frost-and-sullivan` | Frost & Sullivan | Mark (recognition, Azion team only) |
| `g2` | G2 | Mark (recognition, Azion team only) |
| `g2-high-performer` | G2 High Performer | Text wordmark (recognition, Azion team only) |
| `g2-leader` | G2 Leader | Text wordmark (recognition, Azion team only) |
| `gartner` | Gartner | Mark (recognition, Azion team only) |
| `gatsby` | Gatsby | Mark |
| `gcp` | Google Cloud | Mark |
| `gigaom` | GigaOm | Mark (recognition, Azion team only) |
| `github` | GitHub | Mark |
| `global-fashion-group` | Global Fashion Group | Mark (client, Azion team only) |
| `gpa` | GPA | Mark (client, Azion team only) |
| `grafana` | Grafana | Mark |
| `graphql` | GraphQL | Mark |
| `groq` | Groq | Mark |
| `herospark` | HeroSpark | Mark (client, Azion team only) |
| `hexo` | Hexo | Mark |
| `hono` | Hono | Mark |
| `hugo` | Hugo | Mark |
| `itau` | Itaú | Mark (client, Azion team only) |
| `jekyll` | Jekyll | Mark |
| `kafka` | Kafka | Mark |
| `madeiramadeira` | MadeiraMadeira | Mark (client, Azion team only) |
| `magalu` | Magalu | Mark (client, Azion team only) |
| `netshoes` | Netshoes | Mark (client, Azion team only) |
| `nextjs` | Next.js | Mark |
| `nodejs` | Node.js | Mark |
| `nuxt` | Nuxt | Mark |
| `nzn` | NZN | Mark (client, Azion team only) |
| `openai` | OpenAI | Mark |
| `preact` | Preact | Mark |
| `prime-video` | Prime Video | Mark (client, Azion team only) |
| `qwik` | Qwik | Mark |
| `radware` | Radware | Mark (client, Azion team only) |
| `react` | React | Mark |
| `remix` | Remix | Mark |
| `renner` | Renner | Mark (client, Azion team only) |
| `rust` | Rust | Mark |
| `splunk` | Splunk | Mark |
| `sqlite` | SQLite | Mark |
| `terraform` | Terraform | Mark |
| `vite` | Vite | Mark |
| `vitepress` | VitePress | Mark |
| `vue` | Vue | Mark |
