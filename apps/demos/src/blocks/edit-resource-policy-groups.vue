<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed, ref, useId } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './edit-resource.resource-copy'

  /** The saved settings of a security policy. */
  export interface PolicySettingsRecord {
    /** The policy name. */
    name: string
    /** Whether the policy evaluates rules. */
    active: boolean
    /** Whether the rules that ran are logged for each request. */
    debugRules: boolean
    /** The keys of the modules that are on, in module order. */
    modules: string[]
  }

  /** One module row of the policy. */
  export interface PolicyModuleField {
    /** The key in the record's modules. */
    key: string
    /** The row title. */
    title: string
    /** The sentence under the title. */
    description: string
    /** Always on: the switch is locked and explains why. */
    locked?: boolean
  }

  export interface PolicyGroupsProps {
    /** The module rows. */
    modules: PolicyModuleField[]
    /** The project the policy protects; left out, the Project row is not shown. */
    projectName?: string
    /** The name failed validation: the field is marked and the message shows. */
    nameInvalid?: boolean
    /** Holds every field read-only while a save is in flight. */
    readonly?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<PolicyGroupsProps>(), {
    projectName: '',
    nameInvalid: false,
    readonly: false,
    labels: () => ({})
  })

  const name = defineModel<string>('name', { required: true })
  const active = defineModel<boolean>('active', { required: true })
  const debugRules = defineModel<boolean>('debugRules', { required: true })
  const selectedKeys = defineModel<string[]>('selectedKeys', { required: true })

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const setModule = (key: string, on: boolean) => {
    selectedKeys.value = props.modules
      .map((field) => field.key)
      .filter((fieldKey) => (fieldKey === key ? on : selectedKeys.value.includes(fieldKey)))
  }

  const nameId = useId()
  const nameEl = ref<InstanceType<typeof Input> | null>(null)

  defineExpose({
    /** Moves focus to the Name field. */
    focusName: (): void => nameEl.value?.focus()
  })
</script>

<template>
  <SettingsGroup :label="copy.generalLabel">
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            :title="copy.nameTitle"
            required
            :description="copy.policyNameDescription"
          >
            <div class="flex w-full flex-col gap-(--spacing-xs)">
              <Input
                :id="nameId"
                ref="nameEl"
                v-model="name"
                size="large"
                :readonly="readonly"
                class="w-full"
                :aria-label="copy.nameTitle"
                autocomplete="off"
                required
                :invalid="nameInvalid"
                :aria-describedby="nameInvalid ? `${nameId}-message` : undefined"
              />
              <FieldError
                v-if="nameInvalid"
                :id="`${nameId}-message`"
                >{{ copy.requiredError }}</FieldError
              >
            </div>
          </SettingsRow>
          <SettingsRow
            v-if="projectName"
            :title="copy.policyProjectTitle"
            :description="copy.policyProjectDescription"
            variant="compact"
          >
            <span class="text-body-sm text-(--text-default)">{{ projectName }}</span>
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>

  <SettingsGroup
    :label="copy.modulesLabel"
    :hint="copy.policyModulesHint"
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            v-for="field in modules"
            :key="field.key"
            :title="field.title"
            :description="
              field.locked ? field.description + copy.policyModuleAlwaysOn : field.description
            "
            variant="compact"
          >
            <Tooltip
              v-if="field.locked"
              :content="copy.policyDdosLocked"
            >
              <span class="flex">
                <Switch
                  :model-value="true"
                  :aria-label="field.title"
                  readonly
                />
              </span>
            </Tooltip>
            <Switch
              v-else
              :model-value="selectedKeys.includes(field.key)"
              @update:model-value="(on) => setModule(field.key, on)"
              :aria-label="field.title"
              :readonly="readonly"
            />
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>

  <SettingsGroup
    :label="copy.debugRulesLabel"
    :hint="copy.debugRulesHint"
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            :title="copy.activeTitle"
            :description="copy.debugRulesDescription"
            variant="compact"
          >
            <Switch
              v-model="debugRules"
              :readonly="readonly"
              :aria-label="copy.debugRulesLabel"
            />
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>

  <SettingsGroup :label="copy.statusLabel">
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            :title="copy.activeTitle"
            :description="copy.policyActiveDescription"
            variant="compact"
          >
            <Switch
              v-model="active"
              :readonly="readonly"
              :aria-label="copy.activeTitle"
            />
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
