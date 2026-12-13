<script setup lang="ts">
  import { computed } from 'vue'

  import Accordion from '../../components/content/accordion/index'
  import type { MockupCursorTarget } from '../../components/content/console-mockup/composables/use-mockup-cursor'
  import { useMockupFrames } from '../../components/content/console-mockup/composables/use-mockup-frames'
  import { SAMPLE_CACHE_KEYS } from '../../components/content/console-mockup/lib/sample-values'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupAccordionCard from '../../components/content/console-mockup/parts/mockup-accordion-card.vue'
  import MockupCardHeading from '../../components/content/console-mockup/parts/mockup-card-heading.vue'
  import MockupFragment from '../../components/content/console-mockup/parts/mockup-fragment.vue'
  import MockupSelect from '../../components/content/console-mockup/parts/mockup-select.vue'
  import FieldDescription from '../../components/input/field/field-description/field-description.vue'
  import FieldLabel from '../../components/input/field/field-label/field-label.vue'
  import Textarea from '../../components/input/textarea/textarea.vue'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'ApplicationAcceleratorCookieFragment' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; a second cookie name is typed into the list while it is, and erased after. */
    hovered?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { active: true, hover: false })

  const KEPT = 'session'
  const ADDED = '\ncart'

  interface Frame {
    cursor: MockupCursorTarget
    press: boolean
    typing: boolean
    added: number
    forward: number
    back: number
  }

  const IDLE: MockupCursorTarget = { key: 'cookies', x: 0.78, y: 1.4 }
  const COOKIES: MockupCursorTarget = { key: 'cookies', x: 0.45, y: 0.55 }

  const REST = { cursor: IDLE, press: false, typing: false, added: 0 }

  const FRAMES: Frame[] = [
    { ...REST, forward: 0, back: 0 },
    { ...REST, cursor: COOKIES, forward: 160, back: 420 },
    { ...REST, cursor: COOKIES, press: true, typing: true, forward: 480, back: 120 },
    ...Array.from(ADDED, (_, index) => ({
      ...REST,
      cursor: COOKIES,
      typing: true,
      added: index + 1,
      forward: index === 0 ? 220 : 110,
      back: 50
    }))
  ]

  const { frame } = useMockupFrames(FRAMES, {
    active: () => props.active,
    hovered: () => props.hovered
  })

  const cookies = computed(() => KEPT + ADDED.slice(0, frame.value.added))

  const FIELD_RING_CLASS =
    'flex rounded-(--shape-control) ring-(--ring-color) ring-offset-(--bg-surface) transition-shadow duration-fast-02 ease-productive-entrance ' +
    'data-focused:ring-2 data-focused:ring-offset-2 ' +
    'motion-reduce:transition-none'
</script>

<template>
  <MockupFragment
    shell="legacy"
    class="[--console-mockup-fade-start:74%]"
    :active="active"
    :cursor="frame.cursor"
    cursor-name="Jane"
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
              :title="t('consoleMockup.cacheVaryByCookies')"
              :pairs="[
                { label: t('consoleMockup.behaviorColon'), value: t('consoleMockup.allowlist') }
              ]"
            />
          </template>

          <div class="flex flex-col gap-(--spacing-lg) p-(--spacing-md)">
            <ConsoleMockupShellItem :order="1">
              <div class="flex flex-col gap-(--spacing-xs)">
                <FieldLabel for="accelerator-cookies-behavior">{{
                  t('consoleMockup.behavior')
                }}</FieldLabel>
                <MockupSelect
                  :value="t('consoleMockup.allowlist')"
                  control-id="accelerator-cookies-behavior"
                  :aria-label="t('consoleMockup.behavior')"
                />
                <FieldDescription>{{ t('consoleMockup.cookiesCacheHint') }}</FieldDescription>
              </div>
            </ConsoleMockupShellItem>

            <ConsoleMockupShellItem :order="2">
              <div class="flex flex-col gap-(--spacing-xs)">
                <FieldLabel
                  for="accelerator-cookies-fields"
                  required
                  >{{ t('consoleMockup.fields') }}</FieldLabel
                >
                <span
                  :data-focused="frame.typing || null"
                  :class="FIELD_RING_CLASS"
                >
                  <Textarea
                    id="accelerator-cookies-fields"
                    :model-value="cookies"
                    :placeholder="SAMPLE_CACHE_KEYS"
                    resize="none"
                    rows="3"
                    data-cursor="cookies"
                    :aria-label="t('consoleMockup.fields')"
                  />
                </span>
                <FieldDescription>{{ t('consoleMockup.cookieNamesHint') }}</FieldDescription>
              </div>
            </ConsoleMockupShellItem>
          </div>
        </MockupAccordionCard>
      </ConsoleMockupShellItem>

      <ConsoleMockupShellItem :order="3">
        <MockupAccordionCard value="closed">
          <template #title>
            <MockupCardHeading
              :title="t('consoleMockup.cacheVaryByDevices')"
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
