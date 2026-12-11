<script setup lang="ts">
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
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, reactive, ref } from 'vue'

  import {
    BUILDER_PHASES,
    type RuleForm,
    ruleFormFactory,
    type RuleSeed,
    variablesFor
  } from './view-rule-list.rule-builder'
  import { RULE_LIST_COPY, type RuleListCopy } from './view-rule-list.rule-list-copy'
  import { useBehaviorDrag } from './view-rule-list.use-behavior-drag'
  import { useRuleBehaviors } from './view-rule-list.use-rule-behaviors'
  import { useRuleBuilderForm } from './view-rule-list.use-rule-builder-form'
  import type { RuleListPhase } from './view-rule-list.vue'
  import RuleBehaviorsCard from './view-rule-list-rule-behaviors-card.vue'
  import RuleCriteriaEditor from './view-rule-list-rule-criteria-editor.vue'

  export interface RuleBuilderDrawerProps {
    /** The rule being edited, or nothing for a new one. */
    seed?: RuleSeed | null
    /** The phase a new rule starts in. */
    newPhase?: RuleListPhase
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<RuleListCopy>
  }

  const props = withDefaults(defineProps<RuleBuilderDrawerProps>(), {
    seed: null,
    newPhase: 'request',
    labels: () => ({})
  })

  const emit = defineEmits<{
    apply: [form: RuleForm]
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
  const phaseLabel = computed(
    () => BUILDER_PHASES.find((phase) => phase.value === form.phase)?.label ?? form.phase
  )

  const { submitting, nameError, criteriaErrors, argumentMissing, submit } = useRuleBuilderForm(
    form,
    { open, seed: () => props.seed, newPhase: () => props.newPhase, formFor },
    formEl,
    () => emit('apply', form),
    copy
  )
  const behaviorList = useRuleBehaviors(form, newBehavior)
  const drag = useBehaviorDrag(form)
  const variablesForPhase = computed(() => variablesFor(form.phase))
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
    v-model:open="open"
    size="large"
    side="end"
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
                          v-for="phase in BUILDER_PHASES"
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
                :labels="labels"
              />
            </SettingsGroup>

            <SettingsGroup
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
          <div class="flex w-full flex-wrap items-center justify-end gap-(--spacing-sm)">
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
          </div>
        </PanelFooter>
      </form>
    </DrawerContent>
  </Drawer>
</template>
