<script setup lang="ts">
  import { computed } from 'vue'

  import Button from '../../components/action/button/button.vue'
  import type { MockupCursorTarget } from '../../components/content/console-mockup/composables/use-mockup-cursor'
  import { useMockupScrollFrames } from '../../components/content/console-mockup/composables/use-mockup-scroll-frames'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupScrollColumn from '../../components/content/console-mockup/parts/mockup-scroll-column.vue'
  import ModuleSwitchCard from '../../components/content/console-mockup/parts/module-switch-card.vue'
  import Tag from '../../components/content/tag/tag.vue'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'ImageProcessorModuleFragment' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; the list scrolls to Image Processor and switches it on while it is, and back after. */
    hovered?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { active: true, hover: false })

  const MODULES = computed(() => [
    {
      key: 'application-accelerator',
      title: t('consoleMockup.applicationAccelerator'),
      subtitle: t('consoleMockup.acceleratorModuleDescription'),
      locked: false
    },
    {
      key: 'cache',
      title: t('consoleMockup.cache'),
      subtitle: t('consoleMockup.cacheModuleDescription'),
      locked: true
    },
    {
      key: 'functions',
      title: t('consoleMockup.functions'),
      subtitle: t('consoleMockup.functionsModuleDescription'),
      locked: false
    },
    {
      key: 'image-processor',
      title: t('consoleMockup.imageProcessor'),
      subtitle: t('consoleMockup.imageProcessorModuleDescription'),
      locked: false
    }
  ])

  interface Frame {
    cursor: MockupCursorTarget
    press: boolean
    anchor: number
    enabled: boolean
    forward: number
    back: number
  }

  const IDLE: MockupCursorTarget = { key: 'functions', x: 5.2, y: 1.6 }
  const SWITCH: MockupCursorTarget = { key: 'image-processor', x: 0.6, y: 0.6 }

  const REST = { cursor: IDLE, press: false, anchor: 0, enabled: false }

  const FRAMES: Frame[] = [
    { ...REST, forward: 0, back: 0 },
    { ...REST, anchor: 1, forward: 200, back: 420 },
    { ...REST, anchor: 1, cursor: SWITCH, forward: 650, back: 420 },
    { ...REST, anchor: 1, cursor: SWITCH, press: true, forward: 520, back: 120 },
    { ...REST, anchor: 1, cursor: SWITCH, press: true, enabled: true, forward: 120, back: 160 },
    { ...REST, anchor: 1, cursor: SWITCH, enabled: true, forward: 160, back: 120 }
  ]

  const { frame, bindColumn } = useMockupScrollFrames(FRAMES, {
    active: () => props.active,
    hovered: () => props.hovered,
    stepOnTouch: true
  })

  const enabled = (key: string) => key !== 'image-processor' || frame.value.enabled
</script>

<template>
  <MockupScrollColumn
    :ref="bindColumn"
    shell="legacy"
    class="[--console-mockup-fade-edge:20%] [--console-mockup-fade-start:74%]"
    column-class="flex flex-col gap-(--spacing-sm)"
    :active="active"
    :anchor="frame.anchor || null"
    :lead="150"
    observe
    :cursor="frame.cursor"
    cursor-name="Priya"
    :pressed="frame.press"
  >
    <span
      data-anchor
      class="text-label-md text-(--text-default)"
    >
      {{ t('consoleMockup.appVersionDefaultModules') }}
    </span>

    <ConsoleMockupShellItem
      v-for="(module, index) in MODULES"
      :key="module.key"
      :order="index"
      :data-anchor="module.key === 'image-processor' || undefined"
    >
      <ModuleSwitchCard
        :title="module.title"
        :description="module.subtitle"
        :checked="enabled(module.key)"
        :disabled="module.locked"
        :cursor-key="module.key"
      >
        <span
          v-if="module.locked"
          class="mt-(--spacing-xs) flex"
        >
          <Tag
            :label="t('consoleMockup.automaticallyEnabledSentence')"
            icon="az az-lock"
            severity="neutral"
            size="small"
          />
        </span>
      </ModuleSwitchCard>
    </ConsoleMockupShellItem>

    <div class="flex flex-col gap-(--spacing-xs) pt-(--spacing-md)">
      <span class="text-label-md text-(--text-default)">{{
        t('consoleMockup.appVersionSubscriptionModules')
      }}</span>
      <span class="flex">
        <Button
          :label="t('consoleMockup.contactSales')"
          variant="outline"
          size="medium"
          icon="az az-shopping-cart"
        />
      </span>
    </div>
  </MockupScrollColumn>
</template>
