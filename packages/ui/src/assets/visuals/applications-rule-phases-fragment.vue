<script setup lang="ts">
  import { computed } from 'vue'

  import IconButton from '../../components/action/icon-button/icon-button.vue'
  import Accordion from '../../components/content/accordion/index'
  import type { MockupCursorTarget } from '../../components/content/console-mockup/composables/use-mockup-cursor'
  import { useMockupFrames } from '../../components/content/console-mockup/composables/use-mockup-frames'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupFragment from '../../components/content/console-mockup/parts/mockup-fragment.vue'
  import Tag from '../../components/content/tag/tag.vue'
  import Table from '../../components/data/table/index'
  import Input from '../../components/input/input/input.vue'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'ApplicationsRulePhasesFragment' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; the request phase is collapsed so the response rules rise into view while it is, and reopened after. */
    hovered?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { active: true, hover: false })

  const PHASES = computed(() => [
    {
      value: 'request',
      label: t('consoleMockup.request'),
      rules: [
        { name: t('consoleMockup.maintenancePage'), status: t('consoleMockup.inactive') },
        { name: t('consoleMockup.redirectWww'), status: t('consoleMockup.active') },
        { name: t('consoleMockup.apiGateway'), status: t('consoleMockup.active') },
        { name: t('consoleMockup.docsRewrite'), status: t('consoleMockup.active') },
        { name: t('consoleMockup.addRemotePortHeader'), status: t('consoleMockup.active') }
      ]
    },
    {
      value: 'response',
      label: t('consoleMockup.response'),
      rules: [
        { name: t('consoleMockup.cacheBypass'), status: t('consoleMockup.active') },
        { name: t('consoleMockup.securityHeaders'), status: t('consoleMockup.active') },
        { name: t('consoleMockup.compressAssets'), status: t('consoleMockup.inactive') }
      ]
    }
  ])

  interface Frame {
    cursor: MockupCursorTarget
    press: boolean
    open: string[]
    forward: number
    back: number
  }

  const BOTH = ['request', 'response']
  const RESPONSE_ONLY = ['response']

  const IDLE: MockupCursorTarget = { key: 'request', x: 0.62, y: 1.9 }
  const TRIGGER: MockupCursorTarget = { key: 'request', x: 0.3, y: 0.55 }

  const FRAMES: Frame[] = [
    { cursor: IDLE, press: false, open: BOTH, forward: 0, back: 0 },
    { cursor: TRIGGER, press: false, open: BOTH, forward: 160, back: 420 },
    { cursor: TRIGGER, press: true, open: BOTH, forward: 520, back: 160 },
    { cursor: TRIGGER, press: true, open: RESPONSE_ONLY, forward: 120, back: 260 },
    { cursor: TRIGGER, press: false, open: RESPONSE_ONLY, forward: 160, back: 220 }
  ]

  const { frame } = useMockupFrames(FRAMES, {
    active: () => props.active,
    hovered: () => props.hovered,
    stepOnTouch: true
  })
</script>

<template>
  <MockupFragment
    class="[--console-mockup-fade-start:76%]"
    :active="active"
    stage-class="py-(--spacing-xs)"
    :cursor="frame.cursor"
    cursor-name="Alex"
    :pressed="frame.press"
  >
    <ConsoleMockupShellItem :order="0">
      <div class="overflow-hidden rounded-(--shape-card) border border-(--border-default)">
        <Table :bordered="false">
          <Table.Header>
            <Table.Row>
              <Table.HeadCell class="w-24 flex-none!">
                <span class="sr-only">{{ t('consoleMockup.order') }}</span>
              </Table.HeadCell>
              <Table.HeadCell principal>{{ t('consoleMockup.name') }}</Table.HeadCell>
              <Table.HeadCell class="w-24 flex-none!">{{
                t('consoleMockup.status')
              }}</Table.HeadCell>
            </Table.Row>
          </Table.Header>
        </Table>
        <Accordion
          :model-value="frame.open"
          type="multiple"
          size="large"
          icon-position="leading"
        >
          <Accordion.Item
            v-for="phase in PHASES"
            :key="phase.value"
            :value="phase.value"
          >
            <Accordion.Trigger
              :data-cursor="phase.value"
              :class="[
                'bg-(--bg-canvas)! [&>span]:flex-1!',
                frame.open.includes(phase.value) ? 'border-b border-(--border-default)' : ''
              ]"
            >
              <span class="flex min-w-0 items-center gap-(--spacing-sm)">
                <span class="truncate text-label-sm text-(--text-default)">
                  {{ phase.label }}
                </span>
                <span class="shrink-0 text-body-xs text-(--text-muted) tabular-nums">
                  {{ phase.rules.length }} rules
                </span>
              </span>
            </Accordion.Trigger>

            <Accordion.Content :padded="false">
              <table
                :aria-label="t('consoleMockup.phaseRules', { phase: phase.label })"
                class="flex w-full flex-col"
              >
                <Table.Body>
                  <Table.Row
                    v-for="(rule, index) in phase.rules"
                    :key="rule.name"
                  >
                    <Table.Cell class="w-24 flex-none! gap-(--spacing-2xs)">
                      <span class="w-12 shrink-0 [&>span]:w-full">
                        <Input
                          :model-value="String(index + 1)"
                          size="small"
                          :disabled="index === 0"
                          class="[&_input]:text-center [&_input]:tabular-nums"
                          :aria-label="
                            t('consoleMockup.rulePositionInPhase', {
                              rule: rule.name,
                              phase: phase.label
                            })
                          "
                        />
                      </span>
                      <IconButton
                        icon="az az-menu"
                        variant="outline"
                        size="small"
                        :disabled="index === 0"
                        :aria-label="t('consoleMockup.reorderRule', { rule: rule.name })"
                      />
                    </Table.Cell>
                    <Table.Cell
                      principal
                      clickable
                    >
                      <span class="min-w-0 truncate">{{ rule.name }}</span>
                    </Table.Cell>
                    <Table.Cell class="w-24 flex-none!">
                      <Tag
                        :label="rule.status"
                        :severity="
                          rule.status === t('consoleMockup.active') ? 'success' : 'neutral'
                        "
                        size="medium"
                      />
                    </Table.Cell>
                  </Table.Row>
                </Table.Body>
              </table>
            </Accordion.Content>
          </Accordion.Item>
        </Accordion>
      </div>
    </ConsoleMockupShellItem>
  </MockupFragment>
</template>
