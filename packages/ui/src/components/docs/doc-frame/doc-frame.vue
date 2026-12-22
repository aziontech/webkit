<script setup lang="ts">
  import { defaultDocument, useEventListener, useMediaQuery, useMounted } from '@vueuse/core'
  import { computed, nextTick, onMounted, ref, useAttrs, watch } from 'vue'

  import { useFocusTrap } from '../../../composables/use-focus-trap'
  import { useOverlayLayer } from '../../../composables/use-overlay-layer'
  import { usePageScrollLock } from '../../../composables/use-page-scroll-lock'
  import { useTeleportReady } from '../../../composables/use-teleport-ready'
  import { usePortalLocale, useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import Button from '../../action/button/button.vue'
  import IconButton from '../../action/icon-button/icon-button.vue'

  defineOptions({ name: 'DocFrame', inheritAttrs: false })

  /** Browser fetch priority of a still. */
  export type DocFrameFetchPriority = 'high' | 'low' | 'auto'

  export interface DocFrameProps {
    /** Caption under the frame, centered; plain-text fallback for the caption slot. */
    caption?: string
    /** Lead-in above the frame, left aligned; plain-text fallback for the hint slot. */
    hint?: string
    /** Media source; omit to frame slot content instead. */
    src?: string
    /** Alternative text for the framed media. */
    alt?: string
    /**
     * Browser fetch priority of a still (`fetchpriority`): `'high'` for a screenshot at the top of
     * a page, which also loads it eagerly; `'auto'` and `'low'` keep it lazy. The full-screen copy
     * is unaffected.
     */
    fetchPriority?: DocFrameFetchPriority
    /** Plays the clip on its own, muted, inline and looping, with a pause control instead of the player controls; off under reduced motion. */
    autoplay?: boolean
    /** Intrinsic width of the still or clip in pixels; with height it reserves the space before the media loads. 0 leaves it unset. */
    width?: number
    /** Intrinsic height of the still or clip in pixels; with width it reserves the space before the media loads. 0 leaves it unset. */
    height?: number
  }

  const props = withDefaults(defineProps<DocFrameProps>(), {
    caption: '',
    hint: '',
    src: '',
    alt: '',
    fetchPriority: 'auto',
    autoplay: false,
    width: 0,
    height: 0
  })

  defineSlots<{
    /** Framed content when no `src` is given. */
    default(): unknown
    /** Rich caption content; the `caption` prop is its plain-text fallback. */
    caption(): unknown
    /** Rich lead-in content; the `hint` prop is its plain-text fallback. */
    hint(): unknown
  }>()

  const attrs = useAttrs()
  const { t } = useTranslate({ docFrame: en.docFrame, common: en.common })

  const testId = computed(() => (attrs['data-testid'] as string) ?? 'doc-frame')

  const CLIP_EXTENSIONS = /\.(mp4|webm|ogv|ogg|mov|m4v)(\?.*)?$/i

  const isClip = computed(() => CLIP_EXTENSIONS.test(props.src))

  const mounted = useMounted()
  const surfaceEl = ref<HTMLElement | null>(null)
  const slotClipNames = ref<string[]>([])

  const adoptSlotClip = (clip: HTMLVideoElement): string => {
    clip.removeAttribute('autoplay')
    clip.removeAttribute('controls')
    clip.muted = true
    clip.loop = true
    clip.playsInline = true
    for (const name of ['muted', 'loop', 'playsinline', 'data-autoplay'])
      clip.setAttribute(name, '')
    return clip.getAttribute('aria-label') ?? clip.getAttribute('title') ?? ''
  }

  const mediaWidth = computed(() => props.width || undefined)
  const mediaHeight = computed(() => props.height || undefined)

  const autoplays = computed(() =>
    props.src ? isClip.value && props.autoplay : slotClipNames.value.length > 0
  )

  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const chosenPaused = ref<boolean | null>(null)
  const paused = computed(() => chosenPaused.value ?? reducedMotion.value)
  const playing = computed(() => mounted.value && autoplays.value && !paused.value)
  const clipName = computed(() => (props.src ? props.alt : (slotClipNames.value[0] ?? '')))
  const pauseLabel = computed(() => {
    const alt = clipName.value
    if (paused.value) return alt ? t('docFrame.playNamed', { alt }) : t('common.playAnimation')
    return alt ? t('docFrame.pauseNamed', { alt }) : t('common.pauseAnimation')
  })

  const autoplayClipEls = () =>
    Array.from(surfaceEl.value?.querySelectorAll<HTMLVideoElement>('video[data-autoplay]') ?? [])

  onMounted(() => {
    if (props.src || !surfaceEl.value) return
    slotClipNames.value = Array.from(
      surfaceEl.value.querySelectorAll<HTMLVideoElement>('video[autoplay]'),
      adoptSlotClip
    )
    if (!playing.value) for (const clip of autoplayClipEls()) clip.pause()
  })

  watch(
    [playing, () => props.src],
    ([isPlaying, source]) => {
      for (const clip of autoplayClipEls()) {
        if (!isPlaying) {
          clip.pause()
          continue
        }
        clip.play()?.catch((error: unknown) => {
          const interrupted = error instanceof DOMException && error.name === 'AbortError'
          if (interrupted || props.src !== source) return
          chosenPaused.value = true
        })
      }
    },
    { flush: 'post' }
  )

  const onPauseToggle = () => {
    chosenPaused.value = !paused.value
  }

  const coarsePointer = useMediaQuery('(pointer: coarse)')

  const zoomable = computed(() => Boolean(props.src) && !isClip.value && !coarsePointer.value)

  const zoomed = ref(false)
  const triggerEl = ref<HTMLButtonElement | null>(null)
  const overlayEl = ref<HTMLElement | null>(null)
  const zoomImageEl = ref<HTMLImageElement | null>(null)

  const flip = ref('')

  const armed = ref(false)

  usePageScrollLock(zoomed)

  const flipTransform = (from: DOMRect, to: DOMRect) => {
    if (!to.width || !to.height) return ''
    const scaleX = from.width / to.width
    const scaleY = from.height / to.height
    const shiftX = from.left + from.width / 2 - (to.left + to.width / 2)
    const shiftY = from.top + from.height / 2 - (to.top + to.height / 2)
    return `translate(${shiftX}px, ${shiftY}px) scale(${scaleX}, ${scaleY})`
  }

  const prefersReducedMotion = () =>
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const open = async () => {
    if (!zoomable.value) return
    const from = triggerEl.value?.getBoundingClientRect()
    zoomed.value = true
    armed.value = false
    flip.value = ''
    if (prefersReducedMotion()) return
    await nextTick()
    const image = zoomImageEl.value
    if (!from || !image) return
    flip.value = flipTransform(from, image.getBoundingClientRect())
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        armed.value = true
        flip.value = ''
      })
    })
  }

  const close = () => {
    const image = zoomImageEl.value
    const from = triggerEl.value?.getBoundingClientRect()
    const back =
      image && from && armed.value ? flipTransform(from, image.getBoundingClientRect()) : ''
    if (!back || prefersReducedMotion()) {
      zoomed.value = false
      return
    }
    flip.value = back
  }

  const onZoomTransitionend = (event: TransitionEvent) => {
    if (event.target !== zoomImageEl.value || event.propertyName !== 'transform') return
    if (flip.value) zoomed.value = false
  }

  const { isTop, isFocusTop } = useOverlayLayer(zoomed, { element: overlayEl })

  useFocusTrap(overlayEl, zoomed, isFocusTop)

  useEventListener(defaultDocument, 'keydown', (event: KeyboardEvent) => {
    if (!zoomed.value || event.key !== 'Escape' || event.defaultPrevented) return
    if (!isTop.value || event.isComposing) return
    event.preventDefault()
    close()
  })

  watch(zoomed, async (isOpen, wasOpen) => {
    if (isOpen || !wasOpen) return
    await nextTick()
    triggerEl.value?.focus()
  })

  const portalLocale = usePortalLocale()

  const ZOOM_HINT_CLASS =
    'pointer-events-none absolute top-(--spacing-xs) end-(--spacing-xs) inline-flex items-center gap-(--spacing-2xs) rounded-(--shape-control) border border-(--border-default) ' +
    'bg-(--bg-surface) px-(--spacing-xs) py-(--spacing-2xs) text-label-sm text-(--text-default) opacity-0 transition-opacity duration-fast-02 ease-productive-entrance ' +
    'group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none'

  const ZOOM_IMAGE_CLASS =
    'pointer-events-none relative block max-h-full max-w-full rounded-(--shape-control) object-contain ' +
    'data-[flip=armed]:transition-transform data-[flip=armed]:duration-moderate-02 data-[flip=armed]:ease-expressive-entrance ' +
    'motion-reduce:transition-none!'

  const SURFACE_CLASS =
    'relative flex flex-col items-center justify-center overflow-hidden rounded-(--shape-card) border border-(--border-default) bg-(--bg-surface-raised) p-(--spacing-sm) ' +
    'motion-reduce:[&_video[autoplay]]:invisible'

  const NOTE_CLASS =
    'text-body-xs text-(--text-muted) [&_a]:text-link [&_a]:motion-reduce:transition-none [&_a]:forced-colors:text-[LinkText] ' +
    '[&_strong]:[font-weight:inherit] [&_strong]:text-(--text-default) ' +
    '[&_code]:rounded-(--shape-control) [&_code]:bg-(--bg-hover) [&_code]:box-decoration-clone [&_code]:px-(--spacing-2xs) [&_code]:py-px [&_code]:text-label-code-sm [&_code]:text-(--text-default) ' +
    '[&_code]:wrap-anywhere [&_code]:inset-ring [&_code]:inset-ring-(--border-default) [&_code]:forced-colors:border'

  const teleportReady = useTeleportReady()
