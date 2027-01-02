# ConnectorsSection

A band that shows where Azion plugs in: a centered statement, framed in the middle of the band, with partner marks on tiles to either side and a connector routed from each tile into the statement. Partners places it to list the cloud marketplaces that sell the Azion Platform.

The band is the `ConnectorsSection` component from `@aziontech/ui/connectors-section`; it composes `Module`, `RegistrationFrame`, `ModuleHeader`, `ThirdPartyLogo` and `Button`.

## Examples

### Partners

The Partners page's cloud marketplaces, with an action that jumps to the application form on the same page.

Example: [`site-partners.vue`](./site-partners.vue)

##### Use it on the site

Add this entry to the `sections` array of the page JSON. `_id` picks the block and `props` are bound straight onto the component:

- `title` is the statement the connectors dock into; `eyebrow` and `description` frame it.
- `primaryAction` is the button under the statement, shown only with a `label` and an `href`.
- `marks[].name` names the platform and is the mark's alternative text.
- `marks[].logo` is the mark's file; with `marks[].logoLight` set, `logo` is the dark-theme file and `logoLight` the light-theme one.
- The first half of the marks sits at the inline start, the rest at the inline end; two to eight marks read best.
- `anchor` sets the band's id, so a `#cloud-marketplaces` link scrolls to it.

Example:

Site JSON: [`site-partners.json`](./site-partners.json)
