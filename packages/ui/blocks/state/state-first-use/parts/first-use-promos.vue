<script setup lang="ts">
  import claudeMark from '@aziontech/ui/assets/claude-symbol-color.svg'
  import codexMark from '@aziontech/ui/assets/codex-symbol-mono.svg'
  import cursorMark from '@aziontech/ui/assets/cursor-symbol-mono.svg'
  import geminiMark from '@aziontech/ui/assets/gemini-symbol-color.svg'
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item-root'
  import ThirdPartyLogo from '@aziontech/ui/third-party-logo'
  import { computed } from 'vue'

  import { FIRST_USE_COPY, type FirstUseCopy } from '../first-use-copy'
  import type { FirstUsePromo } from '../state-first-use.vue'

  export interface FirstUsePromosProps {
    /** Where Set up your coding agent goes. */
    agentSetupHref: string
    /** The promotions shown, in order. */
    promos: FirstUsePromo[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<FirstUseCopy>
  }

  const props = withDefaults(defineProps<FirstUsePromosProps>(), {
    labels: () => ({})
  })

  const copy = computed<FirstUseCopy>(() => ({ ...FIRST_USE_COPY, ...props.labels }))

  const agentMarks = [
    { name: 'Claude', src: claudeMark, mono: false },
    { name: 'Codex', src: codexMark, mono: true },
    { name: 'Gemini', src: geminiMark, mono: false },
    { name: 'Cursor', src: cursorMark, mono: true }
  ]

  const CARD_BODY_CLASS = 'flex w-full flex-col items-start gap-(--spacing-md) text-start'

  const MARK_STACK_CLASS =
    'flex items-center [&>*:not(:first-child)]:-ms-(--spacing-xs) [&>*:not(:first-child)]:transition-[margin-left] ' +
    '[&>*:not(:first-child)]:duration-moderate-01 [&>*:not(:first-child)]:ease-productive-entrance ' +
    'group-hover/item:[&>*:not(:first-child)]:-ms-1.5 group-focus-visible/item:[&>*:not(:first-child)]:-ms-1.5 ' +
    'motion-reduce:[&>*:not(:first-child)]:transition-none'

  const MARK_TILE_CLASS =
    'flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-(--shape-control) border-(length:--border-width-default) border-(--border-muted) bg-(--bg-surface-raised)'

  const CORNER_ICON_CLASS =
    'absolute end-(--spacing-md) top-(--spacing-md) text-body-sm leading-none text-(--text-muted) transition-colors duration-moderate-01 ease-productive-entrance ' +
    'motion-reduce:transition-none group-hover/item:text-(--text-default)'
</script>

<template>
  <div
    class="grid w-full gap-(--spacing-lg) md:data-[columns=2]:grid-cols-2"
    :data-columns="promos.length"
  >
    <Card
      v-if="promos.includes('templates')"
      :padded="false"
      class="w-full"
    >
      <template #default>
        <Item
          href="https://www.azion.com/en/documentation/platform/marketplace/templates/"
          target="_blank"
          rel="noopener noreferrer"
          class="h-full"
        >
          <span :class="CARD_BODY_CLASS">
            <span
              :class="MARK_STACK_CLASS"
              aria-hidden="true"
            >
              <span :class="MARK_TILE_CLASS">
                <i
                  class="az-color az-nextjs text-body-lg leading-none text-(--text-default)"
                  aria-hidden="true"
                />
              </span>
              <span :class="MARK_TILE_CLASS">
                <i
                  class="az-color az-react text-body-lg leading-none text-(--text-default)"
                  aria-hidden="true"
                />
              </span>
              <span :class="MARK_TILE_CLASS">
                <i
                  class="az-color az-vue text-body-lg leading-none text-(--text-default)"
                  aria-hidden="true"
                />
              </span>
              <span :class="MARK_TILE_CLASS">
                <i
                  class="az-color az-svelte text-body-lg leading-none text-(--text-default)"
                  aria-hidden="true"
                />
              </span>
            </span>

            <span class="flex min-w-0 flex-col gap-(--spacing-2xs)">
              <span class="text-heading-2xs text-(--text-default)">{{ copy.catalogTitle }}</span>
              <span class="text-pretty text-body-sm text-(--text-muted)">{{
                copy.catalogDescription
              }}</span>
            </span>

            <i
              class="az az-external-link"
              :class="CORNER_ICON_CLASS"
              aria-hidden="true"
            />
            <span class="sr-only">{{ copy.opensInNewTab }}</span>
          </span>
        </Item>
      </template>
    </Card>

    <Card
      key="card-2"
      v-if="promos.includes('agent')"
      :padded="false"
      class="w-full"
    >
      <template #default>
        <Item
          :href="agentSetupHref"
          class="h-full"
        >
          <span :class="CARD_BODY_CLASS">
            <span
              :class="MARK_STACK_CLASS"
              aria-hidden="true"
            >
              <span
                v-for="agent in agentMarks"
                :key="agent.name"
                :class="MARK_TILE_CLASS"
              >
                <ThirdPartyLogo
                  :name="agent.name"
                  :src="agent.src"
                  :variant="agent.mono ? 'current' : 'color'"
                  decorative
                  size="small"
                />
              </span>
            </span>

            <span class="flex min-w-0 flex-col gap-(--spacing-2xs)">
              <span class="text-heading-2xs text-(--text-default)">{{ copy.agentTitle }}</span>
              <span class="text-pretty text-body-sm text-(--text-muted)">{{
                copy.agentDescription
              }}</span>
            </span>

            <i
              class="az az-arrow-right rtl:-scale-x-100"
              :class="CORNER_ICON_CLASS"
              aria-hidden="true"
            />
          </span>
        </Item>
      </template>
    </Card>
  </div>
</template>
