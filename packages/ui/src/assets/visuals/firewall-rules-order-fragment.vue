<script setup lang="ts">
  import { computed, ref } from 'vue'

  import Button from '../../components/action/button/button.vue'
  import Badge from '../../components/content/badge/badge.vue'
  import {
    type MockupCursorTarget,
    useMockupCursor
  } from '../../components/content/console-mockup/composables/use-mockup-cursor'
  import { useMockupFrames } from '../../components/content/console-mockup/composables/use-mockup-frames'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupCursor from '../../components/content/console-mockup/parts/mockup-cursor.vue'
  import MockupFragment from '../../components/content/console-mockup/parts/mockup-fragment.vue'
  import Tag from '../../components/content/tag/tag.vue'
  import Table from '../../components/data/table/index'
  import NumberInput from '../../components/input/number-input/number-input.vue'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'FirewallRulesOrderFragment' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; the WAF rule is moved up two positions and the order is left for review while it is, and back after. */
    hovered?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { active: true, hover: false })

  const SAVED = ['qa-qc-fw-nl', 'qa-qc-fw-rl', 'qa-qc-fw-cr', 'qa-qc-fw-fn', 'qa-qc-fw-waf']
  const RAISED_ONCE = ['qa-qc-fw-nl', 'qa-qc-fw-rl', 'qa-qc-fw-cr', 'qa-qc-fw-waf', 'qa-qc-fw-fn']
  const RAISED_TWICE = ['qa-qc-fw-nl', 'qa-qc-fw-rl', 'qa-qc-fw-waf', 'qa-qc-fw-cr', 'qa-qc-fw-fn']

  interface Frame {
    cursor: MockupCursorTarget
    press: boolean
    order: string[]
    review: boolean
    forward: number
    back: number
  }

  const IDLE: MockupCursorTarget = { key: 'raise', x: 1.5, y: 1.1 }
  const FIRST: MockupCursorTarget = { key: 'raise', x: 0.75, y: 0.26 }
  const SECOND: MockupCursorTarget = { key: 'raise', x: 0.75, y: 0.26 }
  const REVIEW: MockupCursorTarget = { key: 'review', x: 0.5, y: 0.6 }

  const FRAMES: Frame[] = [
    { cursor: IDLE, press: false, order: SAVED, review: false, forward: 0, back: 0 },
    { cursor: FIRST, press: false, order: SAVED, review: false, forward: 120, back: 420 },
    { cursor: FIRST, press: true, order: SAVED, review: false, forward: 460, back: 140 },
    { cursor: FIRST, press: true, order: RAISED_ONCE, review: false, forward: 120, back: 220 },
    { cursor: FIRST, press: false, order: RAISED_ONCE, review: false, forward: 160, back: 260 },
    { cursor: SECOND, press: false, order: RAISED_ONCE, review: false, forward: 420, back: 300 },
    { cursor: SECOND, press: true, order: RAISED_ONCE, review: false, forward: 380, back: 140 },
    { cursor: SECOND, press: true, order: RAISED_TWICE, review: false, forward: 120, back: 220 },
    { cursor: SECOND, press: false, order: RAISED_TWICE, review: false, forward: 160, back: 260 },
    { cursor: SECOND, press: false, order: RAISED_TWICE, review: true, forward: 420, back: 300 },
    { cursor: REVIEW, press: false, order: RAISED_TWICE, review: true, forward: 520, back: 420 }
  ]

  const { frame } = useMockupFrames(FRAMES, {
    active: () => props.active,
    hovered: () => props.hovered,
    stepOnTouch: true
  })

  const stageEl = ref<globalThis.HTMLElement | null>(null)

  const { position } = useMockupCursor(stageEl, () => frame.value.cursor)

  const altered = (name: string) => frame.value.order.indexOf(name) !== SAVED.indexOf(name)

  const alteredCount = computed(() => SAVED.filter(altered).length)

  const POSITION_CELL_STYLE = { flex: '0 0 9rem' }

  const ALTERED_ROW_CLASS = 'data-altered:[--table-row-bg:var(--bg-selected)]'

  const REVIEW_BAR_CLASS =
    'flex h-14 items-center justify-end gap-(--spacing-sm) border-t border-(--border-default) px-(--spacing-sm) opacity-0 transition-opacity duration-moderate-01 ' +
    'ease-productive-entrance ' +
    'data-[state=open]:opacity-100 ' +
    'motion-reduce:transition-none'
</script>

<template>
  <MockupFragment
    shell="legacy"
    :fade="frame.review ? 'y' : 'bottom'"
    class="[--console-mockup-fade-edge:12%] [--console-mockup-fade-start:88%]"
    :active="active"
  >
    <div
      ref="stageEl"
      :data-lifted="frame.review || null"
      class="relative flex flex-col py-(--spacing-xs) transition-[translate] duration-slow-01 ease-productive-entrance data-lifted:-translate-y-14 motion-reduce:transition-none"
    >
      <ConsoleMockupShellItem :order="0">
        <Table>
          <Table.Header>
            <Table.Row>
              <Table.HeadCell :style="POSITION_CELL_STYLE" />
              <Table.HeadCell>{{ t('consoleMockup.name') }}</Table.HeadCell>
              <Table.HeadCell>{{ t('consoleMockup.status') }}</Table.HeadCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            <TransitionGroup
              move-class="transition-transform duration-moderate-02 ease-productive-entrance motion-reduce:transition-none"
            >
              <Table.Row
                v-for="(name, index) in frame.order"
                :key="name"
                :data-altered="altered(name) || null"
                :class="ALTERED_ROW_CLASS"
              >
                <Table.Cell :style="POSITION_CELL_STYLE">
                  <i
                    class="az az-menu text-body-sm leading-none text-(--text-muted)"
                    aria-hidden="true"
                  />
                  <span
                    class="flex w-24"
                    :data-cursor="name === 'qa-qc-fw-waf' ? 'raise' : undefined"
                  >
                    <NumberInput
                      :model-value="index + 1"
                      :min="1"
                      :max="SAVED.length"
                      size="small"
                      show-buttons
                      :aria-label="t('consoleMockup.rulePosition', { rule: name })"
                    />
                  </span>
                </Table.Cell>
                <Table.Cell>
                  <span class="truncate">{{ name }}</span>
                </Table.Cell>
                <Table.Cell>
                  <Tag
                    :label="t('consoleMockup.active')"
                    severity="success"
                    size="small"
                  />
                </Table.Cell>
              </Table.Row>
            </TransitionGroup>
          </Table.Body>
        </Table>
      </ConsoleMockupShellItem>

      <div
        :data-state="frame.review ? 'open' : 'closed'"
        :class="REVIEW_BAR_CLASS"
      >
        <Button
          :label="t('consoleMockup.discardChanges')"
          variant="outline"
          size="small"
        />
        <span
          class="relative flex"
          data-cursor="review"
        >
          <Button
            :label="t('consoleMockup.reviewChanges')"
            size="small"
          />
          <span class="absolute -top-2 -end-2 flex">
            <Badge
              :label="String(alteredCount)"
              variant="secondary"
              size="small"
            />
          </span>
        </span>
      </div>

      <MockupCursor
        name="Jane"
        :x="position.x"
        :y="position.y"
        :pressed="frame.press"
      />
    </div>
  </MockupFragment>
</template>
