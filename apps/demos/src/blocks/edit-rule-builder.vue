<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import DrawerTrigger from '@aziontech/ui/drawer-trigger'
  import Item from '@aziontech/ui/item'
  import Kbd from '@aziontech/ui/kbd'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import type { SelectOptionItem } from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { focusFirstInvalid } from '@aziontech/ui/utils/focus-invalid'
  import { computed, nextTick, reactive, ref, watch } from 'vue'

  import { RULE_BUILDER_COPY, type RuleBuilderCopy } from './edit-rule-builder.rule-builder-copy'
  import { createCatalog, phaseOptions } from './edit-rule-builder.rule-catalog'
  import { createIds, criteriaErrorsOf, isValid, keepInPhase, valuesOf } from './edit-rule-builder.rule-form'
  import RuleBehaviors from './edit-rule-builder-rule-behaviors.vue'
  import RuleCriteria from './edit-rule-builder-rule-criteria.vue'
  import RuleGeneral from './edit-rule-builder-rule-general.vue'
  import RuleLeaveDialog from './edit-rule-builder-rule-leave-dialog.vue'

  /** One condition: a variable compared with an argument. */
  export interface RuleBuilderCondition {
    /** How the condition joins the one before it, and or or; null on the first condition of a group, as the Rules Engine conditional. */
    join?: 'and' | 'or' | null
    /** The variable to compare, such as the request URI. */
    variable: string
    /** The comparison, such as is-equal or matches. */
    operator: string
    /** The value compared with; empty for exists and does-not-exist. */
    argument: string
  }

  /** One behavior: its type and the argument fields that type takes. */
  export interface RuleBuilderBehavior {
    /** The behavior, such as rewrite-request or set-cache-policy. */
    type: string
    /** The argument fields, such as target or cacheId. */
    [field: string]: string
  }

  /** A rule as the drawer opens on it, and the values Save sends. */
  export interface RuleBuilderRule {
    /** Names the rule in the list. */
    name: string
    /** A note for whoever reads the rule next. */
    description: string
    /** The phase the rule runs in, one of `phases`. */
    phase: string
    /** Groups of conditions, every one of which must match; inside a group each condition joins the one before by its join, and `and` is read before `or`. */
    criteria: RuleBuilderCondition[][]
    /** What the rule does, top to bottom. */
    behaviors: RuleBuilderBehavior[]
    /** Whether the rule runs. */
    active: boolean
  }

  /** A phase a rule can run in, such as an application's request and response or a firewall's single phase. */
  export interface RuleBuilderPhase {
    /** Sent as the rule's `phase`. */
    value: string
    /** The choice card title, e.g. Request phase. */
    label: string
    /** One sentence on what rules in this phase act on. */
    description: string
  }

  /** A policy a policy behavior can pick; `scope: 'any'` also runs in the response phase. */
  export interface RuleBuilderPolicy {
    /** The policy id. */
    value: string
    /** The policy name. */
    label: string
    /** request, or any. */
    scope: string
  }

  /** One argument field of a behavior, such as the rate of a rate limit. */
  export interface RuleBuilderBehaviorField {
    /** The key the value is saved under in the behavior. */
    field: string
    /** The field name; shown above the field when the behavior takes more than one. */
    label: string
    /** What the empty field shows. */
    placeholder?: string
    /** The fixed choices of the field, such as Logging and Blocking; with none, the field takes text. */
    options?: SelectOptionItem[]
    /** The list of the account the field picks from, a key of `options` in `sources`. */
    source?: string
    /** The value a new behavior starts with. */
    initial?: string
    /** Whether the field can stay empty. */
    optional?: boolean
    /** The lowest and highest whole number the field takes. */
    range?: [min: number, max: number]
    /** Shows the field only while another field holds this value. */
    when?: { field: string; value: string }
  }

  /** A behavior the resource offers, such as Deny or Set Rate Limit. */
  export interface RuleBuilderBehaviorDefinition {
    /** Sent as the behavior's `type`. */
    value: string
    /** The behavior name in the list. */
    label: string
    /** The phases that offer it; left out, every rule offers it. */
    phases?: string[]
    /** Whether nothing after it runs, as after Deny. */
    ends?: boolean
    /** The argument fields it takes, in order. */
    fields?: RuleBuilderBehaviorField[]
  }

  /** A variable that takes only some comparisons or a fixed list of values. */
  export interface RuleBuilderVariable {
    /** The variable, such as ${network}. */
    value: string
    /** The comparisons it takes; left out, all of them. */
    operators?: string[]
    /** The values it can be compared with; left out, the argument is typed. */
    options?: SelectOptionItem[]
  }

  /** The option lists the select arguments read; an account list left out is empty, and the variables left out are the ones of the Rules Engine. */
  export interface RuleBuilderSources {
    /** Options per select argument source, keyed by source (`cache-settings`, `services`). */
    options?: Record<string, SelectOptionItem[]>
    /** The policies a policy behavior picks from. */
    policies?: RuleBuilderPolicy[]
    /** The behaviors the resource offers; left out, the ones of an application. */
    behaviors?: RuleBuilderBehaviorDefinition[]
    /** The variables every phase offers to a condition. */
    variables?: (string | RuleBuilderVariable)[]
    /** The variables only one phase offers, keyed by phase. */
    phaseVariables?: Record<string, string[]>
    /** The network lists an is-in-list or is-not-in-list condition picks from. */
    networkLists?: SelectOptionItem[]
  }

  export interface RuleBuilderProps {
    /** The rule to edit: the drawer becomes Edit rule with the phase locked. Left out, it adds a new rule. */
    rule?: RuleBuilderRule | null
    /** The save is in flight: the form locks and Save spins; when it ends with no error the drawer closes. */
    loading?: boolean
    /** Why the save failed, shown in the danger alert at the top of the drawer; the form is kept. */
    error?: string
    /** The drawer starts open when `v-model:open` is not bound. */
    defaultOpen?: boolean
    /** The phases a rule can run in; one phase shows it locked and an empty list hides the phase. Left out, an application's request and response. */
    phases?: RuleBuilderPhase[]
    /** The phase a new rule starts in, one of `phases`, such as the phase whose Add rule was pressed. Left out, the first one. */
    defaultPhase?: string
    /** Whether the rule carries a status the user can switch; off drops the Status group, for an API with no active field. */
    showStatus?: boolean
    /** The option lists for select arguments, variables and network lists. */
    sources?: RuleBuilderSources
    /** Shows the rule without editing: every field is locked, Save and Delete rule are gone and Cancel reads Close. */
    readonly?: boolean
    /** Renders the Add rule or Edit rule trigger; false when the app opens the drawer through `v-model:open`. */
    trigger?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: RuleBuilderLabels
  }

  /** The drawer's own copy; any key replaces the English default. */
  export type RuleBuilderLabels = Partial<RuleBuilderCopy>

  const props = withDefaults(defineProps<RuleBuilderProps>(), {
    rule: null,
    loading: false,
    error: '',
    defaultOpen: false,
    phases: undefined,
    defaultPhase: undefined,
    showStatus: true,
    sources: () => ({}),
    readonly: false,
    trigger: true,
    labels: () => ({})
  })

  const emit = defineEmits<{
    submit: [event: Event, values: RuleBuilderRule]
    delete: [event: Event, rule: RuleBuilderRule]
  }>()

  const copy = computed<RuleBuilderCopy>(() => ({ ...RULE_BUILDER_COPY, ...props.labels }))
  const phases = computed(() => props.phases ?? phaseOptions(copy.value))
  const startPhase = () => {
    const offered = phases.value.map(({ value }) => value)
    return offered.find((value) => value === props.defaultPhase) ?? offered[0] ?? ''
  }
  const open = defineModel<boolean>('open', { default: false })
  if (props.defaultOpen && !open.value) open.value = true
  const editing = computed(() => props.rule !== null)

  const catalog = createCatalog(
    () => props.sources,
    () => copy.value
  )
  const { newCondition, newBehavior, blankForm, formFor } = createIds(catalog)

  const form = reactive(blankForm(startPhase()))
  const submitted = ref(false)
  const submitting = computed(() => props.loading)
  const locked = computed(() => submitting.value || props.readonly)
  const pending = ref(false)
  const saveError = ref('')
  const nameError = computed(() => submitted.value && !form.name.trim())
  const criteriaErrors = computed(() =>
    submitted.value ? criteriaErrorsOf(form, copy.value, catalog) : []
  )
  const leaveGuard = useLeaveGuard(() => form, {
    enabled: () => open.value && !locked.value,
    onDiscard: (baseline) => Object.assign(form, baseline)
  })
  const close = () => {
    leaveGuard.commit()
    open.value = false
  }
  const requestOpen = async (next: boolean) => {
    if (next) open.value = true
    else if (!submitting.value && (await leaveGuard.confirmLeave())) open.value = false
  }

  watch(
    open,
    (isOpen) => {
      if (!isOpen) return
      Object.assign(form, formFor(props.rule, startPhase()))
      leaveGuard.commit()
      submitted.value = false
      pending.value = false
      saveError.value = ''
    },
    { immediate: true }
  )
  if (open.value) saveError.value = props.error

  const title = computed(() => {
    if (props.readonly) return copy.value.ruleTitle
    return editing.value ? copy.value.editRule : copy.value.addRule
  })

  watch(
    () => form.phase,
    (phase) => {
      if (!editing.value) keepInPhase(form, phase, catalog, newBehavior)
    }
  )
  const formEl = ref<HTMLFormElement | null>(null)

  watch(
    () => props.error,
    (message) => {
      if (open.value) saveError.value = message
    }
  )

  watch(
    () => props.loading,
    (now, was) => {
      if (!was || now || !pending.value) return
      pending.value = false
      if (props.error) {
        saveError.value = props.error
        return
      }
      close()
    }
  )
  const remove = (event: Event) => {
    if (props.rule) emit('delete', event, props.rule)
  }

  const submit = async (event: Event) => {
    submitted.value = true
    if (locked.value) return
    if (!isValid(form, catalog)) {
      void focusFirstInvalid(formEl.value)
      return
    }
    saveError.value = ''
    emit('submit', event, valuesOf(form, catalog))
    await nextTick()
    if (props.loading) {
      pending.value = true
      return
    }
    if (props.error) {
      saveError.value = props.error
      return
    }
    close()
  }

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  useShortcuts({
    keys: 'meta+enter',
    label: copy.value.saveShortcut,
    group: copy.value.shortcutGroup,
    element: formEl,
    when: () => open.value && !locked.value,
    handler: () => formEl.value?.requestSubmit()
  })
