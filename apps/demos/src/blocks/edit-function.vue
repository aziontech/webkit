<script setup lang="ts">
  import CodeEditor from '@aziontech/ui/code-editor'
  import FieldError from '@aziontech/ui/field-error'
  import PageTabs from '@aziontech/ui/page-tabs'
  import ResizablePane from '@aziontech/ui/resizable-pane'
  import ResizableRoot from '@aziontech/ui/resizable-root'
  import Tabs from '@aziontech/ui/tabs'
  import { toast } from '@aziontech/ui/toast'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { useUnsavedChanges } from '@aziontech/ui/use-unsaved-changes'
  import { leavingLink } from '@aziontech/ui/utils/leave-link'
  import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, useId, watch } from 'vue'

  import { FUNCTION_COPY, type FunctionCopy } from './edit-function.function-copy'
  import { documents, emptyService, loadMonaco, plainCopy, tabs } from './edit-function.function-editor'
  import { sampleFields, sampleService } from './edit-function.sample'
  import { useFunctionFields } from './edit-function.use-function-fields'
  import FunctionArguments from './edit-function-function-arguments.vue'
  import FunctionLeaveDialog from './edit-function-function-leave-dialog.vue'
  import FunctionLoadState from './edit-function-function-load-state.vue'
  import FunctionSaveBar from './edit-function-function-save-bar.vue'
  import FunctionSettingsTab from './edit-function-function-settings-tab.vue'

  /** The value type of one argument field. */
  export type FunctionEditorFieldType =
    'string' | 'integer' | 'number' | 'boolean' | 'select' | 'array'

  /** What every argument field carries, whatever its type. */
  export interface FunctionEditorFieldBase {
    /** Stable key of the row in the builder. */
    id: string
    /** The argument name the code reads. */
    key: string
    /** The label the form shows. */
    title: string
    /** The help text under the field. */
    description: string
    /** The form refuses to save without it. */
    required: boolean
    /** Shortest text allowed, as typed. */
    minLength: string
    /** Longest text allowed, as typed. */
    maxLength: string
    /** Pattern the text must match. */
    pattern: string
    /** Smallest number allowed, as typed. */
    minimum: string
    /** Largest number allowed, as typed. */
    maximum: string
    /** The choices of a choice field. */
    options: string[]
    /** The item type of a list field. */
    itemType: string
  }

  /** One field of the argument form, with a default that matches its type. */
  export type FunctionEditorField = FunctionEditorFieldBase &
    (
      | { type: 'boolean'; default: boolean }
      | { type: 'array'; default: string[] }
      | { type: 'string' | 'integer' | 'number' | 'select'; default: string }
    )

  /** Where the service runs. */
  export type FunctionEditorEnvironment = 'request' | 'gateway'

  /** The saved service the editor opens on. */
  export interface FunctionEditorService {
    /** The service name. */
    name: string
    /** Where the service runs. */
    executionEnvironment: FunctionEditorEnvironment
    /** Whether the service runs at all. */
    active: boolean
    /** The source code. */
    code: string
    /** The argument form schema, as JSON text. */
    schema: string
  }

  /** What a save sends: the service and its argument fields. */
  export interface FunctionEditorValues extends FunctionEditorService {
    /** The argument fields, in order. */
    fields: FunctionEditorField[]
  }

  /** A tab of the editor. */
  export type FunctionEditorTab = 'code' | 'settings'

  /** A document of the Code tab. */
  export type FunctionEditorDocument = 'code' | 'arguments'

  export interface FunctionEditorProps {
    /** The saved service; the editor opens on it and Discard returns to it. Left out, the sample renders. */
    service?: FunctionEditorService
    /** The saved argument fields. Left out, the sample fields render. */
    fields?: FunctionEditorField[]
    /** Unsaved edits the editor opens with on top of the service, so it starts dirty. */
    defaultDraft?: Partial<FunctionEditorService>
    /** Ids of the fields that open expanded. */
    defaultOpenKeys?: string[]
    /** The service is loading: skeleton lines hold the open tab, and no editor or save bar mounts. */
    loading?: boolean
    /** Why the service could not load; a danger alert with Retry holds the open tab. */
    error?: string
    /** The save is in flight: the save bar stays, Save spins, Discard and the editors lock. */
    saving?: boolean
    /** Why the save failed, shown in a danger alert in the save bar; the edits are kept. */
    saveError?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: FunctionEditorLabels
  }

  /** The editor's own copy; any key replaces the English default. */
  export type FunctionEditorLabels = Partial<FunctionCopy>

  const props = withDefaults(defineProps<FunctionEditorProps>(), {
    service: undefined,
    fields: undefined,
    defaultDraft: () => ({}),
    defaultOpenKeys: () => [],
    loading: false,
    error: '',
    saving: false,
    saveError: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    submit: [event: Event, values: FunctionEditorValues]
    discard: [event: MouseEvent]
    retry: [event: MouseEvent]
    'editor-ready': [editor: unknown]
  }>()

  const activeTab = defineModel<FunctionEditorTab>('tab', { default: 'code' })
  const activeDocument = defineModel<FunctionEditorDocument>('document', { default: 'code' })

  const slots = defineSlots<{
    /** Actions at the end of the editor toolbar, beside the document switch. */
    'editor-actions'(): unknown
    /** A pane under the Code document; when given, a handle splits it from the editor. */
    'code-panel'(): unknown
  }>()

  type SchemaField = FunctionEditorField

  const copy = computed<FunctionCopy>(() => ({ ...FUNCTION_COPY, ...props.labels }))

  const pending = computed(() => props.loading || props.error !== '')
  const savedService = computed<FunctionEditorService>(
    () => props.service ?? (pending.value ? emptyService : sampleService)
  )
  const savedFields = computed<SchemaField[]>(
    () => props.fields ?? (pending.value ? [] : sampleFields)
  )

  const split = () => Boolean(slots['code-panel'])
  const SPLIT_CLASS =
    'flex min-h-0 w-full flex-1 flex-col max-md:overflow-y-auto! max-md:*:h-auto! max-md:*:shrink-0! max-md:*:basis-auto! ' +
    'max-md:*:first:h-[60dvh]! max-md:[&>[role=separator]]:hidden'
  const form = reactive<FunctionEditorService>({ ...savedService.value })
  const draftFields = ref<SchemaField[]>(plainCopy(savedFields.value))
  const nameError = ref('')
  const codeError = ref('')
  const formId = useId()
  const nameMessageId = useId()
  const groupName = useId()
  const fieldList = useFunctionFields(draftFields, formId, props.defaultOpenKeys, copy)
  const { moveStatus } = fieldList

  const guard = useUnsavedChanges(() => ({ form: { ...form }, fields: draftFields.value }), {
    onDiscard: (saved) => {
      Object.assign(form, saved.form)
      draftFields.value = saved.fields
    }
  })
  Object.assign(form, props.defaultDraft)
  const dirty = guard.isDirty
  const saving = computed(() => props.saving)
  const saveError = computed(() => props.saveError)

  watch(
    () => JSON.stringify({ service: savedService.value, fields: savedFields.value }),
    () => {
      Object.assign(form, savedService.value)
      draftFields.value = plainCopy(savedFields.value)
      guard.commit()
    }
  )

  watch(
    () => props.saving,
    (now, before) => {
      if (!before || now || props.saveError) return
      guard.commit()
      toast.success(copy.value.savedToast(form.name))
    }
  )

  const discard = (event: MouseEvent) => {
    const saved = plainCopy(guard.baseline.value)
    Object.assign(form, saved.form)
    draftFields.value = saved.fields
    emit('discard', event)
  }
  const save = (event: Event) => {
    if (saving.value) return
    nameError.value = form.name.trim() ? '' : copy.value.required
    codeError.value = form.code.trim() ? '' : copy.value.required
    if (codeError.value) {
      activeTab.value = 'code'
      activeDocument.value = 'code'
    }
    if (nameError.value) activeTab.value = 'settings'
    if (nameError.value || codeError.value) {
      const target = nameError.value ? 'service-name' : 'service-source-code'
      nextTick(() => document.getElementById(target)?.focus())
      return
    }
    emit('submit', event, { ...form, fields: plainCopy(draftFields.value) })
  }
  const onSaveShortcut = (event: KeyboardEvent) => {
    if (!dirty.value || saving.value) return
    save(event)
  }
  const onLeaveClick = async (event: MouseEvent) => {
    const link = leavingLink(event)
    if (!link || !dirty.value) return
    event.preventDefault()
    if (await guard.confirmLeave()) window.location.assign(link.href)
  }

  onMounted(() => document.addEventListener('click', onLeaveClick, true))
  onBeforeUnmount(() => document.removeEventListener('click', onLeaveClick, true))
</script>

<template>
  <div
    data-block="edit/edit-function"
    data-layout-fill
    class="flex h-dvh min-h-0 flex-col"
  >
    <h1 class="sr-only">{{ pending ? copy.functionHeading : form.name }}</h1>
    <PageTabs v-model="activeTab">
      <Tabs.Trigger
        v-for="tab in tabs(copy)"
        :key="tab.value"
        :value="tab.value"
        :label="tab.label"
      />
    </PageTabs>
    <FunctionLoadState
      v-if="pending"
      :tab="activeTab"
      :error="error"
      :labels="labels"
      @retry="(event: MouseEvent) => emit('retry', event)"
    />
    <section
      v-else
      :data-tab="activeTab"
      class="flex min-h-0 flex-1 flex-col overflow-auto data-[tab=code]:overflow-hidden"
    >
      <div class="flex min-h-0 flex-1 flex-col">
        <fieldset class="m-0 flex min-h-0 min-w-0 flex-1 flex-col border-0 p-0">
          <legend class="sr-only">{{ copy.settingsLegend(form.name) }}</legend>
          <p
            class="sr-only"
            aria-live="polite"
          >
            {{ moveStatus }}
          </p>
          <Transition
            enter-active-class="animate-content-enter motion-reduce:animate-none"
            leave-active-class="hidden"
          >
            <div
              v-show="activeTab === 'code'"
              class="flex min-h-0 flex-1 flex-col"
            >
              <div class="flex min-h-0 flex-1 flex-col overflow-hidden">
                <div
                  class="flex shrink-0 flex-wrap items-center gap-(--spacing-xs) border-b border-(--border-default) px-(--spacing-sm) py-(--spacing-xs)"
                >
                  <ToggleGroup
                    v-model="activeDocument"
                    :options="documents(copy)"
                    :aria-label="copy.documentSwitch"
                  />
                  <p class="min-w-0 truncate text-body-xs text-(--text-muted)">
                    {{
                      activeDocument === 'code' ? copy.codeHint(copy.runtime) : copy.argumentsHint
                    }}
                  </p>
                  <slot name="editor-actions" />
                </div>
                <div class="flex min-h-0 flex-1 flex-col">
                  <div
                    v-show="activeDocument === 'code'"
                    class="flex min-h-0 flex-1 flex-col"
                  >
                    <component
                      :is="split() ? ResizableRoot : 'div'"
                      :orientation="split() ? 'vertical' : undefined"
                      :aria-label="split() ? copy.codeAndTestRun : undefined"
                      :class="split() ? SPLIT_CLASS : 'flex min-h-0 w-full flex-1 flex-col'"
                    >
                      <component
                        :is="split() ? ResizablePane : 'div'"
                        :aria-label="split() ? copy.sourceCode : undefined"
                        class="flex min-h-0 w-full flex-1 flex-col"
                      >
                        <div class="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
                          <div class="flex min-h-0 flex-1 flex-col">
                            <CodeEditor
                              :readonly="saving"
                              id="service-source-code"
                              v-model="form.code"
                              language="javascript"
                              path="index.js"
                              fill
                              :bordered="false"
                              pad-line-numbers
                              :loader="loadMonaco"
                              :invalid="!!codeError"
                              :aria-label="copy.sourceCode"
                              @ready="(editor: unknown) => emit('editor-ready', editor)"
                              @update:model-value="codeError = ''"
                            />
                          </div>
                        </div>
                        <div
                          v-if="codeError"
                          class="px-(--spacing-sm) py-(--spacing-xs)"
                        >
                          <FieldError>{{ codeError }}</FieldError>
                        </div>
                      </component>
                      <slot name="code-panel" />
                    </component>
                  </div>
                  <div
                    v-show="activeDocument === 'arguments'"
                    class="flex min-h-0 flex-1 flex-col"
                  >
                    <FunctionArguments
                      v-model:schema="form.schema"
                      v-model:draft-fields="draftFields"
                      :saving="saving"
                      :form-id="formId"
                      :fields="fieldList"
                      :labels="labels"
                    />
                  </div>
                </div>
              </div>
            </div>
          </Transition>
          <Transition
            enter-active-class="animate-content-enter motion-reduce:animate-none"
            leave-active-class="hidden"
          >
            <FunctionSettingsTab
              v-show="activeTab === 'settings'"
              :form="form"
              v-model:name-error="nameError"
              :saving="saving"
              :name-message-id="nameMessageId"
              :group-name="groupName"
              :labels="labels"
            />
          </Transition>
        </fieldset>
      </div>
    </section>
    <FunctionSaveBar
      :open="!pending && (dirty || saving)"
      :saving="saving"
      :error="saveError"
      :labels="labels"
      @shortcut="onSaveShortcut"
      @discard="discard"
      @save="save"
    />
    <FunctionLeaveDialog :guard="guard" />
  </div>
</template>
