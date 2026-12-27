<script setup lang="ts">
  import { computed } from 'vue'

  import Card from '../../components/content/card/card.vue'
  import { useMockupFrames } from '../../components/content/console-mockup/composables/use-mockup-frames'
  import { SAMPLE_PEOPLE } from '../../components/content/console-mockup/lib/sample-values'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupFragment from '../../components/content/console-mockup/parts/mockup-fragment.vue'
  import DataTable from '../../components/data/data-table/data-table.vue'
  import TableCellLink from '../../components/data/table/table-cell-link/table-cell-link.vue'
  import TableCellTime from '../../components/data/table/table-cell-time/table-cell-time.vue'
  import Input from '../../components/input/input/input.vue'
  import ConfigProvider from '../../components/layout/config-provider/config-provider.vue'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'VariablesListFragment' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; a search narrows the variable list while it is, and clears after. */
    hovered?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { active: true, hovered: false })

  const NOW = Date.UTC(2026, 10, 10, 12)
  const DAY = 86_400_000
  const SECRET_MASK = '••••••••'

  const COLUMNS = computed(() => [
    { accessorKey: 'key', header: t('consoleMockup.key'), principal: true },
    { accessorKey: 'value', header: t('consoleMockup.value'), grow: 2 as const, minWidth: 184 },
    { accessorKey: 'lastModified', header: t('consoleMockup.lastModified'), minWidth: 172 }
  ])

  const VARIABLES = [
    {
      key: 'STORE_API_HOST',
      value: 'api.example.com',
      secret: false,
      author: SAMPLE_PEOPLE.jane,
      lastModified: NOW - 2 * DAY
    },
    {
      key: 'FEATURE_FLAGS',
      value: 'checkout_v2',
      secret: false,
      author: SAMPLE_PEOPLE.alex,
      lastModified: NOW - 3 * DAY
    },
    {
      key: 'STORE_SECRET_KEY',
      value: SECRET_MASK,
      secret: true,
      author: SAMPLE_PEOPLE.priya,
      lastModified: NOW - 5 * DAY
    },
    {
      key: 'MAX_UPLOAD_MB',
      value: '25',
      secret: false,
      author: SAMPLE_PEOPLE.sam,
      lastModified: NOW - 8 * DAY
    },
    {
      key: 'STORE_CURRENCY',
      value: 'USD',
      secret: false,
      author: SAMPLE_PEOPLE.john,
      lastModified: NOW - 12 * DAY
    },
    {
      key: 'STORE_REGION',
      value: 'us-east',
      secret: false,
      author: SAMPLE_PEOPLE.jane,
      lastModified: NOW - 12 * DAY
    }
  ]

  interface Frame {
    focused: boolean
    search: string
    forward: number
    back: number
  }

  const typed = (search: string, forward: number) => ({
    focused: true,
    search,
    forward,
    back: 70
  })

  const FRAMES: Frame[] = [
    { focused: false, search: '', forward: 0, back: 0 },
    { focused: true, search: '', forward: 260, back: 200 },
    typed('s', 320),
    typed('st', 120),
    typed('sto', 120),
    typed('stor', 120),
    typed('store', 120),
    { focused: false, search: 'store', forward: 620, back: 220 }
  ]

  const { frame } = useMockupFrames(FRAMES, {
    active: () => props.active,
    hovered: () => props.hovered
  })

  const rows = computed(() =>
    VARIABLES.filter((variable) => variable.key.toLowerCase().includes(frame.value.search))
  )

  const FIELD_RING_CLASS =
    'flex rounded-(--shape-control) ring-(--ring-color) ring-offset-(--bg-surface) transition-shadow duration-fast-02 ease-productive-entrance ' +
    'data-focused:ring-2 data-focused:ring-offset-2 ' +
    'motion-reduce:transition-none'
</script>

<template>
  <MockupFragment
    class="[--console-mockup-fade-start:82%]"
    :active="active"
    :width="560"
    :mobile-width="560"
  >
    <ConfigProvider
      :now="NOW"
      class="flex flex-col gap-(--spacing-sm) py-(--spacing-xs)"
    >
      <ConsoleMockupShellItem :order="0">
        <span
          :data-focused="frame.focused || null"
          :class="FIELD_RING_CLASS"
        >
          <Input
            :model-value="frame.search"
            size="medium"
            :placeholder="t('consoleMockup.filterVariables')"
            :aria-label="t('consoleMockup.filterVariables')"
            class="w-full"
          >
            <template #leading>
              <i
                class="az az-search"
                aria-hidden="true"
              />
            </template>
          </Input>
        </span>
      </ConsoleMockupShellItem>

      <ConsoleMockupShellItem :order="1">
        <Card :padded="false">
          <DataTable
            :data="rows"
            :columns="COLUMNS"
            row-key="key"
            :bordered="false"
            :aria-label="t('consoleMockup.variables')"
          >
            <template #cell-key="{ row }">
              <div class="flex min-w-0 items-center gap-(--spacing-xs)">
                <i
                  class="az az-key shrink-0 text-body-lg text-(--text-muted)"
                  aria-hidden="true"
                />
                <span
                  class="min-w-0 truncate text-start"
                  dir="ltr"
                  >{{ row.key }}</span
                >
              </div>
            </template>
            <template #cell-value="{ row }">
              <TableCellLink
                :label="row.value"
                :copyable="!row.secret"
              />
            </template>
            <template #cell-lastModified="{ row }">
              <TableCellTime
                :value="row.lastModified"
                :author="row.author"
              />
            </template>
          </DataTable>
        </Card>
      </ConsoleMockupShellItem>
    </ConfigProvider>
  </MockupFragment>
</template>
