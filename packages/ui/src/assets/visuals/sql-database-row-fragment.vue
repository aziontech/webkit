<script setup lang="ts">
  import { computed } from 'vue'

  import Button from '../../components/action/button/button.vue'
  import IconButton from '../../components/action/icon-button/icon-button.vue'
  import ToggleGroup from '../../components/action/toggle-group/toggle-group.vue'
  import { useMockupFrames } from '../../components/content/console-mockup/composables/use-mockup-frames'
  import { SAMPLE_PEOPLE } from '../../components/content/console-mockup/lib/sample-values'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupFragment from '../../components/content/console-mockup/parts/mockup-fragment.vue'
  import DataGrid from '../../components/data/data-grid/data-grid.vue'
  import Input from '../../components/input/input/input.vue'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'SqlDatabaseRowFragment' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; a row is inserted while it is, and taken back out after. */
    hovered?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { active: true, hover: false })

  const VIEWS = computed(() => [
    { label: t('consoleMockup.data'), value: 'data' },
    { label: t('consoleMockup.definition'), value: 'definition' }
  ])

  const COLUMNS = ['id', 'name', 'email', 'created_at'].map((id) => ({
    id,
    header: id,
    width: id === 'id' ? 96 : 200
  }))

  const ROWS = [
    {
      id: '1',
      name: SAMPLE_PEOPLE.jane,
      email: 'jane.doe@example.com',
      created_at: '2026-07-21 08:15:00'
    },
    {
      id: '2',
      name: SAMPLE_PEOPLE.john,
      email: 'john.smith@example.com',
      created_at: '2026-07-21 08:15:01'
    },
    {
      id: '3',
      name: SAMPLE_PEOPLE.alex,
      email: 'alex.morgan@example.com',
      created_at: '2026-07-21 08:15:02'
    }
  ]

  const INSERTED = {
    id: '4',
    name: SAMPLE_PEOPLE.sam,
    email: 'sam.lee@example.com',
    created_at: '2026-07-21 08:15:03'
  }

  interface Frame {
    pressed: boolean
    inserted: boolean
    forward: number
    back: number
  }

  const FRAMES: Frame[] = [
    { pressed: false, inserted: false, forward: 0, back: 0 },
    { pressed: true, inserted: false, forward: 260, back: 300 },
    { pressed: true, inserted: true, forward: 380, back: 420 },
    { pressed: false, inserted: true, forward: 260, back: 200 }
  ]

  const { frame, goingBack } = useMockupFrames(FRAMES, {
    active: () => props.active,
    hovered: () => props.hovered
  })
  const pressed = computed(() => frame.value.pressed && !goingBack.value)
  const rows = computed(() => (frame.value.inserted ? [...ROWS, INSERTED] : ROWS))

  const INSERT_BUTTON_RING_CLASS =
    'inline-flex rounded-(--shape-button) ring-(--ring-color) ring-offset-(--bg-surface) transition-shadow duration-fast-02 ease-productive-entrance ' +
    'data-pressed:ring-2 data-pressed:ring-offset-2 ' +
    'motion-reduce:transition-none'

  const ROW_INSERT_CLASS =
    '[&_[role=row]]:transition-[opacity,translate] [&_[role=row]]:duration-moderate-02 [&_[role=row]]:ease-productive-entrance ' +
    '[&_[role=row]]:starting:-translate-y-1 [&_[role=row]]:starting:opacity-0 ' +
    'motion-reduce:[&_[role=row]]:transition-none'
</script>

<template>
  <MockupFragment
    class="[--console-mockup-fade-start:80%]"
    :active="active"
    :width="460"
    :mobile-width="420"
  >
    <div class="flex flex-col gap-(--spacing-sm) py-(--spacing-xs)">
      <ConsoleMockupShellItem :order="0">
        <div class="flex items-center justify-between gap-(--spacing-sm)">
          <span class="flex min-w-0 items-center gap-(--spacing-xs)">
            <i
              class="az az-table shrink-0 text-(--text-muted)"
              aria-hidden="true"
            />
            <span
              translate="no"
              class="truncate text-heading-2xs text-(--text-default)"
              >users</span
            >
          </span>
          <ToggleGroup
            model-value="data"
            :options="VIEWS"
            :aria-label="t('consoleMockup.tableView')"
          />
        </div>
      </ConsoleMockupShellItem>

      <ConsoleMockupShellItem :order="1">
        <DataGrid
          :model-value="rows"
          :columns="COLUMNS"
          selectable
          readonly
          :aria-label="t('consoleMockup.tableView')"
          :class="ROW_INSERT_CLASS"
        >
          <template #toolbar>
            <span class="flex min-w-0 flex-1">
              <Input
                model-value=""
                size="medium"
                :placeholder="t('consoleMockup.filterRowsPlaceholder')"
                :aria-label="t('consoleMockup.filterRows')"
              >
                <template #leading>
                  <i
                    class="az az-search"
                    aria-hidden="true"
                  />
                </template>
              </Input>
            </span>
            <IconButton
              icon="az az-refresh"
              variant="outline"
              size="medium"
              :ariaLabel="t('consoleMockup.refresh')"
            />
            <span
              :data-pressed="pressed || null"
              :class="INSERT_BUTTON_RING_CLASS"
            >
              <Button
                :label="t('consoleMockup.insert')"
                variant="primary"
                size="medium"
                icon="az az-plus"
              />
            </span>
          </template>
        </DataGrid>
      </ConsoleMockupShellItem>
    </div>
  </MockupFragment>
</template>
