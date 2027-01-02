<script setup lang="ts">
  import { computed, inject, provide, ref, unref, useAttrs } from 'vue'

  import { useKeyboardInset } from '../../../composables/use-keyboard-inset'
  import { useModalOverlay } from '../../../composables/use-modal-overlay'
  import { cn } from '../../../utils/cn'
  import Panel from '../panel/panel.vue'
  import { useModalContent } from '../parts/use-modal-content'
  import { useDrawerStack } from './composables/use-drawer-stack'
  import DrawerClose from './drawer-close.vue'
  import { DrawerInjectionKey, DrawerPanelScrollInjectionKey } from './injection-key'
  import { DRAWER_EXIT_MS } from './presets/transitions'

  defineOptions({
    name: 'DrawerContent',
    inheritAttrs: false
  })

  defineSlots<{
    default(): unknown
  }>()

  const attrs = useAttrs()
  const ctx = inject(DrawerInjectionKey)
  const contentEl = ref<HTMLElement | null>(null)
  const isModal = computed(() => ctx?.modal ?? true)
  const { isOpen, isPresent, motionState, onBackdropClick } = useModalOverlay(ctx, contentEl, {
    exitMs: DRAWER_EXIT_MS,
    openFrames: 2,
    modal: isModal
  })
  useKeyboardInset(contentEl, isOpen, 'drawer')
  const { testId, forwardedAttrs, presenceState, portalLocale } = useModalContent(attrs, ctx, {
    defaultTestId: 'drawer-content',
    close: DrawerClose,
    isOpen
  })
  const { stacked } = useDrawerStack(isOpen)
  provide(DrawerPanelScrollInjectionKey, true)

  const side = computed(() => ctx?.side ?? 'end')
  const drawerSize = computed(() => unref(ctx?.size) ?? 'large')
  const fullScreen = computed(() => ctx?.fullScreen || null)

  const PANEL_SHELL_CLASS =
    'pointer-events-auto flex h-full min-h-0 flex-col max-md:h-fit max-md:max-h-(--drawer-content-max-height) max-md:w-full max-md:max-w-none ' +
    'max-md:rounded-t-(--shape-card) max-md:rounded-b-(--shape-flat) ' +
    'max-sm:h-full max-sm:max-h-full max-sm:rounded-none max-sm:border-0 md:h-full md:max-h-full md:min-h-0 ' +
    'data-[side=start]:md:rounded-s-(--shape-flat) data-[side=start]:md:rounded-e-(--shape-card) data-[side=end]:md:rounded-s-(--shape-card) data-[side=end]:md:rounded-e-(--shape-flat) ' +
    'data-[side=bottom]:h-fit data-[side=bottom]:max-h-(--drawer-content-max-height) data-[side=bottom]:w-full ' +
    'data-[side=bottom]:rounded-t-(--shape-card) data-[side=bottom]:rounded-b-(--shape-flat) ' +
    'data-[side=bottom]:max-sm:h-fit data-[side=bottom]:max-sm:max-h-(--drawer-content-max-height) data-[side=bottom]:max-sm:rounded-t-(--shape-card) data-[side=bottom]:max-sm:border ' +
    'data-[side=bottom]:md:h-fit data-[side=bottom]:md:max-h-(--drawer-content-max-height) ' +
    'transition-transform duration-moderate-02 ease-productive-exit data-[stacked]:ease-productive-entrance motion-reduce:transition-none ' +
    'ltr:data-[side=end]:md:data-[stacked]:-translate-x-(--spacing-lg) rtl:data-[side=end]:md:data-[stacked]:translate-x-(--spacing-lg) ' +
    'ltr:data-[side=start]:md:data-[stacked]:translate-x-(--spacing-lg) rtl:data-[side=start]:md:data-[stacked]:-translate-x-(--spacing-lg) ' +
    'data-[side=bottom]:data-[stacked]:-translate-y-(--spacing-lg) ' +
    'data-full-screen:h-full! data-full-screen:max-h-full! data-full-screen:rounded-none! data-full-screen:border-0!'

  const BACKDROP_CLASS =
    'fixed inset-0 z-1001 bg-(--bg-backdrop) opacity-0 data-[state=open]:opacity-100 ' +
    'transition-opacity duration-moderate-02 ease-productive-entrance ' +
    'data-[state=closed]:duration-slow-01 data-[state=closed]:ease-productive-exit ' +
    'motion-reduce:transition-none'

  const POSITIONER_CLASS =
    'pointer-events-none fixed bottom-[var(--drawer-keyboard-inset,0)] z-1001 flex p-0 transition-transform duration-slow-01 ease-expressive-entrance ' +
    '[--drawer-content-max-height:min(80dvh,calc(var(--drawer-viewport-height,100dvh)*0.9))] ' +
    'data-[state=closed]:duration-moderate-02 data-[state=closed]:ease-expressive-exit ' +
    'motion-reduce:transition-none max-md:inset-x-0 max-md:h-fit ' +
    'max-md:max-h-(--drawer-content-max-height) max-md:w-full max-md:justify-center max-md:translate-x-0 ' +
    'max-md:data-[state=closed]:translate-y-full max-md:data-[state=open]:translate-y-0 max-sm:h-[var(--drawer-viewport-height,100dvh)] ' +
    'max-sm:max-h-dvh md:top-0 md:w-full ' +
    'md:translate-y-0 md:translate-x-0 ' +
    'data-[side=start]:md:start-0 data-[side=start]:md:justify-start data-[side=end]:md:end-0 data-[side=end]:md:justify-end ' +
    'data-[side=start]:md:group-data-[state=open]/portal:animate-slide-in-start data-[side=start]:md:group-data-[state=closed]/portal:animate-slide-out-start ' +
    'data-[side=end]:md:group-data-[state=open]/portal:animate-slide-in-end data-[side=end]:md:group-data-[state=closed]/portal:animate-slide-out-end ' +
    'data-[side=start]:md:group-data-[state=closed]/portal:[animation-fill-mode:forwards] data-[side=end]:md:group-data-[state=closed]/portal:[animation-fill-mode:forwards] ' +
    'motion-reduce:animate-none motion-reduce:md:group-data-[state=closed]/portal:invisible ' +
    'data-[size=small]:md:max-w-(--container-sm) data-[size=medium]:md:max-w-[max(30vw,var(--container-md))] data-[size=large]:md:max-w-[max(40vw,var(--container-lg))] ' +
    'data-[side=bottom]:inset-x-0 data-[side=bottom]:top-auto data-[side=bottom]:mx-auto ' +
    'data-[side=bottom]:h-fit ' +
    'data-[side=bottom]:max-h-(--drawer-content-max-height) data-[side=bottom]:justify-center data-[side=bottom]:data-[state=closed]:translate-y-full ' +
    'data-[side=bottom]:data-[state=open]:translate-y-0 ' +
    'data-full-screen:h-[var(--drawer-viewport-height,100dvh)]! data-full-screen:max-h-dvh! data-full-screen:max-w-full!'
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
        v-if="isModal"
        :class="BACKDROP_CLASS"
        :data-state="motionState"
        :data-testid="`${testId}__backdrop`"
        aria-hidden="true"
        @click="onBackdropClick"
      />
      <div
        data-slot="drawer-content"
        ref="contentEl"
        role="dialog"
        v-bind="forwardedAttrs"
        :class="cn(POSITIONER_CLASS, attrs.class as string | undefined)"
        :aria-modal="isModal"
        :aria-labelledby="ctx?.titleId"
        :aria-describedby="ctx?.hasDescription.value ? ctx.descriptionId : undefined"
        :data-state="motionState"
        :data-side="side"
        :data-size="drawerSize"
        :data-full-screen="fullScreen"
        :data-testid="testId"
        tabindex="-1"
      >
        <Panel
          data-fluid
          :data-side="side"
          :data-stacked="stacked || null"
          :data-full-screen="fullScreen"
          :class="PANEL_SHELL_CLASS"
          :data-testid="`${testId}__panel-shell`"
        >
          <slot />
        </Panel>
      </div>
    </div>
  </Teleport>
</template>
