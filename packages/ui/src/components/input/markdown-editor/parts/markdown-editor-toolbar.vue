<script setup lang="ts">
  import { computed, onMounted, ref } from 'vue'

  import { logicalArrowKey, useDirection } from '../../../../composables/use-direction'
  import { useElementListener } from '../../../../composables/use-element-listener'
  import { useShortcutsEnabled } from '../../../../composables/use-shortcuts/use-shortcuts-enabled'
  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import IconButton from '../../../action/icon-button/icon-button.vue'
  import { LazyTooltip } from '../../../overlay/tooltip/lib/lazy-tooltip'
  import type { MarkdownFormat } from '../lib/markdown-format'

  defineOptions({ name: 'MarkdownEditorToolbar', inheritAttrs: false })

  interface Props {
    /** Id of the field the buttons format. */
    controls: string
    /** Disables every button. */
    disabled: boolean
    /** Test id of the owning editor; each button appends its own part. */
    testId: string
  }

  defineProps<Props>()

  const emit = defineEmits<{
    format: [event: MouseEvent, format: MarkdownFormat]
  }>()

  const showFormatting = defineModel<boolean>('showFormatting', { required: true })

  const { t } = useTranslate({ markdownEditor: en.markdownEditor, kbd: en.kbd })
  const dir = useDirection()
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  type ToolKey =
    | 'bold'
    | 'italic'
    | 'link'
    | 'bulletedList'
    | 'numberedList'
    | 'quote'
    | 'code'
    | 'codeBlock'
    | 'rule'

  interface Tool {
    format: MarkdownFormat
    key: ToolKey
    icon: string
    shortcut?: string
  }

  const GROUPS: Tool[][] = [
    [
      { format: 'bold', key: 'bold', icon: 'az az-bold', shortcut: 'b' },
      { format: 'italic', key: 'italic', icon: 'az az-italic', shortcut: 'i' }
    ],
    [
      { format: 'link', key: 'link', icon: 'az az-link', shortcut: 'k' },
      { format: 'numbered-list', key: 'numberedList', icon: 'az az-list-ordered' },
      { format: 'bulleted-list', key: 'bulletedList', icon: 'az az-list' }
    ],
    [
      { format: 'quote', key: 'quote', icon: 'az az-quote' },
      { format: 'code', key: 'code', icon: 'az az-code' },
      { format: 'code-block', key: 'codeBlock', icon: 'az az-terminal' },
      { format: 'rule', key: 'rule', icon: 'az az-minus' }
    ]
  ]

  const toolbarEl = ref<HTMLElement | null>(null)
  const current = ref(0)
  const apple = ref(false)

  onMounted(() => {
    apple.value = /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent || '')
  })

  const groups = computed(() => {
    let index = 0
    return GROUPS.map((group) =>
      group.map((tool) => {
        index += 1
        const label = t(`markdownEditor.${tool.key}`)
        const shortcut = shortcutsEnabled.value ? tool.shortcut : undefined
        const keys = shortcut
          ? `${apple.value ? '⌘' : `${t('kbd.ctrl')}+`}${shortcut.toUpperCase()}`
          : ''
        return {
          ...tool,
          index,
          label,
          tooltip: keys ? t('markdownEditor.shortcut', { label, keys }) : label,
          ariaKeyshortcuts: shortcut
            ? `Meta+${shortcut.toUpperCase()} Control+${shortcut.toUpperCase()}`
            : undefined
        }
      })
    )
  })

  function buttons(): HTMLElement[] {
    return [...(toolbarEl.value?.querySelectorAll<HTMLElement>('[data-tool]') ?? [])]
  }

  function moveTo(index: number): void {
    const list = buttons()
    if (!list.length) return
    current.value = (index + list.length) % list.length
    list[current.value]?.focus()
  }

  function onKeydown(event: KeyboardEvent): void {
    const key = logicalArrowKey(event.key, dir.value)
    if (key === 'ArrowRight') moveTo(current.value + 1)
    else if (key === 'ArrowLeft') moveTo(current.value - 1)
    else if (key === 'Home') moveTo(0)
    else if (key === 'End') moveTo(buttons().length - 1)
    else return
    event.preventDefault()
  }

  function onToggle(): void {
    showFormatting.value = !showFormatting.value
    current.value = 0
  }

  useElementListener(toolbarEl, 'keydown', onKeydown)

  const GROUP_CLASS =
    'flex h-(--height-control-md) shrink-0 items-center rounded-(--shape-button) border border-(--border-default) ' +
    '*:h-full *:rounded-none [&>*:not(:last-child)]:border-e [&>*:not(:last-child)]:border-(--border-default) ' +
    '[&>*:first-child]:rounded-s-[inherit] [&>*:last-child]:rounded-e-[inherit] ' +
    '[&_[data-tool]]:h-full [&_[data-tool]]:rounded-[inherit] pointer-coarse:[&_[data-tool]]:min-w-11'

  const REVEAL_ENTER_ACTIVE =
    'transition-all duration-moderate-01 ease-productive-entrance motion-reduce:transition-none ' +
    '*:overflow-hidden *:*:flex-nowrap ' +
    '*:transition-opacity *:duration-moderate-01 *:ease-productive-entrance *:motion-reduce:transition-none'

  const REVEAL_LEAVE_ACTIVE =
    'transition-all duration-fast-02 ease-productive-exit motion-reduce:transition-none ' +
    '*:overflow-hidden *:*:flex-nowrap ' +
    '*:transition-opacity *:duration-fast-02 *:ease-productive-exit *:motion-reduce:transition-none'
