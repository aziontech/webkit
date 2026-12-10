# CreateResourcePicker (`create/create-resource-picker`)

> The card a create flow uses to bind one resource to another: a lead, a ToggleGroup choosing between an existing resource and a new one, then either a hint over a searchable list of the existing resources with a selected mark, paged five at a time with skeleton rows while the next page loads and a polite status line for screen readers, or a Name `Field` around an `Input` whose helper text carries the allowed characters and turns into the required message once Next is pressed empty. The ToggleGroup disappears and the card opens on New when nothing exists to bind. The CreateAndDeploy variant of MultipageCreate binds its project with it on the first step, and its second step reuses the same paged list to pick an existing deployment. The OptionalBinding variant wraps the picker in an opt-in band: a compact `SettingsRow` with a `Switch` that unfolds the Existing / New choice in place, where New shows a Name field over module switches with one locked on, its row description saying it is always on. Built from `Card`, `ToggleGroup`, `Field`, `Input`, `FieldError`, `Item`, `Skeleton` and `Button`.

- Surface: app
- Source: `blocks/create/create-resource-picker/create-resource-picker.vue` in `@aziontech/ui`
- MCP: `get_block("create/create-resource-picker")`
- Components: [Button](../../components/button.md), [Card](../../components/card.md), [Field](../../components/field.md), `FieldError`, [Input](../../components/input.md), [Item](../../components/item.md), [SettingsRow](../../components/settings-row.md), [Skeleton](../../components/skeleton.md), [Switch](../../components/switch.md), [ToggleGroup](../../components/toggle-group.md), `utils/radio-list`
- Skills: `azion-ui-form`, `azion-ui-states`

## Asked as

resource picker; select existing or new; choose resource; bind resource; searchable picker; pick application; seletor de recurso; escolher recurso; existente ou novo; optional binding; opt-in binding; protect with firewall; bind firewall; vincular firewall

The band a create flow uses when the resource being created needs another resource that may already exist. The user either reuses one of theirs or makes a new one on the spot, and answers it in one place: an Existing / New choice, then a searchable, paged list of what exists or the few fields that create a new one. The chosen row is marked, every search and load is announced, and a missing answer is flagged above the list where it is seen first. When the binding itself is optional (a firewall in front of a project), the same band sits behind an opt-in switch row and unfolds in place when it is turned on.

## When to use

- Use create-resource-picker inside a create flow to bind one resource the user may reuse or create; it is a card, not a page.
- A create flow binds a whole resource that the user may reuse or create: the project a service serves, the deployment a release is cut against, the firewall that protects a workload.
- The candidates can run past seven, so the list needs search, paging and a no-match line.
- Creating the bound resource takes one or a few fields that fit in the same card.
- The binding is optional and off by default: wrap the band in the opt-in switch row (OptionalBinding).

## When not to use

- A single field that references an existing resource (a certificate, an environment, a function): use a select row inside the form, as `create/create-wizard` (CreateAndDeploy) does for Environment.
- Choosing where a resource runs as a step of its own, with module tags and an inline create row: use the chooser in `create/create-wizard` or `create/create-deploy-template` (WhereItRuns).
- Browsing or managing the resources themselves: use `view/view-table`.
- Creating the bound resource needs its own full form: New opens that form in a drawer over the page (`create/create-drawer`) instead of nesting it in the band. Only a create of several steps opens its page in a new tab.

## Building blocks

### A. Band card — `Card` (required)

`Card :padded="false"` titled with the bound noun ("Project"), opening with one muted sentence on what the binding does. The card is flush so the list rows run edge to edge; text and controls carry their own padding. It sits in the form column (`layout-column-form`) like any other band.

