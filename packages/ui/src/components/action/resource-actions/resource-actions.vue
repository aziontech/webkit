<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import DropdownMenu from '../../navigation/dropdown-menu/dropdown-menu.vue'
  import DropdownMenuGroup from '../../navigation/dropdown-menu/dropdown-menu-group/dropdown-menu-group.vue'
  import DropdownMenuTrigger from '../../navigation/dropdown-menu/dropdown-menu-trigger/dropdown-menu-trigger.vue'
  import type {
    DropdownMenuItemData,
    DropdownMenuItemValue
  } from '../../navigation/dropdown-menu/injection-key'
  import DropdownMenuItems from '../../navigation/dropdown-menu/parts/dropdown-menu-items.vue'
  import Tooltip from '../../overlay/tooltip/tooltip.vue'
  import IconButton from '../icon-button/icon-button.vue'
  import { actionGroups } from './lib/action-groups'

  defineOptions({
    name: 'ResourceActions',
    inheritAttrs: false
  })

  export type ResourceActionsSize = 'small' | 'medium'

  export interface ResourceActionsProps {
    /** The actions, in order, or a list of groups a divider parts; an action with `severity: 'danger'` moves to its own last group. */
    items?: DropdownMenuItemData[] | DropdownMenuItemData[][]
    /** Address of the Events page filtered to the resource; adds View logs after the everyday actions. Empty leaves it out. */
    logsHref?: string
    /** Address of the Metrics page filtered to the resource; adds View metrics after View logs. Empty leaves it out. */
    metricsHref?: string
    /** The resource's name, for the button's accessible name (`Actions for shop.example.com`). */
    name?: string
    /** Accessible name and tooltip of the button, for a menu with no name beside it. Empty uses `name`, or the locale catalog (`Resource actions`). */
    label?: string
    /** Height of the button: small in a row, medium beside the actions of a page header. */
    size?: ResourceActionsSize
  }

  const props = withDefaults(defineProps<ResourceActionsProps>(), {
    items: () => [],
    logsHref: '',
    metricsHref: '',
    name: '',
    label: '',
    size: 'small'
  })

  const emit = defineEmits<{
    /** An action was picked; `value` is the value of the item, `logs` for View logs and `metrics` for View metrics. */
    select: [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
  }>()

  const attrs = useAttrs()
  const { t } = useTranslate({ resourceActions: en.resourceActions })

  const testId = computed(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'resource-actions'
  })

  const buttonLabel = computed(() => {
    if (props.label) return props.label
    if (props.name) return t('resourceActions.labelFor', { name: props.name })
    return t('resourceActions.label')
  })
  const tooltipOff = computed(() => !props.label && props.name !== '')

  const groups = computed(() =>
    actionGroups(
      props.items,
      [
        {
          value: 'logs',
          label: t('resourceActions.viewLogs'),
          icon: 'az az-real-time-events',
          href: props.logsHref
        },
        {
          value: 'metrics',
          label: t('resourceActions.viewMetrics'),
          icon: 'az az-real-time-metrics',
          href: props.metricsHref
        }
      ].filter((link) => link.href)
    )
  )
</script>

<template>
  <DropdownMenu
    v-if="groups.length"
    data-slot="resource-actions"
    v-bind="$attrs"
    :data-testid="testId"
    side="bottom"
    align="end"
    @select="(event, value) => emit('select', event, value)"
  >
    <DropdownMenuTrigger>
      <Tooltip
        :content="buttonLabel"
        :disabled="tooltipOff"
      >
        <IconButton
          icon="az az-ellipsis"
          variant="outline"
          :size="size"
          :aria-label="buttonLabel"
          :data-testid="`${testId}__trigger`"
        />
      </Tooltip>
    </DropdownMenuTrigger>
    <DropdownMenuGroup
      v-for="group in groups"
      :key="group.key"
      :label="group.label"
    >
      <DropdownMenuItems :items="group.items" />
    </DropdownMenuGroup>
  </DropdownMenu>
</template>