</script>

<template>
  <figure
    data-slot="doc-frame"
    v-bind="$attrs"
    data-doc-block
    :data-testid="testId"
    class="m-0 w-full"
  >
    <div
      v-if="$slots['hint'] || hint"
      :data-testid="`${testId}__hint`"
      class="pb-(--spacing-xs)"
      :class="NOTE_CLASS"
    >
      <slot name="hint">{{ hint }}</slot>
    </div>
    <div
      ref="surfaceEl"
      :class="SURFACE_CLASS"
    >
      <video
        v-if="isClip"
        :src="src"
        :aria-label="alt || undefined"
        :width="mediaWidth"
        :height="mediaHeight"
        :data-autoplay="autoplay || undefined"
        :playsinline="autoplay || undefined"
        :loop="autoplay || undefined"
        :muted="autoplay || undefined"
        :controls="!autoplay || undefined"
        class="block h-auto w-full rounded-(--shape-control)"
      ></video>
      <button
        v-else-if="zoomable"
        ref="triggerEl"
        type="button"
        :data-testid="`${testId}__zoom-trigger`"
        :aria-label="alt ? t('docFrame.zoomNamed', { alt }) : t('docFrame.zoom')"
        class="group relative block w-full cursor-zoom-in rounded-(--shape-control) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring-color)"
        @click="open"
      >
        <img
          :src="src"
          :alt="alt"
          :loading="fetchPriority === 'high' ? 'eager' : 'lazy'"
          :fetchpriority="fetchPriority"
          :width="mediaWidth"
          :height="mediaHeight"
          decoding="async"
          class="block h-auto w-full rounded-(--shape-control)"
        />
        <span
          aria-hidden="true"
          :data-testid="`${testId}__zoom-hint`"
          :class="ZOOM_HINT_CLASS"
        >
          <i class="az az-zoom-in text-body-xs"></i>
          {{ t('docFrame.fullScreen') }}
        </span>
      </button>
      <img
        v-else-if="src"
        :src="src"
        :alt="alt"
        :loading="fetchPriority === 'high' ? 'eager' : 'lazy'"
        :fetchpriority="fetchPriority"
        :width="mediaWidth"
        :height="mediaHeight"
        decoding="async"
        class="block h-auto w-full rounded-(--shape-control)"
      />
      <slot v-else />
      <IconButton
        v-if="mounted && autoplays"
        :data-testid="`${testId}__pause`"
        :icon="paused ? 'az az-play' : 'az az-pause'"
        :aria-label="pauseLabel"
        variant="outline"
        size="small"
        class="absolute end-[calc(var(--spacing-sm)+var(--spacing-xs))] bottom-[calc(var(--spacing-sm)+var(--spacing-xs))]"
        @click="onPauseToggle"
      />
    </div>
    <figcaption
      v-if="$slots['caption'] || caption"
      :data-testid="`${testId}__caption`"
      class="pt-(--spacing-xs) text-center"
      :class="NOTE_CLASS"
    >
      <slot name="caption">{{ caption }}</slot>
    </figcaption>

    <Teleport
      to="body"
      :disabled="!teleportReady"
    >
      <Transition
        enter-active-class="animate-fade-in motion-reduce:animate-none"
        leave-active-class="animate-fade-out motion-reduce:animate-none"
      >
        <div
          v-if="zoomed"
          :dir="portalLocale.dir"
          :lang="portalLocale.lang"
          ref="overlayEl"
          role="dialog"
          aria-modal="true"
          data-state="open"
          :data-testid="`${testId}__zoom`"
          :aria-label="alt || t('docFrame.zoomedImage')"
          class="fixed inset-0 z-1200 flex items-center justify-center p-(--spacing-lg)"
        >
          <div
            aria-hidden="true"
            :data-testid="`${testId}__zoom-backdrop`"
            class="absolute inset-0 cursor-zoom-out bg-(--bg-backdrop)"
            @click="close"
          ></div>
          <div class="fixed top-(--spacing-lg) end-(--spacing-lg)">
            <Button
              variant="outline"
              size="small"
              :label="t('docFrame.close')"
              :aria-label="t('docFrame.closeFullScreen')"
              :data-testid="`${testId}__zoom-close`"
              @click="close"
            />
          </div>
          <img
            ref="zoomImageEl"
            :src="src"
            :alt="alt"
            :style="{ transform: flip }"
            :data-flip="armed ? 'armed' : 'start'"
            :class="ZOOM_IMAGE_CLASS"
            @transitionend="onZoomTransitionend"
          />
        </div>
      </Transition>
    </Teleport>
  </figure>
</template>
