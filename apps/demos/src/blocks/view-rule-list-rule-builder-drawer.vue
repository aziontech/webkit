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
  import { computed, nextTick, reactive, ref, watch } from 'vue'

  import {
    builderPhasesOf,
    catalogLookup,
    type RuleBuilderCatalog,
    type RuleForm,
    ruleFormFactory,
    type RuleSeed
  } from './view-rule-list.rule-builder'
  import { RULE_CATALOG } from './view-rule-list.rule-catalog-copy'
  import { RULE_LIST_COPY, type RuleListCopy } from './view-rule-list.rule-list-copy'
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
    /** The app is saving the rule: the form locks and Save spins; when it ends with no `saveError`, the drawer closes. Left false through the `apply` handler, the drawer closes at once. */
    saving?: boolean
    /** Why the save was refused, shown in a danger alert above the form; the drawer stays open. */
    saveError?: string
    /** The behaviors, variables, policies, cache settings and services the form offers. Left out, the platform's behaviors and variables, with no policy, cache setting or service to pick. */
    catalog?: RuleBuilderCatalog
    /** Whether the rule carries a status the user can switch; off drops the Status group, for an API with no active field. */
    showStatus?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<RuleListCopy>
  }

  const props = withDefaults(defineProps<RuleBuilderDrawerProps>(), {
    seed: null,
    newPhase: 'request',
    saving: false,
    saveError: '',
    catalog: undefined,
    showStatus: true,
    labels: () => ({})
  })

  const emit = defineEmits<{
    apply: [event: Event, form: RuleForm]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  const copy = computed<RuleListCopy>(() => ({ ...RULE_LIST_COPY, ...props.labels }))
  const formTitle = computed(() =>
    editing.value ? copy.value.editRule : copy.value.builderAddRule
  )

  const { newCondition, newBehavior, blankForm, formFor } = ruleFormFactory()
  const form = reactive(blankForm())
  const formEl = ref<HTMLElement | null>(null)
  const editing = computed(() => Boolean(props.seed))
  const phases = computed(() => builderPhasesOf(copy.value))
  const phaseLabel = computed(
    () => phases.value.find((phase) => phase.value === form.phase)?.label ?? form.phase
  )
  const lookup = computed(() => catalogLookup(props.catalog ?? RULE_CATALOG))

  const { submitting, nameError, criteriaErrors, argumentMissing, submit } = useRuleBuilderForm(
    form,
    { open, seed: () => props.seed, newPhase: () => props.newPhase, formFor },
    formEl,
    {
      saving: () => props.saving,
      saveError: () => props.saveError,
      onSubmit: (event) => emit('apply', event, form),
      isValid: (value) => lookup.value.formIsValid(value)
    },
    copy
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
      if (before && !now && !props.saveError) guard.commit()
    }
  )
  const requestOpen = async (next: boolean) => {
    if (next) open.value = true
    else if (!submitting.value && (await guard.confirmLeave())) open.value = false
  }
  const behaviorList = useRuleBehaviors(
    form,
    newBehavior,
    () => lookup.value,
    () => editing.value
  )
  const drag = useBehaviorDrag(form)
  const variablesForPhase = computed(() => lookup.value.variablesFor(form.phase))
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  useShortcuts({
    keys: 'meta+enter',
    label: () => copy.value.saveRuleShortcut,
    group: () => copy.value.drawerShortcutGroup,
    element: formEl,
    when: () => open.value && !submitting.value,
    handler: () => formEl.value?.closest('form')?.requestSubmit()
  })
</script>

<template>
  <Drawer
    data-block="view/view-rule-list"
    :open="open"
    size="large"
    side="end"
    :dismissible="!submitting"
    :closable="!submitting"
    @update:open="requestOpen"
  >
    <DrawerContent>
      <form
        ref="formEl"
        class="flex min-h-0 flex-1 flex-col"
        :aria-label="formTitle"
        novalidate
        @submit.prevent="submit"
      >
        <PanelHeader class="w-full">
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
            <DrawerTitle>{{ formTitle }}</DrawerTitle>
            <p class="text-body-sm text-(--text-muted)">
              {{ copy.builderDescription }}
            </p>
          </div>
        </PanelHeader>

        <PanelBody>
          <Alert
            v-if="saveError"
            class="mb-(--layout-group-gap)"
            severity="danger"
            :label="saveError"
          />
          <fieldset
            class="m-0 flex min-w-0 flex-col border-0 p-0"
            :disabled="submitting"
          >
            <legend class="sr-only">{{ formTitle }}</legend>
            <SettingsGroup
              :label="copy.general"
              :hint="copy.generalHint"
            >
              <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
                <Field
                  :disabled="submitting"
                  required
                  :invalid="nameError"
                >
                  <Field.Label for="rule-name">{{ copy.name }}</Field.Label>
                  <Input
                    id="rule-name"
                    v-model="form.name"
                    size="large"
                    :placeholder="copy.namePlaceholder"
                  />
                  <Field.Description v-if="nameError">{{ copy.nameRequired }}</Field.Description>
                </Field>

                <Field :disabled="submitting">
                  <Field.Label for="rule-description">{{ copy.description }}</Field.Label>
                  <Input
                    id="rule-description"
                    v-model="form.description"
                    size="large"
                    :placeholder="copy.descriptionPlaceholder"
                  />
                  <Field.Description>{{ copy.descriptionHint }}</Field.Description>
                </Field>
              </div>
            </SettingsGroup>

            <SettingsGroup
              :label="copy.phase"
              :hint="copy.phaseHint"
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
                        :aria-label="copy.phase"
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
                      <FieldDescription v-if="editing">{{ copy.phaseFixed }}</FieldDescription>
                    </div>
                  </div>
                </template>
              </Card>
            </SettingsGroup>

            <SettingsGroup
              :label="copy.criteria"
              :hint="copy.criteriaHint"
            >
              <RuleCriteriaEditor
                v-model:groups="form.criteria"
                :new-condition="newCondition"
                :errors="criteriaErrors"
                :variables="variablesForPhase"
                :submitting="submitting"
                :labels="labels"
              />
            </SettingsGroup>

            <SettingsGroup
              :label="copy.behaviors"
              :hint="copy.behaviorsHint"
            >
              <RuleBehaviorsCard
                :form="form"
                :submitting="submitting"
                :argument-missing="argumentMissing"
                :list="behaviorList"
                :drag="drag"
                :lookup="lookup"
                :labels="labels"
              />
            </SettingsGroup>

            <SettingsGroup
              v-if="showStatus"
              :label="copy.status"
              :hint="copy.statusHint"
            >
              <Card :padded="false">
                <template #default>
                  <Item.List>
                    <SettingsRow
                      :title="copy.active"
                      :description="copy.activeDescription"
                      variant="compact"
                    >
                      <Switch
                        v-model="form.active"
                        :aria-label="copy.active"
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
            @click="requestOpen(false)"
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
      <RuleListLeaveDialog :guard="guard" />
    </DrawerContent>
  </Drawer>
</template>
