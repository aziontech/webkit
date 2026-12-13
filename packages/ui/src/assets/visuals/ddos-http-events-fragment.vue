<script setup lang="ts">
  import Button from '../../components/action/button/button.vue'
  import IconButton from '../../components/action/icon-button/icon-button.vue'
  import { formatSampleDate } from '../../components/content/console-mockup/lib/sample-time'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupElevator from '../../components/content/console-mockup/parts/mockup-elevator.vue'
  import MockupFragment from '../../components/content/console-mockup/parts/mockup-fragment.vue'
  import Tag from '../../components/content/tag/tag.vue'
  import Table from '../../components/data/table/index'
  import Input from '../../components/input/input/input.vue'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'DdosHttpEventsFragment' })

  const { t, locale } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; the elevator runs through the logged requests only while it is. */
    hovered?: boolean
  }

  withDefaults(defineProps<Props>(), { active: true, hover: false })

  const EVENTS = [
    {
      at: Date.UTC(2026, 9, 16, 14, 14, 9),
      requestUri: '/checkout',
      requestMethod: 'GET',
      status: '403',
      httpUserAgent: 'python-requests/2.31.0',
      remoteAddress: '203.0.113.34'
    },
    {
      at: Date.UTC(2026, 9, 16, 14, 14, 9),
      requestUri: '/products/sneakers',
      requestMethod: 'GET',
      status: '200',
      httpUserAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)',
      remoteAddress: '198.51.100.18'
    },
    {
      at: Date.UTC(2026, 9, 16, 14, 14, 8),
      requestUri: '/api/cart',
      requestMethod: 'POST',
      status: '403',
      httpUserAgent: 'Go-http-client/1.1',
      remoteAddress: '203.0.113.61'
    },
    {
      at: Date.UTC(2026, 9, 16, 14, 14, 8),
      requestUri: '/checkout',
      requestMethod: 'GET',
      status: '403',
      httpUserAgent: 'python-requests/2.31.0',
      remoteAddress: '203.0.113.47'
    },
    {
      at: Date.UTC(2026, 9, 16, 14, 14, 7),
      requestUri: '/',
      requestMethod: 'GET',
      status: '200',
      httpUserAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      remoteAddress: '198.51.100.205'
    },
    {
      at: Date.UTC(2026, 9, 16, 14, 14, 7),
      requestUri: '/checkout',
      requestMethod: 'GET',
      status: '403',
      httpUserAgent: 'curl/8.4.0',
      remoteAddress: '192.0.2.10'
    }
  ]

  const summary = (index: number) => {
    const event = EVENTS[index]
    return [
      { key: 'configurationId', value: '1790219143' },
      { key: 'host', value: 'shop.example.com' },
      { key: 'requestUri', value: event.requestUri },
      { key: 'requestMethod', value: event.requestMethod },
      { key: 'status', value: event.status },
      { key: 'httpReferer', value: '-' },
      { key: 'httpUserAgent', value: event.httpUserAgent },
      { key: 'remoteAddress', value: event.remoteAddress }
    ]
  }
</script>

<template>
  <MockupFragment
    shell="legacy"
    fade="none"
    :active="active"
  >
    <div class="flex h-full flex-col gap-(--spacing-sm) py-(--spacing-xs)">
      <ConsoleMockupShellItem :order="0">
        <div class="flex flex-col gap-(--spacing-xs)">
          <span class="flex items-center gap-(--spacing-xs)">
            <IconButton
              icon="az az-filter"
              variant="outline"
              size="small"
              :ariaLabel="t('consoleMockup.filter')"
            />
            <span class="min-w-0 flex-1">
              <Input
                :placeholder="t('consoleMockup.filterQueryLanguage')"
                size="small"
                readonly
                :aria-label="t('consoleMockup.filter')"
              />
            </span>
          </span>
          <span class="flex items-center gap-(--spacing-xs)">
            <Button
              :label="t('consoleMockup.lastFiveMinutes')"
              icon="az az-calendar"
              variant="outline"
              size="small"
            />
            <Button
              :label="t('consoleMockup.refresh')"
              icon="az az-refresh"
              variant="outline"
              size="small"
            />
            <Tag
              class="ms-auto"
              :label="t('consoleMockup.recordsFound', { count: 1000 })"
              severity="neutral"
              size="medium"
            />
          </span>
        </div>
      </ConsoleMockupShellItem>

      <ConsoleMockupShellItem
        :order="1"
        class="min-h-0 flex-1 [container-type:size]"
      >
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
          <MockupElevator
            tag="tbody"
            :count="EVENTS.length"
            :active="hovered"
            class="h-[calc(100cqh-2.75rem-3*var(--border-width-default))]"
          >
            <template #default="{ index, row }">
              <Table.Row v-bind="row">
                <Table.Cell class="items-start text-body-xs text-(--text-muted)">
                  {{ formatSampleDate(locale, EVENTS[index].at, 'stamp') }}
                </Table.Cell>
                <Table.Cell
                  :grow="3"
                  class="items-start"
                >
                  <span class="line-clamp-3 min-w-0 break-all text-body-code-sm">
                    <span
                      v-for="field in summary(index)"
                      :key="field.key"
                      class="me-(--spacing-sm)"
                    >
                      <span class="bg-(--bg-surface-raised)">{{ field.key }}:</span>
                      <span class="ms-(--spacing-2xs)">{{ field.value }}</span>
                    </span>
                  </span>
                </Table.Cell>
              </Table.Row>
            </template>
          </MockupElevator>
        </Table>
      </ConsoleMockupShellItem>
    </div>
  </MockupFragment>
</template>