For an optional binding (OptionalBinding), the card has no title: its first row is a compact `SettingsRow` titled with the action ("Protect with a firewall") whose `Switch` opts in, and the rest of the band unfolds under it with a grid-rows transition, `inert` while it is off. New then lists the resource's own modules as compact `SettingsRow`s with a `Switch` each under the Name field; a module that cannot be turned off is a disabled, checked `Switch`, and its row description ends with why ("Always on."); a disabled control takes no focus, so a tooltip on it would never reach keyboard or screen-reader users.

### B. Existing / New choice — `ToggleGroup` (required when something exists)

A `ToggleGroup` at `size="large"`, `fluid`, with two options, `Existing <noun>` and `New <noun>`, and an `aria-label` that names the question. Existing is the default when at least one resource exists. When none exist the toggle is not rendered, one line says a new resource is created, and the card opens on New (the Empty state). Switching modes keeps both answers: going to New and back finds the same row still chosen.

### C. New resource fields — `Field`, `Input` (required in New)

New swaps the list for the fields that create the resource, usually one Name `Field` with a large `Input` and a placeholder in the resource's own format. The `Field.Description` carries the allowed characters and becomes the required message once Next is pressed with it empty (the `Field` is `required` from the start and turns `invalid` then). Nothing is judged while the user types.

### D. Search and required message — `Input`, `FieldError` (optional)

A large `Input` with a search icon, placeholder and matching `aria-label`, shown only when the list pages (more than one batch). It matches name and description. A `FieldError` sits under the search and above the rows when Next is pressed with nothing chosen, and the wrapper takes `data-field-invalid`.

### E. Resource list — `Item`, `Skeleton` (required in Existing)

`Item.List` of small `clickable` `Item`s (native `button`s), one per resource: an icon in `Item.Media`, name in `Item.Title`, a secondary fact in `Item.Description`, and a radio circle in `Item.Actions`, filled on the chosen row. The rows are one named `radiogroup`; each row takes `role="radio"` and `aria-checked`, which fills the chosen one. While a batch loads, `Skeleton` rows in the same shape follow the visible ones, `aria-hidden`, with staggered widths. A value chosen beyond the first batch is revealed on open, never hidden behind Load more.

### F. Load more — `Button` (optional)

A transparent small full-width `Button` under the list while more matches remain, labelled with the size of the next batch and spinning with `:loading` while it fetches. The list pages five at a time. A no-match line replaces the rows when the search finds nothing, and a visually hidden `role="status"` line reports the count after every search and load.

## Data

The block takes its resources through props, keeps the answer in `v-model`s and emits Load more; it fetches nothing. `ResourcePickerOption`, `ResourcePickerMode` and `ResourcePickerProps` are exported from `create-resource-picker.vue`, and `sample.ts` holds the sample projects the block renders when `projects` is left out (and never while `loading` or `error` is set).

| Prop / model   | Type                     | What it does                                                                                                  |
| -------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------- |
| `projects`     | `ResourcePickerOption[]` | The resources that can be bound; searched and paged five at a time in the browser. Pass `[]` when none exist. |
| `loading`      | `boolean`                | The next page is loading: skeleton rows follow the visible ones and Load more spins.                          |
| `error`        | `string`                 | The required message, shown under the search above the list, or under the Name field in New.                  |
| `v-model`      | `string`                 | The `value` of the chosen resource.                                                                           |
| `v-model:mode` | `ResourcePickerMode`     | `existing` or `new`. Left out, the card opens on Existing when anything exists and on New when nothing does.  |
| `v-model:name` | `string`                 | The Name of the resource to create in New.                                                                    |

| Event       | Payload   | When                                                       |
| ----------- | --------- | ---------------------------------------------------------- |
| `load-more` | `(event)` | Load more was pressed; the next five matches are revealed. |

To go live, render the block from the create flow that owns the request and the answer:

```vue
<script setup lang="ts">
  import { ref } from 'vue'
  import CreateResourcePicker from './create-resource-picker.vue'

  const { data, pending } = useProjects()
  const project = ref('')
  const mode = ref<'existing' | 'new'>()
  const name = ref('')
  const required = ref('')
</script>

<template>
  <CreateResourcePicker
    v-model="project"
    v-model:mode="mode"
    v-model:name="name"
    :projects="data ?? []"
    :loading="pending"
    :error="required"
  />
</template>
```

