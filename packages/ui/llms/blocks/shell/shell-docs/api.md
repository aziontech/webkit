# ShellDocs API (`shell/shell-docs`)

> The sections of [ShellDocs](../shell-docs.md) this page holds in full: Data.

## Data

The shell's data comes in through props (`ShellDocsProps`, `ShellDocsFooterColumn`, `ShellDocsFooterLink`, `ShellDocsSocial` and `ShellDocsStatus` are exported from `shell-docs.vue`): `sections`, `navigation`, `outline-groups`, `footer-columns` (each link a `{ label, href }`), `socials` and `status`. Left out, the sample docs tree, sections, outline links, footer columns, socials and status in `sample.ts` render; the app passes its own and deletes `sample.ts` and its import. The footer's language picker binds `v-model:language` and offers `languages`; the theme follows `useColorMode`, the same store as the rest of the app. Palette groups of the app (sections, recent searches) go in the `search` slot, listed before the navigation pages, and a choice there comes back as `search-select` with the item's value.

The Article, Reference, AgentSetup and AgentGuide page bodies emit `action-click` with the DOM event and the pressed control of the masthead's meta line (`copy`, `markdown`, or the `agent-setup` link). The app serves the Markdown: on `copy` it puts the page's Markdown on the clipboard and says so, on `markdown` it opens the page's `.md` address.

Every page of the tree is a `ShellDocsTopic` record (`href`, `title`, `description`, `icon`, `parent`), and `sampleTopics` lists one for every docs path the samples link to. The Topic page body renders one of them by `href`: an app routes `/docs/:page+` to it after its written pages, looks the path up in the same list, and keeps every docs link on a real page.
