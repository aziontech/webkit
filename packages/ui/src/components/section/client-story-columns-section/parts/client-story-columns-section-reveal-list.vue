<script setup lang="ts">
  import { onMounted, onScopeDispose, ref } from 'vue'

  import { useElementListener } from '../../../../composables/use-element-listener'
  import { safeHref } from '../../../../utils/safe-href'
  import RegistrationFrame from '../../../layout/registration-frame/registration-frame.vue'
  import type { ClientStoryColumnsSectionCell } from '../client-story-columns-section.vue'
  import { brandOf, faceTheme, logoTreatmentOf, MARK_TREATMENT_CLASS } from '../lib/cell-face'

  defineOptions({
    name: 'ClientStoryColumnsSectionRevealList',
    inheritAttrs: false
  })

  interface Props {
    /** The stories, in order. */
    cells?: ClientStoryColumnsSectionCell[]
    /** Accessible name of the list of stories. */
    listName?: string
    /** Label each card shows under its story and reads after it. */
    storyLabel?: string
  }

  const props = withDefaults(defineProps<Props>(), {
    cells: () => [],
    listName: '',
    storyLabel: ''
  })

  const active = ref(-1)
  const listEl = ref<HTMLUListElement | null>(null)
  const panelEls = ref<HTMLElement[]>([])
  const panelHeights = ref<number[]>([])

  const glowOf = (color: string, at: string, radius: string) =>
    `radial-gradient(circle ${radius} at ${at}, ${color} 0%, ${color} 22%, color-mix(in srgb, ${color} 50%, transparent) 51%, color-mix(in srgb, ${color} 16%, transparent) 75%, transparent 100%)`

  const faceStyle = (cell: ClientStoryColumnsSectionCell) => {
    const brand = brandOf(cell)
    return {
      background: [
        glowOf(brand.glow, '0 0', '82cqw'),
        glowOf(brand.glow, '100% 113cqw', '88cqw'),
        brand.base
      ].join(', ')
    }
  }

  const flushOf = (index: number) => {
    if (index === 0) return 'left'
    if (index === props.cells.length - 1) return 'right'
    return false
  }

  const onLeave = (event: FocusEvent | MouseEvent) => {
    const next = (event as FocusEvent).relatedTarget as Node | null
    if (event.type === 'focusout' && next && (event.currentTarget as HTMLElement).contains(next))
      return
    active.value = -1
  }

  useElementListener(listEl, 'mouseleave', onLeave)
  useElementListener(listEl, 'focusout', onLeave)

  let observer: ResizeObserver | undefined
  onMounted(() => {
    if (!panelEls.value.length) return
    observer = new ResizeObserver(() => {
      panelHeights.value = panelEls.value.map((panel) => panel.offsetHeight)
    })
    panelEls.value.forEach((panel) => observer?.observe(panel))
  })
  onScopeDispose(() => observer?.disconnect())

  const LOGO_HOLDER_CLASS =
    'absolute inset-x-0 top-1/2 flex -translate-y-1/2 justify-center transition-[translate] duration-moderate-02 ease-productive-entrance ' +
    'motion-reduce:transition-none max-lg:-translate-y-[calc(50%+var(--client-story-columns-section-panel-height)/2)] ' +
    'lg:group-data-[state=open]/spot:-translate-y-[calc(50%+var(--client-story-columns-section-panel-height)/2)]'

  const PANEL_CLASS =
    'absolute inset-x-0 bottom-0 bg-(--bg-canvas) px-[5.625cqw] py-[6cqw] transition-[translate,opacity] duration-moderate-02 ease-productive-entrance ' +
    'motion-reduce:transition-none lg:group-data-[state=closed]/spot:translate-y-full lg:group-data-[state=closed]/spot:opacity-0'

  const PANEL_LINK_LABEL_CLASS =
    'mt-(--spacing-md) flex translate-y-1 items-center gap-(--spacing-2xs) text-overline-md whitespace-nowrap text-(--text-default) uppercase opacity-0 transition-[opacity,translate] ' +
    'duration-moderate-01 ease-productive-entrance group-focus-within/spot:translate-y-0 group-focus-within/spot:opacity-100 group-hover/spot:translate-y-0 group-hover/spot:opacity-100 ' +
    'motion-reduce:transition-none max-lg:translate-y-0 max-lg:opacity-100'

  const REST_CUE_CLASS =
    'pointer-events-none absolute inset-x-0 bottom-0 hidden items-center gap-(--spacing-2xs) px-[5.625cqw] py-[6cqw] text-overline-md whitespace-nowrap text-(--text-default) uppercase ' +
    'transition-opacity duration-moderate-01 ease-productive-entrance motion-reduce:transition-none lg:flex lg:group-data-[state=open]/spot:opacity-0'

  const MARK_IMAGE_CLASS = `h-auto ${MARK_TREATMENT_CLASS}`
</script>

<template>
  <RegistrationFrame
    borders="none"
    marks="none"
  >
    <ul
      ref="listEl"
      :aria-label="listName"
      class="m-0 flex list-none flex-col gap-px border-y border-(--border-default) bg-(--border-default) p-0 lg:flex-row lg:gap-0 lg:border-y-0 lg:bg-transparent"
    >
      <li
        v-for="(cell, index) in cells"
        :key="cell.name"
        :data-state="active === index ? 'open' : 'closed'"
        class="group/spot aspect-[948/960] min-w-0 lg:flex-1 lg:not-first:-ms-px"
      >
        <RegistrationFrame
          :flush="flushOf(index)"
          borders="all"
          marks="all"
          class="h-full max-lg:border-0!"
        >
          <a
            :href="safeHref(cell.href) ?? undefined"
            :aria-label="`${cell.name}: ${cell.story}, ${storyLabel}`"
            @mouseenter="active = index"
            @focus="active = index"
            class="@container relative block h-full overflow-hidden focus-ring-inset"
          >
            <div
              aria-hidden="true"
              class="absolute inset-0"
              :data-theme="faceTheme(cell)"
              :style="faceStyle(cell)"
            />

            <div
              :style="{
                '--client-story-columns-section-panel-height': `${panelHeights[index] ?? 0}px`
              }"
              :data-theme="faceTheme(cell)"
              :class="LOGO_HOLDER_CLASS"
            >
              <img
                :src="cell.logo"
                alt=""
                decoding="async"
                :data-treatment="logoTreatmentOf(cell)"
                :style="{ width: cell.logoWidth ?? '35%' }"
                :class="MARK_IMAGE_CLASS"
              />
            </div>

            <div
              ref="panelEls"
              :class="PANEL_CLASS"
            >
              <p class="m-0 text-body-lg text-balance text-(--text-default)">
                {{ cell.story }}
              </p>
              {{ ' ' }}
              <span
                aria-hidden="true"
                :class="PANEL_LINK_LABEL_CLASS"
              >
                {{ storyLabel }}
                <i class="az az-arrow-up-right leading-none rtl:-scale-x-100" />
              </span>
            </div>

            <span
              aria-hidden="true"
              data-slot="rest-cue"
              :data-theme="faceTheme(cell)"
              :class="REST_CUE_CLASS"
            >
              {{ storyLabel }}
              <i class="az az-arrow-up-right leading-none rtl:-scale-x-100" />
            </span>
          </a>
        </RegistrationFrame>
      </li>
    </ul>
  </RegistrationFrame>
</template>
