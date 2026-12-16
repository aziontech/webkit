<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import DrawerTrigger from '@aziontech/ui/drawer-trigger'
  import Field from '@aziontech/ui/field'
  import FieldDescription from '@aziontech/ui/field-description'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import Kbd from '@aziontech/ui/kbd'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import RadioGroup from '@aziontech/ui/radio-group'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, nextTick, reactive, ref, watch } from 'vue'

  import { RULE_BUILDER_COPY, type RuleBuilderCopy } from './lib/rule-builder-copy'
  import {
    behaviorAllowedIn,
    behaviorArgument,
    behaviorOptions,
    phaseOptions
  } from './lib/rule-catalog'
  import { createIds, criteriaErrorsOf, isValid, valuesOf } from './lib/rule-form'
  import RuleBehaviors from './parts/rule-behaviors.vue'
  import RuleCriteria from './parts/rule-criteria.vue'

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
    /** request or response. */
    phase: string
    /** Groups of conditions joined by or; inside a group each condition joins the one before by its join. */
    criteria: RuleBuilderCondition[][]
    /** What the rule does, top to bottom. */
    behaviors: RuleBuilderBehavior[]
    /** Whether the rule runs. */
    active: boolean
  }

  export interface RuleBuilderProps {
    /** The rule to edit: the drawer becomes Edit rule with the phase locked. Left out, it adds a new rule. */
    rule?: RuleBuilderRule | null
    /** The save is in flight: the form locks and Save spins; when it ends with no error the drawer closes. */
    loading?: boolean
    /** Why the save failed, shown in the danger alert at the top of the drawer; the form is kept. */
    error?: string
    /** The drawer starts open. */
    defaultOpen?: boolean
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
    labels: () => ({})
  })

  const emit = defineEmits<{
    submit: [event: Event, values: RuleBuilderRule]
  }>()

  const copy = computed<RuleBuilderCopy>(() => ({ ...RULE_BUILDER_COPY, ...props.labels }))
  const phases = computed(() => phaseOptions(copy.value))
  const open = ref(props.defaultOpen)
  const editing = computed(() => props.rule !== null)

  const { newCondition, newBehavior, blankForm, formFor } = createIds()

  const form = reactive(blankForm())
  const submitted = ref(false)
  const submitting = computed(() => props.loading)
  const pending = ref(false)
  const saveError = ref('')
  const nameError = computed(() => submitted.value && !form.name.trim())
  const criteriaErrors = computed(() => (submitted.value ? criteriaErrorsOf(form, copy.value) : []))

  watch(
    open,
    (isOpen) => {
      if (!isOpen) return
      Object.assign(form, formFor(props.rule))
      submitted.value = false
      pending.value = false
      saveError.value = ''
    },
    { immediate: true }
  )

  const title = computed(() => (editing.value ? copy.value.editRule : copy.value.addRule))
  const lockedPhase = computed(() => phases.value.find((phase) => phase.value === form.phase))

  watch(
    () => form.phase,
    (phase) => {
      form.behaviors.forEach((behavior, index) => {
        if (!behaviorAllowedIn(behavior.type, phase)) {
          form.behaviors[index] = { type: 'deliver', id: behavior.id }
          return
        }
        const argument = behaviorArgument(behavior.type)
        if (argument?.kind !== 'select') return
        const stillOffered = behaviorOptions(argument.source, phase).some(
          (option) => option.value === behavior[argument.field]
        )
        if (!stillOffered) behavior[argument.field] = ''
      })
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
      open.value = false
    }
  )
  const submit = async (event: Event) => {
    submitted.value = true
    if (submitting.value) return
    if (!isValid(form)) {
      nextTick(() =>
        formEl.value
          ?.querySelector<HTMLElement>(
            ':is(input, textarea, button)[aria-invalid="true"], :is(input, textarea, button)[aria-required="true"]'
          )
          ?.focus()
      )
      return
    }
    saveError.value = ''
    emit('submit', event, valuesOf(form))
    await nextTick()
    if (props.loading) {
      pending.value = true
      return
    }
    if (props.error) {
      saveError.value = props.error
      return
    }
    open.value = false
  }

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  useShortcuts({
    keys: 'meta+enter',
    label: copy.value.saveShortcut,
    group: copy.value.shortcutGroup,
    element: formEl,
    when: () => open.value && !submitting.value,
    handler: () => formEl.value?.requestSubmit()
  })
</script>

<template>
  <Drawer
    data-block="edit/edit-rule-builder"
    v-model:open="open"
    size="large"
    side="end"
  >
    <DrawerTrigger>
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
            :disabled="submitting"
          >
            <legend class="sr-only">{{ title }}</legend>
            <SettingsGroup
              :label="copy.generalLabel"
              :hint="copy.generalHint"
            >
              <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
                <Field
                  :disabled="submitting"
                  required
                  :invalid="nameError"
                >
                  <Field.Label for="rule-name">{{ copy.nameLabel }}</Field.Label>
                  <Input
                    id="rule-name"
                    v-model="form.name"
                    size="large"
                    :placeholder="copy.namePlaceholder"
                  />
                  <Field.Error v-if="nameError">{{ copy.nameRequired }}</Field.Error>
                </Field>

                <Field :disabled="submitting">
                  <Field.Label for="rule-description">{{ copy.descriptionLabel }}</Field.Label>
                  <Input
                    id="rule-description"
                    v-model="form.description"
                    size="large"
                    :placeholder="copy.descriptionPlaceholder"
                  />
                  <Field.Description>{{ copy.descriptionHelp }}</Field.Description>
                </Field>
              </div>
            </SettingsGroup>

            <SettingsGroup
              :label="copy.phaseLabel"
              :hint="copy.phaseHint"
            >
              <Card :padded="false">
                <template #default>
                  <div class="flex flex-col gap-(--spacing-md) p-(--spacing-md)">
                    <div class="flex flex-col gap-(--spacing-xs)">
                      <Item
                        v-if="editing"
                        variant="inline"
                        data-testid="edit-rule-builder__phase"
                      >
                        <Item.Content>
                          <Item.Title>{{ lockedPhase?.label }}</Item.Title>
                          <Item.Description>{{ lockedPhase?.description }}</Item.Description>
                        </Item.Content>
                      </Item>
                      <RadioGroup
                        v-else
                        v-model="form.phase"
                        variant="card"
                        name="rule-phase"
                        :aria-label="copy.phaseLabel"
                        :disabled="submitting"
                      >
                        <RadioGroup.Item
                          v-for="phase in phases"
                          :key="phase.value"
                          :value="phase.value"
                          :description="phase.description"
                          >{{ phase.label }}</RadioGroup.Item
                        >
                      </RadioGroup>
                      <FieldDescription v-if="editing">{{ copy.phaseLocked }}</FieldDescription>
                    </div>
                  </div>
                </template>
              </Card>
            </SettingsGroup>

            <RuleCriteria
              v-model:criteria="form.criteria"
              :phase="form.phase"
              :disabled="submitting"
              :errors="criteriaErrors"
              :new-item="newCondition"
              :labels="labels"
            />

            <RuleBehaviors
              v-model:behaviors="form.behaviors"
              :phase="form.phase"
              :disabled="submitting"
              :submitted="submitted"
              :new-item="newBehavior"
              :labels="labels"
            />

            <SettingsGroup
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
                        :disabled="submitting"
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
            type="button"
            :label="copy.cancel"
            variant="outline"
            size="medium"
            :disabled="submitting"
            @click="open = false"
          />
          <Button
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
</template>
