<script setup lang="ts">
  import { computed } from 'vue'

  import type { MockupCursorTarget } from '../../components/content/console-mockup/composables/use-mockup-cursor'
  import { useMockupScrollFrames } from '../../components/content/console-mockup/composables/use-mockup-scroll-frames'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupScrollColumn from '../../components/content/console-mockup/parts/mockup-scroll-column.vue'
  import SidebarMenu from '../../components/navigation/sidebar-menu/index'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'RealTimeMetricsDashboardFragment' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; the list scrolls to Secure and the WAF, then the Bot Manager, dashboard is opened while it is, and back after. */
    hovered?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { active: true, hover: false })

  const GROUPS = computed(() => [
    { label: '', items: [{ id: 'overview', label: t('consoleMockup.overview') }] },
    {
      label: t('consoleMockup.build'),
      items: [
        { id: 'applications', label: t('consoleMockup.applications') },
        { id: 'tiered-cache', label: t('consoleMockup.tieredCache') },
        { id: 'functions', label: t('consoleMockup.functions') },
        { id: 'image-processor', label: t('consoleMockup.imageProcessor') }
      ]
    },
    {
      label: t('consoleMockup.secure'),
      items: [
        { id: 'waf', label: t('consoleMockup.waf') },
        { id: 'firewall', label: t('consoleMockup.firewall') },
        { id: 'dns', label: 'DNS' },
        { id: 'bot-manager', label: t('consoleMockup.botManager') }
      ]
    },
    {
      label: t('consoleMockup.observe'),
      items: [{ id: 'data-stream', label: t('consoleMockup.dataStream') }]
    }
  ])

  interface Frame {
    cursor: MockupCursorTarget
    press: boolean
    lifted: boolean
    selected: string
    forward: number
    back: number
  }

  const IDLE: MockupCursorTarget = { key: 'overview', x: 0.78, y: 0.7 }
  const row = (key: string): MockupCursorTarget => ({ key, x: 0.22, y: 0.6 })

  const REST = { cursor: IDLE, press: false, lifted: false, selected: 'overview' }
  const LIFTED = { ...REST, lifted: true }

  const FRAMES: Frame[] = [
    { ...REST, forward: 0, back: 0 },
    { ...LIFTED, forward: 160, back: 420 },
    { ...LIFTED, cursor: row('waf'), forward: 520, back: 420 },
    { ...LIFTED, cursor: row('waf'), press: true, forward: 420, back: 120 },
    { ...LIFTED, cursor: row('waf'), press: true, selected: 'waf', forward: 120, back: 160 },
    { ...LIFTED, cursor: row('waf'), selected: 'waf', forward: 160, back: 120 },
    { ...LIFTED, cursor: row('bot-manager'), selected: 'waf', forward: 760, back: 420 },
    {
      ...LIFTED,
      cursor: row('bot-manager'),
      press: true,
      selected: 'waf',
      forward: 420,
      back: 120
    },
    {
      ...LIFTED,
      cursor: row('bot-manager'),
      press: true,
      selected: 'bot-manager',
      forward: 120,
      back: 160
    },
    { ...LIFTED, cursor: row('bot-manager'), selected: 'bot-manager', forward: 160, back: 120 }
  ]

  const { frame, bindColumn } = useMockupScrollFrames(FRAMES, {
    active: () => props.active,
    hovered: () => props.hovered
  })
</script>

<template>
  <MockupScrollColumn
    :ref="bindColumn"
    class="[--console-mockup-fade-edge:14%] [--console-mockup-fade-start:76%]"
    :active="active"
    :anchor="frame.lifted ? 0 : null"
    :lead="12"
    :cursor="frame.cursor"
    cursor-name="John"
    :pressed="frame.press"
  >
    <SidebarMenu :aria-label="t('consoleMockup.realTimeMetrics')">
      <ConsoleMockupShellItem
        v-for="(group, index) in GROUPS"
        :key="group.label || 'overview'"
        :order="index"
        :data-anchor="group.label === t('consoleMockup.secure') || undefined"
      >
        <SidebarMenu.Group :label="group.label">
          <SidebarMenu.Item
            v-for="item in group.items"
            :key="item.id"
            :label="item.label"
            :active="frame.selected === item.id"
            :data-cursor="item.id"
          />
        </SidebarMenu.Group>
      </ConsoleMockupShellItem>
    </SidebarMenu>
  </MockupScrollColumn>
</template>
