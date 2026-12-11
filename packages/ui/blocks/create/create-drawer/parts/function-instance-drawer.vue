<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CodeEditor, {
    type CodeEditorMarker,
    type CodeEditorMonacoModule
  } from '@aziontech/ui/code-editor'
  import Field from '@aziontech/ui/field'
  import FieldDescription from '@aziontech/ui/field-description'
  import FieldError from '@aziontech/ui/field-error'
  import IconButton from '@aziontech/ui/icon-button'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import SchemaForm from '@aziontech/ui/schema-form'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { computed, nextTick, reactive, ref, watch } from 'vue'

  import { useDrawerGuard } from '../composables/use-drawer-guard'
  import { DRAWER_COPY, type DrawerCopy } from '../lib/drawer-copy'
  import { parseJsonObject } from '../lib/parse-json-object'
  import { type FunctionInstanceRecord, sampleFunctionInstances, sampleFunctions } from '../sample'
  import FormDrawer from './form-drawer.vue'
  import FunctionInstanceLoadState from './function-instance-load-state.vue'
  import UnsavedChangesDialog from './unsaved-changes-dialog.vue'

  const loadMonaco = async (): Promise<CodeEditorMonacoModule> => {
    const [{ default: EditorWorker }, { default: JsonWorker }] = await Promise.all([
      import('monaco-editor/editor/editor.worker?worker'),
      import('monaco-editor/languages/features/json/json.worker?worker')
    ])
    globalThis.MonacoEnvironment = {
      getWorker: (_id, label) => (label === 'json' ? new JsonWorker() : new EditorWorker())
    }
    return await import('monaco-editor')
  }

  const props = withDefaults(
    defineProps<{
      /** The function instances of the resource. Left out, the sample renders. */
      instances?: FunctionInstanceRecord[]
      /** The save is in flight: the fieldset locks and the button spins. The app closes the drawer through `v-model:open` once it succeeds. */
      loading?: boolean
      /** The instance open for Edit is loading its arguments: skeletons hold the form and Save stays off. When it turns false, the form fills from `instances`. */
      instanceLoading?: boolean
      /** Why the instance open for Edit could not load; set, a danger alert with Retry replaces the form. */
      instanceError?: string
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<DrawerCopy>
    }>(),
    {
      instances: undefined,
      loading: false,
      instanceLoading: false,
      instanceError: '',
      labels: () => ({})
    }
  )

  const emit = defineEmits<{
    /** A valid Add or Save; `id` is empty for a new instance. Run the request, update `instances`, then close the drawer. */
    submit: [event: Event, record: FunctionInstanceRecord]
    /** Edit opened the drawer on an instance; fetch it when the list holds only a summary, with `instance-loading` set. */
    edit: [event: MouseEvent, instance: FunctionInstanceRecord]
    /** Retry on a failed instance load. */
    retry: [event: MouseEvent, instance: FunctionInstanceRecord]
  }>()

  const instances = computed(() => props.instances ?? sampleFunctionInstances)
  const copy = computed<DrawerCopy>(() => ({ ...DRAWER_COPY, ...props.labels }))
  const VIEWS = computed(() => [
    { label: copy.value.viewFields, value: 'fields' },
    { label: copy.value.viewJson, value: 'json' }
  ])

  const open = defineModel<boolean>('open', { default: false })
  const editingId = defineModel<string>('editKey', { default: '' })
  const submitting = computed(() => props.loading)
  const editing = computed(() => instances.value.find((item) => item.id === editingId.value))
  const instanceBlocked = computed(
    () => !!editingId.value && (props.instanceLoading || !!props.instanceError)
  )
  const submitDisabledReason = computed(() => {
    if (!instanceBlocked.value) return ''
    return props.instanceError ? copy.value.instanceNotLoaded : copy.value.instanceStillLoading
  })
  const view = ref('fields')
  const schemaFormEl = ref<InstanceType<typeof SchemaForm> | null>(null)

  const form = reactive({ name: '', functionId: '', args: {} as Record<string, unknown> })
  const errors = reactive({ name: '', functionId: '' })
  const json = ref('{}')
  const jsonMarkers = ref<CodeEditorMarker[]>([])

  const selected = computed(() =>
    sampleFunctions.find((option) => option.value === form.functionId)
  )
  const functionLabel = (value: string) =>
    sampleFunctions.find((option) => option.value === value)?.label ?? ''
  const title = computed(() =>
    editingId.value ? copy.value.editFunctionInstance : copy.value.addFunctionInstance
  )

  const stringify = (value: Record<string, unknown>) => JSON.stringify(value, null, 2)

  const seed = (instance?: FunctionInstanceRecord) => {
    form.name = instance?.name ?? ''
    form.functionId = instance?.functionId ?? ''
    form.args = instance ? { ...instance.args } : {}
    json.value = stringify(form.args)
    jsonMarkers.value = []
    errors.name = ''
    errors.functionId = ''
    view.value = 'fields'
    nextTick(() => {
      schemaFormEl.value?.clearValidation()
      guard.commit()
    })
  }

  const openFor = (event: MouseEvent, instance?: FunctionInstanceRecord) => {
    editingId.value = instance?.id ?? ''
    seed(instance)
    open.value = true
    if (instance) emit('edit', event, instance)
  }

  const onRetry = (event: MouseEvent) => {
    if (editing.value) emit('retry', event, editing.value)
  }

  if (open.value) seed(editing.value)

  watch(
    () => props.instanceLoading,
    (now, before) => {
      if (before && !now && open.value && !props.instanceError) seed(editing.value)
    }
  )

  const onFunction = (value: string) => {
    form.functionId = value
    form.args = {}
    json.value = '{}'
    jsonMarkers.value = []
    errors.functionId = ''
  }

  watch(
    () => form.args,
    (value) => {
      if (view.value === 'fields') json.value = stringify(value)
    }
  )

  watch(view, (next) => {
    if (next === 'json' && !jsonMarkers.value.length) json.value = stringify(form.args)
  })

  const onJson = (text: string) => {
    json.value = text
    const result = parseJsonObject(text, copy.value)
    if ('message' in result) {
      jsonMarkers.value = [{ line: 1, severity: 'danger', message: result.message }]
      return
    }
    jsonMarkers.value = []
    form.args = result.value
  }

  const validateArgs = async () => {
    if (jsonMarkers.value.length) {
      view.value = 'json'
      return false
    }
    if (!selected.value) return true
    view.value = 'fields'
    await nextTick()
    return (await schemaFormEl.value?.validate())?.valid ?? true
  }

  const submit = async (event: Event) => {
    if (submitting.value || instanceBlocked.value) return
    errors.name = form.name.trim() ? '' : copy.value.required
    errors.functionId = form.functionId ? '' : copy.value.functionRequired
    const argsValid = await validateArgs()
    if (errors.name || errors.functionId || !argsValid) return
    emit('submit', event, {
      id: editingId.value,
      name: form.name.trim(),
      functionId: form.functionId,
      args: { ...form.args }
    })
  }

  const { guard, onOpenChange } = useDrawerGuard({
    open,
    busy: () => submitting.value,
    source: () => ({ ...form, json: json.value })
  })
