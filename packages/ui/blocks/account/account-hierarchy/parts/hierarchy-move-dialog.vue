<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DialogContent from '@aziontech/ui/dialog-content'
  import DialogDescription from '@aziontech/ui/dialog-description'
  import Dialog from '@aziontech/ui/dialog-root'
  import DialogTitle from '@aziontech/ui/dialog-title'
  import Field from '@aziontech/ui/field'
  import Kbd from '@aziontech/ui/kbd'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import Select from '@aziontech/ui/select'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, ref } from 'vue'

  import type {
    AccountHierarchyResource,
    AccountHierarchyResourceType
  } from '../account-hierarchy.vue'
  import { HIERARCHY_COPY, type HierarchyCopy } from '../hierarchy-copy'
  import { typeLabel } from '../hierarchy-model'

  export interface HierarchyMoveDialogProps {
    /** The resources being moved. */
    moving: AccountHierarchyResource[]
    /** Where they can go: organizations and groups outside them. */
    destinationOptions: { value: string; label: string; type: AccountHierarchyResourceType }[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<HierarchyCopy>
  }

  const props = withDefaults(defineProps<HierarchyMoveDialogProps>(), {
    labels: () => ({})
  })

  const moveOpen = defineModel<boolean>('open', { required: true })
  const destination = defineModel<string>('destination', { required: true })
  const destinationError = defineModel<string>('error', { required: true })

  const emit = defineEmits<{
    confirm: [event: Event]
  }>()

  const copy = computed<HierarchyCopy>(() => ({ ...HIERARCHY_COPY, ...props.labels }))

  const confirmMove = (event: Event) => emit('confirm', event)

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const formEl = ref<HTMLFormElement | null>(null)

  useShortcuts({
    keys: 'meta+enter',
    label: copy.value.move,
    group: copy.value.shortcutGroup,
    element: formEl,
    when: () => moveOpen.value,
    handler: () => formEl.value?.requestSubmit()
  })
</script>

<template>
  <Dialog
    v-model:open="moveOpen"
    size="medium"
  >
    <DialogContent>
      <PanelHeader class="w-full">
        <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
          <DialogTitle>{{
            moving.length === 1
              ? copy.moveTitle(moving[0]?.name ?? '')
              : copy.moveManyTitle(moving.length)
          }}</DialogTitle>
          <DialogDescription>
            {{ copy.moveDescription }}
          </DialogDescription>
        </div>
      </PanelHeader>
      <PanelBody>
        <form
          ref="formEl"
          class="flex flex-col gap-(--spacing-md)"
          novalidate
          @submit.prevent="confirmMove"
        >
          <Field :invalid="!!destinationError">
            <Field.Label>{{ copy.newParent }}</Field.Label>
            <Select
              v-model="destination"
              size="large"
              :placeholder="copy.newParentPlaceholder"
              @update:model-value="destinationError = ''"
            >
              <Select.Trigger />
              <Select.Content>
                <Select.Item
                  v-for="option in destinationOptions"
                  :key="option.value"
                  :value="option.value"
                  >{{ option.label }} · {{ typeLabel(copy, option.type) }}</Select.Item
                >
              </Select.Content>
            </Select>
            <Field.Description>{{ copy.newParentHint }}</Field.Description>
            <Field.Error v-if="destinationError">{{ destinationError }}</Field.Error>
          </Field>
        </form>
      </PanelBody>
      <PanelFooter>
        <div class="flex w-full justify-end gap-(--spacing-xs)">
          <Button
            :label="copy.cancel"
            variant="outline"
            size="medium"
            @click="moveOpen = false"
          />
          <Button
            variant="primary"
            size="medium"
            :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
            @click="confirmMove"
          >
            {{ copy.move }}
            <Kbd
              meta
              key-name="enter"
              size="small"
              aria-hidden="true"
            />
          </Button>
        </div>
      </PanelFooter>
    </DialogContent>
  </Dialog>
</template>
