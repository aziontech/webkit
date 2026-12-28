# AccountOnboardingForm API (`account/account-onboarding-form`)

> The sections of [AccountOnboardingForm](../account-onboarding-form.md) this page holds in full: Building blocks.

## Building blocks

### A. Bar — `AppHeader` (required)

The signed-out bar (`top-bar/top-bar-auth`): at the start an `outline` `small` `IconButton` with `az-chevron-left`, named `Cancel setup`, then the brand; Documentation at the end. Cancel setup clears the answers, returns to step 1 and emits `cancel`, so the app routes away (locked while the create request is in flight).

### B. Brand — `Brand` (required)

In the bar, inside `AppHeader.Brand` linked home through its `href` with `aria-label="Azion home"`.

### C. Actions — `Button` (required)

Documentation in the bar. The step's actions sit at the bottom of the card: Back (`outline`) from step 2 on, and Continue (`primary`, filling the rest of the row, the form's submit button), which becomes `Create organization` on the last step.

### D. Step card — `Card` (required)

Flush card capped at `--container-xl`. Its height eases to the next step's height when the step changes (`useContentHeight` from `@aziontech/ui/use-content-height`, the same as `auth/auth-sign-in`; instant under reduced motion), and the step's content slides in from the end edge on Continue and from the start edge on Back (`content-enter-from-end` / `content-enter-from-start` picked by `useEnterFrom`, flipped in right-to-left; still on first paint).

### E. Progress — `Progress` (required)

A `small` flat bar across the top edge of the card, `value` the open step (1 to 3) on `max` 3, named `Step 1 of 3`. Under it, inside a `form` labelled by the heading: the `Step 1 of 3` line (`text-label-sm`, muted), the step heading (`h1`, `text-heading-sm`) and its description (`text-body-sm`, muted), then the step's fields and the footer. The steps are Create your organization, Select your plan, Tell us about your work (`onboardingSteps` in `onboarding-form-data.ts`). Continue is gated on the open step: while a required answer is missing it shows why and moves focus to the first invalid field.

### F. Fields — `Field` (required)

Full name and organization name, each with `Field.Label` and `Field.Description`. Each `Field` is `required` from the start, so the label shows the Required marker; on submit, an empty value sets `invalid` and the description becomes `This field is required.`

### G. Text inputs — `Input` (required)

Large; full name with `autocomplete="name"`.

### H. Group label — `Field.Legend` (required)

`Organization mark`, the `type="label"` legend of the `fieldset` that holds the mark and its swatches.

### I. Mark picker — `ColorSwatchPicker` (required)

Seven color swatches, `aria-label="Organization mark"`, the same picker as the Accent color of `settings/settings-general`. Each color in `accents` carries its swatch `color` (a `-mark` or chart token, bright on both themes) and the three marble `colors`.

### J. Mark — `Avatar` (required)

Square avatars: `pattern="marble"` seeded by the organization name in the selected color's `colors`, `large`, beside the swatches from `sm` up (decorative, `aria-hidden`; below `sm` the row holds only the swatches, so all seven fit on one line), the same marble in the selected colors for the organization in the wireframe, and initials for the workspace. Never hand-build the SVG or pass it as `src`.

### K. Picker hint — `FieldDescription`, `FieldError` (required)

Under the picker: `Generated from the organization's name. Select its color.`

### L. Plan step — `Tag`, `Drawer`, `DrawerContent`, `DrawerTitle`, `PanelHeader`, `PanelBody`, `PanelFooter`, `PlanFeatureList`, `ToggleGroup`, `Select`, `Checkbox`, `PaymentBrand`, `PaymentCardForm`, `Separator`, `Link` (required)

The plans are full-width `RadioGroup` cards (`parts/plan-step.vue`), one per row: what the person is working on and the plan's description at the start, its name `Tag` over its price at the end. Free selects directly; Pro or Enterprise opens the upgrade `Drawer`, the Checkout of `account/account-change-plan-drawer` (What's included as a `PlanFeatureList`, the billing period `ToggleGroup`, the payment method with its `PaymentBrand` and, after Change, a `PaymentCardForm` (card number; expiry and security code; name on card; country) that Update and Upgrade check with its `validate()`, the billing address `Select`s and the `Checkbox` that reuses the account's address, the pricing `Link`s), and selects only once Upgrade is pressed, which also moves on to the last step. Cancel drops what was changed in the drawer and keeps the plan, period, address and card confirmed before.

### M. Work step — `Switch`, `Alert` (required)

The usage and role questions as `RadioGroup` cards, a `Field.Label` choice card around a `Switch` for the onboarding session, and one `Alert` in the card for the create outcome.
