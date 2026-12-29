---
type: improved
package: ui
names: AccountMfaSettings, AccountUserProfile, DetailVersion, DetailResource
for: Apps that copy one of these blocks again.
do: Set the busy prop while your request runs and the error prop when it fails. `resetting` and `resetError` for MFA, `disablingMfa` and `disableMfaError` in the profile, `deleting` and `deleteError` in a version list, `disconnecting` and `disconnectError` for the repository, `removing` and `removeError` in the topology.
---

Resetting or turning off MFA, removing a version setting, a topology binding or a repository now asks first and waits for your server. The dialog explains a refusal, so nothing disappears before it is really gone.
