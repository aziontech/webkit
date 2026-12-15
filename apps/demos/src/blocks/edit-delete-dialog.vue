<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import Link from '@aziontech/ui/link'
  import { toast } from '@aziontech/ui/toast'
  import { computed, watch } from 'vue'

  import { DELETE_DIALOG_COPY, type DeleteDialogCopy } from './edit-delete-dialog.delete-dialog-copy'
  import { sampleResourceName } from './edit-delete-dialog.sample'

  export interface DeleteDialogProps {
    /** The name of the resource to delete; the user types it to confirm. Left out, the sample renders. */
    name?: string
    /** The delete request is in flight: the dialog locks and Delete spins; when it ends with no error the dialog closes. */
    loading?: boolean
    /** Why the delete was refused, shown in a danger alert in place of the warning; the dialog stays open. */
    error?: string
    /** Whether the dialog starts open when open is not bound. */
    defaultOpen?: boolean
    /** What still uses the resource when the delete is refused; set, the alert links there and Delete stays disabled until it is free. */
    usedBy?: DeleteDialogUsage
    /** Raises the success toast when the delete lands; pass false when the page raises its own. */
    notify?: boolean
    /** What is deleted, as it reads mid-sentence, acronyms kept, e.g. WAF rule; the title and Delete read Delete and the noun. Left out, the catalog noun. */
    noun?: string
    /** The sentence that says what is lost with it; left out, the catalog sentence names the noun. */
    consequence?: string
    /** Where the Help Center explains the delete; left out, the link sentence is not shown. */
    docsHref?: string
    /** Copy that replaces the English defaults, key by key; docs marks the Help Center link with {link}. */
    labels?: DeleteDialogLabels
  }

  /** The dialog's own copy; any key replaces the English default. */
  export type DeleteDialogLabels = Partial<DeleteDialogCopy>

  /** A place that still uses the resource. */
  export interface DeleteDialogUsage {
    /** The link text, e.g. View workloads. */
    label: string
    /** Where the users of the resource are listed. */
    href: string
  }

  const props = withDefaults(defineProps<DeleteDialogProps>(), {
    name: '',
    loading: false,
    error: '',
    defaultOpen: false,
    usedBy: undefined,
    notify: true,
    noun: '',
    consequence: '',
    docsHref: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    delete: [event: Event, name: string]
  }>()

  const open = defineModel<boolean>('open', { default: false })
  if (props.defaultOpen) open.value = true

  defineSlots<{
    /** The control that opens the dialog; a danger Delete button naming the noun when left out. */
    trigger?(): unknown
  }>()

  const copy = computed<DeleteDialogCopy>(() => ({ ...DELETE_DIALOG_COPY, ...props.labels }))
  const name = computed(() => props.name || sampleResourceName)
  const deleting = computed(() => props.loading)
  const deleteError = computed(() => props.error)
  const inUse = computed(() => Boolean(props.error && props.usedBy))
  const noun = computed(() => props.noun || copy.value.noun)
  const action = computed(() => copy.value.action(noun.value))
  const lost = computed(() => props.consequence || copy.value.consequence(noun.value))
  const docs = computed(() => {
    const [before = '', after = ''] = copy.value.docs.split('{link}')
    return { before, after }
  })

  watch(
    () => props.loading,
    (now, before) => {
      if (!before || now || props.error || !open.value) return
      open.value = false
      if (!props.notify) return
      toast.success(copy.value.deletedToast(name.value), { id: 'delete-resource-result' })
    }
  )

  const confirm = (event: Event) => {
    if (deleting.value) return
    emit('delete', event, name.value)
  }
</script>

<template>
  <ConfirmDialog
    data-block="edit/edit-delete-dialog"
    v-model:open="open"
    :title="action"
    :confirm-label="action"
    :cancel-label="copy.cancelLabel"
    :loading="deleting"
    :disabled="inUse"
    :confirmation-phrase="inUse ? '' : name"
    @confirm="confirm"
  >
    <template #trigger>
      <slot name="trigger">
        <Button
          :label="action"
          variant="danger"
          size="medium"
        />
      </slot>
    </template>
    <div class="flex flex-col gap-(--spacing-md)">
      <Alert
        v-if="deleteError"
        key="delete-error"
        severity="danger"
        :label="deleteError"
      >
        <template
          v-if="usedBy"
          #actions
        >
          <Button
            :label="usedBy.label"
            :href="usedBy.href"
            variant="outline"
            size="small"
          />
        </template>
      </Alert>
      <Alert
        v-else
        key="delete-warning"
        severity="warning"
        :label="copy.warning"
      />
      <p class="m-0 text-body-sm text-(--text-muted)">
        {{ lost }}
        <template v-if="docsHref">
          {{ docs.before
          }}<Link
            :href="docsHref"
            inline
            >{{ copy.helpCenter }}</Link
          >{{ docs.after }}
        </template>
      </p>
    </div>
  </ConfirmDialog>
</template>