Then delete `sample.ts` and its import. Set `error` when Next is pressed with nothing chosen and clear it once the user answers.

## Do

- Default to Existing when anything exists, and drop the toggle entirely when nothing does.
- Mark the chosen row three ways: background, filled trailing radio circle and `aria-checked`.
- Keep the required message above the rows, under the search, so it is read before the list is scanned.
- Offer the other mode in the no-match line, so an empty search leads to creating one.
- Keep the chosen value when the user switches to New and back.
- Keep an optional binding off by default, and prefill the new resource's name from the resource being created.
- Build the band once and pass the noun, icon and options; every flow that binds a resource reads the same (see `skills/azion-ui-create-surface`).

## Don't

- Don't use radio buttons or a select for a whole resource the user may also create; that is this band.
- Don't show the search for a list that fits in one batch.
- Don't validate the Name while it is being typed, or mark it invalid before Next is pressed.
- Don't render a loading spinner in place of the rows; show skeleton rows in the row shape and keep the visible ones.
- Don't put the create fields in a dialog or a second page; they belong in the same card.
- Don't hide a locked module or leave it looking editable; disable it, keep it on and say why in its row description, never only in a tooltip.

## Copy

- **Translate or reword through `labels`:** every string lives in `resource-picker-copy.ts`; pass `labels` with any key (`{ newProject: 'Novo projeto' }`) to replace it.
- **Card title:** the bound noun, singular, e.g. "Project".
- **Lead:** one sentence on what the binding does, e.g. "What this service serves on each environment, so one service can serve different projects on Production and Preview."
- **Toggle options:** `Existing <noun>` and `New <noun>`, e.g. "Existing project", "New project".
- **Search:** placeholder and `aria-label` name the collection, e.g. "Search projects".
- **Load more:** the verb and the batch size, e.g. "Load 5 more".
- **No match:** the fact, then both ways out, e.g. "No project matches “api”. Create one instead, or clear the search."
- **Required:** what to do, as a sentence, e.g. "Select the project this service serves, or create a new one."
- **Name guidance:** the allowed characters, e.g. "Lowercase letters, numbers, and hyphens."
- **Opt-in row:** the action as the title, e.g. "Protect with a firewall", and what it does and that it is off by default as the description. A locked module's description ends with the fact, e.g. "Always on."
- Follow `skills/azion-ui-microcopy`: "Select", never "Pick" or "Choose"; sentence case; no em dash.

## Accessibility

- The `ToggleGroup` has an `aria-label` that states the question, e.g. "Where the project comes from".
- Each row is a native `button` with `role="radio"` and `aria-checked` reflecting the selection, inside a `radiogroup` named for the list; the radio circle is `aria-hidden`.
- Search has an `aria-label` that matches its placeholder.
- A `role="status"` region announces the count after every search, load and no-match, e.g. "5 of 19 projects".
- Skeleton rows are `aria-hidden`; the Load more `Button` carries `:loading` so its busy state is announced.
- The required message is tied to the search group by `data-field-invalid`, and focus stays where it was when it appears.
- The opt-in `Switch` and every module `Switch` carry an `aria-label` equal to their row title; the folded body is `inert`, so its controls leave the tab order while the switch is off; the reveal honours reduced motion.

## States

- Existing: `projects` holds resources; the toggle sits on Existing with the `v-model` row chosen in the first batch.
- New: `mode` is `new` (the user switched to New); the list gives way to the Name field with the allowed characters as helper text.
- Loading: `loading` is set after Load more; five skeleton rows follow the visible ones and the button spins.
- Required: `error` holds the required message after Next was pressed with nothing chosen; the required message sits under the search, above the list.
- Empty: `projects` is `[]`, nothing exists to bind; no toggle, one line saying a new project is created, and the Name field.
- OptionalBinding: the Protect with a firewall switch is on and New firewall is selected; the Name is prefilled from the project and the Firewall modules list has DDoS Protection locked on.

