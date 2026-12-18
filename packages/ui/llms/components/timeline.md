# Timeline

> Use Timeline for the history of one record: a vertical list of dated events joined by a line, newest or oldest first, such as the activity of a ticket (status changed, assigned, SLA breached, merged), the audit trail of one resource or the deployment history of an application. Each event is a `Timeline.Item`: a marker (a dot or an icon in its severity's `-mark` colour, or any small component the app puts in its `marker` slot), a title that says what happened, an optional description, who did it, when it happened (a `Timestamp`) and any content the app adds under it (a quoted comment, a diff summary, a link). `Timeline.Group` gathers the events of one day (or any period) under a label. It is read-only and has no current position: unlike `Stepper` it does not move anyone through steps, unlike `Trace` it does not place spans on a clock, and unlike `LogViewer` it does not stream lines.

- Import: `import TimelineRoot from '@aziontech/ui/timeline-root'`
- Compound import (dot notation, not tree-shakeable): `import Timeline from '@aziontech/ui/timeline'`
- Category: content · Surface: app · Structure: composition
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- API as JSON: [timeline.json](timeline.json)

## When to use

- Show the activity history of one ticket, order or incident: who changed the status, who it was assigned to, when an SLA was breached, when it was merged or closed.
- Show the audit trail of one resource on its detail page: created, settings changed, key rotated, deleted.
- Show the deployment or version history of one application, each deploy with its outcome and who started it.
- Group a long history by day ("Today", "November 21, 2026") so a reader finds when something happened.

## Do

- The title says what happened in plain words, past tense, with the changed value ("Status changed to Solved", "Assigned to Sam Lee"). Colour and icon only reinforce it; a reader who cannot see them still knows what happened.
- Pick the severity from what the event means for the reader: `danger` for a breach or a failed deploy, `warning` for something that needs attention soon, `success` for a resolved or merged event, `info` for a notable but neutral change, `neutral` (the default) for routine changes. Most events are `neutral`, so the few coloured ones stand out.
- Keep one order per timeline (newest first for activity people check often, oldest first for a history read as a story) and say which in the surrounding heading or copy when it is not obvious.
- Use `Timeline.Group` for histories longer than a screen; format its `label` in the app with `useLocale` (a date, "Today", "Yesterday").
- Put long content (a full comment, a diff) in the default slot, short and quoted; link to the full record rather than rendering it all.
- `size="small"` is for a side panel or a drawer; the page body uses `medium`.
- When the history is empty, keep rendering the timeline: it shows its own empty state. Set `emptyTitle` and `emptyDescription` to say what will appear ("No activity on this ticket yet").
- When the history fails to load, pass the message in `error` and listen to `retry`; never leave a failed load looking empty.

## Don’t

- A searchable, sortable log of many records or a whole account (filter by user, export as CSV): use `data-table` (the `account/account-activity-history` block).
- Moving the reader through the ordered steps of a task, with a current step: use `stepper`.
- The timed spans of one request or invocation: use `trace`.
- Streaming build or runtime log lines with levels: use `log-viewer` (`log-viewer-steps` for known steps).
- The state of a service across many periods at a glance (uptime): use `tracker`.
- The current state of one resource: use `status-indicator`.
- The messages of an AI conversation: use `chat-message`; a timeline lists events about a record, not the messages themselves.
- An agent's progress while it works: use `agent-activity`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [timestamp](timestamp.md): every item's `time` renders through it, so the reader can open the exact UTC and local value and copy it.
- [status-indicator](status-indicator.md): the current state of the record, usually in the detail header above its timeline.
- [outcome-icon](outcome-icon.md): a small outcome mark the app can put in an item's `marker` slot when an event is a finished run.
- [avatar](avatar.md): the actor's picture, in an item's `marker` slot, when the people matter more than the event type.
- [stepper](stepper.md): the look-alike: a vertical rail of dots too, but for steps the reader moves through.
- [list-state](list-state.md): the shared part that draws the timeline's loading, failed and empty states and announces them.
- [empty-state](empty-state.md): what `ListState` shows when the timeline has no events, and, with `severity="danger"`, when its history failed to load.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `size` | `'small' \| 'medium'` | `'medium'` | false | Density of every item: `small` for a side panel or drawer, `medium` for a page body. |
| `timeFormat` | `'relative' \| 'local' \| 'utc'` | `'local'` | false | How every item's `time` reads, passed to `Timestamp` as its `format`; inside a `Timeline.Group`, `local` reads as Timestamp's `time` (hour and minute only), because the group label carries the date. |
| `loading` | `boolean` | `false` | false | Renders `loadingCount` placeholder items in place of the slot while the history loads; sets `aria-busy`. |
| `loadingCount` | `number` | `3` | false | How many placeholder items `loading` draws (at least one); match the usual first page so the loaded list does not grow when it arrives. |
| `loadingLabel` | `string` | `''` | false | What a screen reader hears while loading. Empty uses the locale catalog (`Loading activity`). |
| `ariaLabel` | `string` | `''` | false | Accessible name of the list. Empty uses the locale catalog (`Activity`). |
| `emptyTitle` | `string` | `''` | false | Title shown when the slot renders no item. Empty uses the locale catalog (`No activity yet`). |
| `emptyDescription` | `string` | `''` | false | Description under the empty title. Empty uses the locale catalog. |
| `error` | `string` | `''` | false | Message of a load that failed. When set, a danger state with this message replaces the items, never the empty state. |
| `headingLevel` | `TimelineHeadingLevel` | `2` | false | Heading level of the empty and failed state titles: 2 under the page heading, 3 inside a section or card with its own h2. |

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `retry` | `(event: MouseEvent)` |  |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | `Timeline.Item` children, or `Timeline.Group` children, in display order. Hidden while `loading` or `error`. |

## Sub-component imports

- `@aziontech/ui/timeline-item`
- `@aziontech/ui/timeline-group`

## Sub-components

The root ships a **compound API**: `index.ts` attaches `Item` and `Group` to the root so `<Timeline.Item>` and `<Timeline.Group>` resolve from one import. The timeline has no open/closed state, so there is no `Trigger` / `Content`; `Item` and `Group` are the closed-list part words for what the parts are. The root provides a read-only context (`injection-key.ts`, `TimelineInjectionKey = Symbol('Timeline')`) holding `size`, `timeFormat` and `registerItem`; `composables/use-timeline-context.ts` exports `useTimelineContext` and the `TimelineContext` type (`CODE_QUALITY.md` § 3.5) and throws a clear error outside `<Timeline>`. Each `Timeline.Item` counts itself through `registerItem` while it is mounted, so the root knows how many events it shows (the `count` it gives `ListState`) without reading its slot; the line under the last item is hidden by CSS (`:last-child`), and the state item is placed first and, once a load ends without failing, shows only while it is the only child (`:only-child`), so a server render, where no item has counted itself yet, never shows the empty state beside items.

Markup: the root is an `<ol>`. An Item is an `<li>`. A Group is an `<li>` holding its label and a nested `<ol>` of Items, named by that label (`aria-labelledby`).

- `timeline-item/timeline-item.vue`: one event: `<li data-slot="timeline-item">` > the marker column (`data-slot="timeline-marker"`, `aria-hidden="true"`, then the connector line `data-slot="timeline-connector"` running down to the next item) and the content column (title, then a meta line with the actor and the `Timestamp`, then the description, then the default slot in `data-slot="timeline-body"`).
  - Props:

    | Prop          | Type                                                        | Default     | Required | JSDoc                                                                                                                              |
    | ------------- | ----------------------------------------------------------- | ----------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------- |
    | `title`       | `string`                                                    | `''`        | false    | What happened, in plain words ("Status changed to Solved").                                                                        |
    | `description` | `string`                                                    | `''`        | false    | One or two lines of detail under the title.                                                                                        |
    | `actor`       | `string`                                                    | `''`        | false    | Who did it (a person, a team or a system); shown before the time.                                                                  |
    | `time`        | `string \| number \| Date`                                  | `undefined` | false    | When it happened, rendered by `Timestamp` in the root's `timeFormat`; a `Date`, an epoch or an ISO string. Absent renders no time. |
    | `severity`    | `'neutral' \| 'info' \| 'success' \| 'warning' \| 'danger'` | `'neutral'` | false    | What the event means for the reader; colours the marker with its `-mark` token.                                                    |
    | `icon`        | `string`                                                    | `''`        | false    | Icon class (`az az-clock`) drawn as the marker instead of the dot.                                                                 |

  - Events: _none_.
  - Slots: `default`: content under the description (a quoted comment, a link, a small key-value list); `marker`: replaces the dot or icon (an `Avatar`, an `OutcomeIcon`), sized by the app to the marker box; `title`: replaces the `title` text, for a title that links to the record (a `Link` with `inline`), keeping its place before the meta.
  - Marker precedence: the `marker` slot, then `icon`, then the dot.
  - `data-testid` fallback `timeline-item`; inner `${testId}__title`, `${testId}__marker`. A consumer `data-testid` wins.
- `timeline-group/timeline-group.vue`: the events of one period: `<li data-slot="timeline-group">` > the label (`data-slot="timeline-group-label"`, with an id from `useId()`) and an `<ol aria-labelledby="<that id>">` holding the Items. It provides `TimelineGroupInjectionKey` (`Symbol('TimelineGroup')`, `{ grouped: true }`, in `injection-key.ts`); an Item reads it with the default `{ grouped: false }` and, when the root's `timeFormat` is `local`, renders its `Timestamp` with `format="time"` (the day is in the group label; the panel still lists the full date).
  - Props:

    | Prop    | Type     | Default | Required | JSDoc                                                                     |
    | ------- | -------- | ------- | -------- | ------------------------------------------------------------------------- |
    | `label` | `string` | `''`    | false    | The period's header ("Today", "November 21, 2026"), formatted by the app. |

  - Events: _none_.
  - Slots: `default`: the `Timeline.Item` children of this period.
  - The line joins the items of one group; a group's label starts a new run of the line.
  - `data-testid` fallback `timeline-group`; inner `${testId}__label`. A consumer `data-testid` wins.

Resulting layout:

```
packages/ui/src/components/content/timeline/
├── timeline.vue
├── timeline.test.ts
├── index.ts
├── injection-key.ts
├── composables/
│   └── use-timeline-context.ts
├── timeline-item/
│   └── timeline-item.vue
└── timeline-group/
    └── timeline-group.vue
```

Exports (flat; run `pnpm --filter @aziontech/ui build:exports` after adding them):

```jsonc
"./timeline": "./src/components/content/timeline/index.ts",
"./timeline-root": "./src/components/content/timeline/timeline.vue",
"./timeline-item": "./src/components/content/timeline/timeline-item/timeline-item.vue",
"./timeline-group": "./src/components/content/timeline/timeline-group/timeline-group.vue"
```

The same change rewrites the `timeline` entry of `packages/ui/src/cli/migrations/v6.json` (`legacy.manual`) to "PrimeVue Timeline; use Timeline with Timeline.Item and Timeline.Group (different API)", so `azion-ui migrate` points v3 apps at the new export.

`./timeline` and `./timeline-root` export `TimelineProps`, `TimelineSize`, `TimelineTimeFormat`, `TimelineHeadingLevel` (`1` to `6`); `./timeline-item` exports `TimelineItemProps` and `TimelineItemSeverity` (derived from `Severity`); `./timeline-group` exports `TimelineGroupProps`; `./timeline` also exports `useTimelineContext` and `TimelineContext`.

## States

- Visual states: `default`, `loading`, `empty`, `error`. No hover, focus, selection or disabled state of its own: only the `Timestamp` and slotted content are interactive. No `readonly` or `invalid` state either: it is display-only, with no field and no validation.
- `data-size` on the root mirrors `size`; items read it from the context and carry their own `data-size`.
- `data-loading` on the root mirrors `loading`, `data-error` mirrors `error` while not loading; `aria-busy="true"` while loading. The loading, failed and empty states render in one `<li>` placed before the slot (`data-slot="timeline-state"`), holding a `ListState` at `size="medium"`. The placeholders fill its `loading` slot: `loadingCount` `aria-hidden` rows drawn like an item, a circle `Skeleton` in the marker box with the connector line under it (hidden on the last placeholder), a header row of the item's height with a short title bar and a meta bar, and a description bar, with the item's `--timeline-item-gap` between placeholders, so the loaded list replaces them without a change of shape.
- `data-severity` on each Item mirrors `severity`; the marker colour switches on it.
- `data-marker="dot" | "icon" | "custom"` on each Item says which marker renders.
- Part markers: `data-slot="timeline"`, `timeline-state`, `timeline-item`, `timeline-marker`, `timeline-connector`, `timeline-title`, `timeline-meta`, `timeline-description`, `timeline-body`, `timeline-group`, `timeline-group-label`.
- `data-orientation="vertical"` on the root.
- Load states (decision R1-L7-3, roadmap 1.11): every state is drawn and announced by the shared `ListState` (`CODE_QUALITY.md` § 3.7), never by hand. `loading` draws `loadingCount` placeholder rows (three by default, `aria-busy`) in its `loading` slot, and `ListState` announces `loadingLabel` through the page announcer. Empty: `ListState` draws its empty state (`emptyTitle`, default No activity yet, `emptyDescription`, the `az az-history` icon) while no `Timeline.Item` is counted, and the state item, which stays mounted so `ListState` can announce, shows only while it is the list's only child (`data-[empty]:hidden data-[empty]:only:flex`), so the component never reads its slot (`CODE_QUALITY.md` § 3.6) and a server render never shows the empty state beside items. When `loading` ends, `ListState` sees the end of the load only after the items have counted themselves, so it announces the number of events, never a false empty. A failed load (`error`, `data-error` on the root) is never shown as empty: `ListState`'s failed state (Couldn't load the activity, the `error` message under it, a secondary small Try again button that emits `retry`, shown while the app listens to it) replaces the items and is announced through the page announcer; the component fetches nothing. Priority: loading, then error, then items or empty. Loading, empty and failed keep one box: the loading list, the failed item and the empty item are each at least 15rem tall (`min-h-60`), the placeholders sit at the top and the empty and failed blocks centre, so the history does not jump when the load ends or fails (R2-E3-1); a `loadingCount` taller than that grows the box. Not enough data: one event is still a history, so there is no separate state. No match: the timeline has no filter or search of its own; a page that filters the events renders no items and passes a no-match `emptyTitle` (such as No events match these filters). Both titles are headings drawn by `ListState`'s `EmptyState` at `headingLevel` (decision OD-1129-3), which the timeline passes to ListState's `headingLevel`. Groups space themselves from a previous group (`[data-slot=timeline-group] ~`), so the hidden empty item before the first group adds no space.

## Accessibility

- Visible focus: the timeline adds no focusable element; the `Timestamp` buttons and slotted controls keep their own ring (`focus-visible:ring-(--ring-color)`).
- Keyboard map: `Tab` moves through each item's `Timestamp` and any interactive slotted content, in reading order. No roving focus and no arrow keys: it is a list, not a widget.
- ARIA: the root is an `<ol>` named by `aria-label` (default `Activity`), so a screen reader announces "list, N items". Each Group is an `<li>` with a nested `<ol aria-labelledby>` pointing at its label. Markers and the connector are `aria-hidden="true"`; the severity is carried by the title text, never by colour alone (WCAG 1.4.1). While `loading`, the root has `aria-busy="true"` and `ListState` announces the loading label; the failed, empty and loaded counts are announced the same way, through the one page announcer.
- Contrast: text uses `--text-default` / `--text-muted` on the canvas or surface; markers use the documented `-mark` tokens (OI-02) and `--text-muted`, which meet 3:1 for graphics and APCA Lc 30 for marks; the connector is a border (`--border-default`, Lc 15) and carries no meaning.
- Motion: none of its own; `Skeleton` honours `motion-reduce`.
- Touch target: no target of its own; `Timestamp` owns its 44 px coarse-pointer hit area.

## Right-to-left

- Layout: logical utilities only; the marker column and the line sit on the inline-start side and move to the right under `dir="rtl"`, the content column follows on the inline-end side.
- Icons: marker icons are not mirrored unless they are directional (the stylesheet mirrors the `DIRECTIONAL_ICONS` set itself; the component never adds `rtl:rotate-180`).
- Keyboard: no arrow-key handling, so nothing changes.
- User data: `actor` renders in a `<bdi>` so a name in another script does not reorder the meta line; `Timestamp` isolates its own text.

## Internationalization

| Key                         | English source                        | Override prop      |
| --------------------------- | ------------------------------------- | ------------------ |
| `timeline.label`            | `Activity`                            | `ariaLabel`        |
| `timeline.loading`          | `Loading activity`                    | `loadingLabel`     |
| `timeline.emptyTitle`       | `No activity yet`                     | `emptyTitle`       |
| `timeline.emptyDescription` | `Events show up here as they happen.` | `emptyDescription` |
| `timeline.errorTitle`       | `Couldn't load the activity`          | —                  |

- Every key is added to `en.ts`, `pt-BR.ts` and `es.ts`.
- Formatting: times go through `Timestamp` (`Intl.DateTimeFormat` and `Intl.RelativeTimeFormat` with the `ConfigProvider` locale and time zone). Titles, descriptions, actors and group labels are the app's text, already translated.

## Responsive

- Container queries: none. The two columns (marker, content) hold at every width.
- Narrow: no breakpoint and no query. The title and the meta line (actor and time) sit in one `flex-wrap` row, so the meta line wraps under the title on its own when the row is too narrow; long titles and descriptions wrap (`break-words`), never truncate.
- Touch: nothing hover-only; `Timestamp` keeps its own coarse-pointer target.
- Reflow: no horizontal scroll at 320 px and 200 % zoom; slotted content is the app's to keep narrow.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use for the history of one record, such as the activity of one support ticket, newest first: an SLA breach with a clock icon in danger, a status change, an assignment with a note in the default slot, and the ticket being opened.

File: `examples/timeline/default.vue`

### Severities

#### Neutral

Use for routine changes, such as a tag added: `severity="neutral"`, the default. Keep most events neutral so the coloured ones stand out.

File: `examples/timeline/neutral.vue`

#### Info

Use for a notable change the reader should see, such as a priority raised: `severity="info"`.

File: `examples/timeline/info.vue`

#### Success

Use for a resolved or merged event, such as a ticket solved: `severity="success"`.

File: `examples/timeline/success.vue`

#### Warning

Use for something that needs attention soon, such as an SLA about to expire: `severity="warning"`.

File: `examples/timeline/warning.vue`

#### Danger

Use for a breach or a failed deploy, such as an SLA breached: `severity="danger"`. The title says what happened, so the meaning never rests on the dot's colour.

File: `examples/timeline/danger.vue`

### Sizes

#### Sizes

The whole scale side by side on the same three events: `small` for a side panel or a drawer, `medium` for a page body.

File: `examples/timeline/sizes.vue`

### States

#### Loading

Use while the history loads: three placeholder events, the list is `aria-busy` and a screen reader hears Loading activity.

File: `examples/timeline/loading.vue`

#### Empty

Use for a history with no events: the list shows the package empty state with the page's `empty-title` and `empty-description`, and hides it as soon as one item renders. Without them it reads No activity yet.

File: `examples/timeline/empty.vue`

#### Error

Use when the history failed to load: a danger state with the message in place of the events, never the empty state. Try again shows because the page listens to `retry`; here it loads the events.

File: `examples/timeline/error.vue`

### Icons

#### With icon

Use when a glyph helps the reader scan the history: `icon` replaces the dot with an icon in the severity's colour. Give each severity its own glyph.

File: `examples/timeline/with-icon.vue`

#### With marker

Use for an audit trail where the people matter: the `marker` slot holds a small Avatar of each actor in place of the dot.

File: `examples/timeline/with-marker.vue`

### Layout

#### Groups

Use for a long history, such as the deployments of an application, grouped by day with `Timeline.Group`; each deploy's outcome is its severity and icon.

File: `examples/timeline/groups.vue`
