<script setup lang="ts" generic="T extends object">
  import Alert from '@aziontech/ui/alert'
  import { computed, nextTick, reactive, ref, watch } from 'vue'

  import { DRAWER_COPY, type DrawerCopy } from './create-drawer.drawer-copy'
  import { useDrawerGuard } from './create-drawer.use-drawer-guard'
  import FormDrawer from './create-drawer-form-drawer.vue'
  import UnsavedChangesDialog from './create-drawer-unsaved-changes-dialog.vue'

  export interface NestedFormDrawerProps<V> {
    /** Drawer title, form name and the Cmd+Enter shortcut name. */
    title: string
    /** Muted line under the title: what the item is and that it comes back selected. */
    description?: string
    /** Footer button label; empty reads Add. */
    submitLabel?: string
    /** The values the form opens with; copied on every open, never mutated. */
    defaultValues: V
    /** The save is in flight: the fieldset locks and the button spins; a clean end closes the drawer. */
    saving?: boolean
    /** Why the save failed; set when the request ends, the drawer stays open with the values and Try again. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<DrawerCopy>
  }

  const props = withDefaults(defineProps<NestedFormDrawerProps<T>>(), {
    description: '',
    submitLabel: '',
    saving: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** The footer button or Try again: validate the values, then save them; with no `saving`, close the drawer yourself. */
    submit: [event: Event, values: T]
  }>()

  defineSlots<{
    /** The fields, bound to the drawer's own copy of the values. */
    default(props: { values: T }): unknown
  }>()

  const open = defineModel<boolean>('open', { default: false })

  const copy = computed<DrawerCopy>(() => ({ ...DRAWER_COPY, ...props.labels }))

  const clone = (source: T): T => JSON.parse(JSON.stringify(source)) as T
  const values = reactive(clone(props.defaultValues)) as T
  const slotProps = { values }
  const saveFailed = ref(false)

  const { guard, onOpenChange } = useDrawerGuard({
    open,
    busy: () => props.saving,
    source: () => values,
    onDiscard: (baseline) => Object.assign(values, baseline)
  })

  watch(open, (now) => {
    if (!now) return
    Object.assign(values, clone(props.defaultValues))
    saveFailed.value = false
    nextTick(() => guard.commit())
  })

  watch(
    () => props.saving,
    (now, before) => {
      if (!before || now) return
      saveFailed.value = !!props.error
      if (!props.error) open.value = false
    }
  )

  const submit = (event: Event) => {
    if (!props.saving) emit('submit', event, clone(values))
  }
</script>

<template>
  <FormDrawer
    data-block="create/create-drawer"
    :open="open"
    :title="title"
    :description="description"
    :submit-label="submitLabel"
    :shortcut-label="title"
    :labels="labels"
    :busy="saving"
    size="medium"
    @update:open="onOpenChange"
    @submit="submit"
  >
    <slot :values="slotProps.values" />
    <template #alert>
      <div
        v-if="saveFailed && error"
        class="px-(--spacing-lg) pb-(--spacing-sm)"
        data-testid="nested-form-drawer__save-error"
      >
        <Alert
          severity="danger"
          :label="error"
          :action-label="copy.retry"
          @action="submit"
        />
      </div>
    </template>
  </FormDrawer>
  <UnsavedChangesDialog
    data-block="create/create-drawer"
    :guard="guard"
    data-testid="nested-unsaved-changes-dialog"
  />
</template>