## Related

- `create/create-wizard` — its CreateAndDeploy variant binds its project with this band on the first step and reuses the list for the deployment.
- `create/create-wizard` — the step wizard whose Where it runs chooser follows the same list rules.
- `state/state-form-validation` — how required and invalid messages appear on submit.
- `Item` — the selectable row the list is built from; see `skills/azion-ui-form`.
- `ToggleGroup` — the Existing / New segment; see `skills/azion-ui-create-surface`.

## Variants

- `Existing` — primary (the code below)
- `New` — New project: the list gives way to a Name field with the allowed characters as helper text. It only reads as required once Next is pressed with it empty.
- `Loading` — Loading the next page: five skeleton rows with staggered wire widths follow the visible projects while the load button spins.
- `Required` — Next pressed with no project selected: the required message sits under the search, above the list.
- `Empty` — Nothing exists to bind: the ToggleGroup is not rendered, one line says a new project is created with the service, and the card opens on the Name field.
- `OptionalBinding` — An opt-in binding: a Protect with a firewall switch row, turned on, unfolds the Existing / New choice; New firewall shows the Name prefilled from the project and the Firewall modules switches, DDoS Protection disabled and always on with a tooltip that says why.

Each variant is the same screen in another state: `get_block("create/create-resource-picker", { variant })`, or the file under `blocks/create/create-resource-picker/variants/`.

## Code (`Existing`)

