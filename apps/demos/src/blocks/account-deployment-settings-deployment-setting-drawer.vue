<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import Kbd from '@aziontech/ui/kbd'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import RadioGroup from '@aziontech/ui/radio-group'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import Switch from '@aziontech/ui/switch'
  import Textarea from '@aziontech/ui/textarea'
  import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, nextTick, reactive, ref } from 'vue'

  import { bindingPolicies, deploymentPolicies } from './account-deployment-settings.deployment-policies'
  import {
    DEPLOYMENT_SETTINGS_COPY,
    type DeploymentSettingsCopy
  } from './account-deployment-settings.deployment-settings-copy'
  import type {
    DeploymentSettingsDefaults,
    DeploymentSettingsSetting,
    DeploymentSettingsStatus
  } from './account-deployment-settings.vue'

  /** What a valid submit of the drawer sends. */
  export type DeploymentSettingDraftValues = Pick<
    DeploymentSettingsSetting,
    'name' | 'description' | 'bindingPolicy' | 'deploymentPolicy' | 'status'
  >

  export interface DeploymentSettingDrawerProps {
    /** Every Deployment Setting of the account; a name must be unique among them. */
    settingList: DeploymentSettingsSetting[]
    /** The policies a new setting starts with. */
    defaults: DeploymentSettingsDefaults
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<DeploymentSettingsCopy>
  }

  const props = withDefaults(defineProps<DeploymentSettingDrawerProps>(), {
    labels: () => ({})
  })

  const emit = defineEmits<{
    submit: [event: Event, editingId: string, values: DeploymentSettingDraftValues]
  }>()

  const copy = computed<DeploymentSettingsCopy>(() => ({
    ...DEPLOYMENT_SETTINGS_COPY,
    ...props.labels
  }))

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  const blankDraft = () => ({
    name: '',
    description: '',
    active: true,
    bindingPolicy: props.defaults.bindingPolicy,
    deploymentPolicy: props.defaults.deploymentPolicy
  })
  const drawerOpen = ref(false)
  const editingId = ref('')
  const draft = reactive(blankDraft())
  const nameError = ref('')
  const formEl = ref<HTMLFormElement | null>(null)
  const drawerTitle = computed(() =>
    editingId.value ? copy.value.editTitle : copy.value.createSetting
  )
  const submitLabel = computed(() =>
    editingId.value ? copy.value.saveChanges : copy.value.createSetting
  )

  const leaveGuard = useLeaveGuard(() => draft, {
    enabled: () => drawerOpen.value,
    onDiscard: (baseline) => Object.assign(draft, baseline)
  })
  const requestOpen = async (next: boolean) => {
    if (next) drawerOpen.value = true
    else if (await leaveGuard.confirmLeave()) drawerOpen.value = false
  }

  const openCreate = () => {
    editingId.value = ''
    Object.assign(draft, blankDraft())
    nameError.value = ''
    leaveGuard.commit()
    drawerOpen.value = true
  }
  const openEdit = (setting: DeploymentSettingsSetting) => {
    editingId.value = setting.id
    Object.assign(draft, {
      name: setting.name,
      description: setting.description,
      active: setting.status === 'Active',
      bindingPolicy: setting.bindingPolicy,
      deploymentPolicy: setting.deploymentPolicy
    })
    nameError.value = ''
    leaveGuard.commit()
    drawerOpen.value = true
  }

  const submit = (event: Event) => {
    const name = draft.name.trim()
    nameError.value = !name
      ? copy.value.nameRequired
      : props.settingList.some((setting) => setting.name === name && setting.id !== editingId.value)
        ? copy.value.nameTaken
        : ''
    if (nameError.value) {
      nextTick(() => formEl.value?.querySelector<HTMLElement>('#deployment-settings-name')?.focus())
      return
    }
    emit('submit', event, editingId.value, {
      name,
      description: draft.description.trim(),
      bindingPolicy: draft.bindingPolicy,
      deploymentPolicy: draft.deploymentPolicy,
      status: (draft.active ? 'Active' : 'Inactive') as DeploymentSettingsStatus
    })
    leaveGuard.commit()
    drawerOpen.value = false
  }

  useShortcuts({
    keys: 'meta+enter',
    label: () => submitLabel.value,
    group: copy.value.shortcutGroup,
    element: formEl,
    when: () => drawerOpen.value,
    handler: () => formEl.value?.requestSubmit()
  })

  defineExpose({
    /** Opens the drawer on a blank setting. */
    openCreate,
    /** Opens the drawer on a setting to edit. */
    openEdit
  })
</script>

