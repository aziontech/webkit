---
title: "Article Body Section"
description: "The reading page of an article."
import: "@aziontech/ui/article-body-section"
structure: monolithic
stability: ga
url: https://design.azion.run/components/article-body-section
md_url: https://design.azion.run/components/article-body-section.md
json_url: https://design.azion.run/components/article-body-section.json
---

# Article Body Section

> The reading page of an article. A brand banner sits over a three-column grid: the share, community and copy-page rail on the left; the breadcrumb, headline, byline and prose down the middle at a reading measure; and the "On this page" outline on the right. Both rails stick under the header from `lg`; below it the column stands alone with the outline folded into an "On this page" disclosure over the prose and the share, community and copy-page groups after it.

- Import: `import ArticleBodySection from '@aziontech/ui/article-body-section'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, site pages (page JSON)
- API as JSON: [article-body-section.json](article-body-section.json)

The section opens the page itself, so it carries its own `container` instead of sitting in the page column. The prose arrives as markdown: `##` / `###` headings (each with an id slugged from its text, feeding the outline), fenced code blocks, `-` and numbered lists and paragraphs, with inline links, `**strong**`, `*emphasis*`, `` `code` `` and maths (`$…$` inline, a `$$` block centred; KaTeX, lazy) inside paragraphs and list items. The outline follows the reader: the heading last scrolled past is active, and choosing an entry scrolls to it (smoothly unless reduced motion is set) and writes its hash to the address. The byline can carry the writers' names and their photos as overlapping avatars. It is a page section: the site places it from a `{ _id: 'article-body-section', props }` entry and binds `props` straight onto it, and it composes `container`, `module`, `registration-frame`, `breadcrumb`, `hero-title`, `divider`, `doc-prose`, `tooltip`, `icon-button`, `split-button`, `avatar` and `doc-table-of-contents`; copying to the clipboard is local behaviour, confirmed by a toast.

## Usage

```vue
<script setup>
  import ArticleBodySection from '@aziontech/ui/article-body-section'
</script>

<template>
  <ArticleBodySection
    eyebrow="Blog"
    banner="/media/blog/banner.svg"
    body="## Challenge&#10;&#10;Magalu is the most innovative retail company in LATAM."
    :article="{
      title: 'Magalu Ensures High Availability at Scale with Azion',
      description: 'Explore how Magalu enhances cybersecurity with Azion.',
      date: 'FEB 4, 2022',
      readTime: '5 min read',
      href: 'https://www.azion.com/en/success-case/magalu/'
    }"
    :trail="[
      { label: 'Success cases', href: '/success-cases' },
      { label: 'Magalu Ensures High Availability at Scale with Azion', active: true }
    ]"
    :share="{
      title: 'Share this article',
      copyLink: 'Copy link',
      shareX: 'Share on X',
      shareLinkedIn: 'Share on LinkedIn'
    }"
  />
</template>
```

## When to use

- To open every blog post and every success story page.

## When not to use

- For a list of articles: use `article-index-section`.
- For a closing row of related articles: use `article-cards-section`.

## Do

- Write the body as plain blocks: headings, paragraphs and `-` lists separated by blank lines; links, `**strong**`, `*emphasis*`, `` `code` `` and `$maths$` render inside paragraphs and list items.
- Mark the last breadcrumb entry `active` (it renders `aria-current="page"`).

## Related

