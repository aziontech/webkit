---
title: "Audio Player"
description: "A compact player for one audio clip: play and pause, a seek bar between the current time and the duration, mute and volume, and, when asked for, a playback speed control, a download link and a transcript."
import: "@aziontech/ui/audio-player"
structure: monolithic
stability: ga
url: https://design.azion.run/components/audio-player
md_url: https://design.azion.run/components/audio-player.md
json_url: https://design.azion.run/components/audio-player.json
---

# Audio Player

> A compact player for one audio clip: play and pause, a seek bar between the current time and the duration, mute and volume, and, when asked for, a playback speed control, a download link and a transcript. It plays what the app hands it (a URL, an object URL or a `data:` URL built from base64 audio) on the browser's own audio element; it fetches and decodes nothing. It owns the generating, buffering and error states, so an AI reply that speaks, or a stored recording, looks the same everywhere.

- Import: `import AudioPlayer from '@aziontech/ui/audio-player'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, Generative UI
- API as JSON: [audio-player.json](audio-player.json)

## Usage

```vue
<script setup>
  import AudioPlayer from '@aziontech/ui/audio-player'
</script>

<template>
  <AudioPlayer
    src="https://example.com/audio/welcome.mp3"
    title="Welcome message"
    :duration="42"
    transcript="Welcome to Acme. Your store is live on the edge."
    :playback-rates="[1, 1.5, 2]"
    downloadable
    file-name="welcome.mp3"
  />
