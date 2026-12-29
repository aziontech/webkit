---
type: improved
package: ui
names: AccountPersonalTokens, SettingsApiKey, AccountBilling, AccountDeploymentSettings, AccountTeamPermissions, SettingsForm
for: Apps that copy one of these blocks again.
do: Set `deleting` while your request runs and `deleteError` when it fails; for revoking a token, `revoking` and `revokeError`. Billing and deployment no longer use `pending` and `actionError` for a delete. The item leaves when your data does.
---

Deleting or revoking now waits for your server. The dialog stays open with a spinner until the answer arrives, and a refusal is explained inside it, so nothing disappears before it is really gone.
