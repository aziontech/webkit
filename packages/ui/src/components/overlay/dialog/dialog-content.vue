<script setup lang="ts">
  import { inject, ref, useAttrs } from 'vue'

  import { useKeyboardInset } from '../../../composables/use-keyboard-inset'
  import { useModalOverlay } from '../../../composables/use-modal-overlay'
  import { cn } from '../../../utils/cn'
  import Panel from '../panel/panel.vue'
  import OverlayBackdrop from '../parts/overlay-backdrop.vue'
  import { useModalContent } from '../parts/use-modal-content'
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
  useKeyboardInset(contentEl, isOpen, 'dialog')
  const { testId, forwardedAttrs, presenceState, portalLocale } = useModalContent(attrs, ctx, {
    defaultTestId: 'dialog-content',
    close: DialogClose,
    isOpen
  })
  const onBackdropPress = () => {
    if (attrs['role'] !== 'alertdialog') onBackdropClick()
  }

  const PANEL_SHELL_CLASS =
    'pointer-events-auto mx-auto w-full max-md:w-full ' +
    'data-[size=small]:md:max-w-(--container-sm) data-[size=medium]:md:max-w-(--container-xl) data-[size=large]:md:max-w-(--container-2xl) data-[size=xlarge]:md:max-w-(--container-4xl) ' +
    'transition-transform motion-reduce:transition-none max-md:translate-x-0 max-md:duration-slow-02 max-md:ease-expressive-entrance ' +
    'max-md:data-[state=closed]:translate-y-full max-md:data-[state=closed]:duration-slow-01 max-md:data-[state=closed]:ease-expressive-exit max-md:data-[state=open]:translate-y-0 ' +
    'md:translate-y-0'

  const PANEL_CLASS =
    'max-md:rounded-b-(--shape-flat) max-md:rounded-t-(--shape-card) max-md:w-full max-md:h-fit ' +
    'max-h-[min(80dvh,calc(var(--dialog-viewport-height,100dvh)*0.9))] max-sm:max-h-[calc(var(--dialog-viewport-height,100dvh)*0.9)] ' +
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
      <OverlayBackdrop
        :data-state="presenceState"
        :data-testid="`${testId}__backdrop`"
        @click="onBackdropPress"
      />
      <div
        data-slot="dialog-content"
        ref="contentEl"
        role="dialog"
        v-bind="forwardedAttrs"
        :class="
          cn(
            'pointer-events-none fixed inset-x-0 top-0 bottom-[var(--dialog-keyboard-inset,0)] z-1001 flex max-md:items-end max-md:justify-center ' +
              'max-md:p-0 md:items-center md:justify-center md:p-(--spacing-md)',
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