</script>

<template>
  <div
    ref="toolbarEl"
    role="toolbar"
    :aria-label="t('markdownEditor.toolbar')"
    :aria-controls="controls"
    :data-testid="`${testId}__toolbar`"
    :data-state="showFormatting ? 'open' : 'closed'"
    data-slot="toolbar"
    class="flex min-w-0 items-start"
  >
    <LazyTooltip
      :content="t('markdownEditor.showFormatting')"
      :disabled="disabled"
    >
      <IconButton
        icon="az az-pencil"
        :aria-label="t('markdownEditor.showFormatting')"
        :aria-pressed="showFormatting"
        :variant="showFormatting && !disabled ? 'outline' : 'ghost'"
        size="medium"
        :disabled="disabled"
        :tabindex="current === 0 ? 0 : -1"
        data-tool="show-formatting"
        :data-testid="`${testId}__show-formatting`"
        @mousedown.prevent
        @focus="current = 0"
        @click="onToggle"
      />
    </LazyTooltip>
    <Transition
      :enter-active-class="REVEAL_ENTER_ACTIVE"
      enter-from-class="grid-cols-[0fr] *:opacity-0"
      enter-to-class="grid-cols-[1fr] *:opacity-100"
      :leave-active-class="REVEAL_LEAVE_ACTIVE"
      leave-from-class="grid-cols-[1fr] *:opacity-100"
      leave-to-class="grid-cols-[0fr] *:opacity-0"
    >
      <div
        v-if="showFormatting"
        data-slot="formatting"
        class="grid min-w-0"
        :data-testid="`${testId}__formatting`"
      >
        <div class="min-w-0">
          <div
            class="flex min-w-0 flex-wrap items-center gap-(--spacing-2xs) ps-(--spacing-2xs) pointer-coarse:gap-(--spacing-xs) pointer-coarse:gap-y-(--spacing-md) pointer-coarse:ps-(--spacing-xs)"
          >
            <div
              v-for="(group, groupIndex) in groups"
              :key="groupIndex"
              data-slot="toolbar-group"
              :data-testid="`${testId}__toolbar-group`"
              :class="GROUP_CLASS"
            >
              <LazyTooltip
                v-for="tool in group"
                :key="tool.format"
                :content="tool.tooltip"
                :disabled="disabled"
              >
                <IconButton
                  :icon="tool.icon"
                  :aria-label="tool.label"
                  :aria-keyshortcuts="tool.ariaKeyshortcuts"
                  variant="ghost"
                  size="medium"
                  :disabled="disabled"
                  :tabindex="tool.index === current ? 0 : -1"
                  data-tool="format"
                  :data-format="tool.format"
                  :data-testid="`${testId}__${tool.format}`"
                  @mousedown.prevent
                  @focus="current = tool.index"
                  @click="(event: MouseEvent) => emit('format', event, tool.format)"
                />
              </LazyTooltip>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>
