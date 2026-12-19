# Timeline examples

> Every example of [Timeline](../timeline.md).

Each example ships in `@aziontech/ui`: open its file for the code.

## Default

Use for the history of one record, such as the activity of one support ticket, newest first: an SLA breach with a clock icon in danger, a status change, an assignment with a note in the default slot, and the ticket being opened.

File: `examples/timeline/default.vue`

## Severities

### Neutral

Use for routine changes, such as a tag added: `severity="neutral"`, the default. Keep most events neutral so the coloured ones stand out.

File: `examples/timeline/neutral.vue`

### Info

Use for a notable change the reader should see, such as a priority raised: `severity="info"`.

File: `examples/timeline/info.vue`

### Success

Use for a resolved or merged event, such as a ticket solved: `severity="success"`.

File: `examples/timeline/success.vue`

### Warning

Use for something that needs attention soon, such as an SLA about to expire: `severity="warning"`.

File: `examples/timeline/warning.vue`

### Danger

Use for a breach or a failed deploy, such as an SLA breached: `severity="danger"`. The title says what happened, so the meaning never rests on the dot's colour.

File: `examples/timeline/danger.vue`

## Sizes

### Sizes

The whole scale side by side on the same three events: `small` for a side panel or a drawer, `medium` for a page body.

File: `examples/timeline/sizes.vue`

## States

### Loading

Use while the history loads: three placeholder events, the list is `aria-busy` and a screen reader hears Loading activity.

File: `examples/timeline/loading.vue`

### Empty

Use for a history with no events: the list shows the package empty state with the page's `empty-title` and `empty-description`, and hides it as soon as one item renders. Without them it reads No activity yet.

File: `examples/timeline/empty.vue`

### Error

Use when the history failed to load: a danger state with the message in place of the events, never the empty state. Try again shows because the page listens to `retry`; here it loads the events.

File: `examples/timeline/error.vue`

## Icons

### With icon

Use when a glyph helps the reader scan the history: `icon` replaces the dot with an icon in the severity's colour. Give each severity its own glyph.

File: `examples/timeline/with-icon.vue`

### With marker

Use for an audit trail where the people matter: the `marker` slot holds a small Avatar of each actor in place of the dot.

File: `examples/timeline/with-marker.vue`

## Layout

### Groups

Use for a long history, such as the deployments of an application, grouped by day with `Timeline.Group`; each deploy's outcome is its severity and icon.

File: `examples/timeline/groups.vue`
