# Logos, badges and media

Where a logo, a badge, a photo or a clip comes from. For illustration, diagram and icon names, read
[Find a component](find-a-component.md).

## Logos and badges

Logos, compliance badges and illustrations ship in the package: import the file and pass the URL
(`import magalu from '@aziontech/ui/assets/magalu-extended-color.svg'`, then
`logo: magalu`). Names follow `<brand>-<extended|symbol>-<color|mono|reversed>` (`extended` is the
wordmark, `symbol` the mark; `color` for light surfaces, `reversed` for dark ones, `mono` in one
ink); `catalog.json` lists every file under `imports` with `"kind": "asset"`. A client wall
(`ClientQuotesSection`, `LogoWall`) on the dark site shows each brand in colour: `-extended-color` where it
reads on black (GPA, Zoop, HeroSpark, Magalu), `-extended-reversed` where the colour logo has dark
lettering (Axur, Contabilizei, Dafiti, Global Fashion Group); a one-ink registry `mark` only for a client with no
logo file.

## Photos, clips and audio

Photos, covers,
banners, clips and audio are your content: pass URLs your app serves, or
`@aziontech/ui/assets/placeholder-image.svg` / `placeholder-clip.webm` / `placeholder-audio.webm`
(audio only; the clip has no sound track) until you have them.
Never copy a root-relative `/marketing-components/…` or `/media/…` URL from azion.com or the docs
site: your app does not serve it (lint `azion-ui/no-root-relative-asset`).
