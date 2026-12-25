# AccountUserProfile API (`account/account-user-profile`)

> The sections of [AccountUserProfile](../account-user-profile.md) this page holds in full: Data.

## Data

The block fetches nothing. It takes its data through props and hands edits back through events; `sample.ts` fills any record left out (and no activity while `loading`). The types live in `user-profile-model.ts`.

| Prop | Type | What it does |
| --- | --- | --- |
| `profile` | `UserProfileData` | Identity, contact and visibility. |
| `years` | `UserProfileYearActivity[]` | Metrics, daily contributions and history per year, newest first. |
| `securityPolicy` | `UserProfileSecurityPolicy` | SSO and SCIM management, multi-factor state and policy, token summary. |
| `notifications` | `UserProfileNotificationSettings` | Notification email, digests, alerts and product news. |
| `preferences` | `UserProfilePreferences` | Keyboard shortcuts and Reduce motion. |
| `loading` | `boolean` | Skeletons in the header, metrics, graph, history and settings tabs. |
| `error` | `ResourceErrorInput` | A danger `Alert` with Try again replaces the page. A typed `ResourceError` with 401 or 403 shows a lock `EmptyState` (no Try again), 404 or 410 a not-found one (`resourceErrorKind` of `@aziontech/ui/utils/resource-error`). |
| `labels` | `UserProfileLabels` | Copy that replaces the English defaults, key by key; the parts take the same `labels`. |
| `v-model:active-tab` | `UserProfileTab` | The open tab. |
| `v-model:selected-year` | `number` | The year of the overview; moves to the newest year when it has none. |
| `v-model:theme` | `ThemePickerValue` | The console theme, applied on change and never part of Save. |

Events: `save` (profile, notifications and preferences), `change-password` (`event`, current and new password), `mfa-change` (on or off, after the confirmation), `retry`, `upload-avatar`, `remove-avatar`, `manage-tokens`, `view-watched`. To go live, pass the user's records from the Azion API, store the picture on `@upload-avatar` and `@remove-avatar` and pass the new `profile.avatar` (unsaved edits in the other fields stay), persist on `@save` and write every record you saved back to its prop (that tab resets and the `SaveBar` closes when nothing else is edited), pass a fresh `securityPolicy` on `@mfa-change` (with the new `mfaEnabled` when the change worked, or a copy with the old one when it failed, which puts the switch back), and delete `sample.ts`.
