<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import { useShortcuts } from '@aziontech/ui/use-shortcuts'
  import { focusFirstInvalid } from '@aziontech/ui/utils/focus-invalid'
  import { computed, ref } from 'vue'

  import { DRAWER_COPY, type DrawerCopy } from './create-drawer.drawer-copy'
  import SubmitButton from './create-drawer-submit-button.vue'

  export interface FormDrawerProps {
    /** Whether the drawer is open. */
    open: boolean
    /** Drawer title, form name and fieldset legend. */
    title: string
    /** Muted line under the title. */
    description?: string
    /** Footer button label; empty reads Add, or Save when `mode` is edit, so it never repeats the trigger's name. */
    submitLabel?: string
    /** Whether the drawer adds a new item or edits one; picks the default footer label. */
    mode?: 'create' | 'edit'
    /** Name of the Cmd+Enter shortcut in the shortcut list. */
    shortcutLabel: string
    /** The save is in flight: the fieldset locks and the button spins. */
    busy?: boolean
    /** Drawer size: large over a page, medium over another drawer. */
    size?: 'medium' | 'large'
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<DrawerCopy>
    /** Why the form has nothing to submit yet, such as its record still loading; set, submit is off. */
    submitDisabledReason?: string
  }

  const props = withDefaults(defineProps<FormDrawerProps>(), {
    description: '',
    submitLabel: '',
    mode: 'create',
    busy: false,
    size: 'large',
    labels: () => ({}),
    submitDisabledReason: ''
  })

  const emit = defineEmits<{
    'update:open': [value: boolean]
    submit: [event: Event]
  }>()

  defineSlots<{
    /** The trigger, wrapped in DrawerTrigger by the caller when the drawer opens itself. */
    trigger(): unknown
    /** The sections of the form. */
    default(): unknown
    /** Content between the body and the footer, such as a save error. */
    alert(): unknown
  }>()

  const copy = computed<DrawerCopy>(() => ({ ...DRAWER_COPY, ...props.labels }))

  const FIELDS_CLASS = 'flex min-w-0 flex-col'

  const formEl = ref<HTMLFormElement | null>(null)

  const onSubmit = (event: Event) => {
    if (props.submitDisabledReason) return
    emit('submit', event)
    focusFirstInvalid(formEl.value)
  }

  useShortcuts({
    keys: 'meta+enter',
    label: () => props.shortcutLabel,
    group: () => copy.value.shortcutGroup,
    element: formEl,
    when: () => props.open && !props.busy && !props.submitDisabledReason,
    handler: () => formEl.value?.requestSubmit()
  })
</script>

<template>
  <Drawer
    :open="open"
    :size="size"
    side="end"
    @update:open="(value: boolean) => emit('update:open', value)"
  >
    <slot name="trigger" />
    <DrawerContent>
      <form
        ref="formEl"
        class="flex min-h-0 flex-1 flex-col"
        :aria-label="title"
        novalidate
        @submit.prevent="onSubmit"
      >
        <PanelHeader class="w-full">
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
            <DrawerTitle>{{ title }}</DrawerTitle>
            <p class="text-body-sm text-(--text-muted)">{{ description }}</p>
          </div>
        </PanelHeader>

        <PanelBody>
          <fieldset
            class="m-0 min-w-0 border-0 p-0"
            :disabled="busy"
          >
            <legend class="sr-only">{{ title }}</legend>
            <div :class="FIELDS_CLASS">
              <slot />
            </div>
          </fieldset>
        </PanelBody>

        <slot name="alert" />

        <PanelFooter>
          <Button
            type="button"
            :label="copy.cancel"
            variant="outline"
            size="medium"
            :disabled="busy"
            @click="emit('update:open', false)"
          />
          <SubmitButton
            :loading="busy"
            :disabled-reason="submitDisabledReason"
            >{{ submitLabel || (mode === 'edit' ? copy.save : copy.add) }}</SubmitButton
          >
        </PanelFooter>
      </form>
    </DrawerContent>
  </Drawer>
</template>
