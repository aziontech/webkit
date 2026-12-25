# Using Azion UI in an app: Showing a value

> Part of [Using Azion UI in an app](../usage.md).

| The screen shows | Use | Never |
| --- | --- | --- |
| A moment in time (created, updated, expires, ran at) | `Timestamp`; in a `DataTable` column, `TableCellTime`; inside a sentence, `useLocale().formatRelativeTime(date)` | a string such as `'Nov 10'` or `'5 minutes ago'` |
| A monetary amount | `CurrencyAmount` | `'$' + value.toFixed(2)` |
| A number, a file size, a percentage, a list of words | `FileSize` for a size on screen; the `useLocale()` formatters (`formatNumber`, `formatFileSize`, `formatList`) | `toFixed`, `toLocaleString` or a hand-made unit ladder |
| The state of a resource (Active, Failed, Paused) | `StatusIndicator`; in a `DataTable` column, `TableCellStatus` (it draws one); `loading` for a state that ends (Deploying) | a coloured `Tag`, a coloured dot drawn by hand |
| How severe a finding is (critical, high, medium, low) | `SeverityTag` | a `Tag` with a hand-picked colour |
| An HTTP method and status (`GET 200`) | `StatusCode` | a `Tag` |
| A category, a label or a result word | `Tag`, also for a result word (Allowed, Blocked, Clean) | a `Chip` (a chip is removable or selectable) |
| A count attached to something (unread, items in a section) | `Badge` | a `Tag` with a number |
| The first value of a list and "+3" for the rest | `OverflowCount` | a truncated string |
| A short value the reader pastes elsewhere (ID, CNAME, token name) | `CopyText` (the value shown) or `CopyButton` beside your own markup | a hand-written clipboard call |
| A secret shown once at creation (token, access key, password) | The `SecretOnce` part of `account/account-personal-tokens` (`parts/secret-once.vue`): a dialog only its acknowledge button closes, the full value in a copy field, a warning `Alert` (Secret once in its guidelines) | a toast holding the value, a masked `CopyText`, a dialog Escape closes |
| Code, config or JSON to read or copy | `CodeBlock` | a `pre` element, a read-only `Textarea` |
| Build, deploy or runtime log lines | `LogViewer` | a `CodeBlock` |
| The facts of one resource (ID, region, created at) | on the resource's own detail page, the summary card of `detail/detail-resource` (`SummaryFacts`, Created and Last modified as relative time); `KeyValueList` only in a drawer, dialog or settings card | a two-column `Table`; a `PageHeader` over a `Card` of `KeyValueList` as a resource page |
| A person, or the people on something | `Avatar`, `AvatarGroup` | an `img` in a circle |
| A key or a shortcut | `Kbd` | a styled `code` element |
| A value a phone must pick up (an authenticator URI, a link) | `QrCode` | an image from a third-party service |
| A payment card network | `PaymentBrand` | a logo file of your own |
| Another company's mark | `ThirdPartyLogo` | a hand-picked SVG |
| Usage against a limit | `Meter` (a task still running: `Progress`) | a hand-drawn bar |
| A file opened from a list (image, text, JSON, PDF) | `FilePreview` | an `iframe` or `img` by hand |
| How urgent a ticket or task is (urgent, high, medium, low) | `PriorityTag` | a `Tag` with a hand-picked colour |
| Time left before a deadline (a response target, an expiry) | `Countdown` | a relative-time string you refresh by hand |
| The events of one record in order (ticket activity, audit history) | `Timeline` | a list of dated paragraphs |
| The messages of a ticket or case (replies, internal notes) | `MessageThread` | chat bubbles built from `Card` |
| The whole architecture: people, Azion, clouds and their data | `FlowDiagram` with `groups` (pattern `azion-ui-architecture-maps`) | boxes and lines drawn by hand, a second diagram |
