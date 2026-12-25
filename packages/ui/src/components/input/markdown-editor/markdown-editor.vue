<script setup lang="ts">
  import { computed, defineAsyncComponent, nextTick, ref, useAttrs, useId, watch } from 'vue'

  import { useAnnouncer } from '../../../composables/use-announcer'
  import { useFieldControl } from '../../../composables/use-field-control'
  import { useShortcutsEnabled } from '../../../composables/use-shortcuts/use-shortcuts-enabled'
  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import IconButton from '../../action/icon-button/icon-button.vue'
  import type { PromptInputMenuOption } from '../../ai/prompt-input/types'
  import Separator from '../../layout/separator/separator.vue'
  import Textarea from '../textarea/textarea.vue'
  import {
    type MarkdownEditorMention,
    type MarkdownEditorPickEvent,
    useMarkdownEditorMention
  } from './composables/use-markdown-editor-mention'
  import { applyEdit, formatMarkdown, type MarkdownFormat } from './lib/markdown-format'
  import { previewAttrs } from './lib/preview-attrs'
  import MarkdownEditorToolbar from './parts/markdown-editor-toolbar.vue'

  defineOptions({ name: 'MarkdownEditor', inheritAttrs: false })

  export type { MarkdownEditorMention } from './composables/use-markdown-editor-mention'

  export interface MarkdownEditorProps {
    /** Placeholder shown in the empty field. */
    placeholder?: string
    /** Accessible name of the field when no Field label or aria-labelledby names it; empty uses the built-in Message label. Write it as the aria-label attribute. */
    ariaLabel?: string
    /** Disables the field, the toolbar and the mention menu. */
    disabled?: boolean
    /** Shows the value without letting it change: renders the Markdown in place of the field, hides the toolbar and never opens the mention menu. */
    readonly?: boolean
    /** Applies the invalid border to the editor box and sets aria-invalid on the field. */
    invalid?: boolean
    /** Marks the field as required and sets aria-required. */
    required?: boolean
    /** People the menu offers after the at sign; each inserts the at sign plus its value. Empty turns the menu off. */
    mentions?: MarkdownEditorMention[]
    /** Lines the empty field shows; the field grows with its content from here. */
    minRows?: number
    /** Lines the field grows to before it scrolls; 0 sets no limit. */
    maxRows?: number
  }

  const props = withDefaults(defineProps<MarkdownEditorProps>(), {
    placeholder: '',
    ariaLabel: '',
    disabled: false,
    readonly: false,
    invalid: false,
    required: false,
    mentions: () => [],
    minRows: 4,
    maxRows: 12
  })

  const emit = defineEmits<{
    'mention-select': [event: MouseEvent | KeyboardEvent, mention: MarkdownEditorMention]
  }>()

  /** The Markdown text. */
  const model = defineModel<string>({ default: '' })

  const slots = defineSlots<{
    /** Attachments and actions on the toolbar row under the field, after the formatting buttons. */
    footer?(): unknown
  }>()

  const attrs = useAttrs()
  const { t } = useTranslate({ markdownEditor: en.markdownEditor })
  const { announce } = useAnnouncer()
  const uid = useId()
  const control = useFieldControl({
    invalid: () => props.invalid,
    disabled: () => props.disabled,
    required: () => props.required
  })

  const textareaEl = ref<InstanceType<typeof Textarea> | null>(null)
  const previewEl = ref<HTMLElement | null>(null)
  const showFormatting = ref(true)
  const expanded = ref(false)
  const previewReady = ref(false)
  const previewFailed = ref(false)

  const Avatar = defineAsyncComponent(() => import('../../content/avatar/avatar.vue'))
  const MentionList = defineAsyncComponent(
    () => import('../../ai/prompt-input/parts/prompt-input-menu-list.vue')
  )

  const MarkdownPreview = defineAsyncComponent({
    loader: () =>
      import('../../ai/streaming-response/streaming-response.vue').then((module) => {
        previewReady.value = true
        return module.default
      }),
    onError: (_error, _retry, fail) => {
      previewFailed.value = true
      fail()
    }
  })

  const testId = computed(() => String(attrs['data-testid'] ?? 'markdown-editor'))
  const fieldId = computed(() => {
    const id = attrs['id']
    return (typeof id === 'string' && id) || control.field?.controlId || `${uid}-field`
  })
  const listId = `${uid}-mentions`
  const editable = computed(() => !control.disabled.value && !props.readonly)
  const previewBusy = computed(
    () => props.readonly && !!model.value && !previewReady.value && !previewFailed.value
  )
  const fieldRows = computed(() =>
    expanded.value ? Math.max(props.minRows, props.maxRows || props.minRows * 3) : props.minRows
  )

  const fieldEl = (): HTMLTextAreaElement | null => {
    const el: unknown = textareaEl.value?.$el
    return el instanceof HTMLTextAreaElement ? el : null
  }

  const mention = useMarkdownEditorMention({
    field: fieldEl,
    mentions: () => props.mentions,
    enabled: () => editable.value,
    onPick: (event: MarkdownEditorPickEvent, picked: MarkdownEditorMention) =>
      emit('mention-select', event, picked)
  })

  const fieldAttrs = computed(() => {
    const { class: _class, 'data-testid': _testId, id: _id, ...rest } = attrs
    const named = control.field || attrs['aria-labelledby'] || attrs['id']
    return {
      ...rest,
      id: fieldId.value,
      'aria-label': props.ariaLabel || (named ? undefined : t('markdownEditor.label')),
      'aria-autocomplete': props.mentions.length ? ('list' as const) : undefined,
      'aria-controls': mention.open.value ? listId : undefined,
      'aria-activedescendant': mention.open.value
        ? `${listId}-${mention.activeIndex.value}`
        : undefined
    }
  })

  watch(
    () => (mention.open.value ? mention.matches.value.length : 0),
    (count) => {
      if (count) announce(t('markdownEditor.mentionResults', { count }))
    }
  )

  const SHORTCUTS: Record<string, MarkdownFormat> = { b: 'bold', i: 'italic', k: 'link' }
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  function applyFormat(format: MarkdownFormat): void {
    const field = fieldEl()
    if (!field || !editable.value) return
    const selection = { value: field.value, start: field.selectionStart, end: field.selectionEnd }
    applyEdit(field, formatMarkdown(selection, format, t('markdownEditor.linkPlaceholder')))
  }

  function onKeydown(event: KeyboardEvent): void {
    if (mention.onKeydown(event)) return
    const modified =
      shortcutsEnabled.value && (event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey
    const format = modified ? SHORTCUTS[event.key.toLowerCase()] : undefined
    if (!format || !editable.value) return
    event.preventDefault()
    applyFormat(format)
  }

  const MENU_KEYS = new Set(['ArrowUp', 'ArrowDown', 'Enter', 'Tab', 'Escape'])

  function onKeyup(event: KeyboardEvent): void {
    if (!MENU_KEYS.has(event.key)) mention.readQuery()
  }

  function onSelect(event: MouseEvent | KeyboardEvent, picked: PromptInputMenuOption): void {
    const match = mention.matches.value.find((option) => option.value === picked.value)
    if (match) mention.pick(event, match)
  }

  const avatarOf = (value: string) =>
    mention.matches.value.find((option) => option.value === value)?.avatar ?? ''

  function insert(text: string): Promise<void> {
    const run = text && editable.value
    return nextTick(() => {
      const field = fieldEl()
      if (!field || !run) return
      const from = field.selectionStart
      applyEdit(field, {
        from,
        to: field.selectionEnd,
        text,
        selectStart: from + text.length,
        selectEnd: from + text.length
      })
      mention.close()
    })
  }

  defineExpose({
    /** Moves focus to the field, or to the rendered note when readonly. */
    focus: (): void => {
      void nextTick(() => (fieldEl() ?? previewEl.value)?.focus())
    },
    /** Inserts the text at the caret, or in place of the selection, as one undo step, and keeps focus after the text. */
    insert
  })

  const BOX_CLASS =
    'relative flex w-full min-w-0 flex-col rounded-(--shape-control) border border-(--border-input) bg-(--bg-surface) ' +
    'transition-colors duration-moderate-01 ease-productive-entrance motion-reduce:transition-none ' +
    '[&:not(:focus-within):not([data-disabled]):not([data-readonly])]:hover:border-(--border-strong) ' +
    'has-[[data-slot=textarea]:focus]:ring-2 has-[[data-slot=textarea]:focus]:ring-(--ring-color) has-[[data-slot=textarea]:focus]:ring-offset-2 ' +
    'has-[[data-slot=textarea]:focus]:ring-offset-(--bg-canvas) ' +
    'has-[[data-slot=preview]:focus-visible]:ring-2 has-[[data-slot=preview]:focus-visible]:ring-(--ring-color) ' +
    'has-[[data-slot=preview]:focus-visible]:ring-offset-2 has-[[data-slot=preview]:focus-visible]:ring-offset-(--bg-canvas) ' +
    'data-[invalid]:border-(--danger-border) data-[disabled]:cursor-not-allowed data-[disabled]:bg-(--bg-disabled)'

  const FIELD_CLASS =
    'rounded-none! border-0! bg-transparent! pe-11! focus:ring-0! focus:ring-offset-0!'

  const PREVIEW_CLASS =
    'min-h-[calc(var(--markdown-editor-preview-rows)*1lh+var(--spacing-sm)*2)] w-full min-w-0 rounded-(--shape-control) outline-none ' +
    'px-(--spacing-sm) py-(--spacing-sm) text-body-xs pointer-coarse:text-body-md text-(--text-default) ' +
    'data-[disabled]:cursor-not-allowed data-[disabled]:text-(--text-disabled)'
</script>

<template>
  <div
    :class="['flex w-full min-w-0 flex-col gap-(--spacing-xs)', attrs.class]"
    data-slot="markdown-editor"
    :data-testid="testId"
    :data-disabled="control.disabled.value || null"
    :data-readonly="readonly || null"
    :data-invalid="control.invalid.value || null"
    :data-mention-state="mention.open.value ? 'open' : 'closed'"
  >
    <div
      data-slot="box"
      :data-testid="`${testId}__box`"
      :data-disabled="control.disabled.value || null"
      :data-readonly="readonly || null"
      :data-invalid="control.invalid.value || null"
      :class="BOX_CLASS"
    >
      <div
        v-if="!readonly"
        class="relative"
      >
        <Textarea
          ref="textareaEl"
          v-model="model"
          v-bind="fieldAttrs"
          :placeholder="placeholder"
          :disabled="disabled"
          :readonly="readonly"
          :invalid="invalid"
          :required="required"
          auto-resize
          :min-rows="fieldRows"
          :max-rows="expanded ? 0 : maxRows"
          :data-testid="`${testId}__field`"
          :class="FIELD_CLASS"
          @keydown="onKeydown"
          @keyup="onKeyup"
          @input="mention.readQuery"
          @click="mention.readQuery"
          @blur="mention.close"
        />
        <IconButton
          :icon="expanded ? 'az az-chevron-down' : 'az az-chevron-up'"
          :aria-label="expanded ? t('markdownEditor.collapse') : t('markdownEditor.expand')"
          :aria-controls="fieldId"
          variant="ghost"
          size="medium"
          :disabled="control.disabled.value"
          class="absolute end-(--spacing-2xs) top-(--spacing-2xs)"
          :data-testid="`${testId}__expand`"
          @click="expanded = !expanded"
        />
        <MentionList
          v-if="mention.open.value"
          :id="listId"
          :label="t('markdownEditor.mentionMenu')"
          :options="mention.matches.value"
          trigger="@"
          :test-id="testId"
          :active-index="mention.activeIndex.value"
          @update:active-index="mention.setActiveIndex"
          @select="onSelect"
        >
          <template #leading="{ option }">
            <i
              v-if="option.icon && !avatarOf(option.value)"
              :class="option.icon"
              class="shrink-0 text-(--text-muted)"
              aria-hidden="true"
            />
            <Avatar
              v-else
              :src="avatarOf(option.value)"
              :label="option.label"
              alt=""
              size="small"
              variant="circle"
              aria-hidden="true"
              :data-testid="`${testId}__menu-avatar`"
            />
          </template>
        </MentionList>
      </div>
      <div
        v-else
        ref="previewEl"
        v-bind="previewAttrs($attrs, control, fieldId, ariaLabel, t('markdownEditor.label'))"
        tabindex="0"
        dir="auto"
        data-slot="preview"
        :aria-busy="previewBusy || undefined"
        :data-loading="previewBusy || null"
        :data-disabled="control.disabled.value || null"
        :data-testid="`${testId}__preview-box`"
        :style="{ '--markdown-editor-preview-rows': minRows }"
        :class="PREVIEW_CLASS"
      >
        <p
          v-if="!model"
          class="m-0 text-(--text-muted)"
          :data-testid="`${testId}__empty`"
        >
          {{ t('markdownEditor.emptyTitle') }}
        </p>
        <p
          v-else-if="previewFailed"
          class="m-0 whitespace-pre-wrap"
          :data-testid="`${testId}__source`"
        >
          {{ model }}
        </p>
        <template v-else>
          <p
            v-if="!previewReady"
            class="m-0 text-(--text-muted)"
            :data-testid="`${testId}__loading`"
          >
            {{ t('markdownEditor.previewLoading') }}
          </p>
          <MarkdownPreview
            :content="model"
            class="text-body-xs pointer-coarse:text-body-md"
            :data-testid="`${testId}__rendered`"
          />
        </template>
      </div>
      <div
        v-if="!readonly || slots.footer"
        data-slot="actions"
        class="@container/markdown-editor-actions flex min-w-0 flex-wrap items-center gap-(--spacing-2xs) px-(--spacing-2xs) pb-(--spacing-2xs) pointer-coarse:gap-(--spacing-md)"
        :data-testid="`${testId}__actions`"
      >
        <MarkdownEditorToolbar
          v-if="!readonly"
          v-model:show-formatting="showFormatting"
          :controls="fieldId"
          :disabled="!editable"
          :test-id="testId"
          @format="(_event: MouseEvent, format: MarkdownFormat) => applyFormat(format)"
        />
        <span
          v-if="!readonly && slots.footer"
          class="hidden h-5 px-(--spacing-2xs) @2xl/markdown-editor-actions:flex"
          :data-testid="`${testId}__footer-separator`"
        >
          <Separator
            orientation="vertical"
            decorative
          />
        </span>
        <div
          v-if="slots.footer"
          data-slot="footer"
          class="flex min-w-0 grow items-center gap-(--spacing-2xs) pointer-coarse:gap-(--spacing-sm)"
          :data-testid="`${testId}__footer`"
        >
          <slot name="footer" />
        </div>
      </div>
    </div>
  </div>
</template>
