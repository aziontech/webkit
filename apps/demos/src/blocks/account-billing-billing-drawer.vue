<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import Kbd from '@aziontech/ui/kbd'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, nextTick, ref, watch } from 'vue'

  import { BILLING_COPY, type BillingCopy } from './account-billing.billing-copy'

  export interface BillingDrawerProps {
    /** The task, as the drawer title and the form name. */
    title: string
    /** One sentence under the title. */
    description: string
    /** The submit button label. */
    submitLabel: string
    /** The save is in flight; the fields lock and the submit spins. */
    submitting: boolean
    /** Why the save failed; shown in a danger alert over the fields. */
    error: string
    /** The alert title when the save failed. */
    errorTitle: string
    /** The form state the leave guard compares. */
    state: () => unknown
    /** Puts the form back to the state it opened with. */
    restore: (baseline: unknown) => void
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<BillingCopy>
  }

  const props = withDefaults(defineProps<BillingDrawerProps>(), { labels: () => ({}) })

  const emit = defineEmits<{
    submit: [event: Event]
  }>()

  const open = defineModel<boolean>('open', { required: true })

  defineSlots<{
    default(): unknown
  }>()

  const copy = computed<BillingCopy>(() => ({ ...BILLING_COPY, ...props.labels }))

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const formEl = ref<HTMLFormElement | null>(null)

  const leaveGuard = useLeaveGuard(() => props.state(), {
    enabled: () => open.value && !props.submitting,
    onDiscard: (baseline) => props.restore(baseline)
  })

  const requestOpen = async (next: boolean) => {
    if (next) open.value = true
    else if (await leaveGuard.confirmLeave()) open.value = false
  }

  watch(open, (now) => {
    if (now) nextTick(() => leaveGuard.commit())
  })

  const onSubmit = (event: Event) => {
    if (!props.submitting) emit('submit', event)
  }

  useShortcuts({
    keys: 'meta+enter',
    label: () => props.submitLabel,
    group: () => copy.value.drawerShortcutGroup,
    element: formEl,
    when: () => open.value && !props.submitting,
    handler: () => formEl.value?.requestSubmit()
  })
</script>

<template>
  <Drawer
    :open="open"
    size="large"
    side="end"
    @update:open="requestOpen"
  >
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
          <Alert
            v-if="error"
            class="mb-(--spacing-lg)"
            severity="danger"
            :title="errorTitle"
            :label="error"
          />
          <fieldset
            class="m-0 flex min-w-0 flex-col border-0 p-0"
            :disabled="submitting"
          >
            <legend class="sr-only">{{ title }}</legend>
            <slot />
          </fieldset>
        </PanelBody>

        <PanelFooter>
          <Button
            :label="copy.cancel"
            variant="outline"
            size="medium"
            type="button"
            :disabled="submitting"
            @click="requestOpen(false)"
          />
          <Button
            variant="primary"
            size="medium"
            type="submit"
            :loading="submitting"
            :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
          >
            {{ submitLabel }}
            <Kbd
              meta
              key-name="enter"
              size="small"
              aria-hidden="true"
            />
          </Button>
        </PanelFooter>
      </form>
    </DrawerContent>
  </Drawer>
  <ConfirmDialog
    v-bind="leaveGuard.dialogProps.value"
    data-testid="unsaved-changes-dialog"
  >
    <template #actions>
      <Button
        :label="leaveGuard.labels.value.keepEditing"
        variant="ghost"
        size="medium"
        data-autofocus
        @click="leaveGuard.keepEditing"
      />
      <Button
        :label="leaveGuard.labels.value.discard"
        variant="danger"
        size="medium"
        @click="leaveGuard.discardAndLeave"
      />
    </template>
  </ConfirmDialog>
</template>
