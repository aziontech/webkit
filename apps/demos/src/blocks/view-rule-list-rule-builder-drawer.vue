<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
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
  import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, nextTick, reactive, ref, toRaw, watch } from 'vue'

  import {
    BUILDER_PHASES,
    type RuleBuilderSources,
    ruleCatalog,
    type RuleForm,
    ruleFormFactory,
    type RuleSeed
  } from './view-rule-list.rule-builder'
  import { sampleRuleSources } from './view-rule-list.sample'
  import { useBehaviorDrag } from './view-rule-list.use-behavior-drag'
  import { useRuleBehaviors } from './view-rule-list.use-rule-behaviors'
  import { useRuleBuilderForm } from './view-rule-list.use-rule-builder-form'
  import type { RuleListPhase } from './view-rule-list.vue'
  import RuleBehaviorsCard from './view-rule-list-rule-behaviors-card.vue'
  import RuleCriteriaEditor from './view-rule-list-rule-criteria-editor.vue'
  import RuleListLeaveDialog from './view-rule-list-rule-list-leave-dialog.vue'

  export interface RuleBuilderDrawerProps {
    /** The rule being edited, or nothing for a new one. */
    seed?: RuleSeed | null
    /** The phase a new rule starts in. */
    newPhase?: RuleListPhase
    /** The app is saving the rule: the form locks and Save spins. Close the drawer through `v-model:open` once it is saved. */
    saving?: boolean
    /** Why the save failed, shown in a danger alert at the top of the form; the drawer stays open. */
    error?: string
    /** The behaviors, operators, variables and argument options the builder offers. Each one left out renders the sample. */
    sources?: Partial<RuleBuilderSources>
  }

  const props = withDefaults(defineProps<RuleBuilderDrawerProps>(), {
    seed: null,
    newPhase: 'request',
    saving: false,
    error: '',
    sources: () => ({})
  })

  const emit = defineEmits<{
    submit: [event: SubmitEvent, form: RuleForm]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  const { newCondition, newBehavior, blankForm, formFor } = ruleFormFactory()
  const form = reactive(blankForm())
  const formEl = ref<HTMLElement | null>(null)
  const editing = computed(() => Boolean(props.seed))
  const phaseLabel = computed(
    () => BUILDER_PHASES.find((phase) => phase.value === form.phase)?.label ?? form.phase
  )

  const catalog = computed(() => ruleCatalog({ ...sampleRuleSources, ...props.sources }))

  const { submitting, nameError, criteriaErrors, argumentMissing, submit } = useRuleBuilderForm(
    form,
    { open, seed: () => props.seed, newPhase: () => props.newPhase, formFor },
    formEl,
    {
      saving: () => props.saving,
      isValid: (value) => catalog.value.formIsValid(value),
      onSubmit: (event) => emit('submit', event, structuredClone(toRaw(form)))
    }
  )
  const guard = useLeaveGuard(() => form, {
    enabled: () => open.value && !submitting.value,
    onDiscard: (baseline) => Object.assign(form, baseline)
  })
  watch(open, (isOpen) => {
    if (isOpen) nextTick(() => guard.commit())
  })
  watch(
    () => props.saving,
    (now, before) => {
      if (before && !now && !props.error) guard.commit()
    }
  )
  const requestOpen = async (next: boolean) => {
    if (next) open.value = true
    else if (await guard.confirmLeave()) open.value = false
  }
  const behaviorList = useRuleBehaviors(form, newBehavior, () => catalog.value)
  const drag = useBehaviorDrag(form)
  const variablesForPhase = computed(() => catalog.value.variablesFor(form.phase))
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  useShortcuts({
    keys: 'meta+enter',
    label: 'Save rule',
    group: 'Drawer',
    element: formEl,
    when: () => open.value && !submitting.value,
    handler: () => formEl.value?.closest('form')?.requestSubmit()
  })
</script>

<template>
  <Drawer
    :open="open"
    size="large"
    side="end"
    @update:open="requestOpen"
  >
    <DrawerContent>
      <form
        ref="formEl"
        class="flex min-h-0 flex-1 flex-col"
        :aria-label="editing ? 'Edit rule' : 'Add rule'"
        novalidate
        @submit.prevent="submit"
      >
        <PanelHeader class="w-full">
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
            <DrawerTitle>{{ editing ? 'Edit rule' : 'Add rule' }}</DrawerTitle>
            <p class="text-body-sm text-(--text-muted)">
              Choose when this rule runs and what it does.
            </p>
          </div>
        </PanelHeader>

        <PanelBody>
          <Alert
            v-if="error"
            class="mb-(--layout-group-gap)"
            severity="danger"
            :label="error"
          />
          <fieldset
            class="m-0 flex min-w-0 flex-col border-0 p-0"
            :disabled="submitting"
          >
            <legend class="sr-only">{{ editing ? 'Edit rule' : 'Add rule' }}</legend>
            <SettingsGroup
              label="General"
              hint="Names the rule in the list and in the deployment log."
            >
              <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
                <Field
                  :disabled="submitting"
                  required
                  :invalid="nameError"
                >
                  <Field.Label for="rule-name">Name</Field.Label>
                  <Input
                    id="rule-name"
                    v-model="form.name"
                    size="large"
                    placeholder="My rule"
                  />
                  <Field.Description v-if="nameError">Name is required.</Field.Description>
                </Field>

                <Field :disabled="submitting">
                  <Field.Label for="rule-description">Description</Field.Label>
                  <Input
                    id="rule-description"
                    v-model="form.description"
                    size="large"
                    placeholder="Optional"
                  />
                  <Field.Description
                    >For whoever reads this rule next. It never affects what the rule
                    does.</Field.Description
                  >
                </Field>
              </div>
            </SettingsGroup>

            <SettingsGroup
              label="Phase"
              hint="When the rule runs. Request rules act on what arrives at the service; response rules act on what leaves it. The two are separate programs and never interleave."
            >
              <Card :padded="false">
                <template #default>
                  <div class="flex flex-col gap-(--spacing-md) p-(--spacing-md)">
                    <div class="flex flex-col gap-(--spacing-xs)">
                      <p
                        v-if="editing"
                        class="m-0 text-label-md text-(--text-default)"
                      >
                        {{ phaseLabel }}
                      </p>
                      <RadioGroup
                        v-else
                        v-model="form.phase"
                        variant="card"
                        name="rule-phase"
                        aria-label="Phase"
                        :disabled="submitting"
                      >
                        <RadioGroup.Item
                          v-for="phase in BUILDER_PHASES"
                          :key="phase.value"
                          :value="phase.value"
                          :description="phase.description"
                          >{{ phase.label }}</RadioGroup.Item
                        >
                      </RadioGroup>
                      <FieldDescription v-if="editing"
                        >A rule’s phase is set when it is created. Create a rule in the other phase
                        to run these behaviors there.</FieldDescription
                      >
                    </div>
                  </div>
                </template>
              </Card>
            </SettingsGroup>

            <SettingsGroup
              label="Criteria"
              hint="The conditions that decide whether the rule runs. Every condition in a group must match, and any one group is enough."
            >
              <RuleCriteriaEditor
                v-model:groups="form.criteria"
                :new-condition="newCondition"
                :errors="criteriaErrors"
                :variables="variablesForPhase"
                :operators="catalog.operators"
                :submitting="submitting"
              />
            </SettingsGroup>

            <SettingsGroup
              label="Behaviors"
              hint="What the rule does when its criteria are met, run top to bottom in this order."
            >
              <RuleBehaviorsCard
                :form="form"
                :submitting="submitting"
                :argument-missing="argumentMissing"
                :list="behaviorList"
                :drag="drag"
                :catalog="catalog"
              />
            </SettingsGroup>

            <SettingsGroup
              label="Status"
              hint="An inactive rule stays in the list and in its place in the order, but is skipped at runtime."
            >
              <Card :padded="false">
                <template #default>
                  <Item.List>
                    <SettingsRow
                      title="Active"
                      description="Turn the rule on right after it is created."
                      variant="compact"
                    >
                      <Switch
                        v-model="form.active"
                        aria-label="Active"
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
          <div class="flex w-full flex-wrap items-center justify-end gap-(--spacing-sm)">
            <Button
              type="button"
              label="Cancel"
              variant="outline"
              size="medium"
              :disabled="submitting"
              @click="requestOpen(false)"
            />
            <Button
              variant="primary"
              size="medium"
              :loading="submitting"
              type="submit"
              :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
            >
              Save
              <Kbd
                meta
                key-name="enter"
                size="small"
                aria-hidden="true"
              />
            </Button>
          </div>
        </PanelFooter>
      </form>
      <RuleListLeaveDialog :guard="guard" />
    </DrawerContent>
  </Drawer>
</template>