```vue
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Field from '@aziontech/ui/field'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import Skeleton from '@aziontech/ui/skeleton'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { onRadioListKeydown, radioListTabIndex } from '@aziontech/ui/utils/radio-list'
  import { computed, reactive } from 'vue'

  import { usePagedList } from './composables/use-paged-list'
  import { RESOURCE_PICKER_COPY, type ResourcePickerCopy } from './resource-picker-copy'
  import { sampleProjects, sampleSelected } from './sample'

  /** One resource the user can bind. */
  export interface ResourcePickerOption {
    /** Identifier emitted as the selection. */
    value: string
    /** Name shown as the row title. */
    label: string
    /** Secondary fact shown under the name. */
    description?: string
  }

  /** Where the bound resource comes from. */
  export type ResourcePickerMode = 'existing' | 'new'

  /** Copy that replaces the English defaults, key by key. */
  export type ResourcePickerLabels = Partial<ResourcePickerCopy>

  export interface ResourcePickerProps {
    /** The resources that can be bound; searched and paged in the browser. Left out, the sample renders. */
    projects?: ResourcePickerOption[]
    /** The next page is loading: skeleton rows follow the visible ones and Load more spins. */
    loading?: boolean
    /** The required message shown above the list, or under the Name field in New. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: ResourcePickerLabels
  }

  const props = withDefaults(defineProps<ResourcePickerProps>(), {
    projects: undefined,
    loading: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** Load more was pressed; the next five matches are revealed. */
    'load-more': [event: MouseEvent]
  }>()

  /** The value of the chosen resource. */
  const selected = defineModel<string>()
  /** Whether the user binds an existing resource or creates a new one. */
  const modeModel = defineModel<ResourcePickerMode>('mode')
  /** The name of the resource to create in New. */
  const name = defineModel<string>('name', { default: '' })

  const copy = computed<ResourcePickerCopy>(() => ({ ...RESOURCE_PICKER_COPY, ...props.labels }))

  const projectModes = computed(() => [
    { label: copy.value.existingProject, value: 'existing' },
    { label: copy.value.newProject, value: 'new' }
  ])
  const wireWidths = ['62%', '48%', '70%', '54%', '44%']
  const wireSubWidths = ['84%', '66%', '78%', '58%', '72%']

  const projects = computed<ResourcePickerOption[]>(
    () => props.projects ?? (props.loading || props.error ? [] : sampleProjects)
  )

  const mode = computed<ResourcePickerMode>({
    get: () => modeModel.value ?? (projects.value.length ? 'existing' : 'new'),
    set: (next) => {
      modeModel.value = next
    }
  })

  const chosen = computed<string>({
    get: () => selected.value ?? (props.projects ? '' : sampleSelected),
    set: (next) => {
      selected.value = next
    }
  })

  const usePicker = () => {
    const loading = computed(() => props.loading)
    const message = computed(() => props.error)
    const summary = computed(() => ({
      loading: copy.value.projectsLoading,
      noMatch: copy.value.projectStatusNoMatch,
      shown: copy.value.projectsShown,
      count: copy.value.projectsCount
    }))
    const { showMore, ...list } = usePagedList(projects, summary, loading, chosen)

    const loadMore = (event: MouseEvent) => {
      if (loading.value || !list.remaining.value) return
      showMore()
      emit('load-more', event)
    }

    return reactive({ ...list, chosen, message, loading, loadMore })
  }

  const projectPicker = usePicker()
</script>

<template>
  <div class="layout-column-form">
    <Card
      :padded="false"
      :title="copy.projectTitle"
    >
      <template #default>
        <div class="flex flex-col gap-(--spacing-lg) p-(--spacing-md) pb-0">
          <p class="text-body-sm text-(--text-muted)">
            {{ copy.projectIntro }}
          </p>
          <ToggleGroup
            v-if="projects.length"
            v-model="mode"
            :options="projectModes"
            size="large"
            fluid
            :aria-label="copy.projectSourceLabel"
          />
          <p
            v-else
            class="text-body-sm text-(--text-muted)"
          >
            {{ copy.noProjectYet }}
          </p>

          <p
            v-if="mode === 'existing'"
            class="text-body-sm text-(--text-muted)"
          >
            {{ copy.existingProjectHint }}
          </p>

          <div
            v-if="mode === 'new'"
            class="pb-(--spacing-md)"
          >
            <Field
              required
              :invalid="!!projectPicker.message"
            >
              <Field.Label>{{ copy.nameLabel }}</Field.Label>
              <Input
                v-model="name"
                size="large"
                :placeholder="copy.namePlaceholder"
              />
              <Field.Description>{{ projectPicker.message || copy.nameHint }}</Field.Description>
            </Field>
          </div>
        </div>

        <div
          v-if="mode === 'existing'"
          class="min-w-0 pt-(--spacing-md)"
        >
          <div
            v-if="projectPicker.paged || projectPicker.message"
            :data-field-invalid="projectPicker.message || null"
            class="flex flex-col gap-(--spacing-xs) px-(--spacing-md) pb-(--spacing-md)"
          >
            <Input
              v-if="projectPicker.paged"
              v-model="projectPicker.query"
              size="large"
              class="w-full"
              :placeholder="copy.searchProjects"
              :aria-label="copy.searchProjects"
            >
              <template #leading>
                <i
                  class="az az-search"
                  aria-hidden="true"
                />
              </template>
            </Input>

            <FieldError v-if="projectPicker.message">{{ projectPicker.message }}</FieldError>
          </div>

          <div
            class="border-t border-(--border-default)"
            role="radiogroup"
            :aria-label="copy.projectsLabel"
          >
            <Item.List>
              <Item
                v-for="option in projectPicker.visible"
                :key="option.value"
                size="small"
                clickable
                role="radio"
                @keydown="onRadioListKeydown"
                :aria-checked="option.value === projectPicker.chosen"
                :tabindex="
                  radioListTabIndex(
                    option.value,
                    projectPicker.chosen,
                    projectPicker.visible.map((entry) => entry.value)
                  )
                "
                @click="projectPicker.chosen = option.value"
              >
                <Item.Media>
                  <span
                    class="flex size-8 shrink-0 items-center justify-center rounded-(--shape-control) border border-(--border-muted) bg-(--bg-surface-raised)"
                  >
                    <i
                      class="az az-box text-body-md leading-none text-(--text-default)"
                      aria-hidden="true"
                    />
                  </span>
                </Item.Media>
                <Item.Content>
                  <Item.Title>{{ option.label }}</Item.Title>
                  <Item.Description>{{ option.description }}</Item.Description>
                </Item.Content>
                <Item.Actions>
                  <i
                    v-if="option.value === projectPicker.chosen"
                    class="az az-circle-on shrink-0 text-(--text-default)"
                    aria-hidden="true"
                  />
                  <i
                    v-else
                    class="az az-circle shrink-0 text-(--text-muted)"
                    aria-hidden="true"
                  />
                </Item.Actions>
              </Item>

              <template v-if="projectPicker.loading">
                <Item
                  v-for="index in projectPicker.nextBatch"
                  :key="'wire-' + index"
                  size="small"
                  aria-hidden="true"
                >
                  <Item.Media>
                    <Skeleton
                      variant="rectangle"
                      width="2rem"
                      height="2rem"
                    />
                  </Item.Media>
                  <Item.Content>
                    <div class="flex flex-col gap-(--spacing-xs)">
                      <Skeleton
                        :width="wireWidths[(index - 1) % wireWidths.length]"
                        height="0.875rem"
                      />
                      <Skeleton
                        :width="wireSubWidths[(index - 1) % wireSubWidths.length]"
                        height="0.75rem"
                      />
                    </div>
                  </Item.Content>
                </Item>
              </template>
            </Item.List>

            <div
              v-if="projectPicker.remaining"
              class="border-t border-(--border-default) p-(--spacing-2xs)"
            >
              <Button
                type="button"
                :label="copy.loadMore(projectPicker.nextBatch)"
                variant="ghost"
                size="small"
                class="w-full"
                :loading="projectPicker.loading"
                @click="projectPicker.loadMore"
              />
            </div>

            <p
              v-if="!projectPicker.matches.length"
              class="px-(--spacing-md) py-(--spacing-md) text-body-sm text-(--text-muted)"
            >
              {{ copy.projectNoMatch(projectPicker.query) }}
            </p>

            <span
              class="sr-only"
              role="status"
              >{{ projectPicker.summary }}</span
            >
          </div>
        </div>
      </template>
    </Card>
  </div>
</template>
```

