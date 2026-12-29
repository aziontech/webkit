<script setup lang="ts">
  import { computed } from 'vue'

  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import IconButton from '../../../action/icon-button/icon-button.vue'
  import PanelHeader from '../../../overlay/panel/panel-header.vue'
  import Tooltip from '../../../overlay/tooltip/tooltip.vue'
  import type { DockedPanelSide } from '../injection-key'

  defineOptions({ name: 'DockedPanelHeader' })

  interface Props {
    /** Heading of the panel, named in each control. */
    title: string
    /** Whether the panel is docked in a layout; false leaves only the full screen control. */
    docked: boolean
    /** Whether there is room around the panel, so full screen changes something. */
    expandable: boolean
    /** Test id of the panel. */
    panelTestId: string
  }

  interface Control {
    id: string
    icon: string
    label: string
    selected?: boolean
    press: () => void
  }

  const props = defineProps<Props>()

  const emit = defineEmits<{
    /** The close control was pressed. */
    close: []
  }>()

  const pinned = defineModel<boolean>('pinned', { required: true })
  const side = defineModel<DockedPanelSide>('side', { required: true })
  const fullScreen = defineModel<boolean>('fullScreen', { required: true })

  defineSlots<{
    /** The heading. */
    default(): unknown
    /** The content's own controls. */
    actions(): unknown
  }>()

  const { t } = useTranslate({ dockedPanel: en.dockedPanel })

  const controls = computed<Control[]>(() => {
    const { title } = props
    const atEnd = side.value === 'end'
    const placement: Control[] = [
      {
        id: 'side',
        icon: atEnd ? 'az az-panel-bottom' : 'az az-panel-right',
        label: t(atEnd ? 'dockedPanel.moveToBottom' : 'dockedPanel.moveToSide', { title }),
        press: () => (side.value = atEnd ? 'bottom' : 'end')
      },
      {
        id: 'pin',
        icon: 'az az-pin',
        label: t(pinned.value ? 'dockedPanel.unpin' : 'dockedPanel.pin', { title }),
        selected: pinned.value,
        press: () => (pinned.value = !pinned.value)
      }
    ]
    const expand: Control = {
      id: 'full-screen',
      icon: fullScreen.value ? 'az az-minimize' : 'az az-maximize',
      label: fullScreen.value
        ? t('dockedPanel.exitFullScreen')
        : t('dockedPanel.fullScreen', { title }),
      press: () => (fullScreen.value = !fullScreen.value)
    }
    return [
      ...(props.docked && !fullScreen.value ? placement : []),
      ...(props.expandable ? [expand] : []),
      ...(props.docked
        ? [
            {
              id: 'close',
              icon: 'az az-x',
              label: t('dockedPanel.close', { title }),
              press: () => emit('close')
            }
          ]
        : [])
    ]
  })
</script>

<template>
  <PanelHeader
    :data-testid="`${panelTestId}__header`"
    class="w-full"
  >
    <div class="flex min-w-0 flex-1 items-center gap-(--spacing-xs)">
      <slot />
    </div>
    <div class="flex shrink-0 items-center gap-(--spacing-2xs) pointer-coarse:gap-(--spacing-sm)">
      <slot name="actions" />
      <Tooltip
        v-for="control in controls"
        :key="control.id"
        :content="control.label"
        side="bottom"
      >
        <IconButton
          :icon="control.icon"
          :aria-label="control.label"
          :variant="control.selected ? 'outline' : 'ghost'"
          size="medium"
          :data-testid="`${panelTestId}__${control.id}`"
          @click="control.press"
        />
      </Tooltip>
    </div>
  </PanelHeader>
</template>
