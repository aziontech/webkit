<script setup lang="ts">
  import { computed } from 'vue'

  import Button from '../../components/action/button/button.vue'
  import IconButton from '../../components/action/icon-button/icon-button.vue'
  import ToggleGroup from '../../components/action/toggle-group/toggle-group.vue'
  import { useMockupFrames } from '../../components/content/console-mockup/composables/use-mockup-frames'
  import { SAMPLE_PEOPLE } from '../../components/content/console-mockup/lib/sample-values'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupFragment from '../../components/content/console-mockup/parts/mockup-fragment.vue'
  import DataTable from '../../components/data/data-table/data-table.vue'
  import EmptyState from '../../components/feedback/empty-state/empty-state.vue'
  import Input from '../../components/input/input/input.vue'
  import Textarea from '../../components/input/textarea/textarea.vue'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'SqlDatabaseQueryFragment' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; the query runs and its rows come back while it is, and clear after. */
    hovered?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { active: true, hover: false })

  const SQL = 'SELECT id, name, email\nFROM users\nLIMIT 3;'

  const VIEWS = computed(() => [
    { label: t('consoleMockup.table'), value: 'table' },
    { label: t('consoleMockup.json'), value: 'json' }
  ])

  const COLUMNS = [
    { accessorKey: 'id', header: 'id', principal: true },
    { accessorKey: 'name', header: 'name' },
    { accessorKey: 'email', header: 'email' }
  ]

  const ROWS = [
    { id: 1, name: SAMPLE_PEOPLE.jane, email: 'jane.doe@example.com' },
    { id: 2, name: SAMPLE_PEOPLE.john, email: 'john.smith@example.com' },
    { id: 3, name: SAMPLE_PEOPLE.alex, email: 'alex.morgan@example.com' }
  ]

  interface Frame {
    pressed: boolean
    running: boolean
    results: boolean
    forward: number
    back: number
  }

  const REST = { pressed: false, running: false, results: false }

  const FRAMES: Frame[] = [
    { ...REST, forward: 0, back: 0 },
    { ...REST, pressed: true, forward: 260, back: 240 },
    { ...REST, pressed: true, running: true, forward: 220, back: 0 },
    { ...REST, running: true, forward: 320, back: 0 },
    { ...REST, results: true, forward: 700, back: 360 }
  ]

  const { frame, goingBack } = useMockupFrames(FRAMES, {
    active: () => props.active,
    hovered: () => props.hovered
  })
  const pressed = computed(() => frame.value.pressed && !goingBack.value)
  const running = computed(() => frame.value.running && !goingBack.value)

  const RUN_BUTTON_RING_CLASS =
    'inline-flex rounded-(--shape-button) ring-(--ring-color) ring-offset-(--bg-surface) transition-shadow duration-fast-02 ease-productive-entrance ' +
    'data-pressed:ring-2 data-pressed:ring-offset-2 ' +
    'motion-reduce:transition-none'
</script>

<template>
  <MockupFragment
    class="[--console-mockup-fade-start:80%]"
    :active="active"
    :width="460"
    :mobile-width="420"
  >
    <div class="py-(--spacing-xs)">
      <div
        class="flex flex-col overflow-hidden rounded-(--shape-card) border border-(--border-default) bg-(--bg-surface)"
      >
        <ConsoleMockupShellItem :order="0">
          <div
            class="flex items-center gap-(--spacing-xs) border-b border-(--border-default) p-(--spacing-xs)"
          >
            <span
              :data-pressed="pressed || null"
              :class="RUN_BUTTON_RING_CLASS"
            >
              <Button
                :label="t('consoleMockup.runQuery')"
                variant="primary"
                size="medium"
                icon="az az-play"
                :loading="running"
              />
            </span>
            <span class="ms-auto flex items-center gap-(--spacing-xs)">
              <Button
                :label="t('consoleMockup.prettify')"
                variant="outline"
                size="medium"
                icon="az az-align-left"
                :disabled="running"
              />
              <Button
                :label="t('consoleMockup.templates')"
                variant="outline"
                size="medium"
                icon="az az-bolt"
                :disabled="running"
              />
            </span>
          </div>
        </ConsoleMockupShellItem>

        <ConsoleMockupShellItem :order="1">
          <Textarea
            :model-value="SQL"
            :disabled="running"
            resize="none"
            monospace
            class="w-full rounded-none! border-0!"
            :aria-label="t('consoleMockup.sqlEditor')"
            :placeholder="t('consoleMockup.sqlQueryPlaceholder')"
          />
        </ConsoleMockupShellItem>

        <ConsoleMockupShellItem :order="2">
          <div class="flex flex-col border-t border-(--border-default)">
            <div
              class="flex items-center gap-(--spacing-xs) border-b border-(--border-default) p-(--spacing-xs)"
            >
              <span class="shrink-0 text-heading-2xs text-(--text-default)">{{
                t('consoleMockup.results')
              }}</span>
              <span class="ms-(--spacing-sm) flex min-w-0 flex-1">
                <Input
                  model-value=""
                  size="medium"
                  :placeholder="t('consoleMockup.search')"
                  :aria-label="t('consoleMockup.searchResults')"
                  :disabled="!frame.results"
                >
                  <template #leading>
                    <i
                      class="az az-search"
                      aria-hidden="true"
                    />
                  </template>
                </Input>
              </span>
              <span class="ms-auto flex items-center gap-(--spacing-xs)">
                <ToggleGroup
                  model-value="table"
                  :options="VIEWS"
                  :aria-label="t('consoleMockup.resultView')"
                />
                <IconButton
                  icon="az az-refresh"
                  variant="outline"
                  size="medium"
                  :ariaLabel="t('consoleMockup.refreshResults')"
                  :loading="running"
                />
              </span>
            </div>

            <div class="h-48">
              <Transition
                mode="out-in"
                enter-from-class="opacity-0"
                enter-active-class="transition-opacity duration-moderate-02 ease-in-out motion-reduce:transition-none"
                leave-to-class="opacity-0"
                leave-active-class="transition-opacity duration-moderate-02 ease-in-out motion-reduce:transition-none"
              >
                <div
                  v-if="frame.results"
                  key="rows"
                >
                  <DataTable
                    :data="ROWS"
                    :columns="COLUMNS"
                    row-key="id"
                    :bordered="false"
                  />
                </div>
                <div
                  v-else
                  key="ready"
                  class="flex h-full items-center justify-center p-(--spacing-lg)"
                >
                  <EmptyState
                    :title="t('consoleMockup.emptyQueryTitle')"
                    :description="t('consoleMockup.emptyQueryDescription')"
                  />
                </div>
              </Transition>
            </div>
          </div>
        </ConsoleMockupShellItem>
      </div>
    </div>
  </MockupFragment>
</template>