## `sample.ts`

```ts
import type { ResourcePickerOption } from './create-resource-picker.vue'

export const sampleProjects: ResourcePickerOption[] = [
  { value: 'web-app', label: 'web-app', description: 'Astro · acme/web-app' },
  {
    value: 'black-friday-2025',
    label: 'black-friday-2025',
    description: 'Next.js · acme/black-friday-2025'
  },
  {
    value: 'black-friday-2026',
    label: 'black-friday-2026',
    description: 'Next.js · acme/black-friday-2026'
  },
  { value: 'docs-site', label: 'docs-site', description: 'Astro · acme/docs-site' },
  { value: 'docs-next', label: 'docs-next', description: 'Next.js · acme/docs-next' },
  { value: 'vue-sample', label: 'vue-sample', description: 'Vue · jane-doe/vue-sample' },
  { value: 'hello-world', label: 'hello-world', description: 'JavaScript · acme/hello-world' },
  { value: 'company-site', label: 'company-site', description: 'HTML · acme/company-site' },
  { value: 'company-docs', label: 'company-docs', description: 'HTML · acme/company-docs' },
  { value: 'analytics-pro', label: 'analytics-pro', description: 'Next.js · acme/analytics-pro' },
  { value: 'analytics-api', label: 'analytics-api', description: 'Next.js · acme/analytics-api' },
  {
    value: 'react-dashboard',
    label: 'react-dashboard',
    description: 'React · acme/react-dashboard'
  },
  { value: 'docs-portal', label: 'docs-portal', description: 'Vue · acme/docs-portal' },
  { value: 'ecommerce-v2', label: 'ecommerce-v2', description: 'Nuxt · acme/ecommerce-v2' },
  {
    value: 'ecommerce-storefront',
    label: 'ecommerce-storefront',
    description: 'Nuxt · acme/ecommerce-storefront'
  },
  {
    value: 'marketing-site',
    label: 'marketing-site',
    description: 'Astro · acme/marketing-site'
  },
  { value: 'blog-platform', label: 'blog-platform', description: 'Astro · acme/blog-platform' },
  { value: 'status-page', label: 'status-page', description: 'Svelte · acme/status-page' },
  { value: 'mobile-app', label: 'mobile-app', description: 'Svelte · acme/mobile-app' }
]

export const sampleSelected = 'web-app'

/** A firewall the OptionalBinding variant can bind. */
export interface ResourcePickerFirewall {
  /** Stable key. */
  value: string
  /** Display name. */
  label: string
  /** Its rules and modules, already phrased. */
  description?: string
}

export const sampleFirewalls: ResourcePickerFirewall[] = [
  { value: 'production-firewall', label: 'production-firewall', description: '12 rules · WAF' },
  { value: 'api-firewall', label: 'api-firewall', description: '4 rules · Rate limiting' },
  { value: 'docs-firewall', label: 'docs-firewall', description: '1 rule · Bot Manager' },
  { value: 'staging-firewall', label: 'staging-firewall', description: '3 rules · WAF' },
  {
    value: 'checkout-firewall',
    label: 'checkout-firewall',
    description: '8 rules · WAF, Bot Manager'
  },
  {
    value: 'partner-api-firewall',
    label: 'partner-api-firewall',
    description: '2 rules · Network Shield'
  },
  { value: 'marketing-firewall', label: 'marketing-firewall', description: '1 rule · WAF' }
]
export const sampleFirewallModules = [
  {
    key: 'ddos',
    title: 'DDoS Protection',
    description: 'Absorbs volumetric attacks at the network layer. Always on.',
    locked: true
  },
  {
    key: 'waf',
    title: 'WAF',
    description: 'Inspects each request and blocks the OWASP Top 10 attack classes.'
  },
  {
    key: 'networkShield',
    title: 'Network Shield',
    description: 'Blocks traffic by country, ASN or IP range using network lists.'
  },
  {
    key: 'botManager',
    title: 'Bot Manager',
    description: 'Scores automated traffic and challenges the requests that fail.'
  }
]
```

