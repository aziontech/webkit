<script setup lang="ts">
  import { computed } from 'vue'

  import Button from '../../components/action/button/button.vue'
  import type { MockupCursorTarget } from '../../components/content/console-mockup/composables/use-mockup-cursor'
  import { useMockupFrames } from '../../components/content/console-mockup/composables/use-mockup-frames'
  import { formatSampleDate } from '../../components/content/console-mockup/lib/sample-time'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupFragment from '../../components/content/console-mockup/parts/mockup-fragment.vue'
  import Tag from '../../components/content/tag/tag.vue'
  import Table from '../../components/data/table/index'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'ImageProcessorEventsFragment' })

  const { t, locale } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; the log is refreshed and a new processed image arrives on top while it is, and leaves after. */
    hovered?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { active: true, hover: false })

  const AGENT =
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15'

  const event = (at: number, requestUri: string, bytesSent: string) => ({
    at,
    body: [
      { key: 'configurationId', value: '1790219143' },
      { key: 'host', value: 'shop.example.com' },
      { key: 'requestUri', value: requestUri },
      { key: 'status', value: '200' },
      { key: 'httpReferer', value: 'https://shop.example.com/' },
      { key: 'httpUserAgent', value: AGENT },
      { key: 'bytesSent', value: bytesSent }
    ]
  })

  const ARRIVAL = event(
    Date.UTC(2026, 9, 16, 14, 14, 31),
    '/img/sneaker.jpg?ims=fit-in/400x300/filters:format(avif)',
    '18406'
  )

  const EVENTS = [
    event(
      Date.UTC(2026, 9, 16, 14, 14, 7),
      '/img/sneaker.jpg?ims=fit-in/800x600/filters:format(webp):quality(80)',
      '48213'
    ),
    event(Date.UTC(2026, 9, 16, 14, 13, 52), '/img/banner.png?ims=1280x', '96734'),
    event(Date.UTC(2026, 9, 16, 14, 13, 40), '/img/bag.jpg?ims=800x600:quality=85:webp', '37108'),
    event(Date.UTC(2026, 9, 16, 14, 13, 18), '/img/cover.jpg?ims=x600', '52990')
  ]

  const formatValue = (text: string) => (text.length > 100 ? `${text.slice(0, 100)}...` : text)

  interface Frame {
    cursor: MockupCursorTarget
    press: boolean
    pressed: boolean
    added: boolean
    forward: number
    back: number
  }

  const IDLE: MockupCursorTarget = { key: 'refresh', x: 3.4, y: 0.7 }
  const REFRESH: MockupCursorTarget = { key: 'refresh', x: 0.55, y: 0.6 }

  const REST = { cursor: IDLE, press: false, pressed: false, added: false }

  const FRAMES: Frame[] = [
    { ...REST, forward: 0, back: 0 },
    { ...REST, cursor: REFRESH, forward: 160, back: 420 },
    { ...REST, cursor: REFRESH, press: true, pressed: true, forward: 480, back: 0 },
    { ...REST, cursor: REFRESH, pressed: true, added: true, forward: 260, back: 60 },
    { ...REST, cursor: REFRESH, added: true, forward: 300, back: 300 }
  ]

  const { frame, goingBack } = useMockupFrames(FRAMES, {
    active: () => props.active,
    hovered: () => props.hovered
  })

  const pressed = computed(() => frame.value.pressed && !goingBack.value)
  const rows = computed(() => (frame.value.added ? [ARRIVAL, ...EVENTS] : EVENTS))
  const records = computed(() => rows.value.length)
  const BUTTON_RING_CLASS =
    'inline-flex rounded-(--shape-button) ring-(--ring-color) ring-offset-(--bg-surface) transition-shadow duration-fast-02 ease-productive-entrance ' +
    'data-pressed:ring-2 data-pressed:ring-offset-2 ' +
    'motion-reduce:transition-none'
</script>

<template>
  <MockupFragment
    shell="legacy"
    class="[--console-mockup-fade-start:70%]"
    :active="active"
    stage-class="flex h-full flex-col gap-(--spacing-sm) py-(--spacing-xs)"
    :cursor="frame.cursor"
    cursor-name="Priya"
    :pressed="frame.press"
  >
    <ConsoleMockupShellItem :order="0">
      <span class="flex items-center justify-between gap-(--spacing-sm)">
        <span
          data-cursor="refresh"
          :data-pressed="pressed || null"
          :class="BUTTON_RING_CLASS"
        >
          <Button
            :label="t('consoleMockup.refresh')"
            variant="outline"
            size="small"
            icon="az az-refresh"
          />
        </span>
        <Tag
          class="tabular-nums"
          :label="t('consoleMockup.recordsFound', { count: records })"
          severity="neutral"
          size="small"
        />
      </span>
    </ConsoleMockupShellItem>

    <ConsoleMockupShellItem :order="1">
      <Table
        bordered
        wrap-lines
      >
        <Table.Header>
          <Table.Row>
            <Table.HeadCell>{{ t('consoleMockup.time') }}</Table.HeadCell>
            <Table.HeadCell :grow="3">{{ t('consoleMockup.logBody') }}</Table.HeadCell>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          <TransitionGroup
            enter-from-class="-translate-y-1 opacity-0"
            enter-active-class="transition-[opacity,translate]! duration-moderate-02! ease-productive-entrance! motion-reduce:transition-none!"
            leave-to-class="-translate-y-1 opacity-0"
            leave-active-class="transition-[opacity,translate]! duration-fast-02! ease-productive-exit! motion-reduce:transition-none!"
          >
            <Table.Row
              v-for="row in rows"
              :key="row.at"
            >
              <Table.Cell class="text-body-xs">{{
                formatSampleDate(locale, row.at, 'long-stamp')
              }}</Table.Cell>
              <Table.Cell :grow="3">
                <span class="line-clamp-4 text-body-code-sm wrap-anywhere">
                  <span
                    v-for="item in row.body"
                    :key="item.key"
                    class="me-(--spacing-xs)"
                  >
                    <span class="bg-(--bg-surface-raised)">{{ item.key }}:</span>
                    {{ formatValue(item.value) }}
                  </span>
                </span>
              </Table.Cell>
            </Table.Row>
          </TransitionGroup>
        </Table.Body>
      </Table>
    </ConsoleMockupShellItem>
  </MockupFragment>
</template>
