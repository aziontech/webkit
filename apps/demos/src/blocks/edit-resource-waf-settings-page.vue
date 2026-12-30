<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import { toast } from '@aziontech/ui/toast'
  import { computed, nextTick, ref, useId, watch } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy, resourceMenu } from './edit-resource.resource-copy'
  import { useSettingsDraft } from './edit-resource.use-settings-draft'
  import SettingsNoRecord from './edit-resource-settings-no-record.vue'
  import SettingsTabPage from './edit-resource-settings-tab-page.vue'

  /** Whether the WAF blocks matched requests or only logs them. */
  export type WafMode = 'blocking' | 'learning'
  /** How readily a threat family matches. */
  export type WafSensitivity = 'highest' | 'high' | 'medium' | 'low' | 'lowest'

  /** One threat family of the rule set. */
  export interface WafThreat {
    /** The threat family. */
    id: WafThreatId
    /** Whether the family is checked. */
    enabled: boolean
    /** How readily it matches. */
    sensitivity: WafSensitivity
  }

  /** The threat families a WAF rule set checks. */
  export type WafThreatId =
    | 'sql-injection'
    | 'remote-file-inclusion'
    | 'directory-traversal'
    | 'cross-site-scripting'
    | 'file-upload'
    | 'evading-tricks'
    | 'unwanted-access'
    | 'identified-attack'

  /** A WAF rule set as the settings form edits it. */
  export interface WafRuleSet {
    /** The rule set name. */
    name: string
    /** Whether the rule set runs. */
    active: boolean
    /** Blocking or learning. */
    mode: WafMode
    /** The threat families, in reading order. */
    threats: WafThreat[]
  }

  export interface WafSettingsPageProps {
    /** The saved rule set the form opens on. Left out, an empty state takes the form's place. */
    record?: WafRuleSet
    /** The save is in flight: the fields turn read-only and Save spins. */
    loading?: boolean
    /** Why the save failed; the edits are kept for a retry. */
    error?: string
    /** Address of the Events page filtered to this rule set; left out, View in Events is hidden. */
    eventsHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<WafSettingsPageProps>(), {
    record: undefined,
    loading: false,
    error: '',
    eventsHref: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** A valid rule set to save. */
    submit: [event: Event, values: WafRuleSet]
  }>()

  const THREAT_KEYS = {
    'sql-injection': ['wafThreatSqlInjection', 'wafThreatSqlInjectionHint'],
    'remote-file-inclusion': ['wafThreatRemoteFileInclusion', 'wafThreatRemoteFileInclusionHint'],
    'directory-traversal': ['wafThreatDirectoryTraversal', 'wafThreatDirectoryTraversalHint'],
    'cross-site-scripting': ['wafThreatCrossSiteScripting', 'wafThreatCrossSiteScriptingHint'],
    'file-upload': ['wafThreatFileUpload', 'wafThreatFileUploadHint'],
    'evading-tricks': ['wafThreatEvadingTricks', 'wafThreatEvadingTricksHint'],
    'unwanted-access': ['wafThreatUnwantedAccess', 'wafThreatUnwantedAccessHint'],
    'identified-attack': ['wafThreatIdentifiedAttack', 'wafThreatIdentifiedAttackHint']
  } as const satisfies Record<WafThreatId, readonly [keyof ResourceCopy, keyof ResourceCopy]>

  const activeTab = ref('main-settings')

  const NO_RULE_SET: WafRuleSet = { name: '', active: false, mode: 'blocking', threats: [] }
  const record = computed<WafRuleSet>(() => props.record ?? NO_RULE_SET)

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))
  const tabs = computed(() => [
    { value: 'main-settings', label: copy.value.wafTabMainSettings },
    { value: 'tuning', label: copy.value.wafTabTuning },
    { value: 'allowed-rules', label: copy.value.wafTabAllowedRules }
  ])
  const modes = computed<{ value: WafMode; label: string }[]>(() => [
    { value: 'blocking', label: copy.value.wafModeBlocking },
    { value: 'learning', label: copy.value.wafModeLearning }
  ])
  const sensitivities = computed<{ value: WafSensitivity; label: string }[]>(() => [
    { value: 'highest', label: copy.value.wafSensitivityHighest },
    { value: 'high', label: copy.value.wafSensitivityHigh },
    { value: 'medium', label: copy.value.wafSensitivityMedium },
    { value: 'low', label: copy.value.wafSensitivityLow },
    { value: 'lowest', label: copy.value.wafSensitivityLowest }
  ])
  const modeLabel = (value: string) => modes.value.find((mode) => mode.value === value)?.label ?? ''
  const sensitivityLabel = (value: string) =>
    sensitivities.value.find((level) => level.value === value)?.label ?? ''
  const threatCopy = (id: WafThreatId) => {
    const [label, hint] = THREAT_KEYS[id]
    return { label: copy.value[label] as string, hint: copy.value[hint] as string }
  }

  const nameError = ref(false)
  const nameId = useId()
  const nameEl = ref<InstanceType<typeof Input> | null>(null)

  const validate = () => {
    if (form.name.trim()) return true
    nameError.value = true
    nextTick(() => nameEl.value?.focus())
    return false
  }

  const { form, saving, dirty, save, discard, leave } = useSettingsDraft(record, {
    loading: () => props.loading,
    error: () => props.error,
    submit: (event, values) => emit('submit', event, values),
    validate,
    failure: () => ({ title: copy.value.settingsSaveFailed, retry: copy.value.retry }),
    onReset: () => {
      nameError.value = false
    },
    onSaved: () =>
      toast.success(copy.value.wafSavedTitle, {
        description: copy.value.wafSavedDescription
      })
  })
  const enabledCount = computed(() => form.threats.filter((item) => item.enabled).length)

  watch(
    () => form.name,
    () => {
      nameError.value = false
    }
  )
