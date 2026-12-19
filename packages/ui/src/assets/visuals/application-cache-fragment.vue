<script setup lang="ts">
  import { computed } from 'vue'

  import { useMockupScrollFrames } from '../../components/content/console-mockup/composables/use-mockup-scroll-frames'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupScrollColumn from '../../components/content/console-mockup/parts/mockup-scroll-column.vue'
  import MockupSwitchField from '../../components/content/console-mockup/parts/mockup-switch-field.vue'
  import FieldDescription from '../../components/input/field/field-description/field-description.vue'
  import FieldLabel from '../../components/input/field/field-label/field-label.vue'
  import NumberInput from '../../components/input/number-input/number-input.vue'
  import RadioGroup from '../../components/input/radio-group/radio-group.vue'
  import RadioGroupItem from '../../components/input/radio-group/radio-group-item/radio-group-item.vue'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'ApplicationCacheFragment' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; the form switches to override and scrolls through its fields while it is, and back after. */
    hovered?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { active: true, hover: false })

  const BEHAVIORS = computed(() => [
    {
      value: 'honor',
      label: t('consoleMockup.honorCachePolicies'),
      description: t('consoleMockup.edgeCacheDescription')
    },
    {
      value: 'override',
      label: t('consoleMockup.overrideCacheBehavior'),
      description: t('consoleMockup.overrideCacheDescription')
    }
  ])

  interface Frame {
    behavior: string
    anchor: number
    stale: boolean
    forward: number
    back: number
  }

  const FRAMES: Frame[] = [
    { behavior: 'honor', anchor: 0, stale: false, forward: 0, back: 0 },
    { behavior: 'override', anchor: 0, stale: false, forward: 200, back: 420 },
    { behavior: 'override', anchor: 1, stale: false, forward: 650, back: 420 },
    { behavior: 'override', anchor: 2, stale: false, forward: 900, back: 420 },
    { behavior: 'override', anchor: 2, stale: true, forward: 450, back: 300 },
    { behavior: 'override', anchor: 3, stale: true, forward: 800, back: 120 }
  ]

  const { frame, step, bindColumn } = useMockupScrollFrames(FRAMES, {
    active: () => props.active,
    hovered: () => props.hovered,
    stepOnTouch: true
  })
</script>

<template>
  <MockupScrollColumn
    :ref="bindColumn"
    shell="legacy"
    class="[--console-mockup-fade-edge:24%]"
    column-class="flex flex-col gap-(--spacing-lg)"
    :active="active"
    :anchor="step === 0 ? null : frame.anchor"
    :lead="72"
    observe
  >
    <div class="flex flex-col gap-(--spacing-xs)">
      <FieldLabel
        for="browser-max-age"
        required
        >{{ t('consoleMockup.maxAge') }}</FieldLabel
      >
      <NumberInput
        id="browser-max-age"
        :model-value="600"
        size="medium"
        show-buttons
        :aria-label="t('consoleMockup.browserMaxAge')"
      />
      <FieldDescription>{{ t('consoleMockup.browserMaxAgeHint') }}</FieldDescription>
    </div>

    <ConsoleMockupShellItem
      :order="0"
      data-anchor
    >
      <div class="flex flex-col gap-(--spacing-md)">
        <span class="text-label-sm text-(--text-default)">{{
          t('consoleMockup.cacheBehavior')
        }}</span>
        <RadioGroup
          :model-value="frame.behavior"
          name="cache-behavior"
          :aria-label="t('consoleMockup.cacheBehavior')"
        >
          <RadioGroupItem
            v-for="behavior in BEHAVIORS"
            :key="behavior.value"
            :value="behavior.value"
            :description="behavior.description ?? ''"
            >{{ behavior.label }}</RadioGroupItem
          >
        </RadioGroup>
      </div>
    </ConsoleMockupShellItem>

    <ConsoleMockupShellItem
      :order="1"
      data-anchor
    >
      <div class="flex flex-col gap-(--spacing-xs)">
        <FieldLabel
          for="cache-max-age"
          required
          >{{ t('consoleMockup.maxAge') }}</FieldLabel
        >
        <NumberInput
          id="cache-max-age"
          :model-value="3600"
          size="medium"
          show-buttons
          :aria-label="t('consoleMockup.maxAge')"
        />
        <FieldDescription>{{ t('consoleMockup.maxAgeHint') }}</FieldDescription>
      </div>
    </ConsoleMockupShellItem>

    <ConsoleMockupShellItem
      :order="2"
      data-anchor
    >
      <MockupSwitchField
        :title="t('consoleMockup.staleCache')"
        :description="t('consoleMockup.staleCacheDescription')"
        :checked="frame.stale"
      />
    </ConsoleMockupShellItem>

    <div
      data-anchor
      class="flex flex-col gap-(--spacing-lg)"
    >
      <MockupSwitchField
        :title="t('consoleMockup.largeFileOptimization')"
        :description="t('consoleMockup.largeFileOptimizationDescription')"
        checked
      />
      <div class="flex flex-col gap-(--spacing-xs)">
        <FieldLabel for="cache-offset">{{ t('consoleMockup.offset') }}</FieldLabel>
        <NumberInput
          id="cache-offset"
          :model-value="1024"
          size="medium"
          :aria-label="t('consoleMockup.offset')"
        />
        <FieldDescription>{{ t('consoleMockup.offsetHint') }}</FieldDescription>
      </div>
    </div>
  </MockupScrollColumn>
</template>
