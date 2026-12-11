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
  import { computed, nextTick, ref, watch } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './edit-resource.resource-copy'
  import { useSettingsDraft } from './edit-resource.use-settings-draft'
  import SettingsTabPage from './edit-resource-settings-tab-page.vue'

  type WafMode = 'blocking' | 'learning'
  type Sensitivity = 'highest' | 'high' | 'medium' | 'low' | 'lowest'

  interface Threat {
    id: ThreatId
    enabled: boolean
    sensitivity: Sensitivity
  }

  type ThreatId =
    | 'sql-injection'
    | 'remote-file-inclusion'
    | 'directory-traversal'
    | 'cross-site-scripting'
    | 'file-upload'
    | 'evading-tricks'
    | 'unwanted-access'
    | 'identified-attack'

  interface RuleSet {
    name: string
    active: boolean
    mode: WafMode
    threats: Threat[]
  }

  export interface WafSettingsPageProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<WafSettingsPageProps>(), {
    labels: () => ({})
  })

  const THREAT_KEYS = {
    'sql-injection': ['wafThreatSqlInjection', 'wafThreatSqlInjectionHint'],
    'remote-file-inclusion': ['wafThreatRemoteFileInclusion', 'wafThreatRemoteFileInclusionHint'],
    'directory-traversal': ['wafThreatDirectoryTraversal', 'wafThreatDirectoryTraversalHint'],
    'cross-site-scripting': ['wafThreatCrossSiteScripting', 'wafThreatCrossSiteScriptingHint'],
    'file-upload': ['wafThreatFileUpload', 'wafThreatFileUploadHint'],
    'evading-tricks': ['wafThreatEvadingTricks', 'wafThreatEvadingTricksHint'],
    'unwanted-access': ['wafThreatUnwantedAccess', 'wafThreatUnwantedAccessHint'],
    'identified-attack': ['wafThreatIdentifiedAttack', 'wafThreatIdentifiedAttackHint']
  } as const satisfies Record<ThreatId, readonly [keyof ResourceCopy, keyof ResourceCopy]>

  const activeTab = ref('main-settings')

  const threat = (id: ThreatId, enabled: boolean, sensitivity: Sensitivity = 'medium'): Threat => ({
    id,
    enabled,
    sensitivity
  })

  const record: RuleSet = {
    name: 'Core protection',
    active: true,
    mode: 'blocking',
    threats: [
      threat('sql-injection', true, 'high'),
      threat('remote-file-inclusion', true, 'high'),
      threat('directory-traversal', true, 'high'),
      threat('cross-site-scripting', true, 'high'),
      threat('file-upload', false),
      threat('evading-tricks', false),
      threat('unwanted-access', false),
      threat('identified-attack', true, 'high')
    ]
  }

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
  const sensitivities = computed<{ value: Sensitivity; label: string }[]>(() => [
    { value: 'highest', label: copy.value.wafSensitivityHighest },
    { value: 'high', label: copy.value.wafSensitivityHigh },
    { value: 'medium', label: copy.value.wafSensitivityMedium },
    { value: 'low', label: copy.value.wafSensitivityLow },
    { value: 'lowest', label: copy.value.wafSensitivityLowest }
  ])
  const modeLabel = (value: string) => modes.value.find((mode) => mode.value === value)?.label ?? ''
  const sensitivityLabel = (value: string) =>
    sensitivities.value.find((level) => level.value === value)?.label ?? ''
  const threatCopy = (id: ThreatId) => {
    const [label, hint] = THREAT_KEYS[id]
    return { label: copy.value[label] as string, hint: copy.value[hint] as string }
  }

  const nameError = ref(false)

  const validate = () => {
    if (form.name.trim()) return true
    nameError.value = true
    nextTick(() => document.getElementById('waf-name')?.focus())
    return false
  }

  const { form, saving, dirty, save, discard, leave } = useSettingsDraft(record, {
    validate,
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
    :name="record.name"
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
                  id="waf-name"
                  v-model="form.name"
                  size="large"
                  class="w-full"
                  :aria-label="copy.nameTitle"
                  autocomplete="off"
                  :readonly="saving"
                  required
                  :invalid="nameError"
                  :aria-describedby="nameError ? 'waf-name-message' : undefined"
                />
                <FieldError
                  v-if="nameError"
                  id="waf-name-message"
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
    <template #message> {{ copy.wafChanged }} </template>
  </SettingsTabPage>
</template>
