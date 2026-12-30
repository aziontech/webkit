<script setup lang="ts">
  import CodeEditor from '@aziontech/ui/code-editor'
  import FieldError from '@aziontech/ui/field-error'
  import PageTabs from '@aziontech/ui/page-tabs'
  import ResizablePane from '@aziontech/ui/resizable-pane'
  import ResizableRoot from '@aziontech/ui/resizable-root'
  import Tabs from '@aziontech/ui/tabs'
  import { toast } from '@aziontech/ui/toast'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { useEnterFrom } from '@aziontech/ui/use-enter-from'
  import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'
  import { type ResourceErrorInput, toResourceError } from '@aziontech/ui/utils/resource-error'
  import { computed, nextTick, reactive, ref, useId, watch } from 'vue'

  import { FUNCTION_COPY, type FunctionCopy } from './edit-function.function-copy'
  import {
    argumentsText,
    documents,
    emptyService,
    loadMonaco,
    parseArguments,
    tabs
  } from './edit-function.function-editor'
  import FunctionArguments from './edit-function-function-arguments.vue'
  import FunctionLeaveDialog from './edit-function-function-leave-dialog.vue'
  import FunctionLoadState from './edit-function-function-load-state.vue'
  import FunctionSaveBar from './edit-function-function-save-bar.vue'
  import FunctionSettingsTab from './edit-function-function-settings-tab.vue'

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
    /** The arguments an instance starts with, as the API's `default_args` object; `{}` for none. */
    defaultArgs: Record<string, unknown>
  }

  /** What a save sends: the service with its parsed `defaultArgs`. */
  export type FunctionEditorValues = FunctionEditorService

  /** A tab of the editor. */
  export type FunctionEditorTab = 'code' | 'settings'

  /** A document of the Code tab. */
  export type FunctionEditorDocument = 'code' | 'arguments'

  /** What the `save-bar` slot receives. */
  export interface FunctionEditorSaveBarSlot {
    /** The code, arguments or settings hold unsaved edits. */
    dirty: boolean
    /** The save is in flight. */
    saving: boolean
    /** Why the last save failed. */
    error: string
    /** Validates and emits `submit`, as Save does. */
    save: (event: Event) => void
    /** Restores the saved service and emits `discard`, as Discard does. */
    discard: (event: MouseEvent) => void
  }

  export interface FunctionEditorProps {
    /** The saved service; the editor opens on it and Discard returns to it. Left out while nothing loads, the page says the function no longer exists. */
    service?: FunctionEditorService
    /** Unsaved edits the editor opens with on top of the service, so it starts dirty. */
    defaultDraft?: Partial<FunctionEditorService>
    /** The service is loading: skeleton lines hold the open tab, and no editor or save bar mounts. */
    loading?: boolean
    /** Why the service could not load: no access on 401 or 403, gone on 404 or 410, otherwise a danger alert with Try again. */
    error?: ResourceErrorInput
    /** The save is in flight: the save bar stays, Save spins, Discard and the editors lock. */
    saving?: boolean
    /** Why the save failed, shown in a danger alert in the save bar; the edits are kept. */
    saveError?: string
    /** Raises the success toast when a save lands; pass false when the page raises its own. */
    notify?: boolean
    /** Draws the editor's own tab bar and its hidden h1; false renders the page body alone, inside the app's own tabs. */
    pageTabs?: boolean
    /** Address of the Events page filtered to this function; left out, View in Events is hidden. */
    eventsHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: FunctionEditorLabels
  }

  /** The editor's own copy; any key replaces the English default. */
  export type FunctionEditorLabels = Partial<FunctionCopy>

  const props = withDefaults(defineProps<FunctionEditorProps>(), {
    service: undefined,
    defaultDraft: () => ({}),
    loading: false,
    error: '',
    saving: false,
    saveError: '',
    notify: true,
    pageTabs: true,
    eventsHref: undefined,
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
    /** Replaces the save bar, e.g. with a version lifecycle bar; the default is the unsaved-changes bar. */
    'save-bar'(props: FunctionEditorSaveBarSlot): unknown
  }>()

  const copy = computed<FunctionCopy>(() => ({ ...FUNCTION_COPY, ...props.labels }))
  const menu = computed(() =>
    props.eventsHref
      ? [
          {
            value: 'events',
            label: copy.value.viewInEvents,
            icon: 'az az-real-time-events',
            href: props.eventsHref
          }
        ]
      : []
  )
  const { enterFrom } = useEnterFrom(['code', 'settings'], activeTab)

  const loadError = computed<ResourceErrorInput>(() => {
    if (toResourceError(props.error)) return props.error
    return props.service || props.loading ? '' : { status: 404 }
  })
  const pending = computed(() => props.loading || !!toResourceError(loadError.value))
  const savedService = computed<FunctionEditorService>(() => props.service ?? emptyService)
  const draftOf = ({ defaultArgs, ...rest }: FunctionEditorService) => ({
    ...rest,
    args: argumentsText(defaultArgs)
  })

  const split = () => Boolean(slots['code-panel'])
  const SPLIT_CLASS =
    'flex min-h-0 w-full flex-1 flex-col max-md:overflow-y-auto! max-md:*:h-auto! max-md:*:shrink-0! max-md:*:basis-auto! ' +
    'max-md:*:first:h-[60dvh]! max-md:[&>[role=separator]]:hidden'
  const form = reactive(draftOf(savedService.value))
  const nameError = ref('')
  const codeError = ref('')
  const argsError = ref('')
  const nameMessageId = useId()
  const groupName = useId()

  const guard = useLeaveGuard(() => ({ ...form }), {
    onDiscard: (saved) => Object.assign(form, saved)
  })
  if (props.service) Object.assign(form, draftOf({ ...props.service, ...props.defaultDraft }))
  const dirty = guard.isDirty
  const saving = computed(() => props.saving)
  const saveError = computed(() => props.saveError)

  watch(
    () => JSON.stringify(savedService.value),
    () => {
      Object.assign(form, draftOf(savedService.value))
      guard.commit()
    }
  )

  watch(
    () => props.saving,
    (now, before) => {
      if (!before || now || props.saveError) return
      guard.commit()
      if (props.notify) toast.success(copy.value.savedToast(form.name))
    }
  )

  const clearErrors = () => {
    nameError.value = ''
    codeError.value = ''
    argsError.value = ''
  }
  const discard = (event: MouseEvent) => {
    Object.assign(form, guard.baseline.value)
    clearErrors()
    emit('discard', event)
  }
  const firstError = () => {
    if (nameError.value) return { tab: 'settings', document: null, id: 'service-name' } as const
    if (codeError.value)
      return { tab: 'code', document: 'code', id: 'service-source-code' } as const
    if (argsError.value)
      return { tab: 'code', document: 'arguments', id: 'service-arguments' } as const
    return null
  }
  const save = (event: Event) => {
    if (saving.value) return
    const defaultArgs = parseArguments(form.args)
    nameError.value = form.name.trim() ? '' : copy.value.required
    codeError.value = form.code.trim() ? '' : copy.value.required
    argsError.value = defaultArgs ? '' : copy.value.argumentsError
    const target = firstError()
    if (target) {
      activeTab.value = target.tab
      if (target.document) activeDocument.value = target.document
      nextTick(() => document.getElementById(target.id)?.focus())
      return
    }
    const { args: _args, ...service } = form
    if (defaultArgs) emit('submit', event, { ...service, defaultArgs })
  }
  const onSaveShortcut = (event: KeyboardEvent) => {
    if (!dirty.value || saving.value) return
    save(event)
  }
</script>

<template>
  <div
    data-block="edit/edit-function"
    data-layout-fill
    class="relative flex h-dvh min-h-0 flex-col"
  >
    <h1
      v-if="pageTabs"
      class="sr-only"
    >
      {{ pending ? copy.functionHeading : form.name }}
    </h1>
    <PageTabs
      v-if="pageTabs"
      v-model="activeTab"
      :menu="menu"
      :menu-label="copy.functionActions"
    >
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
      :error="loadError"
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
          <Transition
            enter-active-class="
              data-[enter-from=end]:animate-content-enter-from-end
              data-[enter-from=start]:animate-content-enter-from-start
              not-data-[enter-from]:animate-content-enter motion-reduce:animate-none
            "
            leave-active-class="hidden"
          >
            <div
              v-show="activeTab === 'code'"
              :data-enter-from="enterFrom ?? undefined"
              class="flex min-h-0 flex-1 flex-col"
            >
              <div class="flex min-h-0 flex-1 flex-col overflow-hidden">
                <div
                  class="flex shrink-0 flex-wrap items-center gap-(--spacing-xs) border-b border-(--border-default) px-(--layout-boundary-inline) bar-md"
                >
                  <ToggleGroup
                    v-model="activeDocument"
                    :options="documents(copy)"
                    size="medium"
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
                      v-model:text="form.args"
                      :saving="saving"
                      :error="argsError"
                      :labels="labels"
                      @edit="argsError = ''"
                    />
                  </div>
                </div>
              </div>
            </div>
          </Transition>
          <Transition
            enter-active-class="
              data-[enter-from=end]:animate-content-enter-from-end
              data-[enter-from=start]:animate-content-enter-from-start
              not-data-[enter-from]:animate-content-enter motion-reduce:animate-none
            "
            leave-active-class="hidden"
          >
            <FunctionSettingsTab
              v-show="activeTab === 'settings'"
              :data-enter-from="enterFrom ?? undefined"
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
    <slot
      v-if="!pending"
      name="save-bar"
      :dirty="dirty"
      :saving="saving"
      :error="saveError"
      :save="save"
      :discard="discard"
    >
      <FunctionSaveBar
        :open="dirty || saving"
        :saving="saving"
        :error="saveError"
        :labels="labels"
        @shortcut="onSaveShortcut"
        @discard="discard"
        @save="save"
      />
    </slot>
    <FunctionLeaveDialog :guard="guard" />
  </div>
</template>
