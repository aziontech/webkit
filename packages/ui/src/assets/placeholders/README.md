# Placeholders

Azion UI ships brand media — client and partner logos, compliance badges, illustrations, the two
client story photographs — because a section draws them the same way on every site. It does
**not** ship editorial media: office and team photos, blog covers, article banners, product
screenshots and screen recordings. Those are the consumer's content, change with every page, and
would put megabytes in every install.

The components already take that media as data (`PhotoMarqueeSection` `photos[].src`, `ArticleCardsSection` and
`ArticleHighlightSection` `items[].image`, `ArticleBodySection` `banner`, `DocFrame` `src`). So an example still
runs as pasted, it passes a neutral stand-in from this folder:

```
placeholder-image.svg   any photo, cover, banner or screenshot
avatar-portrait.svg     any profile picture (a fictional head-and-shoulders silhouette)
placeholder-clip.webm   any screen recording (2 s, loops)
placeholder-audio.webm  any voice note, podcast or audio answer (2 s)
placeholder-avatar-1.jpg … placeholder-avatar-10.jpg  a person's photo in an Avatar (128 px)
```

- `placeholder-image.svg` is 3:2 by default and fills any box: `object-cover` crops it, a
  `h-auto` frame takes its ratio. Its translucent grey reads on both themes.
- `avatar-portrait.svg` is square and reads as a picture from 24px to 48px on both themes. It is
  a silhouette, never a real person, so `Avatar` examples show an image without a sample face.
- `placeholder-clip.webm` is a dark frame with a play mark and a progress bar, 10 KB. It is a video
  with no sound track, so never pass it to an audio element: Firefox refuses it there.
- `placeholder-audio.webm` is a soft three-note chime, Opus in WebM, 9 KB. It plays in every
  engine, so `AudioPlayer` examples use it.
- The avatar photos are stock portraits from pravatar.cc, copied into the package so nothing loads from a third party. Women are 1, 5 and 7; men 2, 3, 4, 6, 8, 9 and 10; Jane Doe is always 1, the sign-in account (John Smith) 9 and the console account (Daniel Park) 10. A block puts them in its `sample.ts` (`avatar: janeDoeAvatar`), never in a part, so an app that feeds its own people shows their photos or their initials.
- Import them like any asset (`import placeholderImage from '@aziontech/ui/assets/placeholder-image.svg'`)
  and replace them with the app's own media. A list that keys on the URL (`PhotoMarqueeSection`) needs a
  distinct URL per item: append a fragment (`placeholderImage + '#office-desks'`).

Never point an example, block or consumer screen at `/marketing-components/…` or `/media/…`: only
azion.com and the Azion UI docs site served those paths. The lint rule
`azion-ui/no-root-relative-asset` flags them and names the import when
`../site-assets.json` maps the URL to a shipped file.
