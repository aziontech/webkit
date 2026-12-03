<script setup lang="ts">
  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import IconButton from '../../../action/icon-button/icon-button.vue'
  import Tag from '../../../content/tag/tag.vue'
  import RegistrationFrame from '../../../layout/registration-frame/registration-frame.vue'
  import { useArchitectureMapContext } from '../composables/use-architecture-map-context'
  import type { MapFrame, MapItem } from '../lib/map-tree'
  import { TYPE_ICONS } from '../lib/type-icons'
  import ArchitectureMapColumns from './architecture-map-columns.vue'
  import ArchitectureMapNode from './architecture-map-node.vue'

  defineOptions({ name: 'ArchitectureMapColumns' })

  withDefaults(
    defineProps<{
      /** Entries of each column, in reading order. */
      columns: MapItem[][]
      /** Depth of the frame the columns sit in; 0 is the map itself. */
      depth?: number
    }>(),
    { depth: 0 }
  )

  const { t } = useTranslate({ architectureMap: en.architectureMap })
  const map = useArchitectureMapContext()

  const GroupActions = (props: { group: MapFrame['group'] }): unknown =>
    map.renderActions()?.(props.group)

  const iconOf = ({ group }: MapFrame): string | undefined =>
    group.icon || (group.type && TYPE_ICONS[group.type])

  const COLUMNS_CLASS =
    'flex w-full flex-col gap-(--spacing-sm) @xl/architecture-map:group-data-[layout=auto]/architecture-map:w-max ' +
    'group-data-[layout=graph]/architecture-map:w-max @xl/architecture-map:group-data-[layout=auto]/architecture-map:flex-row ' +
    'group-data-[layout=graph]/architecture-map:flex-row @xl/architecture-map:group-data-[layout=auto]/architecture-map:items-stretch ' +
    'group-data-[layout=graph]/architecture-map:items-stretch @xl/architecture-map:group-data-[layout=auto]/architecture-map:gap-(--spacing-xl) ' +
    'group-data-[layout=graph]/architecture-map:gap-(--spacing-xl) ' +
    '@xl/architecture-map:group-data-[layout=auto]/architecture-map:data-[root]:gap-(--spacing-2xl) ' +
    'group-data-[layout=graph]/architecture-map:data-[root]:gap-(--spacing-2xl)'

  const COLUMN_CLASS =
    'flex min-w-0 flex-col justify-center gap-(--spacing-sm) ' +
    '@xl/architecture-map:group-data-[layout=auto]/architecture-map:data-[root]:gap-(--spacing-lg) ' +
    'group-data-[layout=graph]/architecture-map:data-[root]:gap-(--spacing-lg)'

  const FRAME_CLASS =
    'flex flex-col gap-(--spacing-sm) rounded-(--shape-flat) border border-solid border-(--border-default) p-(--spacing-sm) ' +
    '@xl/architecture-map:group-data-[layout=auto]/architecture-map:data-[root]:p-(--spacing-md) ' +
    'group-data-[layout=graph]/architecture-map:data-[root]:p-(--spacing-md) ' +
    '@xl/architecture-map:group-data-[layout=auto]/architecture-map:not-data-[state=open]:w-(--size-48) ' +
    'group-data-[layout=graph]/architecture-map:not-data-[state=open]:w-(--size-48) data-[type=azion]:bg-(--secondary-mask) ' +
    'data-[dashed]:border-dashed'

  const LANE_CLASS =
    'hidden h-(--size-2) w-full @xl/architecture-map:group-data-[layout=auto]/architecture-map:block ' +
    'group-data-[layout=graph]/architecture-map:block'

  const GROUP_BOX_CLASS =
    '@xl/architecture-map:group-data-[layout=auto]/architecture-map:data-[state=closed]:w-max ' +
    'group-data-[layout=graph]/architecture-map:data-[state=closed]:w-max'

  const GROUP_TARGETS_CLASS =
    'relative z-1 text-body-xs text-(--text-muted) @xl/architecture-map:group-data-[layout=auto]/architecture-map:sr-only ' +
    'group-data-[layout=graph]/architecture-map:sr-only'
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
        <ArchitectureMapNode
          v-else-if="item.kind === 'node'"
          :node="item.node"
          :azion="item.azion"
        />
        <RegistrationFrame
          v-else
          borders="none"
          :marks="depth === 0 ? 'all' : 'none'"
          :data-map-id="item.id"
          data-slot="architecture-map-group"
          :data-state="item.open ? 'open' : 'closed'"
          :data-testid="`${map.testId.value}__group`"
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
              class="relative z-1 flex min-w-0 items-center gap-(--spacing-xs) data-[faded]:opacity-50"
            >
              <i
                v-if="iconOf(item)"
                :class="iconOf(item)"
                class="shrink-0 text-label-md leading-none text-(--text-muted)"
                aria-hidden="true"
              />
              <bdi class="min-w-0 flex-1 text-label-sm wrap-break-word text-(--text-muted)">{{
                item.group.title
              }}</bdi>
              <GroupActions
                v-if="map.renderActions()"
                :group="item.group"
              />
              <IconButton
                v-if="map.showControls.value"
                :icon="item.open ? 'az az-chevron-down' : 'az az-chevron-right'"
                variant="ghost"
                size="medium"
                :aria-label="
                  t(item.open ? 'architectureMap.hide' : 'architectureMap.show', {
                    title: item.group.title
                  })
                "
                :aria-expanded="item.open"
                @click="map.toggle(item.group)"
              />
            </span>
            <span
              v-if="map.targetsOf(item.id)"
              :class="GROUP_TARGETS_CLASS"
              >{{ map.targetsOf(item.id) }}</span
            >
            <ArchitectureMapColumns
              v-if="item.open"
              :columns="item.columns"
              :depth="depth + 1"
            />
            <span
              v-else
              class="relative z-1 flex flex-wrap items-center gap-(--spacing-xs) text-body-xs text-(--text-muted)"
            >
              <bdi>{{ t('architectureMap.resources', { count: item.total }) }}</bdi>
              <Tag
                v-if="item.status"
                :label="item.status"
                :severity="item.severity ?? 'neutral'"
                size="small"
              />
            </span>
          </section>
        </RegistrationFrame>
      </template>
    </div>
  </div>
</template>
