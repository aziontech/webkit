<script setup lang="ts">
  import { computed, h, inject, provide, ref, useAttrs } from 'vue'

  import { useModalOverlay } from '../../../composables/use-modal-overlay'
  import { usePortalLocale } from '../../../composables/use-translate'
  import { cn } from '../../../utils/cn'
  import { PanelHeaderEndInjectionKey } from '../panel/injection-key'
  import Panel from '../panel/panel.vue'
  import DialogClose from './dialog-close.vue'
  import { DialogInjectionKey } from './injection-key'
  import { DIALOG_EXIT_MS } from './presets/transitions'

  defineOptions({
    name: 'DialogContent',
    inheritAttrs: false
  })

  defineSlots<{
    default(): unknown
  }>()

  const attrs = useAttrs()
  const ctx = inject(DialogInjectionKey)
  const contentEl = ref<HTMLElement | null>(null)
  const { isOpen, isPresent, motionState, onBackdropClick } = useModalOverlay(ctx, contentEl, {
    exitMs: DIALOG_EXIT_MS
  })
  const portalLocale = usePortalLocale()
  const onBackdropPress = () => {
    if (attrs['role'] !== 'alertdialog') onBackdropClick()
  }

  const testId = computed(() => String(attrs['data-testid'] ?? 'dialog-content'))

  const forwardedAttrs = computed(() =>
    Object.fromEntries(Object.entries(attrs).filter(([key]) => key !== 'class'))
  )

  const AutoClose = () => h(DialogClose, { 'data-testid': `${ctx?.testId}__close` })

  provide(PanelHeaderEndInjectionKey, {
    panelTestId: `${testId.value}__panel-shell`,
    component: computed(() => (ctx?.closable ? AutoClose : null))
  })

  const presenceState = computed(() => (isOpen.value ? 'open' : 'closed'))

  const BACKDROP_CLASS =
    'fixed inset-0 z-1000 bg-(--bg-backdrop) ' +
    'data-[state=open]:animate-fade-in data-[state=closed]:animate-fade-out data-[state=closed]:opacity-0 ' +
    'motion-reduce:animate-none'

  const PANEL_SHELL_CLASS =
    'pointer-events-auto mx-auto w-full max-md:w-full ' +
    'data-[size=small]:md:max-w-(--container-sm) data-[size=medium]:md:max-w-(--container-xl) data-[size=large]:md:max-w-(--container-2xl) ' +
    'transition-[translate] motion-reduce:transition-none max-md:translate-x-0 max-md:duration-slow-02 max-md:ease-expressive-entrance ' +
    'max-md:data-[state=closed]:translate-y-full max-md:data-[state=closed]:duration-slow-01 max-md:data-[state=closed]:ease-expressive-exit max-md:data-[state=open]:translate-y-0 ' +
    'md:translate-y-0'

  const PANEL_CLASS =
    'max-md:rounded-b-(--shape-flat) max-md:rounded-t-(--shape-card) max-md:w-full max-md:h-fit max-h-[80dvh] max-sm:max-h-[90dvh] ' +
    'md:group-data-[state=open]/portal:animate-popup-scale-in md:group-data-[state=closed]/portal:animate-popup-scale-out md:group-data-[state=closed]/portal:opacity-0 ' +
    'motion-reduce:animate-none'
</script>

<template>
  <Teleport
    v-if="isPresent"
    to="body"
  >
    <div
      :data-testid="`${testId}__portal`"
      class="group/portal contents"
      :data-state="presenceState"
      :dir="portalLocale.dir"
      :lang="portalLocale.lang"
    >
      <div
        :class="BACKDROP_CLASS"
        :data-state="presenceState"
        :data-testid="`${testId}__backdrop`"
        aria-hidden="true"
        @click="onBackdropPress"
      />
      <div
        data-slot="dialog-content"
        ref="contentEl"
        role="dialog"
        v-bind="forwardedAttrs"
        :class="
          cn(
            'pointer-events-none fixed inset-0 z-1001 flex max-md:items-end max-md:justify-center max-md:p-0 md:items-center md:justify-center md:p-(--spacing-md)',
            attrs.class as string | undefined
          )
        "
        :aria-modal="true"
        :aria-labelledby="ctx?.titleId"
        :aria-describedby="ctx?.hasDescription.value ? ctx.descriptionId : undefined"
        :data-testid="testId"
        tabindex="-1"
      >
        <div
          :data-state="motionState"
          :data-size="ctx?.size ?? 'medium'"
          :class="PANEL_SHELL_CLASS"
        >
          <Panel
            :size="ctx?.size ?? 'medium'"
            size-at-md
            :class="PANEL_CLASS"
            :data-testid="`${testId}__panel-shell`"
          >
            <slot />
          </Panel>
        </div>
      </div>
    </div>
  </Teleport>
</template>
