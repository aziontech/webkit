<script setup lang="ts">
  import { computed, onBeforeUnmount, onMounted, ref, useAttrs, watch } from 'vue'

  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import type { Severity } from '../../../utils/severity'

  export type OutcomeIconSeverity = Exclude<Severity, 'info'>

  export type OutcomeIconSize = 'small' | 'medium' | 'large'

  defineOptions({
    name: 'OutcomeIcon',
    inheritAttrs: false
  })

  export interface OutcomeIconProps {
    /** The outcome the mark shows: a check, a cross, an exclamation or a dash. */
    severity?: OutcomeIconSeverity
    /** Size token: 16, 20 or 48 px. */
    size?: OutcomeIconSize
    /** Scales the disc in and draws the glyph when it appears or its severity changes; static under reduced motion. */
    animated?: boolean
    /** Accessible name. Empty uses the locale catalog name of the severity. */
    ariaLabel?: string
  }

  const props = withDefaults(defineProps<OutcomeIconProps>(), {
    severity: 'success',
    size: 'medium',
    animated: false,
    ariaLabel: ''
  })

  const attrs = useAttrs()
  const { t } = useTranslate({ outcomeIcon: en.outcomeIcon })

  const testId = computed<string>(
    () => (attrs['data-testid'] as string | undefined) ?? 'outcome-icon'
  )
  const rootAttrs = computed(() =>
    Object.fromEntries(Object.entries(attrs).filter(([key]) => key !== 'data-testid'))
  )
  const label = computed<string>(() => props.ariaLabel || t(`outcomeIcon.${props.severity}`))

  const GLYPHS: Record<OutcomeIconSeverity, string> = {
    success: 'M6 10.25l2.75 2.75L14.25 7.5',
    danger: 'M7.25 7.25l5.5 5.5M12.75 7.25l-5.5 5.5',
    warning: 'M10 5.5v5.25M10 14.25v.25',
    neutral: 'M6.5 10h7'
  }
  const glyph = computed<string>(() => GLYPHS[props.severity])

  const settled = ref<boolean>(!props.animated)
  let frame = 0

  const reducedMotion = (): boolean =>
    globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

  const play = (): void => {
    globalThis.cancelAnimationFrame?.(frame)
    if (!props.animated || reducedMotion() || !globalThis.requestAnimationFrame) {
      settled.value = true
      return
    }
    settled.value = false
    frame = globalThis.requestAnimationFrame(() => {
      frame = globalThis.requestAnimationFrame(() => {
        settled.value = true
      })
    })
  }

  onMounted(play)
  watch(() => [props.severity, props.animated], play)
  onBeforeUnmount(() => globalThis.cancelAnimationFrame?.(frame))

  const DISC_CLASS =
    'origin-center fill-(--success-mark) [transform-box:fill-box] ' +
    'group-data-[severity=danger]:fill-(--danger-mark) group-data-[severity=warning]:fill-(--warning-mark) group-data-[severity=neutral]:fill-(--bg-surface-raised) ' +
    'group-data-[severity=neutral]:stroke-(--border-default) ' +
    'group-data-[state=pending]:scale-50 group-data-[state=pending]:opacity-0 ' +
    'group-data-[animated]:group-data-[state=settled]:transition group-data-[animated]:group-data-[state=settled]:duration-moderate-02 ' +
    'group-data-[animated]:group-data-[state=settled]:ease-expressive-entrance ' +
    'motion-reduce:transition-none!'

  const GLYPH_CLASS =
    'stroke-(--text-contrast) [stroke-dasharray:1] ' +
    'group-data-[severity=neutral]:stroke-(--text-muted) ' +
    'group-data-[state=pending]:[stroke-dashoffset:1] ' +
    'group-data-[animated]:group-data-[state=settled]:transition-all group-data-[animated]:group-data-[state=settled]:[transition-delay:var(--transition-duration-moderate-01)] ' +
    'group-data-[animated]:group-data-[state=settled]:duration-slow-01 group-data-[animated]:group-data-[state=settled]:ease-expressive-entrance ' +
    'motion-reduce:transition-none!'
</script>

<template>
  <svg
    data-slot="outcome-icon"
    v-bind="rootAttrs"
    viewBox="0 0 20 20"
    fill="none"
    role="img"
    :aria-label="label"
    :data-testid="testId"
    :data-severity="severity"
    :data-size="size"
    :data-state="settled ? 'settled' : 'pending'"
    :data-animated="animated || null"
    class="group shrink-0 overflow-visible data-[size=small]:size-4 data-[size=medium]:size-5 data-[size=large]:size-12"
  >
    <circle
      cx="10"
      cy="10"
      r="9.5"
      :data-testid="`${testId}__disc`"
      :class="DISC_CLASS"
    />
    <path
      :d="glyph"
      pathLength="1"
      stroke-width="1.75"
      stroke-linecap="round"
      stroke-linejoin="round"
      :data-testid="`${testId}__glyph`"
      :class="GLYPH_CLASS"
    />
  </svg>
</template>
