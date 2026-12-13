<script setup lang="ts">
  import { computed } from 'vue'

  import Accordion from '../../components/content/accordion/index'
  import type { MockupCursorTarget } from '../../components/content/console-mockup/composables/use-mockup-cursor'
  import { useMockupFrames } from '../../components/content/console-mockup/composables/use-mockup-frames'
  import { openAndPick, option } from '../../components/content/console-mockup/lib/pick-frames'
  import { SAMPLE_CACHE_KEYS } from '../../components/content/console-mockup/lib/sample-values'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupAccordionCard from '../../components/content/console-mockup/parts/mockup-accordion-card.vue'
  import MockupCardHeading from '../../components/content/console-mockup/parts/mockup-card-heading.vue'
  import MockupFragment from '../../components/content/console-mockup/parts/mockup-fragment.vue'
  import MockupSelect from '../../components/content/console-mockup/parts/mockup-select.vue'
  import MockupSwitchField from '../../components/content/console-mockup/parts/mockup-switch-field.vue'
  import FieldDescription from '../../components/input/field/field-description/field-description.vue'
  import FieldLabel from '../../components/input/field/field-label/field-label.vue'
  import Textarea from '../../components/input/textarea/textarea.vue'
  import { useTranslate } from '../../composables/use-translate'
  import type { MessageKey } from '../../i18n/types'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'ApplicationAcceleratorQueryStringFragment' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; the behavior is switched to Allowlist and its fields typed in while it is, and taken back out after. */
    hovered?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { active: true, hover: false })

  const BEHAVIORS = computed(() => [
    t('consoleMockup.allowlist'),
    t('consoleMockup.denylist'),
    t('consoleMockup.ignore'),
    t('consoleMockup.all')
  ])
  const FIELDS = 'page\nlang'

  interface Frame {
    cursor: MockupCursorTarget
    press: boolean
    focused: boolean
    open: boolean
    highlight: number
    behavior: MessageKey
    added: boolean
    typing: boolean
    fields: number
    forward: number
    back: number
  }

  type FrameState = Omit<Frame, 'forward' | 'back'>

  const IDLE: MockupCursorTarget = { key: 'behavior', x: 0.82, y: 1.9 }
  const BEHAVIOR: MockupCursorTarget = { key: 'behavior', x: 0.5, y: 0.6 }
  const FIELDS_AREA: MockupCursorTarget = { key: 'fields', x: 0.5, y: 0.5 }

  const REST: FrameState = {
    cursor: IDLE,
    press: false,
    focused: false,
    open: false,
    highlight: -1,
    behavior: 'consoleMockup.ignore',
    added: false,
    typing: false,
    fields: 0
  }

  const PICKED: FrameState = { ...REST, behavior: 'consoleMockup.allowlist', added: true }

  const FRAMES: Frame[] = [
    { ...REST, forward: 0, back: 0 },
    ...openAndPick(
      REST,
      BEHAVIOR,
      [
        [2, 160, 260],
        [1, 380, 260],
        [0, 260, 300]
      ],
      { behavior: 'consoleMockup.allowlist' },
      [
        [160, 420],
        [480, 160]
      ]
    ),
    {
      ...REST,
      cursor: option(0),
      focused: true,
      behavior: 'consoleMockup.allowlist',
      forward: 200,
      back: 120
    },
    { ...PICKED, cursor: FIELDS_AREA, forward: 260, back: 420 },
    { ...PICKED, cursor: FIELDS_AREA, press: true, typing: true, forward: 480, back: 120 },
    ...Array.from(FIELDS, (_, index) => ({
      ...PICKED,
      cursor: FIELDS_AREA,
      typing: true,
      fields: index + 1,
      forward: index === 0 ? 200 : 90,
      back: 40
    }))
  ]

  const { frame } = useMockupFrames(FRAMES, {
    active: () => props.active,
    hovered: () => props.hovered
  })

  const fields = computed(() => FIELDS.slice(0, frame.value.fields))

  const FIELD_RING_CLASS =
    'flex rounded-(--shape-control) ring-(--ring-color) ring-offset-(--bg-surface) transition-shadow duration-fast-02 ease-productive-entrance ' +
    'data-focused:ring-2 data-focused:ring-offset-2 ' +
    'motion-reduce:transition-none'
</script>

<template>
  <MockupFragment
    shell="legacy"
    class="[--console-mockup-fade-start:76%]"
    :active="active"
    :cursor="frame.cursor"
    cursor-name="Sam"
    :pressed="frame.press"
  >
    <Accordion
      :model-value="['open']"
      type="multiple"
      icon-position="leading"
      class="py-(--spacing-xs)"
    >
      <ConsoleMockupShellItem :order="0">
        <MockupAccordionCard value="open">
          <template #title>
            <MockupCardHeading
              :title="t('consoleMockup.cacheVaryByQueryString')"
              :pairs="[{ label: t('consoleMockup.behaviorColon'), value: t(frame.behavior) }]"
            />
          </template>

          <div class="flex flex-col p-(--spacing-md)">
            <ConsoleMockupShellItem
              :order="1"
              :data-state="frame.open ? 'open' : 'closed'"
              class="relative data-[state=open]:z-1"
            >
              <div class="flex flex-col gap-(--spacing-xs)">
                <FieldLabel for="accelerator-query-string-behavior">{{
                  t('consoleMockup.behavior')
                }}</FieldLabel>
                <MockupSelect
                  :value="t(frame.behavior)"
                  :options="BEHAVIORS"
                  :open="frame.open"
                  :highlighted-index="frame.highlight"
                  :focused="frame.focused"
                  control-id="accelerator-query-string-behavior"
                  data-cursor="behavior"
                  :aria-label="t('consoleMockup.behavior')"
                />
                <FieldDescription>{{ t('consoleMockup.queryStringCacheHint') }}</FieldDescription>
              </div>
            </ConsoleMockupShellItem>

            <Transition
              enter-from-class="-translate-y-1 opacity-0"
              enter-active-class="transition-[opacity,translate] duration-moderate-02 ease-productive-entrance motion-reduce:transition-none"
              leave-to-class="-translate-y-1 opacity-0"
              leave-active-class="transition-[opacity,translate] duration-fast-02 ease-productive-exit motion-reduce:transition-none"
            >
              <div
                v-if="frame.added"
                class="overflow-hidden [interpolate-size:allow-keywords]"
              >
                <div class="flex flex-col gap-(--spacing-xs) pt-(--spacing-lg)">
                  <FieldLabel
                    for="accelerator-query-string-fields"
                    required
                    >{{ t('consoleMockup.fields') }}</FieldLabel
                  >
                  <span
                    :data-focused="frame.typing || null"
                    :class="FIELD_RING_CLASS"
                  >
                    <Textarea
                      id="accelerator-query-string-fields"
                      :model-value="fields"
                      :placeholder="SAMPLE_CACHE_KEYS"
                      resize="none"
                      rows="3"
                      data-cursor="fields"
                      :aria-label="t('consoleMockup.fields')"
                    />
                  </span>
                  <FieldDescription>{{
                    t('consoleMockup.queryStringParametersHint')
                  }}</FieldDescription>
                </div>
              </div>
            </Transition>

            <ConsoleMockupShellItem :order="2">
              <MockupSwitchField
                class="pt-(--spacing-lg)"
                :title="t('consoleMockup.sort')"
                :description="t('consoleMockup.sortQueryStringDescription')"
                checked
              />
            </ConsoleMockupShellItem>
          </div>
        </MockupAccordionCard>
      </ConsoleMockupShellItem>
    </Accordion>
  </MockupFragment>
</template>