</script>

<template>
  <div
    data-block="create/create-drawer"
    class="flex w-full min-w-0 flex-col gap-(--spacing-md)"
  >
    <div class="flex flex-wrap items-center justify-between gap-(--spacing-sm)">
      <h2 class="m-0 text-title-sm text-(--text-default)">
        {{ copy.functionInstances }}
      </h2>
      <Button
        type="button"
        :label="copy.addFunctionInstance"
        variant="outline"
        size="medium"
        icon="az az-plus"
        @click="(event: MouseEvent) => openFor(event)"
      />
    </div>
    <Card :padded="false">
      <template #default>
        <Item.List :aria-label="copy.functionInstances">
          <Item
            v-for="instance in instances"
            :key="instance.id"
            size="small"
          >
            <Item.Content>
              <Item.Title>{{ instance.name }}</Item.Title>
              <Item.Description>{{ functionLabel(instance.functionId) }}</Item.Description>
            </Item.Content>
            <Item.Actions>
              <IconButton
                icon="az az-pencil"
                variant="ghost"
                size="medium"
                :aria-label="copy.editInstance(instance.name)"
                @click="(event: MouseEvent) => openFor(event, instance)"
              />
            </Item.Actions>
          </Item>
        </Item.List>
      </template>
    </Card>
  </div>

  <FormDrawer
    data-block="create/create-drawer"
    :open="open"
    :title="title"
    :description="copy.functionInstanceDescription"
    :submit-label="editingId ? copy.save : copy.addFunctionInstance"
    :shortcut-label="editingId ? copy.saveFunctionInstance : copy.addFunctionInstance"
    :labels="labels"
    :busy="submitting"
    :submit-disabled-reason="submitDisabledReason"
    @update:open="onOpenChange"
    @submit="submit"
  >
    <FunctionInstanceLoadState
      v-if="instanceBlocked"
      :name="editing?.name ?? copy.instanceFallbackName"
      :error="instanceError"
      :labels="labels"
      @retry="onRetry"
    />
    <SettingsGroup
      v-else
      :label="copy.general"
      :hint="copy.functionGeneralHint"
    >
      <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
        <Field
          required
          :invalid="!!errors.functionId"
        >
          <Field.Label for="instance-function">{{ copy.function }}</Field.Label>
          <Select
            :options="sampleFunctions"
            :model-value="form.functionId"
            size="large"
            class="w-full"
            :placeholder="copy.selectFunction"
            :disabled="submitting"
            :invalid="!!errors.functionId"
            :display-value="functionLabel"
            @update:model-value="onFunction"
          >
            <Select.Trigger
              id="instance-function"
              aria-describedby="instance-function-helper"
            />
            <Select.Content />
          </Select>
          <Field.Description id="instance-function-helper">{{
            errors.functionId ||
            (selected ? copy.functionChosen(selected.runtime) : copy.functionPick)
          }}</Field.Description>
        </Field>
        <Field
          required
          :invalid="!!errors.name"
        >
          <Field.Label>{{ copy.nameTitle }}</Field.Label>
          <Input
            v-model="form.name"
            size="large"
            :placeholder="copy.instanceNamePlaceholder"
            autocomplete="off"
            :spellcheck="false"
            :disabled="submitting"
            @update:model-value="errors.name = ''"
          />
          <Field.Description>{{ errors.name || copy.instanceNameHint }}</Field.Description>
        </Field>
      </div>
    </SettingsGroup>

    <SettingsGroup
      key="settings-group-2"
      v-if="selected && !instanceBlocked"
      :label="copy.argumentsTitle"
      :hint="copy.argumentsHint"
    >
      <div class="flex min-w-0 flex-col gap-(--spacing-md)">
        <div class="flex min-w-0 flex-wrap items-center gap-(--spacing-xs)">
          <ToggleGroup
            v-model="view"
            :options="VIEWS"
            :aria-label="copy.argumentsView"
            size="small"
          />
          <p class="m-0 min-w-0 truncate text-body-xs text-(--text-muted)">
            {{ view === 'fields' ? copy.fieldsNote : copy.jsonNote }}
          </p>
        </div>
        <div v-show="view === 'fields'">
          <SchemaForm
            ref="schemaFormEl"
            v-model="form.args"
            :schema="selected.schema"
            :disabled="submitting"
          />
        </div>
        <div
          v-if="view === 'json'"
          class="flex min-w-0 flex-col gap-(--spacing-xs)"
        >
          <CodeEditor
            :model-value="json"
            language="json"
            path="args.json"
            height="16rem"
            :loader="loadMonaco"
            :markers="jsonMarkers"
            :invalid="jsonMarkers.length > 0"
            :disabled="submitting"
            :aria-label="copy.argumentsJson"
            @update:model-value="onJson"
          />
          <FieldError v-if="jsonMarkers.length">{{ copy.jsonInvalid }}</FieldError>
          <FieldDescription v-else>{{ copy.jsonEditsNote }}</FieldDescription>
        </div>
      </div>
    </SettingsGroup>
  </FormDrawer>

  <UnsavedChangesDialog
    data-block="create/create-drawer"
    :guard="guard"
    data-testid="unsaved-changes-dialog"
  />
</template>
