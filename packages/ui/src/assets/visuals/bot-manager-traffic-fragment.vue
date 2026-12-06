<script setup lang="ts">
  import { computed } from 'vue'

  import Card from '../../components/content/card/card.vue'
  import { useMockupMotion } from '../../components/content/console-mockup/composables/use-mockup-motion'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupFragment from '../../components/content/console-mockup/parts/mockup-fragment.vue'

  defineOptions({ name: 'BotManagerTrafficFragment' })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; the Bad Bot slice is brought forward while it is, and the rest of the traffic dims. */
    hovered?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { active: true, hover: false })

  const { hoverable: canHover } = useMockupMotion()

  const SLICES = [
    {
      key: 'legitimate',
      label: 'Legitimate',
      requests: '1,315,410',
      share: 71.4
    },
    {
      key: 'bad-bot',
      label: 'Bad Bot',
      requests: '256,081',
      share: 13.9
    },
    {
      key: 'good-bot',
      label: 'Good Bot',
      requests: '222,919',
      share: 12.1
    },
    {
      key: 'under-evaluation',
      label: 'Under Evaluation',
      requests: '47,900',
      share: 2.6
    }
  ]

  const FOCUS = 'bad-bot'

  const ARCS = SLICES.map((slice, index) => ({
    ...slice,
    offset: 25 - SLICES.slice(0, index).reduce((total, previous) => total + previous.share, 0)
  }))

  const focused = computed(() => props.active && (props.hovered || !canHover.value))

  const dimmed = (key: string) => focused.value && key !== FOCUS

  const ARC_CLASS =
    'text-(--border-default) transition-opacity duration-moderate-02 ease-productive-entrance ' +
    'data-dimmed:opacity-30 ' +
    'data-[slice=bad-bot]:text-(--chart-series-1) data-[slice=good-bot]:text-(--text-default) data-[slice=legitimate]:text-(--text-muted) ' +
    'motion-reduce:transition-none'

  const LEGEND_ITEM_CLASS =
    'flex items-center gap-(--spacing-xs) rounded-(--shape-control) px-(--spacing-xs) py-(--spacing-2xs) transition-[opacity,background-color] duration-moderate-02 ' +
    'ease-productive-entrance ' +
    'data-dimmed:opacity-50 ' +
    'data-focused:bg-(--bg-hover) ' +
    'motion-reduce:transition-none'

  const LEGEND_SWATCH_CLASS =
    'size-2.5 shrink-0 rounded-(--shape-control) bg-(--border-default) ' +
    'data-[slice=bad-bot]:bg-(--chart-series-1) data-[slice=good-bot]:bg-(--text-default) data-[slice=legitimate]:bg-(--text-muted)'
</script>

<template>
  <MockupFragment
    shell="legacy"
    class="[--console-mockup-fade-start:80%]"
    :active="active"
  >
    <div class="py-(--spacing-xs)">
      <ConsoleMockupShellItem :order="0">
        <Card>
          <template #default>
            <div class="flex flex-col gap-(--spacing-md)">
              <div class="flex flex-col gap-(--spacing-2xs)">
                <span class="flex items-center gap-(--spacing-xs)">
                  <span class="text-label-md text-(--text-default)">Top Bot Traffic</span>
                  <i
                    class="az az-circle-info text-body-sm leading-none text-(--text-muted)"
                    aria-hidden="true"
                  />
                </span>
                <span class="text-body-xs text-(--text-muted)">
                  Sum of requests grouped by identifying traffic as Legitimate, Bad Bot, Good Bot,
                  and Under Evaluation.
                </span>
              </div>

              <div class="flex items-center gap-(--spacing-lg)">
                <span class="relative grid size-36 shrink-0 place-items-center">
                  <svg
                    viewBox="0 0 42 42"
                    class="absolute inset-0 size-full"
                    aria-hidden="true"
                  >
                    <circle
                      v-for="arc in ARCS"
                      :key="arc.key"
                      cx="21"
                      cy="21"
                      r="15.915"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="5"
                      :stroke-dasharray="`${arc.share} ${100 - arc.share}`"
                      :stroke-dashoffset="arc.offset"
                      :data-slice="arc.key"
                      :data-dimmed="dimmed(arc.key) || null"
                      :class="ARC_CLASS"
                    />
                  </svg>
                  <span class="grid place-items-center text-center">
                    <span
                      :data-active="!focused || null"
                      class="col-start-1 row-start-1 flex flex-col opacity-0 transition-opacity duration-moderate-02 ease-productive-entrance data-active:opacity-100 motion-reduce:transition-none"
                    >
                      <span class="text-label-md text-(--text-default)">1,842,310</span>
                      <span class="text-body-xs text-(--text-muted)">Requests</span>
                    </span>
                    <span
                      :data-active="focused || null"
                      class="col-start-1 row-start-1 flex flex-col opacity-0 transition-opacity duration-moderate-02 ease-productive-entrance data-active:opacity-100 motion-reduce:transition-none"
                    >
                      <span class="text-label-md text-(--text-default)">13.9%</span>
                      <span class="text-body-xs text-(--text-muted)">Bad Bot</span>
                    </span>
                  </span>
                </span>

                <ul class="flex min-w-0 flex-1 flex-col gap-(--spacing-2xs)">
                  <li
                    v-for="slice in SLICES"
                    :key="slice.key"
                    :data-dimmed="dimmed(slice.key) || null"
                    :data-focused="(focused && slice.key === FOCUS) || null"
                    :class="LEGEND_ITEM_CLASS"
                  >
                    <span
                      :data-slice="slice.key"
                      :class="LEGEND_SWATCH_CLASS"
                    />
                    <span class="min-w-0 flex-1 truncate text-body-sm text-(--text-default)">
                      {{ slice.label }}
                    </span>
                    <span class="shrink-0 text-body-xs text-(--text-muted)">
                      {{ slice.requests }}
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </template>
        </Card>
      </ConsoleMockupShellItem>
    </div>
  </MockupFragment>
</template>