## `composables/use-paged-list.ts`

```ts
import {
  computed,
  type ComputedRef,
  type MaybeRefOrGetter,
  ref,
  toValue,
  type WritableComputedRef
} from 'vue'

import type { ResourcePickerOption } from '../create-resource-picker.vue'

const PAGE_SIZE = 5

export interface PagedListSummaryCopy {
  loading: (count: number) => string
  noMatch: (query: string) => string
  shown: (shown: number, total: number) => string
  count: (count: number) => string
}

export interface UsePagedListReturn {
  query: WritableComputedRef<string>
  paged: ComputedRef<boolean>
  matches: ComputedRef<ResourcePickerOption[]>
  visible: ComputedRef<ResourcePickerOption[]>
  remaining: ComputedRef<number>
  nextBatch: ComputedRef<number>
  summary: ComputedRef<string>
  showMore: () => void
}

export const usePagedList = (
  source: MaybeRefOrGetter<ResourcePickerOption[]>,
  text: MaybeRefOrGetter<PagedListSummaryCopy>,
  loading: MaybeRefOrGetter<boolean>,
  chosen: MaybeRefOrGetter<string>
): UsePagedListReturn => {
  const options = computed(() => toValue(source))
  const queryText = ref('')
  const query = computed({
    get: () => queryText.value,
    set: (value: string) => {
      queryText.value = value
    }
  })
  const shown = ref(PAGE_SIZE)

  const chosenIndex = options.value.findIndex((option) => option.value === toValue(chosen))
  if (chosenIndex >= PAGE_SIZE) shown.value = Math.ceil((chosenIndex + 1) / PAGE_SIZE) * PAGE_SIZE

  const paged = computed(() => options.value.length > PAGE_SIZE)
  const matches = computed(() => {
    const text = query.value.trim().toLowerCase()
    if (!text) return options.value
    return options.value.filter(
      (option) =>
        option.label.toLowerCase().includes(text) ||
        String(option.description ?? '')
          .toLowerCase()
          .includes(text)
    )
  })
  const visible = computed(() => matches.value.slice(0, shown.value))
  const remaining = computed(() => Math.max(0, matches.value.length - visible.value.length))
  const nextBatch = computed(() => Math.min(PAGE_SIZE, remaining.value))

  const summary = computed(() => {
    const copy = toValue(text)
    if (toValue(loading)) return copy.loading(nextBatch.value)
    if (query.value.trim() && !matches.value.length) return copy.noMatch(query.value)
    if (remaining.value) return copy.shown(visible.value.length, matches.value.length)
    return query.value.trim()
      ? copy.shown(matches.value.length, options.value.length)
      : copy.count(options.value.length)
  })

  const showMore = () => {
    shown.value += PAGE_SIZE
  }

  return { query, paged, matches, visible, remaining, nextBatch, summary, showMore }
}
```

