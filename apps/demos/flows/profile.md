---
flow: profile
---

The page of the signed-in person: what they did, who they are, how they sign in and what they hear about. One page holds five tabs, and each tab has its own address.

## When to use

- People edit their own name, password, alerts and preferences.
- You want a record of a person's work beside their details.
- Other pages need to link straight to one tab, such as security.

## When not to use

- The settings apply to the whole account: start from `flow/settings`.
- A new person fills these details for the first time: start from `flow/onboarding`.

## Steps

### /console/profile

See a year of contributions. Pick a day on the graph or a category to narrow the history below it.

### /console/profile/profile

Upload or remove the picture, which applies at once. Change the name, bio, time zone, language and contact details, then press Save.

### /console/profile/security

Change the password, or turn multi-factor authentication on or off. Turning it off asks for confirmation. Manage tokens opens the personal tokens.

### /console/profile/notifications

Pick the email that receives notices, how often digests arrive and which alerts to get, then save.

### /console/profile/preferences

Pick a theme, which applies at once. Reduce motion and keyboard shortcuts apply after you save.

## States

- `/console/profile?state=loading`: Loading. The header, figures, graph and history show placeholders.
- `/console/profile?state=empty`: No contributions yet. A new person: the figures read zero and the history says what will appear there.
- `/console/profile?state=error`: Failed. A message takes the place of the page. Try again brings it back.
- `/console/profile/security?state=loading`: Loading a form. The tabs stay and the fields show placeholders.

## Adapt it

- `src/lib/profile.ts` holds the profile, built from `account` in `src/lib/store.ts` and sample data. Load `profile`, `notifications`, `preferences` and `securityPolicy` from your API.
- Send the `save` payload to your API. Today it lasts until you reload, and the theme, motion and shortcuts go to `src/lib/settings.ts`.
- The contributions are sample data. Pass yours in `years`, newest year first.
- `change-password` only shows a message, and `upload-avatar` reads the picture in the browser. Call your services there, and on `mfa-change`. Set `loading` and `error` from your request, fetch again on `retry`, and remove the `useDemoState` lines.