</script>

<template>
  <SettingsTabPage
    data-block="edit/edit-resource"
    v-model:tab="activeTab"
    :tabs="tabs"
    :name="record.name || copy.wafTabMainSettings"
    :empty="!props.record"
    :menu="resourceMenu(copy, { eventsHref })"
    :menu-label="copy.wafActions"
    :title="copy.wafTabMainSettings"
    :description="copy.wafDescription"
    docs-href="https://example.com/docs/waf-rule-sets"
    :dirty="dirty"
    :saving="saving"
    :guard="leave"
    :labels="labels"
    @save="save"
    @discard="discard"
  >
    <SettingsNoRecord
      v-if="!props.record"
      :heading-level="2"
      :labels="labels"
    />
    <template v-else>
      <SettingsGroup
        :label="copy.generalLabel"
        :hint="copy.wafGeneralHint"
      >
        <Card :padded="false">
          <template #default>
            <Item.List>
              <SettingsRow
                :title="copy.nameTitle"
                required
                :description="copy.wafNameDescription"
              >
                <div class="flex w-full flex-col gap-(--spacing-xs)">
                  <Input
                    :id="nameId"
                    ref="nameEl"
                    v-model="form.name"
                    size="large"
                    class="w-full"
                    :aria-label="copy.nameTitle"
                    autocomplete="off"
                    :readonly="saving"
                    required
                    :invalid="nameError"
                    :aria-describedby="nameError ? `${nameId}-message` : undefined"
                  />
                  <FieldError
                    v-if="nameError"
                    :id="`${nameId}-message`"
                    >{{ copy.requiredError }}</FieldError
                  >
                </div>
              </SettingsRow>
            </Item.List>
          </template>
        </Card>
      </SettingsGroup>

      <SettingsGroup
        :label="copy.statusLabel"
        :hint="copy.wafStatusHint"
      >
        <Card :padded="false">
          <template #default>
            <Item.List>
              <SettingsRow
                :title="copy.activeTitle"
                :description="copy.wafActiveDescription"
                variant="compact"
              >
                <Switch
                  v-model="form.active"
                  :aria-label="copy.activeTitle"
                  :readonly="saving"
                />
              </SettingsRow>
              <SettingsRow
                :title="copy.wafModeTitle"
                :description="copy.wafModeDescription"
              >
                <Select
                  :options="modes"
                  v-model="form.mode"
                  size="large"
                  class="w-full"
                  :placeholder="copy.wafModePlaceholder"
                  :readonly="saving"
                  :display-value="modeLabel"
                >
                  <Select.Trigger :aria-label="copy.wafModeTitle" />
                  <Select.Content />
                </Select>
              </SettingsRow>
            </Item.List>
          </template>
        </Card>
      </SettingsGroup>

      <SettingsGroup
        :label="copy.wafThreatsLabel"
        :hint="copy.wafThreatsHint"
      >
        <Card :padded="false">
          <template #default>
            <Item.List :aria-label="copy.wafThreatsListLabel(enabledCount, form.threats.length)">
              <SettingsRow
                v-for="item in form.threats"
                :key="item.id"
                :title="threatCopy(item.id).label"
                :description="threatCopy(item.id).hint"
                :data-threat="item.id"
              >
                <div class="flex w-full min-w-0 items-center justify-end gap-(--spacing-sm)">
                  <Select
                    :options="sensitivities"
                    v-model="item.sensitivity"
                    size="medium"
                    class="w-full max-w-(--container-3xs)"
                    :readonly="saving"
                    :disabled="!item.enabled"
                    :display-value="sensitivityLabel"
                  >
                    <Select.Trigger
                      :aria-label="copy.wafThreatSensitivity(threatCopy(item.id).label)"
                    />
                    <Select.Content />
                  </Select>
                  <Switch
                    v-model="item.enabled"
                    :aria-label="threatCopy(item.id).label"
                    :readonly="saving"
                  />
                </div>
              </SettingsRow>
            </Item.List>
          </template>
        </Card>
      </SettingsGroup>
    </template>
    <template #message> {{ copy.wafChanged }} </template>
  </SettingsTabPage>
</template>
