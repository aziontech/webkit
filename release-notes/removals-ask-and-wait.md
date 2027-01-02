---
type: improved
package: ui
names: AccountUsers, AccountMfaSettings, AccountUserProfile, DetailVersion, DetailResource
for: Apps that copy one of these blocks again.
do: Set the busy prop while your request runs and the error prop when it fails, such as `deactivating` and `deactivateError` for a user or `resetting` and `resetError` for MFA. In the MFA page, answer `require` and `relax` in place of `update:required`.
---

Deactivating a user, resetting, requiring or turning off MFA, and removing a version setting, a topology binding or a repository now ask first, wait for your server and explain a refusal.