</template>
```

## When to use

- An AI reply that carries audio: speech generated from text, generated music or sound, an audio part of a chat message.
- A voice note or recording a person attached to a message or a ticket.
- Previewing one stored audio file in a detail pane or drawer.

## When not to use

- Video, or audio that needs a picture: use `DocFrame` (a captured clip) or `Embed` (a hosted player).
- Recording audio or a live voice conversation: use `PromptInput` and its dictate button.
- A file of any type with a type-aware fallback: use `FilePreview`.
- Background or decorative sound that the reader did not ask for: do not autoplay audio; leave it out.

## Do

- Build `src` once from the source the app has: a URL as it is, base64 audio as `data:<mimeType>;base64,<value>`, a `Blob` as an object URL (revoke it when the player unmounts).
- Pass `duration` when the generator reports it, so the time shows before the browser has read the file.
- Set `loading` while the audio is being generated, so the player holds its place in the reply instead of appearing when it is done.
- Pass the text the audio speaks as `transcript`; a reader who cannot hear it reads it instead (WCAG 1.2.1).
- Give each player a `title` when a message holds more than one, so each control group has its own name.
- Never start playback on mount; the reader presses Play.
- In a narrow column only Mute is left for the volume; the device volume covers the rest on a phone.

## Related

- `FilePreview`: the preview of a stored file of any type; an audio file can open in an `AudioPlayer` instead.
- `ChatMessage`: the message an audio reply sits in.
- `Slider`: the seek and volume controls inside this component.
- `IconButton`: the play, mute and download controls inside this component.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `src` | `string` | `''` | Audio source: a URL, an object URL or a data URL built from base64 audio. Empty disables the controls. |
| `title` | `string` | `''` | Name of the clip, shown above the controls and used as the accessible name of the control group. |
| `duration` | `number` | `undefined` | Length of the clip in seconds, shown until the browser reads it from the file. Unset shows a placeholder. |
| `transcript` | `string` | `''` | Text the audio speaks, shown in a collapsible Transcript section under the controls. Empty hides the section. |
| `playbackRates` | `number[]` | `[]` | Playback speeds the speed control cycles through, in order. Empty hides it; it starts at 1 when listed, else the first. |
| `downloadable` | `boolean` | `false` | Shows a Download link to `src`. |
| `fileName` | `string` | `''` | File name the Download link saves the audio as. Empty lets the browser pick one. |
| `loading` | `boolean` | `false` | The audio is still being generated or fetched: the play control shows a spinner and the other controls are disabled. |
| `error` | `string` | `''` | Why the audio cannot play. Set, the controls are disabled and this text replaces the time. |
| `retryable` | `boolean` | `false` | Shows Try again in the error state; pair it with a `retry` listener. |
| `disabled` | `boolean` | `false` | Disables every control and applies the disabled tokens. |
| `ariaLabel` | `string` | `''` | Accessible name of the control group when there is no `title`. Empty falls back to the catalog's Audio player. |

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `play` | `Event` | Playback started (the audio element's `play` event). |
| `pause` | `Event` | Playback paused, by the reader or because the clip reached its end (the element's `pause` event). |
| `retry` | `MouseEvent` | Try again in the error state was pressed. The button renders only when `retryable` is set; an error the audio element reported is cleared and the element loads `src` again, and the app clears or keeps `error`. |

## States

- `data-playing` is set while the audio plays; the play control shows Pause.
- `data-loading` mirrors `loading` (the audio is still being generated or fetched): the play control shows a `Spinner` (through `IconButton`'s `loading`) and is inert, every other control is disabled, the root has `aria-busy`, and the page announcer (`useAnnouncer`) says Loading audio.
- `data-buffering` is set while the browser waits for data after Play (the audio element's `waiting` until `playing`): a small `Spinner` replaces the current time, the root has `aria-busy` and the status line says Loading audio, and every control stays enabled; Play keeps its Pause name so the reader can stop a stalled clip.
- `data-error` is set when `error` is set or the audio element reports an error; the controls are disabled and the error line (`role="alert"`) replaces the time. The app's text wins; with no text the catalog's message shows. With `retryable` set a small outline Try again `Button` (`az az-refresh`) sits at the end of the error line.
- `data-disabled` mirrors `disabled`; it is also set when `src` is empty and nothing is loading.
- `data-muted` is set while the audio is muted; the mute control shows Unmute and the volume slider reads 0.
- Playback stops when the controls turn off: `loading`, `disabled`, `error`, a failed load or an emptied `src` during playback pauses the audio, and `pause` fires.
- Empty: `src` empty with `loading` false sets `data-disabled`; the times show `--:--` and the Download link is not rendered.
- Unknown duration (no `duration` and the file not read yet): the times show `--:--` and the seek bar is disabled until the browser reports the length.
- The transcript is a native `details` disclosure, closed by default, with the browser's own marker hidden and an `az-chevron-down` glyph after the label that turns over while it is open; its `open` attribute is the only open state, with no `data-state` on the root. An invisible layer (`data-slot="touch-target"`) extends the summary's hit area to 24 px tall, 44 px on a coarse pointer, clear of the seek bar above it.
- Not applicable: `readonly` and `invalid` (the player takes no value input).
- A new `src` resets the time, the playing state and the error.

## Accessibility

- The root is a `role="group"` named by `title` (`aria-labelledby`), else `ariaLabel`, else the catalog's Audio player.
- Focus stays in the player when the error state starts or ends: if the focused control goes away or is disabled, focus moves to Try again when it shows, else to Play, else to the root.
- Play is one toggle `IconButton` whose name follows its state (Play / Pause); its glyph is decorative. It is inert only under `loading`, `error`, `disabled` or an empty `src`; while buffering it stays operable.
- The seek bar is a `Slider` named Seek, from 0 to the duration in whole seconds, with a spoken `aria-valuetext` (`42 seconds of 3 minutes, 5 seconds`); it changes once a second at most.
- Mute is a toggle named Mute / Unmute; volume is a `Slider` named Volume, 0 to 100, with `aria-valuetext` from `formatNumber` (`style: 'percent'`).
- The speed control is a `Button` whose visible text is the rate (`1.5×`) and whose name is Playback speed 1.5×, so the name contains the visible text.
- Patterns (WAI-ARIA APG): Slider for seek and volume; Button with a name that follows its state for Play/Pause and Mute/Unmute; Button for speed; Link for Download; Disclosure for the transcript.
- Download is an anchor with the `download` attribute, named Download audio.
- The transcript is a native `details`/`summary` disclosure, so it opens with Enter or Space and announces its expanded state.
- Keyboard: `Tab` moves through Play, Seek, Mute, Volume, Speed, Download, Transcript; `Enter`/`Space` press the buttons; on the sliders the arrow keys step 1 second (seek) or 1 % (volume), `PageUp`/`PageDown` take larger steps, `Home`/`End` go to the start or the end.
- No autoplay (WCAG 1.4.2); the audio never starts without a press on Play.

## Right-to-left

- Icons: none mirrored; play, pause, volume and download glyphs keep their shape (media glyphs do not flip).
- Seek bar: media time does not mirror. The seek slider sits in that `dir="ltr"` row, so it fills from the left and `ArrowRight` moves forward in every direction, as Material's media progress and the browsers' own players do.
- Keyboard: the volume slider follows `Slider`'s right-to-left map (`ArrowLeft` raises it in right-to-left).
- User data: the times and the speed label are wrapped in `bdi` so `0:42` and `1.5×` keep their order; the title and the transcript are `dir="auto"`.

## Responsive

- Layout: two rows at every width. The top row holds Play, the title (it takes the free space and truncates), Mute, the volume slider, Speed and Download; the bottom row holds the current time, the seek bar and the duration, so the seek bar always has the full width of the player.
- Container queries: the root is the `audio-player` container; under `@sm` (24rem) the volume slider hides and Mute stays. The volume slider is 6rem wide.
- Narrow (≤ 640 px or a narrow container): at a 244 px content width the top row needs about 190 px (40 + 32 + 64 + 32 and the gaps) and the bottom row keeps a seek bar of at least 6rem between the two times; the title truncates with an ellipsis.
- Touch: 44 × 44 px hit areas on `pointer: coarse` through `IconButton` and `Button`, 44 px tall `Slider`s; nothing depends on hover.
- Reflow: no horizontal scroll at 320 px or at 200 % zoom; the seek bar is the part that shrinks (`min-w-0`).

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `audioPlayer.label` | `Audio player` | `ariaLabel` |
| `audioPlayer.play` | `Play` | — |
| `audioPlayer.pause` | `Pause` | — |
| `audioPlayer.seek` | `Seek` | — |
| `audioPlayer.position` | `{current} of {total}` | — |
| `audioPlayer.mute` | `Mute` | — |
| `audioPlayer.unmute` | `Unmute` | — |
| `audioPlayer.volume` | `Volume` | — |
| `audioPlayer.rate` | `{rate}×` | — |
| `audioPlayer.speed` | `Playback speed {rate}` | — |
| `audioPlayer.download` | `Download audio` | — |
| `audioPlayer.downloadTitle` | `Download {title}` | — |
| `audioPlayer.loading` | `Loading audio` | — |
| `audioPlayer.error` | `The audio could not play.` | `error` |
| `audioPlayer.transcript` | `Transcript` | — |
| `audioPlayer.retry` | `Try again` | — |

- Formatting: `formatNumber` (`Intl.NumberFormat`, the `ConfigProvider` locale) for the shown time, `m:ss` under an hour and `h:mm:ss` from an hour on, and for the rate inside `audioPlayer.rate` (a locale can move the sign: `×1,5`). The spoken `aria-valuetext` uses `formatNumber` with `style: 'unit'` (`hour`, `minute`, `second`, long) joined by `formatList` (`type: 'unit'`). An unknown duration shows `--:--`; the seek bar is disabled then, so it announces nothing. `audioPlayer.downloadTitle` names the link when `title` is set (the title fills `{title}`), so two players in one message have distinct link names.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

A spoken reply, such as an assistant's summary, with its title, duration and transcript.

File: `examples/audio-player/default.vue`

### States

#### Loading

While the speech is still being generated: Play shows a spinner and the other controls wait.

File: `examples/audio-player/loading.vue`

#### Error

When the audio cannot play: the app's message replaces the time, the controls are disabled and Try again sits at the end of the line.

File: `examples/audio-player/error.vue`

#### Disabled

When the clip cannot be played yet: every control is disabled.

File: `examples/audio-player/disabled.vue`

### Behavior

#### Playback rates

For a long clip a listener may want to speed up: the speed control cycles through `playback-rates`.

File: `examples/audio-player/playback-rates.vue`

#### Downloadable

When a listener may keep the clip: `downloadable` adds a Download link that saves as `file-name`.

File: `examples/audio-player/downloadable.vue`