<template>
  <Drawer
    :open="drawerOpen"
    size="large"
    side="end"
    dismissible
    closable
    @update:open="requestOpen"
  >
    <DrawerContent>
      <form
        ref="formEl"
        class="flex min-h-0 flex-1 flex-col"
        :aria-label="drawerTitle"
        novalidate
        @submit.prevent="submit"
      >
        <PanelHeader class="w-full">
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
            <DrawerTitle>{{ drawerTitle }}</DrawerTitle>
            <p class="text-body-sm text-(--text-muted)">
              {{ copy.drawerDescription }}
            </p>
          </div>
        </PanelHeader>

        <PanelBody>
          <fieldset class="m-0 flex min-w-0 flex-col border-0 p-0">
            <legend class="sr-only">{{ drawerTitle }}</legend>
            <SettingsGroup
              :label="copy.general"
              :hint="copy.generalHint"
            >
              <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
                <Field
                  required
                  :invalid="Boolean(nameError)"
                >
                  <Field.Label for="deployment-settings-name">{{ copy.name }}</Field.Label>
                  <Input
                    id="deployment-settings-name"
                    v-model="draft.name"
                    size="large"
                    :placeholder="copy.namePlaceholder"
                    autocomplete="off"
                    @update:model-value="nameError = ''"
                  />
                  <Field.Description>{{ nameError || copy.nameHint }}</Field.Description>
                </Field>
                <Field>
                  <Field.Label for="deployment-settings-description">{{
                    copy.descriptionLabel
                  }}</Field.Label>
                  <Textarea
                    id="deployment-settings-description"
                    v-model="draft.description"
                    :rows="3"
                  />
                  <Field.Description>{{ copy.descriptionHint }}</Field.Description>
                </Field>
                <Field orientation="horizontal">
                  <Switch
                    id="deployment-settings-active"
                    v-model="draft.active"
                  />
                  <Field.Content>
                    <Field.Label for="deployment-settings-active">{{ copy.active }}</Field.Label>
                    <Field.Description>{{ copy.activeHint }}</Field.Description>
                  </Field.Content>
                </Field>
              </div>
            </SettingsGroup>

            <SettingsGroup
              :label="copy.routing"
              :hint="copy.routingHint"
            >
              <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
                <fieldset class="m-0 flex w-full min-w-0 flex-col gap-(--spacing-xs) border-0 p-0">
                  <Field.Legend type="label">{{ copy.bindingPolicy }}</Field.Legend>
                  <RadioGroup
                    v-model="draft.bindingPolicy"
                    name="deployment-settings-binding"
                    :aria-label="copy.bindingPolicy"
                  >
                    <RadioGroup.Item
                      v-for="policy in bindingPolicies(copy)"
                      :key="policy.value"
                      :value="policy.value"
                      :description="policy.description"
                      >{{ policy.label }}</RadioGroup.Item
                    >
                  </RadioGroup>
                </fieldset>
                <fieldset class="m-0 flex w-full min-w-0 flex-col gap-(--spacing-xs) border-0 p-0">
                  <Field.Legend type="label">{{ copy.deploymentPolicy }}</Field.Legend>
                  <RadioGroup
                    v-model="draft.deploymentPolicy"
                    name="deployment-settings-policy"
                    :aria-label="copy.deploymentPolicy"
                    :disabled="Boolean(editingId)"
                  >
                    <RadioGroup.Item
                      v-for="policy in deploymentPolicies(copy)"
                      :key="policy.value"
                      :value="policy.value"
                      :description="policy.description"
                      >{{ policy.label }}</RadioGroup.Item
                    >
                  </RadioGroup>
                  <Field.Description>{{ copy.deploymentPolicyLocked }}</Field.Description>
                </fieldset>
              </div>
            </SettingsGroup>
          </fieldset>
        </PanelBody>

        <PanelFooter>
          <Button
            type="button"
            :label="copy.cancel"
            variant="outline"
            size="medium"
            @click="requestOpen(false)"
          />
          <Button
            type="submit"
            variant="primary"
            size="medium"
            :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
          >
            {{ submitLabel }}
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
  <ConfirmDialog
    v-bind="leaveGuard.dialogProps.value"
    data-testid="unsaved-changes-dialog"
  >
    <template #actions>
      <Button
        :label="leaveGuard.labels.value.keepEditing"
        variant="ghost"
        size="medium"
        data-autofocus
        @click="leaveGuard.keepEditing"
      />
      <Button
        :label="leaveGuard.labels.value.discard"
        variant="danger"
        size="medium"
        @click="leaveGuard.discardAndLeave"
      />
    </template>
  </ConfirmDialog>
</template>
