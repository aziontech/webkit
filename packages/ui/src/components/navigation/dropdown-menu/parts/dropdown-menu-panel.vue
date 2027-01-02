<script setup lang="ts">
  import { ref, type StyleValue, watch } from 'vue'

  import { useTeleportReady } from '../../../../composables/use-teleport-ready'
  import { usePortalLocale } from '../../../../composables/use-translate'
  import { useDropdownMenuContext } from '../composables/use-dropdown-menu-context'

  defineOptions({
    name: 'DropdownMenuPanel',
    inheritAttrs: false
  })

  export interface DropdownMenuPanelProps {
    /** Renders an empty fixed element in the portal for the panel to be placed against. */
    anchored?: boolean
    /** Position of that element. */
    anchorStyle?: StyleValue
    /** Accessible name of the menu element. */
    ariaLabel?: string
    /** Id of the element that names the menu element. */
    ariaLabelledby?: string
    /** Marks the menu element busy while its items load. */
    busy?: boolean
  }

  defineProps<DropdownMenuPanelProps>()

  const emit = defineEmits<{
    keydown: [event: globalThis.KeyboardEvent]
    anchor: [el: globalThis.HTMLElement | null]
  }>()

  defineSlots<{
    /** Pinned above the menu. */
    header(): unknown
    /** Pinned below the menu. */
    footer(): unknown
    /** The list state, after the menu element and outside it. */
    status(): unknown
  }>()

  const ctx = useDropdownMenuContext()
  const { panelEl, panelBodyEl } = ctx

  const bodyEl = ref<globalThis.HTMLElement | null>(null)

  watch(bodyEl, (el) => {
    if (el) panelBodyEl.value = el
  })

  const leaving = ref(false)

  watch(ctx.isOpen, (open) => {
    leaving.value = !open
  })

  function onAnchorRef(el: unknown) {
    emit('anchor', el as globalThis.HTMLElement | null)
  }

  function onPanelRef(el: unknown) {
    panelEl.value = el as globalThis.HTMLElement | null
  }

  function onAfterLeave() {
    panelBodyEl.value = null
    leaving.value = false
  }

  const portalLocale = usePortalLocale()

  const PANEL_CLASS =
    'flex min-w-(--container-3xs) max-w-(--container-2xs) flex-col overflow-hidden rounded-(--shape-card) border border-(--border-default) bg-(--bg-surface) py-(--spacing-xs) ' +
    'data-[header]:pt-0 data-[footer]:pb-0 ' +
    'shadow-(--shadow-sm) outline-none [transform-origin:var(--popup-origin,top_left)]'

  const teleportReady = useTeleportReady()
</script>

<template>
  <Teleport
    to="body"
    :disabled="!teleportReady"
  >
    <span
      v-if="anchored && (ctx.isOpen.value || leaving)"
      :ref="onAnchorRef"
      aria-hidden="true"
      :style="anchorStyle"
      class="pointer-events-none fixed size-0"
    />
    <Transition
      enter-active-class="popup-enter"
      leave-active-class="popup-leave"
      @after-leave="onAfterLeave"
    >
      <div
        v-if="ctx.isOpen.value"
        :ref="onPanelRef"
        role="presentation"
        :dir="portalLocale.dir"
        :lang="portalLocale.lang"
        :data-testid="`${ctx.testId}__panel`"
        data-state="open"
        :data-header="$slots['header'] ? '' : null"
        :data-footer="$slots['footer'] ? '' : null"
        :data-side="ctx.side.value"
        :data-align="ctx.align.value"
        :class="PANEL_CLASS"
        @keydown="emit('keydown', $event)"
      >
        <div
          v-if="$slots['header']"
          :data-testid="`${ctx.testId}__header`"
          class="sticky top-0 z-10 bg-(--bg-surface) p-(--spacing-2xs)"
        >
          <slot name="header" />
        </div>

        <div
          :id="ctx.panelId"
          ref="bodyEl"
          role="menu"
          tabindex="-1"
          :aria-label="ariaLabel || undefined"
          :aria-labelledby="ariaLabelledby"
          :aria-busy="busy || undefined"
          :data-testid="`${ctx.testId}__body`"
          class="flex min-h-0 flex-auto flex-col overflow-x-hidden overflow-y-auto in-data-[header]:pt-(--spacing-xs) in-data-[footer]:pb-(--spacing-xs)"
        />

        <slot name="status" />

        <div
          v-if="$slots['footer']"
          :data-testid="`${ctx.testId}__footer`"
          class="sticky bottom-0 z-10 bg-(--bg-surface) p-(--spacing-2xs)"
        >
          <slot name="footer" />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
