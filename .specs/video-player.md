---
name: video-player
category: content
structure: monolithic
status: implemented
spec_version: 7
template: 2
checksum: 830e967b7b6fff03a29da21fe64d364fbe11f908ee0fb59d99a5a317a386ead4
created: 2026-11-19
last_updated: 2026-12-28
---

# VideoPlayer — Component Spec

## Purpose

A native video player with play and pause, seek with time, mute and volume, captions and full screen. It also shows the states of a generated video before it plays: generating (with an optional percentage) and error. It plays the URL the app hands it (https, `blob:` or `data:`) and fetches nothing.

## When to use

- A generated or attached video in a chat message or artifact, from generating to playing.
- A recorded clip in an app screen.

## When NOT to use

- A third-party player page (YouTube, Vimeo): use `embed`.
- A docs clip: use `doc-frame`.
- A stored file of any type: use `file-preview`.

## Related

- `embed`: third-party players.
- `file-preview`: stored files of any type.

## Best practices

- Give a `poster` and an `aria-label`.
- Mark the caption track in the page's language as `default`.
- Pass `progress` only when the generator reports one.

## Usage

```vue
<script setup>
  import VideoPlayer from '@aziontech/ui/video-player'
</script>

<template>
  <VideoPlayer
    src="https://example.com/media/launch-recap.mp4"
    mime-type="video/mp4"
    poster="https://example.com/media/launch-recap.jpg"
    aria-label="Launch recap"
    :captions="[
      { src: 'https://example.com/media/launch-recap.en.vtt', srclang: 'en', label: 'English', default: true }
    ]"
  />
</template>
```

## Props

| Prop        | Type                                             | Default     | Required | JSDoc                                                                |
| ----------- | ------------------------------------------------ | ----------- | -------- | -------------------------------------------------------------------- |
| `src`       | `string`                                         | `''`        | false    | URL of the video: https, blob or data.                               |
| `mimeType`  | `string`                                         | `''`        | false    | Media type, such as video/mp4.                                       |
| `poster`    | `string`                                         | `''`        | false    | Still image shown before play.                                       |
| `captions`  | `VideoPlayerCaption[]`                           | `[]`        | false    | WebVTT caption tracks.                                               |
| `status`    | `'pending' \| 'running' \| 'success' \| 'error'` | `'success'` | false    | Generation status; success plays.                                    |
| `progress`  | `number`                                         | undefined   | false    | Percent done while generating; unset is indeterminate.               |
| `error`     | `string`                                         | `''`        | false    | Message of the error state, shown under its title.                   |
| `retryable` | `boolean`                                        | `false`     | false    | Shows Try again in the error state; pair it with a `retry` listener. |
| `ariaLabel` | `string`                                         | `''`        | false    | Accessible name; empty reads Video.                                  |

`VideoPlayerCaption` is `{ src: string; srclang: string; label: string; default?: boolean }`. `VideoPlayerStatus` is declared as `'pending' | 'running' | 'success' | 'error'`, a subset of the shared status set. Both are exported.

## Events

| Event   | Payload      | Notes                                                                                                                                                                                                                              |
| ------- | ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `retry` | `MouseEvent` | Try again in the error state was pressed. The button renders only when `retryable` is set; a file that failed to load is loaded again, and the app sets `status` back to `pending` or `running` when it generates the video again. |

## Slots

| _none_ | — | — |

## States

- `data-status` mirrors `status`; a file that fails to load, or no `src`, shows `error`.
- `pending` / `running`: `Skeleton`, a message the page announcer (`useAnnouncer`) speaks on each step, `Progress` and the percentage; no controls.
- `error`: a danger `EmptyState` (`severity="danger"`, so it is announced as an alert) titled with the localized `videoPlayer.error`, with the `error` message as its description; no playback controls. With `retryable` set it shows a Try again `Button` (`az az-refresh`, secondary, small) under the message, like the error states of Timeline and ListState.
- `success`: the video and its controls; `data-paused`, `data-muted`. The mute, the volume and the captions the reader set carry over when the video is generated or loaded again; the time starts at zero. The media logic lives in `composables/use-video-media.ts`, which also reads the state of a server-rendered video that loaded or failed before hydration.

## Motion & Animations

| Trigger                | Animation / Transition                    | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback                   |
| ---------------------- | ----------------------------------------- | ------------------------------------------------------ | ----------------------------------------- |
| generating placeholder | `Skeleton` (its own shimmer)              | semantic, owned by `Skeleton`                          | `Skeleton`'s `motion-reduce:animate-none` |
| indeterminate bar      | `Progress` (its own indeterminate motion) | semantic, owned by `Progress`                          | `Progress`'s own reduced-motion fallback  |

The video never plays on its own: there is no autoplay, so nothing moves until the reader presses Play.

## Tokens

