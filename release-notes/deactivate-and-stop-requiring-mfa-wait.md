---
type: improved
package: ui
names: AccountUsers, AccountMfaSettings
for: Apps that copy one of these blocks again.
do: Set `deactivating` and `deactivateError` around the request that deactivates a user. In the MFA page, answer the new `relax` event to stop requiring MFA, with `relaxing` and `relaxError`; `update:required` now only turns it on.
---

Deactivating a user now asks first, and both this and Stop requiring MFA wait for your server. The dialog explains a refusal, so nobody loses access and no policy changes before it is really saved.
