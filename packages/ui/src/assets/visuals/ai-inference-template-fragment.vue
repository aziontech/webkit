<script setup lang="ts">
  import { computed, ref } from 'vue'

  import Button from '../../components/action/button/button.vue'
  import Badge from '../../components/content/badge/badge.vue'
  import Card from '../../components/content/card/card.vue'
  import { useMockupAnchors } from '../../components/content/console-mockup/composables/use-mockup-anchors'
  import {
    type MockupCursorTarget,
    useMockupCursor
  } from '../../components/content/console-mockup/composables/use-mockup-cursor'
  import { useMockupFrames } from '../../components/content/console-mockup/composables/use-mockup-frames'
  import { TEMPLATE_NAMES } from '../../components/content/console-mockup/lib/sample-values'
  import ConsoleMockupShell from '../../components/content/console-mockup/parts/console-mockup-shell.vue'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupCursor from '../../components/content/console-mockup/parts/mockup-cursor.vue'
  import Chip from '../../components/input/chip/chip.vue'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'
  import AzionLogoMin from '../../svg/azion/min/min.vue'

  defineOptions({ name: 'AiInferenceTemplateFragment' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; the results scroll to the Azion templates and the pointer rests on the AI Inference starter while it is, and back after. */
    hovered?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { active: true, hover: false })

  const DARK_INK = '[[data-theme=dark]_&]:invert'

  const RECOMMENDED = computed(() => [
    {
      title: TEMPLATE_NAMES.nextjs,
      description: t('consoleMockup.nextjsBoilerplateDescription'),
      icon: 'az-color az-nextjs',
      markClass: DARK_INK
    },
    {
      title: TEMPLATE_NAMES.react,
      description: t('consoleMockup.reactBoilerplateDescription'),
      icon: 'az-color az-react',
      markClass: ''
    },
    {
      title: TEMPLATE_NAMES.preact,
      description: t('consoleMockup.preactStarterDescription'),
      icon: 'az az-preact',
      markClass: ''
    }
  ])

  const AZION_TEMPLATES = computed(() => [
    {
      key: 'ai-inference-starter',
      title: TEMPLATE_NAMES.aiInference,
      description: t('consoleMockup.aiInferenceDescription')
    },
    {
      key: 'nextjs-ai-chatbot',
      title: TEMPLATE_NAMES.aiChatbot,
      description: t('consoleMockup.aiChatbotDescription')
    }
  ])

  const ALL_FRAMEWORKS = computed(() => [
    {
      title: TEMPLATE_NAMES.openNext,
      description: t('consoleMockup.openNextStarterDescription'),
      icon: 'az-color az-nextjs',
      markClass: DARK_INK
    },
    {
      title: TEMPLATE_NAMES.javascript,
      description: t('consoleMockup.javascriptStarterDescription'),
      icon: 'az-color az-javascript',
      markClass: ''
    },
    {
      title: TEMPLATE_NAMES.typescript,
      description: t('consoleMockup.typescriptStarterDescription'),
      icon: 'az-color az-typescript',
      markClass: ''
    }
  ])

  interface Frame {
    cursor: MockupCursorTarget
    anchor: number
    hovered: boolean
    forward: number
    back: number
  }

  const IDLE: MockupCursorTarget = { key: 'results', x: 0.88, y: 0.92 }
  const STARTER: MockupCursorTarget = { key: 'ai-inference-starter', x: 0.84, y: 0.3 }

  const FRAMES: Frame[] = [
    { cursor: IDLE, anchor: 0, hovered: false, forward: 0, back: 0 },
    { cursor: IDLE, anchor: 1, hovered: false, forward: 160, back: 700 },
    { cursor: STARTER, anchor: 1, hovered: false, forward: 760, back: 260 },
    { cursor: STARTER, anchor: 1, hovered: true, forward: 420, back: 160 }
  ]

  const stageEl = ref<globalThis.HTMLElement | null>(null)
  const columnEl = ref<globalThis.HTMLElement | null>(null)

  const { offsets, measure } = useMockupAnchors(columnEl)
  const { frame } = useMockupFrames(FRAMES, {
    active: () => props.active,
    hovered: () => props.hovered,
    onAdvance: measure
  })
  const offset = computed(() => offsets.value[frame.value.anchor] ?? 0)

  const { position } = useMockupCursor(stageEl, () => frame.value.cursor)
</script>

<template>
  <ConsoleMockupShell
    variant="bare"
    fade="bottom"
    class="[--console-mockup-fade-start:76%]"
    :chrome="false"
    :active="active"
    :width="520"
    :mobile-width="460"
  >
    <div
      ref="stageEl"
      class="relative flex h-full flex-col gap-(--layout-group-gap) py-(--spacing-xs)"
    >
      <ConsoleMockupShellItem :order="0">
        <div class="flex flex-col gap-(--spacing-sm)">
          <div class="flex min-h-(--size-8) items-center justify-between gap-(--spacing-md)">
            <p class="px-(--spacing-xs) text-heading-2xs text-(--text-default)">
              {{ t('consoleMockup.startFromTemplate') }}
            </p>
            <span class="relative flex shrink-0">
              <Button
                :label="t('consoleMockup.filter')"
                variant="outline"
                size="medium"
                icon="az az-filter"
              />
              <Badge
                label="1"
                variant="primary"
                size="small"
                aria-hidden="true"
                class="pointer-events-none absolute -top-2 -end-2 min-w-5"
              />
            </span>
          </div>
          <span class="inline-flex w-fit max-w-full">
            <Chip
              :label="t('consoleMockup.useCase')"
              variant="filled"
              size="medium"
              removable
            >
              <span class="flex min-w-0 items-center gap-(--spacing-2xs)">
                <span class="truncate text-(--text-muted)">{{ t('consoleMockup.useCase') }}</span>
                <span class="truncate">AI/Agent</span>
              </span>
            </Chip>
          </span>
        </div>
      </ConsoleMockupShellItem>

      <ConsoleMockupShellItem
        :order="1"
        class="min-h-0 flex-1"
      >
        <div
          data-cursor="results"
          class="h-full overflow-hidden"
        >
          <div
            ref="columnEl"
            :style="{ translate: `0 ${-offset}px` }"
            class="relative flex flex-col gap-(--layout-section-gap) transition-transform duration-slow-01 ease-productive-entrance motion-reduce:transition-none"
          >
            <section
              data-anchor
              class="flex flex-col gap-(--layout-group-gap)"
            >
              <p class="px-(--spacing-xs) text-label-sm text-(--text-muted)">
                {{ t('consoleMockup.recommended') }}
              </p>
              <div class="grid grid-cols-3 gap-(--spacing-md)">
                <Card
                  v-for="card in RECOMMENDED"
                  :key="card.title"
                  class="min-h-(--size-44)"
                >
                  <template #default>
                    <div class="flex flex-col items-start gap-(--spacing-md) text-start">
                      <span
                        class="flex size-10 shrink-0 items-center justify-center rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface-raised)"
                      >
                        <i
                          :class="[card.icon, card.markClass]"
                          class="text-body-lg leading-none text-(--text-default) grayscale"
                          aria-hidden="true"
                        />
                      </span>
                      <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
                        <h3 class="text-label-md text-(--text-default)">{{ card.title }}</h3>
                        <p class="text-pretty text-body-sm text-(--text-muted)">
                          {{ card.description }}
                        </p>
                      </div>
                    </div>
                  </template>
                </Card>
              </div>
            </section>

            <section
              data-anchor
              class="flex flex-col gap-(--layout-group-gap)"
            >
              <p class="px-(--spacing-xs) text-label-sm text-(--text-muted)">
                {{ t('consoleMockup.azionTemplates') }}
              </p>
              <div class="grid grid-cols-1 gap-(--spacing-md)">
                <Card
                  v-for="template in AZION_TEMPLATES"
                  :key="template.key"
                  :data-cursor="template.key"
                  :data-hovered="(frame.hovered && template.key === 'ai-inference-starter') || null"
                  class="transition-colors duration-moderate-01 ease-productive-entrance data-hovered:bg-(--bg-hover) motion-reduce:transition-none"
                >
                  <template #default>
                    <div class="flex items-start gap-(--spacing-md)">
                      <span
                        class="flex size-10 shrink-0 items-center justify-center rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface-raised)"
                      >
                        <AzionLogoMin
                          class="h-5 w-auto"
                          :aria-label="t('consoleMockup.azionMarketplace')"
                        />
                      </span>
                      <div class="flex min-w-0 flex-1 flex-col gap-(--spacing-2xs)">
                        <div class="flex flex-wrap items-baseline gap-x-(--spacing-xs)">
                          <h3 class="text-label-md text-(--text-default)">{{ template.title }}</h3>
                          <span class="text-body-xs text-(--text-muted)">{{
                            t('consoleMockup.byAuthor', { author: 'Azion' })
                          }}</span>
                        </div>
                        <p class="text-pretty text-body-sm text-(--text-muted)">
                          {{ template.description }}
                        </p>
                      </div>
                    </div>
                  </template>
                </Card>
              </div>
            </section>

            <section class="flex flex-col gap-(--layout-group-gap)">
              <p class="px-(--spacing-xs) text-label-sm text-(--text-muted)">
                {{ t('consoleMockup.allFrameworks') }}
              </p>
              <div class="grid grid-cols-1 gap-(--spacing-md)">
                <Card
                  v-for="framework in ALL_FRAMEWORKS"
                  :key="framework.title"
                >
                  <template #default>
                    <div class="flex items-start gap-(--spacing-md)">
                      <span
                        class="flex size-10 shrink-0 items-center justify-center rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface-raised)"
                      >
                        <i
                          :class="[framework.icon, framework.markClass]"
                          class="text-body-lg leading-none text-(--text-default)"
                          aria-hidden="true"
                        />
                      </span>
                      <div class="flex min-w-0 flex-1 flex-col gap-(--spacing-2xs)">
                        <h3 class="text-label-md text-(--text-default)">{{ framework.title }}</h3>
                        <p class="text-pretty text-body-sm text-(--text-muted)">
                          {{ framework.description }}
                        </p>
                      </div>
                    </div>
                  </template>
                </Card>
              </div>
            </section>
          </div>
        </div>
      </ConsoleMockupShellItem>

      <MockupCursor
        name="Jordan"
        :x="position.x"
        :y="position.y"
        :pressed="false"
      />
    </div>
  </ConsoleMockupShell>
</template>