- [doc-prose](doc-prose.md): the reading-measure typography the body renders in.
- [doc-table-of-contents](doc-table-of-contents.md): the outline rail fed by the body's headings.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `eyebrow` | `string` | `''` | Eyebrow above the headline. |
| `article` | `ArticleBodySectionArticle` |  | **Required.** The piece being read: its `title` (the page h1), `description`, `date`, `readTime`, canonical `href`, and optionally `author` (the writers' names) and `authors` (each a `name` and an `avatar` photo URL). |
| `trail` | `BreadcrumbItemData[]` | `[]` | The breadcrumb over the headline, each a `label` and an `href`, the last one marked `active`. |
| `body` | `string` | `''` | The article as markdown; its `##` and `###` headings feed the outline. |
| `banner` | `string` | `''` | URL of the image over the masthead; the banner frame is omitted when empty. |
| `share` | `ArticleBodySectionShare` | `undefined` | Labels of the share group: its `title`, `copyLink`, `shareX` and `shareLinkedIn`, optional `copyFeed` with the `feed` URL it copies, and optional toast messages `copiedLink`, `copiedFeed` and `copiedPage`; the group is omitted when absent. |
| `community` | `ArticleBodySectionCommunity` | `undefined` | The community group: a `title` and `links`, each a `label`, an `href` and an `icon`; omitted when absent. |
| `copyPage` | `ArticleBodySectionCopyPage` | `undefined` | The copy-page split button: its `label` and a `menu` of entries, each a `value`, a `label` and an `icon`; omitted when absent. |
| `assistants` | `Record<string, string>` | `{}` | URL templates of the assistants the copy-page menu opens, keyed by menu `value`; `{prompt}` in a template is replaced by the encoded prompt to read the article. |
| `anchor` | `string` | `''` | In-page id set on the band so a hash link can target it. |

## States

- Visual states: `default`, `hover` and `focus-visible` on every link and button
- The outline lists the body's headings; it is omitted when the body has none
- Heading ids are unique and Unicode-safe: the slug folds Latin accents (`Configuração` → `configuracao`) and keeps the letters, digits and combining marks of any other script, a repeated heading gains `-2`, `-3`…, and a heading with no letter or digit (an emoji) falls back to `section-<n>`
- Scroll-spy: the first heading is active on the server and on load; after mount the active heading is the last one whose top has scrolled above the header line (120 px), updated on scroll; choosing an outline entry scrolls its heading into view (`smooth`, or instant under reduced motion), moves keyboard focus to the heading, makes it active and replaces the address hash, keeping the router's history state
- The left rail renders only the groups that are set, and is omitted when none is
- Copying: the copy-link button and the `link` menu entry copy the current page URL (`article.href` when there is none); the copy-feed button (when `share.copyFeed` and `share.feed` are set) copies `share.feed`; the split button's main action copies the page as markdown (headline, deck, body); each success raises a success toast (`share.copiedLink` / `copiedFeed` / `copiedPage`, or the locale default), and a failed clipboard write raises an error toast. Toasts render where the page mounts a `Toaster`
- Copy-page menu: the `link` entry copies the URL; the `markdown` entry opens the page as UTF-8 plain-text markdown in a new tab; an entry whose `value` is a key of `assistants` opens that template in a new tab with `{prompt}` replaced by the encoded prompt `Read <article.href> so I can ask questions about it.`
- An assistant template that resolves to an unsafe URL (`javascript:`, `data:`, any non-web scheme, `//host`) opens nothing.
- Byline: with `authors`, overlapping large avatars (photo, or initials without one) lead the byline; with `author`, the names sit above the date and read time
- Prose: fenced code blocks render as `pre`/`code`, with any info string after the fence (its first word is the language); numbered lists as `ol`, counting from the number the list starts at, so a list split by a code block goes on; blank lines between items keep one list; an asterisk beside a space stays an asterisk; a full `http` link opens in a new tab
- New tabs: a full `http(s)` link in the prose or the community group opens a new tab with `rel="noopener noreferrer"` and the locale's `common.newTab` words; a path, `#hash` or `mailto:` community link stays in the tab
- The eyebrow is plain text with no `//` prefix: that prefix belongs to the hero and the pricing sections only.

## Accessibility

- Feedback: copy results are announced by the `Toaster`'s live region; the outline's active entry carries `aria-current` (owned by `doc-table-of-contents`).
- Keyboard map: `Tab` moves through the breadcrumb, the rails and the prose links; the split button owns its menu keyboard map.
- ARIA: the root is a plain `div` so the page keeps its own landmarks; the headline is the page `h1` (from `hero-title`); the prose is an `article`; the two rails are `aside` landmarks (below `lg` the outline is a native `details`/`summary` disclosure whose summary is the outline's title), the left one named by the share title, the right one by the outline's own navigation; the share and community groups are named `section`s; icon-only share buttons are named by their labels and carry a tooltip; the banner is decorative (`aria-hidden`, `alt=""`); heading ids are slugged from their text.
- Unsafe `href` (`javascript:`, `data:`, any non-web scheme, `//host`): shows the link label as plain text.

## Right-to-left

- Icons: share and copy glyphs and brand marks do not mirror.
- Keyboard: unchanged; the split button owns its menu map.
- User data: code blocks keep `dir="ltr"`.

## Responsive

- Container queries: none; from `lg` the grid has three columns with sticky rails.
- Narrow (< `lg`): the column stands alone; the outline is a closed `details` disclosure ("On this page") between the byline and the prose, and the share rail follows the prose under a divider, so no control is dropped; code blocks scroll sideways inside themselves.
- Phone (< `sm`): when the trail holds a linked crumb before the active one, the breadcrumb gives way to one back link to that parent crumb (a leading `az-chevron-left`, 40 px tall, answering across 44 × 44 px on a coarse pointer, `data-testid` `${testId}__back`); the headline under it names the page.
- Touch: owned by `icon-button` and `split-button`; the community links are 44 px tall rows on a coarse pointer (`--height-touch`).
- Reflow: no horizontal page scroll at 320 px; only a code block scrolls.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `articleBodySection.linkCopied` | `Link copied` | `share.copiedLink` |
| `articleBodySection.copiedFeed` | `Feed link copied` | `share.copiedFeed` |
| `articleBodySection.copiedPage` | `Page copied as markdown` | `share.copiedPage` |
| `articleBodySection.copyFailed` | `Could not copy` | — |
| `articleBodySection.copyFailedHint` | `Your browser blocked clipboard access.` | — |
| `articleBodySection.assistantPrompt` | `Read {url} so I can ask questions about it.` | — |

- Every other string (labels, trail, the article) arrives through props.
- Formatting: none; the date and read time arrive pre-formatted.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use the band for the body of an article page, here the Magalu success story. The headings of the `body` markdown feed the outline; drop `share`, `community` and `copyPage` and the left rail goes away. Azion UI ships no editorial media, so the banner here is the neutral `@aziontech/ui/assets/placeholder-image.svg`; pass your own image URLs.

File: `examples/article-body-section/default.vue`
