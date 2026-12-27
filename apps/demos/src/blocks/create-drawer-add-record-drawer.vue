<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DrawerTrigger from '@aziontech/ui/drawer-trigger'
  import Field from '@aziontech/ui/field'
  import FieldDescription from '@aziontech/ui/field-description'
  import Input from '@aziontech/ui/input'
  import InputGroup from '@aziontech/ui/input-group'
  import Link from '@aziontech/ui/link'
  import NumberInput from '@aziontech/ui/number-input'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import Textarea from '@aziontech/ui/textarea'
  import { computed, nextTick, reactive, useId, watch } from 'vue'

  import { DRAWER_COPY, type DrawerCopy } from './create-drawer.drawer-copy'
  import { useDrawerGuard } from './create-drawer.use-drawer-guard'
  import FormDrawer from './create-drawer-form-drawer.vue'
  import UnsavedChangesDialog from './create-drawer-unsaved-changes-dialog.vue'

  /** The values Add record sends. */
  export interface AddRecordValues {
    name: string
    type: string
    ttl: number
    value: string
    description: string
    policy: string
    weight: number
  }

  export interface AddRecordDrawerProps {
    /** The zone the record belongs to, such as example.com: read in the description and shown after the name. Left out, neither names it. */
    zone?: string
    /** The record to edit: the drawer reads Edit record with its values and a Save button. Left out, it adds a new one. */
    record?: AddRecordValues | null
    /** Renders the Add record button that opens the drawer; false when the page opens it through `v-model:open`. */
    trigger?: boolean
    /** The save is in flight: the fieldset locks and the button spins. The app closes the drawer through `v-model:open` once it succeeds. */
    loading?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<DrawerCopy>
  }

  const props = withDefaults(defineProps<AddRecordDrawerProps>(), {
    zone: '',
    record: null,
    trigger: true,
    loading: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** A valid Add record: run the request, then close the drawer and confirm it. */
    submit: [event: Event, values: AddRecordValues]
  }>()

  const copy = computed<DrawerCopy>(() => ({ ...DRAWER_COPY, ...props.labels }))
  const uid = useId()

  const drawerDescription = computed(() => {
    if (props.record) {
      return props.zone
        ? copy.value.editRecordDescriptionIn(props.zone)
        : copy.value.editRecordDescription
    }
    return props.zone
      ? copy.value.addRecordDescriptionIn(props.zone)
      : copy.value.addRecordDescription
  })

  const defaultRecordType = computed(() => ({
    value: 'A',
    label: copy.value.recordA,
    placeholder: copy.value.recordAPlaceholder,
    valueHelper: copy.value.recordAHelper
  }))

  const recordTypes = computed(() => [
    defaultRecordType.value,
    {
      value: 'AAAA',
      label: copy.value.recordAaaa,
      placeholder: copy.value.recordAaaaPlaceholder,
      valueHelper: copy.value.recordAaaaHelper
    },
    {
      value: 'CNAME',
      label: copy.value.recordCname,
      placeholder: copy.value.recordCnamePlaceholder,
      valueHelper: copy.value.recordCnameHelper
    },
    {
      value: 'MX',
      label: copy.value.recordMx,
      placeholder: copy.value.recordMxPlaceholder,
      valueHelper: copy.value.recordMxHelper
    },
    {
      value: 'TXT',
      label: copy.value.recordTxt,
      placeholder: copy.value.recordTxtPlaceholder,
      valueHelper: copy.value.recordTxtHelper
    },
    {
      value: 'NS',
      label: copy.value.recordNs,
      placeholder: copy.value.recordNsPlaceholder,
      valueHelper: copy.value.recordNsHelper
    }
  ])

  const policyTypes = computed(() => [
    { value: 'simple', label: copy.value.policySimple },
    { value: 'weighted', label: copy.value.policyWeighted }
  ])

  const blankForm = (): AddRecordValues => ({
    name: '',
    type: 'A',
    ttl: 3600,
    value: '',
    description: '',
    policy: 'simple',
    weight: 100
  })
  const seedForm = (): AddRecordValues => ({ ...blankForm(), ...props.record })

  const open = defineModel<boolean>('open', { default: false })
  const form = reactive(seedForm())
  const errors = reactive({ name: '', value: '' })
  const editing = computed(() => props.record !== null)
  const submitting = computed(() => props.loading)

  const selectedType = computed(
    () => recordTypes.value.find((type) => type.value === form.type) ?? defaultRecordType.value
  )
  const isWeighted = computed(() => form.policy === 'weighted')

  const typeLabel = (value: string) =>
    recordTypes.value.find((type) => type.value === value)?.label ?? ''
  const policyLabelOf = (value: string) =>
    policyTypes.value.find((policy) => policy.value === value)?.label ?? ''

  watch(open, (isOpen) => {
    if (!isOpen) return
    Object.assign(form, seedForm())
    errors.name = ''
    errors.value = ''
    nextTick(() => guard.commit())
  })

  const validate = () => {
    errors.name = form.name.trim() ? '' : copy.value.required
    errors.value = form.value.trim() ? '' : copy.value.required
    return !errors.name && !errors.value
  }

  const submit = (event: Event) => {
    if (submitting.value) return
    if (!validate()) return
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
    :title="editing ? copy.editRecord : copy.addRecord"
    :description="drawerDescription"
    :mode="editing ? 'edit' : 'create'"
    :shortcut-label="editing ? copy.editRecord : copy.addRecord"
    :labels="labels"
    :busy="submitting"
    @update:open="onOpenChange"
    @submit="submit"
  >
    <template
      v-if="trigger"
      #trigger
    >
      <DrawerTrigger>
        <div class="w-full md:w-fit">
          <Button
            :label="copy.addRecord"
            icon="az az-plus"
            variant="outline"
            size="medium"
            class="w-full"
          />
        </div>
      </DrawerTrigger>
    </template>

    <SettingsGroup
      :label="copy.settings"
      :hint="copy.recordSettingsHint"
    >
      <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
        <Field
          :disabled="submitting"
          required
          :invalid="!!errors.name"
        >
          <Field.Label>{{ copy.nameTitle }}</Field.Label>
          <InputGroup
            size="large"
            dir="ltr"
          >
            <InputGroup.Input
              v-model="form.name"
              :placeholder="copy.recordNamePlaceholder"
              @update:model-value="errors.name = ''"
            />
            <InputGroup.Addon v-if="zone">.{{ zone }}</InputGroup.Addon>
          </InputGroup>
          <Field.Error v-if="errors.name">{{ errors.name }}</Field.Error>
          <Field.Description v-else>
            {{ copy.recordNameHint }}
          </Field.Description>
        </Field>

        <Field>
          <div class="flex min-w-0 items-center justify-between gap-(--spacing-xs)">
            <Field.Label :for="`${uid}-type`">{{ copy.recordType }}</Field.Label>
          </div>
          <Select
            :options="recordTypes"
            v-model="form.type"
            size="large"
            class="w-full"
            :disabled="submitting"
            :display-value="typeLabel"
          >
            <Select.Trigger
              :id="`${uid}-type`"
              :aria-label="copy.recordType"
            />
            <Select.Content />
          </Select>
          <FieldDescription :id="`${uid}-type-helper`">
            <Link
              :label="copy.recordTypesLink"
              size="medium"
              href="https://example.com/docs/dns-records"
              target="_blank"
            />
          </FieldDescription>
        </Field>

        <Field>
          <div class="flex min-w-0 items-center justify-between gap-(--spacing-xs)">
            <Field.Label :for="`${uid}-ttl`">{{ copy.ttlSeconds }}</Field.Label>
          </div>
          <NumberInput
            :id="`${uid}-ttl`"
            v-model="form.ttl"
            size="large"
            class="w-full"
            :min="0"
            :disabled="submitting"
            :aria-label="copy.ttlSeconds"
          />
          <FieldDescription :id="`${uid}-ttl-helper`">{{ copy.ttlHint }}</FieldDescription>
        </Field>

        <Field
          :disabled="submitting"
          required
          :invalid="!!errors.value"
        >
          <Field.Label>{{ copy.value }}</Field.Label>
          <Textarea
            v-model="form.value"
            :placeholder="selectedType.placeholder"
            @update:model-value="errors.value = ''"
          />
          <Field.Error v-if="errors.value">{{ errors.value }}</Field.Error>
          <Field.Description v-else-if="selectedType.valueHelper">
            {{ selectedType.valueHelper }}
          </Field.Description>
        </Field>

        <Field :disabled="submitting">
          <Field.Label>{{ copy.description }}</Field.Label>
          <Input
            v-model="form.description"
            size="large"
            :placeholder="copy.descriptionPlaceholder"
          />
          <Field.Description>{{ copy.recordDescriptionHint }}</Field.Description>
        </Field>
      </div>
    </SettingsGroup>

    <SettingsGroup
      :label="copy.policy"
      :hint="copy.policyHint"
    >
      <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
        <Field>
          <div class="flex min-w-0 items-center justify-between gap-(--spacing-xs)">
            <Field.Label :for="`${uid}-policy`">{{ copy.policyType }}</Field.Label>
          </div>
          <Select
            :options="policyTypes"
            v-model="form.policy"
            size="large"
            class="w-full"
            :disabled="submitting"
            :display-value="policyLabelOf"
          >
            <Select.Trigger
              :id="`${uid}-policy`"
              :aria-label="copy.policyType"
            />
            <Select.Content />
          </Select>
          <FieldDescription :id="`${uid}-policy-helper`">{{
            copy.policyTypeHint
          }}</FieldDescription>
        </Field>

        <Field v-if="isWeighted">
          <div class="flex min-w-0 items-center justify-between gap-(--spacing-xs)">
            <Field.Label :for="`${uid}-weight`">{{ copy.weight }}</Field.Label>
          </div>
          <NumberInput
            :id="`${uid}-weight`"
            v-model="form.weight"
            size="large"
            class="w-full"
            :min="0"
            :max="255"
            :disabled="submitting"
            :aria-label="copy.weight"
          />
          <FieldDescription :id="`${uid}-weight-helper`">{{ copy.weightHint }}</FieldDescription>
        </Field>
      </div>
    </SettingsGroup>
  </FormDrawer>

  <UnsavedChangesDialog
    data-block="create/create-drawer"
    :guard="guard"
    data-testid="unsaved-changes-dialog"
  />
</template>
