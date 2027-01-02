# StepsListSection

The stages of a process, in order: a header, then a framed list where each stage is one row with its two-digit number, its name and one sentence. A scene can fill the other half of the band; without one the list runs the full width. The Careers page uses it for the hiring process.

The band is the `StepsListSection` component from `@aziontech/ui/steps-list-section`; it composes `Module`, `ModuleHeader` and `RegistrationFrame` through the shared section band.

## Examples

### Careers

The Careers page's hiring process: five stages, with the brand globe beside the list.

Example: [`site-careers.vue`](./site-careers.vue)

##### Use it on the site

Add this entry to the `sections` array of the page JSON. `_id` picks the block and `props` are bound straight onto the component:

- `steps[].title` names the stage; `steps[].description` says what happens in it.
- `ariaLabel` names the list for screen readers.
- `scenes.scene` names a registered scene drawn beside the list; leave it out for a full-width list.
- `variant: "card"` sets the stages side by side as numbered cards (the "how it works" band), and `primaryAction` (`{ label, href, trailing? }`) adds a button beside the header; the card layout draws no scene.

Example:

Site JSON: [`site-careers.json`](./site-careers.json)