</script>

<template>
  <Drawer
    data-block="edit/edit-rule-builder"
    :open="open"
    size="large"
    side="end"
    :dismissible="!submitting"
    :closable="!submitting"
    @update:open="requestOpen"
  >
    <DrawerTrigger v-if="trigger">
      <Button
        v-if="editing"
        :label="copy.editRule"
        icon="az az-pencil"
        variant="outline"
        size="medium"
      />
      <div
        v-else
        class="w-full md:w-fit"
      >
        <Button
          :label="copy.addRule"
          icon="az az-plus"
          variant="outline"
          size="medium"
          class="w-full"
        />
      </div>
    </DrawerTrigger>
    <DrawerContent>
      <form
        ref="formEl"
        class="flex min-h-0 flex-1 flex-col"
        :aria-label="title"
        novalidate
        @submit.prevent="submit"
      >
        <PanelHeader class="w-full">
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
            <DrawerTitle>{{ title }}</DrawerTitle>
            <p class="text-body-sm text-(--text-muted)">{{ copy.intro }}</p>
          </div>
        </PanelHeader>

        <PanelBody>
          <div
            v-if="saveError"
            class="mb-(--spacing-md)"
          >
            <Alert
              severity="danger"
              :label="saveError"
              data-testid="rule-builder-save-error"
            />
          </div>
          <fieldset
            class="m-0 flex min-w-0 flex-col border-0 p-0"
            :disabled="locked"
          >
            <legend class="sr-only">{{ title }}</legend>
            <RuleGeneral
              v-model:name="form.name"
              v-model:description="form.description"
              :phase="form.phase"
              :phases="phases"
              :editing="editing"
              :disabled="locked"
              :name-error="nameError"
              :labels="labels"
              @update:phase="(value: string) => (form.phase = value)"
            />

            <RuleCriteria
              v-model:criteria="form.criteria"
              :phase="form.phase"
              :disabled="locked"
              :errors="criteriaErrors"
              :new-item="newCondition"
              :catalog="catalog"
              :labels="labels"
            />

            <RuleBehaviors
              v-model:behaviors="form.behaviors"
              :phase="form.phase"
              :disabled="locked"
              :submitted="submitted"
              :new-item="() => newBehavior(form.phase)"
              :catalog="catalog"
              :labels="labels"
            />

            <SettingsGroup
              v-if="showStatus"
              :label="copy.statusLabel"
              :hint="copy.statusHint"
            >
              <Card :padded="false">
                <template #default>
                  <Item.List>
                    <SettingsRow
                      :title="copy.activeTitle"
                      :description="copy.activeDescription"
                      variant="compact"
                    >
                      <Switch
                        v-model="form.active"
                        :aria-label="copy.activeTitle"
                        :disabled="locked"
                      />
                    </SettingsRow>
                  </Item.List>
                </template>
              </Card>
            </SettingsGroup>
          </fieldset>
        </PanelBody>

        <PanelFooter>
          <Button
            v-if="editing && !readonly"
            key="delete"
            type="button"
            :label="copy.deleteRule"
            variant="ghost"
            size="medium"
            icon="az az-trash"
            class="me-auto"
            :disabled="submitting"
            @click="remove"
          />
          <Button
            type="button"
            :label="readonly ? copy.close : copy.cancel"
            variant="outline"
            size="medium"
            :disabled="submitting"
            @click="requestOpen(false)"
          />
          <Button
            v-if="!readonly"
            key="save"
            variant="primary"
            size="medium"
            :loading="submitting"
            type="submit"
            :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
          >
            {{ copy.save }}
            <Kbd
              meta
              key-name="enter"
              size="small"
              aria-hidden="true"
            />
          </Button>
        </PanelFooter>
      </form>
    </DrawerContent>
  </Drawer>
  <RuleLeaveDialog
    data-block="edit/edit-rule-builder"
    :guard="leaveGuard"
  />
</template>