| Region           | Token (TOKENS.md)                                                          |
| ---------------- | -------------------------------------------------------------------------- |
| frame            | `var(--bg-surface)`, `var(--border-default)`                               |
| video backdrop   | `var(--bg-canvas)`                                                         |
| shape            | `var(--shape-card)`                                                        |
| controls gap     | `var(--spacing-2xs)`, `var(--spacing-xs)`                                  |
| time             | `.text-label-sm`, `var(--text-muted)`, `var(--spacing-2xs)` inline padding |
| generating label | `.text-body-md`, `var(--text-default)`                                     |
| percentage       | `.text-label-sm`, `var(--text-muted)`                                      |
| ring             | `var(--ring-color)`                                                        |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- `role="group"` named by `ariaLabel` (or Video). Native buttons and range inputs, each labelled; the seek bar reads like 1:05 of 3:20.
- Keyboard: `Tab`, `Enter` / `Space`, arrows (seek 1 s, volume 5), `Home` / `End`; `Esc` leaves full screen.
- No autoplay; every step into `pending` or `running` is announced, and so is a generated video that is ready (`videoPlayer.ready`). A status change never moves focus, except when it removes the control that holds it (Try again, Play): focus then goes to the player. Buttons 40 px and bars 24 px across (both 44 px on a coarse pointer).

## Internationalization

| Key                           | English source             | Override prop |
| ----------------------------- | -------------------------- | ------------- |
| `videoPlayer.label`           | `Video`                    | `ariaLabel`   |
| `videoPlayer.play`            | `Play`                     | —             |
| `videoPlayer.pause`           | `Pause`                    | —             |
| `videoPlayer.seek`            | `Seek`                     | —             |
| `videoPlayer.seekValue`       | `{current} of {duration}`  | —             |
| `videoPlayer.mute`            | `Mute`                     | —             |
| `videoPlayer.volume`          | `Volume`                   | —             |
| `videoPlayer.captions`        | `Captions (CC)`            | —             |
| `videoPlayer.enterFullscreen` | `Enter full screen`        | —             |
| `videoPlayer.exitFullscreen`  | `Exit full screen`         | —             |
| `videoPlayer.pending`         | `Waiting to generate`      | —             |
| `videoPlayer.running`         | `Generating video`         | —             |
| `videoPlayer.ready`           | `Video ready`              | —             |
| `videoPlayer.error`           | `The video could not load` | `error`       |
| `videoPlayer.retry`           | `Try again`                | —             |

- Formatting: the percentage goes through `formatNumber` with `style: 'percent'` and the `ConfigProvider` locale (so `42 %` or `%42` where a locale writes it so); the time digits through `formatNumber`, reading `m:ss` (`h:mm:ss` from one hour).

## Right-to-left

- Layout: logical utilities only (`gap`, `ps-`/`pe-`, `text-start`); the controls bar mirrors, so Play sits at the start edge.
- Icons: none mirrored (play, pause, volume and full screen glyphs are not directional).
- Seek bar: media time does not mirror. The seek slider sits in a `dir="ltr"` box, so it fills from the left and `ArrowRight` moves forward in every direction, as Material's media progress and the browsers' own players do.
- Keyboard: the volume bar fills from the start edge; `Slider` maps `ArrowLeft` to louder under right-to-left.
- User data: the time is wrapped in `dir="ltr"` so `1:05 / 3:20` keeps its order (the `/` is punctuation, the same in every shipped locale; screen readers get `videoPlayer.seekValue` instead, and the visible time is `aria-hidden`); caption text follows the track's own language.

## Responsive

- Container queries: the root is a container; below `@md` the volume bar is hidden (Mute stays) and the seek bar takes its own full-width row above the buttons, so the buttons never wrap; from `@md` the seek bar sits between the time and Mute and takes the remaining width.
- Narrow (≤ 640 px or a narrow chat bubble): the frame keeps a 16:9 ratio and scales down; the seek bar sits on its own row and every button stays on one row below it (play and time at the start, mute, captions and full screen at the end).
- Touch: the buttons take a 44 px hit area and the two bars (`Slider`) are 44 px tall under `pointer: coarse`; no hover-only affordance (the controls are always visible under the video).
- Reflow: no horizontal scroll at 320 px or at 200 % zoom; the controls bar wraps (`flex-wrap`), putting the seek bar on its own full-width row when the row runs out of room, and the time text does not wrap inside itself (`whitespace-nowrap`). Mute carries `ms-auto`, so when Mute, Captions and full screen wrap to a second row (a 320 px column) they sit together at the inline end instead of scattering from the start.

## Performance

- Bundle budget: the `video-player` entry in `.size-limit.json` (`Slider`, `IconButton`, `Button`, `Progress`, `Skeleton` and `EmptyState` included); no `cn` (tailwind-merge), the root merges the consumer class through `$attrs`.
- Runtime budget: time updates follow the media element's `timeupdate` event (about 4 per second); no animation frame loop.
- Heavy parts: none; `preload="metadata"` loads only the header until Play.

## Examples

The component has no `variant` or `size`; its axis is `status`, so each status has its own example.

- Default: `status="success"`, a ready video with a poster and an English caption track.
- Pending: `status="pending"`, waiting to generate.
- Running: `status="running"` with a percentage.
- Error: `status="error"` with the app's message and Try again.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
