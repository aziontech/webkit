<script setup lang="ts">
  import { computed } from 'vue'

  import Accordion from '../../components/content/accordion/index'
  import type { MockupCursorTarget } from '../../components/content/console-mockup/composables/use-mockup-cursor'
  import { useMockupFrames } from '../../components/content/console-mockup/composables/use-mockup-frames'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupAccordionCard from '../../components/content/console-mockup/parts/mockup-accordion-card.vue'
  import MockupCardHeading from '../../components/content/console-mockup/parts/mockup-card-heading.vue'
  import MockupFragment from '../../components/content/console-mockup/parts/mockup-fragment.vue'
  import Checkbox from '../../components/input/checkbox/checkbox.vue'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'ApplicationAcceleratorMethodFragment' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; POST and then OPTIONS are checked while it is, and unchecked after. */
    hovered?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { active: true, hover: false })

  const METHODS = computed(() => [
    {
      key: 'post',
      title: 'POST',
      description: t('consoleMockup.cachePostDescription')
    },
    {
      key: 'options',
      title: 'OPTIONS',
      description: t('consoleMockup.cacheOptionsDescription')
    }
  ])

  interface Frame {
    cursor: MockupCursorTarget
    press: boolean
    post: boolean
    options: boolean
    forward: number
    back: number
  }

  const IDLE: MockupCursorTarget = { key: 'options-text', x: 0.7, y: 1.6 }
  const POST: MockupCursorTarget = { key: 'post', x: 0.55, y: 0.6 }
  const OPTIONS: MockupCursorTarget = { key: 'options', x: 0.55, y: 0.6 }

  const REST = { cursor: IDLE, press: false, post: false, options: false }

  const FRAMES: Frame[] = [
    { ...REST, forward: 0, back: 0 },
    { ...REST, cursor: POST, forward: 160, back: 420 },
    { ...REST, cursor: POST, press: true, forward: 480, back: 120 },
    { ...REST, cursor: POST, press: true, post: true, forward: 120, back: 160 },
    { ...REST, cursor: OPTIONS, post: true, forward: 260, back: 420 },
    { ...REST, cursor: OPTIONS, press: true, post: true, forward: 480, back: 120 },
    { ...REST, cursor: OPTIONS, press: true, post: true, options: true, forward: 120, back: 160 },
    { ...REST, cursor: OPTIONS, post: true, options: true, forward: 160, back: 120 }
  ]

  const { frame } = useMockupFrames(FRAMES, {
    active: () => props.active,
    hovered: () => props.hovered
  })

  const checked = (key: string) => (key === 'post' ? frame.value.post : frame.value.options)

  const summary = computed(
    () =>
      METHODS.value
        .filter((method) => checked(method.key))
        .map((method) => method.title)
        .join(', ') || t('consoleMockup.none')
  )
</script>

<template>
  <MockupFragment
    shell="legacy"
    class="[--console-mockup-fade-start:74%]"
    :active="active"
    :cursor="frame.cursor"
    cursor-name="Priya"
    :pressed="frame.press"
  >
    <Accordion
      :model-value="['open']"
      type="multiple"
      icon-position="leading"
      class="gap-(--spacing-md) py-(--spacing-xs)"
    >
      <ConsoleMockupShellItem :order="0">
        <MockupAccordionCard value="open">
          <template #title>
            <MockupCardHeading
              :title="t('consoleMockup.cacheVaryByMethod')"
              :pairs="[{ label: t('consoleMockup.methodColon'), value: summary }]"
            />
          </template>

          <div class="flex flex-col gap-(--spacing-md) p-(--spacing-md)">
            <ConsoleMockupShellItem
              v-for="(method, index) in METHODS"
              :key="method.key"
              :order="index + 1"
            >
              <span class="flex items-start gap-(--spacing-sm)">
                <span
                  :data-cursor="method.key"
                  class="flex pt-(--spacing-2xs)"
                >
                  <Checkbox
                    :model-value="checked(method.key)"
                    :aria-label="method.title"
                  />
                </span>
                <span class="flex min-w-0 flex-col gap-(--spacing-xs)">
                  <span class="text-label-md text-(--text-default)">{{ method.title }}</span>
                  <span
                    :data-cursor="`${method.key}-text`"
                    class="text-body-xs text-(--text-muted)"
                  >
                    {{ method.description }}
                  </span>
                </span>
              </span>
            </ConsoleMockupShellItem>
          </div>
        </MockupAccordionCard>
      </ConsoleMockupShellItem>

      <ConsoleMockupShellItem :order="3">
        <MockupAccordionCard value="closed">
          <template #title>
            <MockupCardHeading
              :title="t('consoleMockup.cacheVaryByQueryString')"
              :pairs="[
                { label: t('consoleMockup.behaviorColon'), value: t('consoleMockup.allowlist') }
              ]"
            />
          </template>
        </MockupAccordionCard>
      </ConsoleMockupShellItem>
    </Accordion>
  </MockupFragment>
</template>
