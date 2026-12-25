<script setup lang="ts">
  import { computed } from 'vue'

  import Accordion from '../../components/content/accordion/index'
  import { useMockupScrollFrames } from '../../components/content/console-mockup/composables/use-mockup-scroll-frames'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupAccordionCard from '../../components/content/console-mockup/parts/mockup-accordion-card.vue'
  import MockupCardHeading from '../../components/content/console-mockup/parts/mockup-card-heading.vue'
  import MockupScrollColumn from '../../components/content/console-mockup/parts/mockup-scroll-column.vue'
  import MockupSwitchField from '../../components/content/console-mockup/parts/mockup-switch-field.vue'
  import FieldDescription from '../../components/input/field/field-description/field-description.vue'
  import FieldLabel from '../../components/input/field/field-label/field-label.vue'
  import NumberInput from '../../components/input/number-input/number-input.vue'
  import Select from '../../components/input/select/index'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'LoadBalancerAddressFragment' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; the form scrolls to the address weight and steps it up while it is, and back after. */
    hovered?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { active: true, hover: false })

  const ORIGIN_HOST = 'origin-aws.example.com'

  interface Frame {
    anchor: number
    weight: number
    focused: boolean
    forward: number
    back: number
  }

  const FRAMES: Frame[] = [
    { anchor: 0, weight: 1, focused: false, forward: 0, back: 0 },
    { anchor: 1, weight: 1, focused: false, forward: 200, back: 420 },
    { anchor: 1, weight: 1, focused: true, forward: 650, back: 300 },
    { anchor: 1, weight: 2, focused: true, forward: 480, back: 300 },
    { anchor: 1, weight: 3, focused: true, forward: 420, back: 300 },
    { anchor: 1, weight: 3, focused: false, forward: 620, back: 300 }
  ]

  const { frame, bindColumn } = useMockupScrollFrames(FRAMES, {
    active: () => props.active,
    hovered: () => props.hovered,
    stepOnTouch: true
  })

  const meta = computed(() => [
    { label: t('consoleMockup.httpPortColon'), value: '80' },
    { label: t('consoleMockup.httpsPortColon'), value: '443' },
    { label: t('consoleMockup.serverRoleColon'), value: 'primary' },
    { label: t('consoleMockup.weightColon'), value: String(frame.value.weight) }
  ])

  const shown = (value: unknown) => String(value)

  const FIELD_RING_CLASS =
    'flex rounded-(--shape-control) ring-(--ring-color) ring-offset-(--bg-surface) transition-shadow duration-fast-02 ease-productive-entrance ' +
    'data-focused:ring-2 data-focused:ring-offset-2 ' +
    'motion-reduce:transition-none'
</script>

<template>
  <MockupScrollColumn
    :ref="bindColumn"
    shell="legacy"
    class="[--console-mockup-fade-edge:16%] [--console-mockup-fade-start:80%]"
    column-class="flex flex-col gap-(--spacing-lg)"
    :active="active"
    :anchor="frame.anchor || null"
    :lead="24"
    observe
  >
    <Accordion
      :model-value="['address']"
      type="multiple"
      icon-position="leading"
    >
      <ConsoleMockupShellItem
        :order="0"
        data-anchor
      >
        <MockupAccordionCard
          value="address"
          :remove-label="t('consoleMockup.removeAddress')"
        >
          <template #title>
            <MockupCardHeading
              :title="ORIGIN_HOST"
              :pairs="meta"
            />
          </template>

          <div class="flex flex-col gap-(--spacing-lg) p-(--spacing-md)">
            <ConsoleMockupShellItem :order="1">
              <span class="flex items-center gap-(--spacing-sm)">
                <span class="text-label-sm text-(--text-default)">{{
                  t('consoleMockup.loadBalancerSettings')
                }}</span>
                <span class="h-0 flex-1 border-t border-(--border-default)" />
              </span>
            </ConsoleMockupShellItem>

            <ConsoleMockupShellItem
              :order="2"
              data-anchor
            >
              <div class="flex flex-col gap-(--spacing-xs)">
                <FieldLabel for="address-server-role">{{
                  t('consoleMockup.serverRole')
                }}</FieldLabel>
                <Select
                  :model-value="t('consoleMockup.primary')"
                  size="medium"
                  :display-value="shown"
                >
                  <Select.Trigger
                    id="address-server-role"
                    :aria-label="t('consoleMockup.serverRole')"
                  />
                </Select>
                <FieldDescription>{{ t('consoleMockup.serverRoleHint') }}</FieldDescription>
              </div>
            </ConsoleMockupShellItem>

            <ConsoleMockupShellItem :order="3">
              <div class="flex flex-col gap-(--spacing-xs)">
                <FieldLabel for="address-weight">{{ t('consoleMockup.weight') }}</FieldLabel>
                <span
                  :data-focused="frame.focused || null"
                  :class="FIELD_RING_CLASS"
                >
                  <NumberInput
                    id="address-weight"
                    :model-value="frame.weight"
                    size="medium"
                    show-buttons
                    :aria-label="t('consoleMockup.weight')"
                  />
                </span>
                <FieldDescription>{{ t('consoleMockup.weightHint') }}</FieldDescription>
              </div>
            </ConsoleMockupShellItem>

            <MockupSwitchField
              :title="t('consoleMockup.active')"
              checked
            />
          </div>
        </MockupAccordionCard>
      </ConsoleMockupShellItem>
    </Accordion>
  </MockupScrollColumn>
</template>
