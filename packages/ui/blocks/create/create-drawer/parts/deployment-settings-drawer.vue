<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DrawerTrigger from '@aziontech/ui/drawer-trigger'
  import Field from '@aziontech/ui/field'
  import FieldDescription from '@aziontech/ui/field-description'
  import Input from '@aziontech/ui/input'
  import RadioGroup from '@aziontech/ui/radio-group'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import Switch from '@aziontech/ui/switch'
  import Textarea from '@aziontech/ui/textarea'
  import { computed, nextTick, reactive, watch } from 'vue'

  import { useDrawerGuard } from '../composables/use-drawer-guard'
  import { DRAWER_COPY, type DrawerCopy } from '../lib/drawer-copy'
  import { deploymentPolicies } from '../lib/environment-options'
  import FormDrawer from './form-drawer.vue'
  import UnsavedChangesDialog from './unsaved-changes-dialog.vue'

  /** The values Create environment sends. */
  export interface DeploymentSettingsValues {
    name: string
    description: string
    active: boolean
    bindingPolicy: string
    deploymentPolicy: string
    shared: boolean
  }

  const props = withDefaults(
    defineProps<{
      /** The save is in flight: the fieldset locks and the button spins. The app closes the drawer through `v-model:open` once it succeeds. */
      loading?: boolean
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<DrawerCopy>
    }>(),
    { loading: false, labels: () => ({}) }
  )

  const emit = defineEmits<{
    /** A valid save: run the request, then close the drawer and confirm it. */
    submit: [event: Event, values: DeploymentSettingsValues]
  }>()

  const copy = computed<DrawerCopy>(() => ({ ...DRAWER_COPY, ...props.labels }))

  const bindingPolicies = computed(() => [
    {
      value: 'STRICT',
      label: copy.value.bindingStrict,
      description: copy.value.bindingStrictDescription
    },
    {
      value: 'FLEXIBLE',
      label: copy.value.bindingFlexible,
      description: copy.value.bindingFlexibleDescription
    }
  ])

  const versionPolicies = computed(() => deploymentPolicies(copy.value))

  const blankForm = () => ({
    name: '',
    description: '',
    active: true,
    bindingPolicy: 'STRICT',
    deploymentPolicy: 'single_version',
    shared: true
  })

  const open = defineModel<boolean>('open', { default: false })
  const form = reactive(blankForm())
  const errors = reactive({ name: '' })
  const submitting = computed(() => props.loading)

  watch(open, (isOpen) => {
    if (!isOpen) return
    Object.assign(form, blankForm())
    errors.name = ''
    nextTick(() => guard.commit())
  })

  const submit = (event: Event) => {
    if (submitting.value) return
    errors.name = form.name.trim() ? '' : copy.value.required
    if (errors.name) return
    emit('submit', event, { ...form, name: form.name.trim() })
  }

  const { guard, onOpenChange } = useDrawerGuard({
    open,
    busy: () => submitting.value,
    source: () => form,
    onDiscard: (baseline) => Object.assign(form, baseline)
  })
</script>

<template>
  <FormDrawer
    data-block="create/create-drawer"
    :open="open"
    :submit-label="copy.createDeploymentSettings"
    :title="copy.createDeploymentSettings"
    :description="copy.deploymentSettingsDescription"
    :shortcut-label="copy.createDeploymentSettings"
    :labels="labels"
    :busy="submitting"
    @update:open="onOpenChange"
    @submit="submit"
  >
    <template #trigger>
      <DrawerTrigger>
        <div class="w-full md:w-fit">
          <Button
            :label="copy.createDeploymentSettings"
            icon="az az-plus"
            variant="outline"
            size="medium"
            class="w-full"
          />
        </div>
      </DrawerTrigger>
    </template>

    <SettingsGroup
      :label="copy.general"
      :hint="copy.deploymentGeneralHint"
    >
      <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
        <Field
          :disabled="submitting"
          required
          :invalid="Boolean(errors.name)"
        >
          <Field.Label for="deployment-settings-name">{{ copy.nameTitle }}</Field.Label>
          <Input
            v-model="form.name"
            size="large"
            :placeholder="copy.deploymentNamePlaceholder"
            @update:model-value="errors.name = ''"
            id="deployment-settings-name"
          />
          <Field.Description>
            {{ errors.name || copy.deploymentNameHint }}
          </Field.Description>
        </Field>

        <Field :disabled="submitting">
          <Field.Label for="deployment-settings-description">{{ copy.description }}</Field.Label>
          <Textarea
            v-model="form.description"
            :placeholder="copy.deploymentDescriptionPlaceholder"
            id="deployment-settings-description"
          />
          <Field.Description>{{ copy.deploymentDescriptionHint }}</Field.Description>
        </Field>

        <Field.Label>
          <Field
            orientation="horizontal"
            :disabled="submitting"
          >
            <Switch v-model="form.active" />
            <Field.Content>
              <Field.Title>{{ copy.active }}</Field.Title>
              <Field.Description>{{ copy.deploymentActiveHint }}</Field.Description>
            </Field.Content>
          </Field>
        </Field.Label>
      </div>
    </SettingsGroup>

    <SettingsGroup
      :label="copy.routingPolicy"
      :hint="copy.routingPolicyHint"
    >
      <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
        <fieldset
          class="m-0 flex w-full min-w-0 flex-col gap-(--spacing-xs) border-0 p-0"
          aria-labelledby="binding-policy-label"
        >
          <Field.Legend
            id="binding-policy-label"
            type="label"
            :hint="copy.bindingPolicyHint"
          >
            {{ copy.bindingPolicy }}
          </Field.Legend>
          <RadioGroup
            v-model="form.bindingPolicy"
            name="binding-policy"
            :aria-label="copy.bindingPolicy"
            :disabled="submitting"
          >
            <RadioGroup.Item
              v-for="policy in bindingPolicies"
              :key="policy.value"
              :value="policy.value"
              :description="policy.description"
              >{{ policy.label }}</RadioGroup.Item
            >
          </RadioGroup>
        </fieldset>

        <fieldset
          class="m-0 flex w-full min-w-0 flex-col gap-(--spacing-xs) border-0 p-0"
          aria-labelledby="version-policy-label"
        >
          <Field.Legend
            id="version-policy-label"
            type="label"
            :hint="copy.versionPolicyHint"
          >
            {{ copy.versionPolicy }}
          </Field.Legend>
          <RadioGroup
            v-model="form.deploymentPolicy"
            name="version-policy"
            :aria-label="copy.versionPolicy"
            :disabled="submitting"
          >
            <RadioGroup.Item
              v-for="policy in versionPolicies"
              :key="policy.value"
              :value="policy.value"
              :description="policy.description"
              >{{ policy.label }}</RadioGroup.Item
            >
          </RadioGroup>
          <FieldDescription>{{ copy.versionPolicyNote }}</FieldDescription>
        </fieldset>

        <Field.Label>
          <Field
            orientation="horizontal"
            :disabled="submitting"
          >
            <Switch v-model="form.shared" />
            <Field.Content>
              <Field.Title>{{ copy.shareServices }}</Field.Title>
              <Field.Description>{{ copy.shareServicesDescription }}</Field.Description>
            </Field.Content>
          </Field>
        </Field.Label>
      </div>
    </SettingsGroup>
  </FormDrawer>

  <UnsavedChangesDialog
    data-block="create/create-drawer"
    :guard="guard"
    data-testid="unsaved-changes-dialog"
  />
</template>