## `resource-picker-copy.ts`

```ts
export const RESOURCE_PICKER_COPY = {
  projectTitle: 'Project',
  projectIntro:
    'What this service serves on each environment, so one service can serve different projects on Production and Preview.',
  existingProject: 'Existing project',
  newProject: 'New project',
  projectSourceLabel: 'Where the project comes from',
  noProjectYet: 'There is no project to bind yet, so a new one is created with this service.',
  existingProjectHint:
    'The release serves the latest ready version of the selected project, and an older one can be pinned from the deployment.',
  nameLabel: 'Name',
  namePlaceholder: 'my-project',
  nameHint: 'Lowercase letters, numbers, and hyphens.',
  searchProjects: 'Search projects',
  projectsLabel: 'Projects',
  loadMore: (count: number) => `Load ${count} more`,
  projectNoMatch: (query: string) =>
    `No project matches “${query}”. Create one instead, or clear the search.`,
  projectsLoading: (count: number) => `Loading ${count} more projects`,
  projectStatusNoMatch: (query: string) => `No project matches ${query}`,
  projectsShown: (shown: number, total: number) => `${shown} of ${total} projects`,
  projectsCount: (count: number) => `${count} projects`,

  firewallToggle: 'Protect with a firewall',
  firewallToggleDescription:
    'Filters requests before they reach your code. Off by default. Turn it on to bind an existing firewall, or create one with the project.',
  existingFirewall: 'Existing firewall',
  newFirewall: 'New firewall',
  firewallSourceLabel: 'Where the firewall comes from',
  firewallNameLabel: 'Firewall name',
  firewallNameHint: 'Created alongside the resource this flow provisions.',
  firewallNamePlaceholder: 'my-firewall',
  searchFirewalls: 'Search firewalls',
  firewallsLabel: 'Firewalls',
  firewallNoMatch: (query: string) =>
    `No firewall matches “${query}”. Create one instead, or clear the search.`,
  firewallsLoading: (count: number) => `Loading ${count} more firewalls`,
  firewallStatusNoMatch: (query: string) => `No firewall matches ${query}`,
  firewallsShown: (shown: number, total: number) => `${shown} of ${total} firewalls`,
  firewallsCount: (count: number) => `${count} firewalls`,
  firewallModules: 'Firewall modules'
}

export type ResourcePickerCopy = typeof RESOURCE_PICKER_COPY
```
