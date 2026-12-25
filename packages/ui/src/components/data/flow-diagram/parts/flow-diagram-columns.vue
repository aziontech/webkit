<script setup lang="ts">
  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import IconButton from '../../../action/icon-button/icon-button.vue'
  import StatusIndicator from '../../../feedback/status-indicator/status-indicator.vue'
  import RegistrationFrame from '../../../layout/registration-frame/registration-frame.vue'
  import { useFlowDiagramMapContext } from '../composables/use-flow-diagram-map-context'
  import type { MapFrame, MapItem } from '../lib/map-tree'
  import { TYPE_ICONS } from '../lib/type-icons'
  import FlowDiagramCard from './flow-diagram-card.vue'
  import FlowDiagramColumns from './flow-diagram-columns.vue'

  defineOptions({ name: 'FlowDiagramColumns' })

  withDefaults(
    defineProps<{
      /** Entries of each column, in reading order. */
      columns: MapItem[][]
      /** Depth of the frame the columns sit in; 0 is the map itself. */
      depth?: number
    }>(),
    { depth: 0 }
  )

  const { t } = useTranslate({ flowDiagram: en.flowDiagram })
  const map = useFlowDiagramMapContext()

  const GroupActions = (props: { group: MapFrame['group'] }): unknown =>
    map.renderGroupActions()?.(props.group)

  const iconOf = ({ group }: MapFrame): string | undefined =>
    group.icon || (group.type && TYPE_ICONS[group.type])

  const COLUMNS_CLASS =
    'flex w-full flex-col gap-(--spacing-sm) group-data-[row]/flow-diagram:w-max group-data-[row]/flow-diagram:flex-row ' +
    'group-data-[row]/flow-diagram:items-stretch group-data-[row]/flow-diagram:gap-(--spacing-xl) ' +
    'group-data-[uniform]/flow-diagram:group-data-[stacked]/flow-diagram:data-[root]:grid group-data-[uniform]/flow-diagram:data-[root]:auto-rows-fr ' +
    'group-data-[row]/flow-diagram:data-[root]:gap-(--spacing-2xl) group-data-[row]/flow-diagram:group-data-[labelled]/flow-diagram:gap-(--spacing-2xl)'

  const COLUMN_CLASS =
    'flex min-w-0 flex-col justify-center gap-(--spacing-sm) group-data-[align=start]/flow-diagram:data-[root]:justify-start ' +
    'group-data-[row]/flow-diagram:data-[root]:gap-(--spacing-lg)'

  const FRAME_CLASS =
    'flex flex-col gap-(--spacing-sm) rounded-(--shape-flat) border border-solid border-(--border-default) p-(--spacing-sm) ' +
    'group-data-[row]/flow-diagram:data-[root]:p-(--spacing-md) ' +
    'group-data-[row]/flow-diagram:not-data-[state=open]:w-(--size-48) data-[dashed]:border-dashed ' +
    'data-[type=azion]:border-dotted data-[type=azion]:border-(--primary)/80'

  const LANE_CLASS = 'hidden h-(--size-2) w-full group-data-[row]/flow-diagram:block'

  const GROUP_BOX_CLASS = 'group-data-[row]/flow-diagram:data-[state=closed]:w-max'

  const GROUP_TARGETS_CLASS =
    'relative z-1 text-body-xs text-(--text-muted) group-data-[row]/flow-diagram:sr-only'
</script>

<template>
  <div
    :data-root="depth === 0 || null"
    :class="COLUMNS_CLASS"
  >
    <div
      v-for="(column, index) in columns"
      :key="index"
      :data-root="depth === 0 || null"
      :class="COLUMN_CLASS"
    >
      <template
        v-for="item in column"
        :key="item.id"
      >
        <span
          v-if="item.kind === 'lane'"
          :data-map-id="item.id"
          aria-hidden="true"
          :class="LANE_CLASS"
        />
        <FlowDiagramCard
          v-else-if="item.kind === 'node'"
          :node="item.node"
          :azion="item.azion"
        />
        <RegistrationFrame
          v-else
          borders="none"
          :marks="depth === 0 ? 'all' : 'none'"
          :data-map-id="item.id"
          data-slot="flow-diagram-frame"
          :data-state="item.open ? 'open' : 'closed'"
          :data-testid="`${map.testId.value}__frame`"
          :class="GROUP_BOX_CLASS"
        >
          <section
            role="group"
            :aria-label="item.group.title"
            :data-root="depth === 0 || null"
            :data-type="item.group.type"
            :data-dashed="item.group.dashed || null"
            :data-state="item.open ? 'open' : 'closed'"
            :class="FRAME_CLASS"
          >
            <span
              :data-faded="map.isFaded(item.id) || null"
              class="relative z-1 flex min-w-0 items-center gap-(--spacing-xs) data-[faded]:[&_i]:opacity-50"
            >
              <i
                v-if="iconOf(item)"
                :class="iconOf(item)"
                :data-azion="iconOf(item) === TYPE_ICONS.azion || null"
                class="shrink-0 text-label-md leading-none text-(--text-muted) data-[azion]:text-(--primary)"
                aria-hidden="true"
              />
              <bdi class="min-w-0 flex-1 text-label-sm wrap-break-word text-(--text-muted)">{{
                item.group.title
              }}</bdi>
              <GroupActions
                v-if="map.renderGroupActions()"
                :group="item.group"
              />
              <IconButton
                v-if="map.showControls.value"
                :icon="item.open ? 'az az-chevron-down' : 'az az-chevron-right'"
                variant="ghost"
                size="medium"
                :aria-label="
                  t(item.open ? 'flowDiagram.hide' : 'flowDiagram.show', {
                    title: item.group.title
                  })
                "
                :aria-expanded="item.open"
                @click="map.toggle(item.id)"
              />
            </span>
            <span
              v-if="map.targetsOf(item.id)"
              :class="GROUP_TARGETS_CLASS"
              >{{ map.targetsOf(item.id) }}</span
            >
            <FlowDiagramColumns
              v-if="item.open"
              :columns="item.columns"
              :depth="depth + 1"
            />
            <span
              v-else
              class="relative z-1 flex flex-wrap items-center gap-(--spacing-xs) text-body-xs text-(--text-muted)"
            >
              <bdi>{{ t('flowDiagram.resources', { count: item.total }) }}</bdi>
              <StatusIndicator
                v-if="item.status"
                :label="item.status"
                :severity="item.severity ?? 'neutral'"
              />
            </span>
          </section>
        </RegistrationFrame>
      </template>
    </div>
  </div>
</template>
