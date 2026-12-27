<script setup lang="ts">
  import { computed } from 'vue'

  import Button from '../../components/action/button/button.vue'
  import Card from '../../components/content/card/card.vue'
  import { useMockupFrames } from '../../components/content/console-mockup/composables/use-mockup-frames'
  import { formatSampleDate } from '../../components/content/console-mockup/lib/sample-time'
  import { SAMPLE_TOKENS } from '../../components/content/console-mockup/lib/sample-values'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupFragment from '../../components/content/console-mockup/parts/mockup-fragment.vue'
  import DataTable from '../../components/data/data-table/data-table.vue'
  import TableCellStatus from '../../components/data/table/table-cell-status/table-cell-status.vue'
  import TableCellTime from '../../components/data/table/table-cell-time/table-cell-time.vue'
  import ConfigProvider from '../../components/layout/config-provider/config-provider.vue'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'PersonalTokensListFragment' })

  const { t, locale } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; a new token joins the top of the list while it is, and leaves after. */
    hovered?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { active: true, hovered: false })

  const NOW = Date.UTC(2026, 10, 10, 12)
  const DAY = 86_400_000

  interface Frame {
    cursor: { key: string; x?: number; y?: number }
    press: boolean
    created: boolean
    forward: number
    back: number
  }

  const REST = { key: 'token-status', x: 0.9, y: 0.9 }
  const CREATE = { key: 'create-token', x: 0.12, y: 0.7 }

  const FRAMES: Frame[] = [
    { cursor: REST, press: false, created: false, forward: 0, back: 0 },
    { cursor: CREATE, press: false, created: false, forward: 160, back: 420 },
    { cursor: CREATE, press: true, created: false, forward: 520, back: 120 },
    { cursor: CREATE, press: false, created: true, forward: 160, back: 160 }
  ]

  const { frame } = useMockupFrames(FRAMES, {
    active: () => props.active,
    hovered: () => props.hovered
  })

  const COLUMNS = computed(() => [
    { accessorKey: 'name', header: t('consoleMockup.name'), principal: true },
    { accessorKey: 'status', header: t('consoleMockup.status'), minWidth: 160 },
    { accessorKey: 'expires', header: t('consoleMockup.expires'), minWidth: 136 },
    { accessorKey: 'lastUsed', header: t('consoleMockup.lastUsed'), minWidth: 128 }
  ])

  const TOKENS = computed(() => [
    {
      name: SAMPLE_TOKENS.release,
      status: t('consoleMockup.active'),
      severity: 'success' as const,
      expiresAt: NOW + 90 * DAY,
      lastUsedAt: 0
    },
    {
      name: SAMPLE_TOKENS.local,
      status: t('consoleMockup.active'),
      severity: 'success' as const,
      expiresAt: NOW + 50 * DAY,
      lastUsedAt: NOW - 0.1 * DAY
    },
    {
      name: SAMPLE_TOKENS.deploy,
      status: t('consoleMockup.expiresInDays', { count: 5 }),
      severity: 'warning' as const,
      expiresAt: NOW + 5 * DAY,
      lastUsedAt: NOW - DAY
    },
    {
      name: SAMPLE_TOKENS.infrastructure,
      status: t('consoleMockup.expired'),
      severity: 'danger' as const,
      expiresAt: NOW - 30 * DAY,
      lastUsedAt: NOW - 31 * DAY
    },
    {
      name: SAMPLE_TOKENS.nightly,
      status: t('consoleMockup.revoked'),
      severity: 'neutral' as const,
      expiresAt: NOW + 160 * DAY,
      lastUsedAt: 0
    }
  ])

  const rows = computed(() => (frame.value.created ? TOKENS.value : TOKENS.value.slice(1)))

  const expiry = (at: number) => formatSampleDate(locale.value, at, 'date')
</script>

<template>
  <MockupFragment
    class="[--console-mockup-fade-start:82%]"
    :active="active"
    :width="620"
    :mobile-width="620"
    :cursor="frame.cursor"
    cursor-name="Jane"
    :pressed="frame.press"
  >
    <ConfigProvider
      :now="NOW"
      class="flex flex-col gap-(--spacing-md) py-(--spacing-xs)"
    >
      <ConsoleMockupShellItem :order="0">
        <div class="flex items-center justify-between gap-(--spacing-md)">
          <h3 class="text-heading-2xs text-(--text-default)">
            {{ t('consoleMockup.personalTokens') }}
          </h3>
          <span
            class="flex shrink-0"
            data-cursor="create-token"
          >
            <Button
              :label="t('consoleMockup.createPersonalToken')"
              icon="az az-plus"
              variant="primary"
              size="medium"
            />
          </span>
        </div>
      </ConsoleMockupShellItem>

      <ConsoleMockupShellItem
        :order="1"
        class="isolate"
      >
        <Card :padded="false">
          <DataTable
            :data="rows"
            :columns="COLUMNS"
            row-key="name"
            :bordered="false"
            :aria-label="t('consoleMockup.personalTokens')"
          >
            <template #cell-status="{ row }">
              <TableCellStatus
                :data-cursor="row.name === SAMPLE_TOKENS.deploy ? 'token-status' : undefined"
                :label="row.status"
                :severity="row.severity"
              />
            </template>
            <template #cell-expires="{ row }">
              <span
                class="text-body-sm text-(--text-default) data-[ended]:text-(--text-muted)"
                :data-ended="
                  row.severity === 'danger' || row.severity === 'neutral' ? true : undefined
                "
                >{{ expiry(row.expiresAt) }}</span
              >
            </template>
            <template #cell-lastUsed="{ row }">
              <TableCellTime
                v-if="row.lastUsedAt"
                :value="row.lastUsedAt"
              />
              <span
                v-else
                class="text-body-sm text-(--text-muted)"
                >{{ t('consoleMockup.neverUsed') }}</span
              >
            </template>
          </DataTable>
        </Card>
      </ConsoleMockupShellItem>
    </ConfigProvider>
  </MockupFragment>
</template>
