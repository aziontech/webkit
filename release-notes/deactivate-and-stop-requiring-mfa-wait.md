---
type: improved
package: ui
names: AccountUsers, AccountMfaSettings
for: Apps that copy one of these blocks again.
do: Set `deactivating` and `deactivateError` around the request that deactivates a user. In the MFA page, answer `require` and `relax` in place of `update:required`, with `requiring`, `requireError`, `relaxing` and `relaxError`.
---

Deactivating a user now asks first, and this, requiring MFA and no longer requiring it all wait for your server. The dialog explains a refusal, so nobody loses access and no policy changes before it is really saved.
