<script setup lang="ts">
  import { computed } from 'vue'

  import type { MockupCursorTarget } from '../../components/content/console-mockup/composables/use-mockup-cursor'
  import { useMockupScrollFrames } from '../../components/content/console-mockup/composables/use-mockup-scroll-frames'
  import { openAndPick, option } from '../../components/content/console-mockup/lib/pick-frames'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupScrollColumn from '../../components/content/console-mockup/parts/mockup-scroll-column.vue'
  import MockupSelect from '../../components/content/console-mockup/parts/mockup-select.vue'
  import ModuleSwitchCard from '../../components/content/console-mockup/parts/module-switch-card.vue'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'WafThreatFragment' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; SQL Injection's sensitivity is picked from its list and File Upload is switched on while it is, and back after. */
    hovered?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { active: true, hover: false })

  const THREATS = computed(() => [
    {
      key: 'sql-injection',
      title: t('consoleMockup.sqlInjection'),
      description: t('consoleMockup.sqlInjectionDescription')
    },
    {
      key: 'remote-file-inclusion',
      title: t('consoleMockup.remoteFileInclusions'),
      description: t('consoleMockup.remoteFileInclusionsDescription')
    },
    {
      key: 'directory-traversal',
      title: t('consoleMockup.directoryTraversal'),
      description: t('consoleMockup.directoryTraversalDescription')
    },
    {
      key: 'cross-site-scripting',
      title: t('consoleMockup.crossSiteScripting'),
      description: t('consoleMockup.xssDescription')
    },
    {
      key: 'file-upload',
      title: t('consoleMockup.fileUpload'),
      description: t('consoleMockup.fileUploadDescription')
    },
    {
      key: 'evading-tricks',
      title: t('consoleMockup.evadingTricks'),
      description: t('consoleMockup.evadingTricksDescription')
    }
  ])

  const SENSITIVITIES = computed(() => [
    t('consoleMockup.sensitivityHighest'),
    t('consoleMockup.sensitivityHigh'),
    t('consoleMockup.sensitivityMedium'),
    t('consoleMockup.sensitivityLow'),
    t('consoleMockup.sensitivityLowest')
  ])

  interface Frame {
    cursor: MockupCursorTarget
    press: boolean
    focused: boolean
    open: boolean
    highlight: number
    raised: boolean
    anchor: number
    upload: boolean
    forward: number
    back: number
  }

  const IDLE: MockupCursorTarget = { key: 'sensitivity', x: 0.82, y: 2.4 }
  const TRIGGER: MockupCursorTarget = { key: 'sensitivity', x: 0.35, y: 0.6 }
  const SWITCH: MockupCursorTarget = { key: 'upload', x: 0.6, y: 0.6 }

  const REST = {
    cursor: IDLE,
    press: false,
    focused: false,
    open: false,
    highlight: -1,
    raised: false,
    anchor: 0,
    upload: false
  }

  const RAISED = { ...REST, raised: true }

  const FRAMES: Frame[] = [
    { ...REST, forward: 0, back: 0 },
    ...openAndPick(
      REST,
      TRIGGER,
      [
        [2, 160, 300],
        [1, 460, 420]
      ],
      { raised: true }
    ),
    { ...RAISED, cursor: option(1), focused: true, forward: 200, back: 260 },
    { ...RAISED, cursor: option(1), anchor: 2, forward: 360, back: 420 },
    { ...RAISED, cursor: option(1), anchor: 4, forward: 650, back: 420 },
    { ...RAISED, cursor: SWITCH, anchor: 4, forward: 520, back: 420 },
    { ...RAISED, cursor: SWITCH, anchor: 4, press: true, forward: 520, back: 120 },
    { ...RAISED, cursor: SWITCH, anchor: 4, press: true, upload: true, forward: 120, back: 160 },
    { ...RAISED, cursor: SWITCH, anchor: 4, upload: true, forward: 160, back: 120 }
  ]

  const { frame, bindColumn } = useMockupScrollFrames(FRAMES, {
    active: () => props.active,
    hovered: () => props.hovered,
    stepOnTouch: true
  })

  const enabled = (key: string) => key !== 'file-upload' || frame.value.upload

  const sensitivity = (key: string) =>
    key === 'sql-injection' && frame.value.raised
      ? t('consoleMockup.sensitivityHigh')
      : t('consoleMockup.sensitivityMedium')

  const picking = (key: string) => key === 'sql-injection'
</script>

<template>
  <MockupScrollColumn
    :ref="bindColumn"
    shell="legacy"
    class="[--console-mockup-fade-edge:20%] [--console-mockup-fade-start:74%]"
    column-class="flex flex-col gap-(--spacing-sm)"
    :active="active"
    :anchor="frame.anchor || null"
    :lead="28"
    observe
    :cursor="frame.cursor"
    cursor-name="Alex"
    :pressed="frame.press"
  >
    <span class="text-label-md text-(--text-default)">{{
      t('consoleMockup.threatTypeConfiguration')
    }}</span>

    <ConsoleMockupShellItem
      v-for="(threat, index) in THREATS"
      :key="threat.key"
      :order="Math.min(index, 3)"
      :data-state="picking(threat.key) && frame.open ? 'open' : 'closed'"
      class="relative data-[state=open]:z-1"
      data-anchor
    >
      <ModuleSwitchCard
        :title="threat.title"
        :description="threat.description"
        :checked="enabled(threat.key)"
        :cursor-key="threat.key === 'file-upload' ? 'upload' : undefined"
      >
        <span class="mt-(--spacing-xs) flex">
          <MockupSelect
            :value="sensitivity(threat.key)"
            :options="picking(threat.key) ? SENSITIVITIES : []"
            :open="picking(threat.key) && frame.open"
            :highlighted-index="picking(threat.key) ? frame.highlight : -1"
            :focused="picking(threat.key) && frame.focused"
            :data-cursor="picking(threat.key) ? 'sensitivity' : undefined"
            :aria-label="t('consoleMockup.threatSensitivity', { threat: threat.title })"
          />
        </span>
      </ModuleSwitchCard>
    </ConsoleMockupShellItem>
  </MockupScrollColumn>
</template>
