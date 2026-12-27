# AccountUserProfile API (`account/account-user-profile`)

> The sections of [AccountUserProfile](../account-user-profile.md) this page holds in full: Data.

## Data

The block fetches nothing. It takes its data through props and hands edits back through events; `sample.ts` holds the person the preview passes, and the page never imports it: with no `profile` it shows its not-found state. `sample-requests.ts` answers Save and the multi-factor switch in the preview the way your app does. The types live in `user-profile-model.ts`.

| Prop | Type | What it does |
| --- | --- | --- |
| `profile` | `UserProfileData` | Identity, contact and visibility. Left out with no `loading` and no `error`, the page shows its not-found state. |
| `years` | `UserProfileYearActivity[]` | Metrics, daily contributions and history per year, newest first. Left out, the overview has no year. |
| `securityPolicy` | `UserProfileSecurityPolicy` | SSO and SCIM management, multi-factor state and policy, token summary. Left out, a password account with multi-factor off and no token. |
| `notifications` | `UserProfileNotificationSettings` | Notification email, digests, alerts and product news. Left out, every one is off. |
| `preferences` | `UserProfilePreferences` | Keyboard shortcuts and Reduce motion. Left out, shortcuts are on and motion is not reduced. |
| `loading` | `boolean` | Skeletons in the header, metrics, graph, history and settings tabs. |
| `error` | `ResourceErrorInput` | A danger `Alert` with Try again replaces the page. A typed `ResourceError` with 401 or 403 shows a lock `EmptyState` (no Try again), 404 or 410 a not-found one (`resourceErrorKind` of `@aziontech/ui/utils/resource-error`). |
| `labels` | `UserProfileLabels` | Copy that replaces the English defaults, key by key; the parts take the same `labels`. |
| `v-model:active-tab` | `UserProfileTab` | The open tab. |
| `v-model:selected-year` | `number` | The year of the overview; moves to the newest year when it has none. |
| `v-model:theme` | `ThemePickerValue` | The console theme, applied on change and never part of Save. |

| Event | Payload | When |
| --- | --- | --- |
| `save` | `(payload)` | Save in the `SaveBar`: the profile, the notifications and the preferences. |
| `retry` | `(event)` | Try again on a failed load. |
| `upload-avatar` | `(event)` | Upload in the picture row; the app opens the picker and stores the file. |
| `remove-avatar` | `(event)` | Remove in the picture row. |
| `manage-tokens` | `(event)` | Manage tokens in the security tab. |
| `change-password` | `(event, change)` | The new password passed validation; `change` carries the current and the new one. |
| `mfa-change` | `(enabled)` | Multi-factor authentication was turned on or off, after the confirmation. |
| `view-watched` | `(event)` | The link to the watched items was pressed. |

To go live, pass the user's records from the Azion API, store the picture on `@upload-avatar` and `@remove-avatar` and pass the new `profile.avatar` (unsaved edits in the other fields stay), persist on `@save` and write every record you saved back to its prop (that tab resets and the `SaveBar` closes when nothing else is edited), and pass a fresh `securityPolicy` on `@mfa-change` (with the new `mfaEnabled` when the change worked, or a copy with the old one when it failed, which puts the switch back):

```vue
<script setup lang="ts">
  import {
    changePassword,
    removeAvatar,
    saveProfile,
    setMfa,
    uploadAvatar,
    useUserProfile
  } from '@/api'
  import { useRouter } from 'vue-router'
  import AccountUserProfile from './account-user-profile.vue'

  const router = useRouter()
  const { data, pending, error, refresh } = useUserProfile()
</script>

<template>
  <AccountUserProfile
    :profile="data?.profile"
    :years="data?.years"
    :security-policy="data?.securityPolicy"
    :notifications="data?.notifications"
    :preferences="data?.preferences"
    :loading="pending"
    :error="error"
    @save="saveProfile"
    @retry="refresh"
    @upload-avatar="uploadAvatar"
    @remove-avatar="removeAvatar"
    @manage-tokens="router.push('/account/personal-tokens')"
    @change-password="(_event, change) => changePassword(change)"
    @mfa-change="setMfa"
    @view-watched="router.push('/account/watched')"
  />
</template>
```

Then delete `sample.ts` and `sample-requests.ts`; the page imports neither.
