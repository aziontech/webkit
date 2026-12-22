<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import { useShortcuts } from '../../../../composables/use-shortcuts/use-shortcuts'
  import { useShortcutsEnabled } from '../../../../composables/use-shortcuts/use-shortcuts-enabled'
  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import type { SidebarMenuGroupNode } from '../../../navigation/sidebar-menu/injection-key'
  import Tooltip from '../../../overlay/tooltip/tooltip.vue'

  defineOptions({
    name: 'ConsoleLayoutActivityBar',
    inheritAttrs: false
  })

  export interface ConsoleLayoutActivity {
    /** Key of the section. */
    id: string
    /** Name of the section. */
    label: string
    /** Glyph class of the section's button. */
    icon: string
    /** Whether the section's button sits at the foot of the bar, apart from the product sections. */
    pinned: boolean
    /** The section's labelled groups as menu data; empty for a section whose panel the app draws. */
    groups: SidebarMenuGroupNode[]
  }

  const props = withDefaults(
    defineProps<{
      /** The sections, one button each. */
      activities: ConsoleLayoutActivity[]
      /** Key of the section the sidebar beside the bar shows. */
      selectedKey?: string
      /** Whether the sidebar beside the bar is open. */
      open?: boolean
      /** Whether the sidebar beside the bar collapses; adds its toggle and the shortcut. */
      collapsible?: boolean
      /** Id of the panel the buttons control. */
      panelId?: string
      /** Accessible name of the bar. */
      ariaLabel?: string
    }>(),
    { selectedKey: '', open: true, collapsible: false, panelId: '', ariaLabel: '' }
  )

  const emit = defineEmits<{
    /** A section's button was pressed. */
    select: [event: MouseEvent, id: string]
    /** The sidebar's toggle was pressed, or its shortcut. */
    toggle: []
  }>()

  defineSlots<{
    /** The brand mark at the top of the bar. */
    brand?(): unknown
    /** Pinned content above the account. */
    secondary?(): unknown
    /** The account control at the foot of the bar. */
    account?(): unknown
  }>()

  const attrs = useAttrs()
  const testId = computed(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'console-layout-activity-bar'
  })

  const { t } = useTranslate({ sidebar: en.sidebar })
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  const shortcutActive = computed(() => shortcutsEnabled.value && props.collapsible)

  const isEditable = (target: globalThis.Element | null) => {
    if (!(target instanceof globalThis.HTMLElement)) return false
    if (target.isContentEditable) return true
    return ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
  }

  const whenIdle = () =>
    shortcutActive.value && !isEditable(globalThis.document?.activeElement ?? null)

  const onToggle = () => emit('toggle')

  useShortcuts([
    { keys: 'meta+b', handler: onToggle, when: whenIdle },
    { keys: 'ctrl+b', handler: onToggle, when: whenIdle }
  ])

  const toggleLabel = computed(() => (props.open ? t('sidebar.collapse') : t('sidebar.expand')))

  const BUTTON_CLASS =
    'flex size-8 shrink-0 items-center justify-center rounded-(--shape-control) text-(--text-muted) ' +
    'transition-colors duration-fast-02 ease-productive-entrance motion-reduce:transition-none ' +
    'pointer-coarse:size-11 hover:bg-(--bg-hover) hover:text-(--text-default) focus-ring ' +
    'data-[selected]:bg-(--bg-selected) data-[selected]:text-(--text-default)'

  const mainActivities = computed(() => props.activities.filter((activity) => !activity.pinned))
  const pinnedActivities = computed(() => props.activities.filter((activity) => activity.pinned))

  const buttonAttrs = (activity: ConsoleLayoutActivity) => {
    const selected = activity.id === props.selectedKey
    return {
      type: 'button' as const,
      class: BUTTON_CLASS,
      'aria-label': activity.label,
      'aria-pressed': selected && props.open,
      'aria-controls': props.panelId || undefined,
      'data-selected': selected ? '' : undefined,
      'data-testid': `${testId.value}__${activity.id}`
    }
  }
</script>

<template>
  <nav
    v-bind="$attrs"
    :aria-label="ariaLabel || undefined"
    data-slot="console-layout-activity-bar"
    class="flex h-full min-h-0 w-(--size-14) shrink-0 flex-col items-center border-e border-(--border-muted) bg-(--bg-canvas)"
  >
    <div
      v-if="$slots['brand']"
      class="flex h-(--height-bar-lg) shrink-0 items-center justify-center"
    >
      <slot name="brand" />
    </div>
    <ul
      class="m-0 flex min-h-0 w-full flex-1 list-none flex-col items-center gap-(--spacing-2xs) overflow-y-auto p-0 py-(--spacing-md)"
    >
      <li
        v-for="activity in mainActivities"
        :key="activity.id"
        class="flex"
      >
        <Tooltip
          :content="activity.label"
          side="end"
        >
          <button
            v-bind="buttonAttrs(activity)"
            @click="(event) => emit('select', event, activity.id)"
          >
            <i
              :class="[activity.icon, 'size-4 leading-none']"
              aria-hidden="true"
            />
          </button>
        </Tooltip>
      </li>
    </ul>
    <div class="flex shrink-0 flex-col items-center gap-(--spacing-xs) py-(--spacing-sm)">
      <ul
        v-if="pinnedActivities.length"
        class="m-0 flex w-full list-none flex-col items-center gap-(--spacing-2xs) p-0"
      >
        <li
          v-for="activity in pinnedActivities"
          :key="activity.id"
          class="flex"
        >
          <Tooltip
            :content="activity.label"
            side="end"
          >
            <button
              v-bind="buttonAttrs(activity)"
              @click="(event) => emit('select', event, activity.id)"
            >
              <i
                :class="[activity.icon, 'size-4 leading-none']"
                aria-hidden="true"
              />
            </button>
          </Tooltip>
        </li>
      </ul>
      <slot name="secondary" />
      <Tooltip
        v-if="collapsible"
        :content="toggleLabel"
        side="end"
      >
        <button
          type="button"
          :class="BUTTON_CLASS"
          :aria-label="toggleLabel"
          :aria-expanded="open"
          :aria-controls="panelId || undefined"
          :aria-keyshortcuts="shortcutActive ? 'Control+B Meta+B' : undefined"
          :data-testid="`${testId}__toggle`"
          @click="onToggle"
        >
          <i
            :class="[
              open ? 'az az-panel-left-close' : 'az az-panel-left-open',
              'size-4 leading-none'
            ]"
            aria-hidden="true"
          />
        </button>
      </Tooltip>
      <slot name="account" />
    </div>
  </nav>
</template>
