<script setup lang="ts">
  import { computed, ref, useAttrs, useId, useSlots, watch } from 'vue'

  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import { hasRenderedContent } from '../../../utils/rendered-content'
  import Button from '../../action/button/button.vue'
  import CopyText from '../../content/copy-text/copy-text.vue'
  import Alert from '../../feedback/alert/alert.vue'
  import Input from '../../input/input/input.vue'
  import Dialog from '../dialog/dialog.vue'
  import DialogContent from '../dialog/dialog-content.vue'
  import DialogDescription from '../dialog/dialog-description.vue'
  import DialogTitle from '../dialog/dialog-title.vue'
  import DialogTrigger from '../dialog/dialog-trigger.vue'
  import PanelBody from '../panel/panel-body.vue'
  import PanelFooter from '../panel/panel-footer.vue'
  import PanelHeader from '../panel/panel-header.vue'
  import { useRequestOutcome } from './composables/use-request-outcome'

  defineOptions({
    name: 'ConfirmDialog',
    inheritAttrs: false
  })

  /** Kind of the confirm button: `danger` for a removal or a discard, `primary` for a commit. */
  export type ConfirmDialogVariant = 'danger' | 'primary'
  /** Width of the dialog: small for every confirmation, medium for a delete with an alert and the typed name or a body with a form or code. */
  export type ConfirmDialogSize = 'small' | 'medium'

  export interface ConfirmDialogProps {
    /** The question or the outcome, as the dialog title. */
    title: string
    /** One sentence that says what happens on confirm. */
    description?: string
    /** Label of the confirm button. Empty uses the locale catalog (`Confirm`). */
    confirmLabel?: string
    /** Label of the cancel button. Empty uses the locale catalog (`Cancel`). */
    cancelLabel?: string
    /** Kind of the confirm button. */
    variant?: ConfirmDialogVariant
    /** Width of the dialog. */
    size?: ConfirmDialogSize
    /** Shows a spinner on the confirm button while the action runs. */
    loading?: boolean
    /** Disables the confirm button, for a confirmation that needs input first. */
    disabled?: boolean
    /** A phrase the reader must type, exactly and with the same case, before confirm enables; usually the resource name. Empty asks for no typing. */
    confirmationPhrase?: string
    /** The consequence that cannot be undone, in a warning alert over the body; a failure takes its place. */
    warning?: string
    /** Why the last request was refused, in a danger alert over the body; the dialog stays open for another try. */
    error?: string
    /** Initial open state when uncontrolled. */
    defaultOpen?: boolean
  }

  const props = withDefaults(defineProps<ConfirmDialogProps>(), {
    description: '',
    confirmLabel: '',
    cancelLabel: '',
    variant: 'danger',
    size: 'small',
    loading: false,
    disabled: false,
    confirmationPhrase: '',
    warning: '',
    error: '',
    defaultOpen: false
  })

  const emit = defineEmits<{
    confirm: [event: MouseEvent]
    cancel: [event: MouseEvent]
  }>()

  /** Controlled open state. Use with v-model:open; while unbound the dialog starts at defaultOpen. */
  const open = defineModel<boolean>('open', { default: undefined as never })

  defineSlots<{
    /** The control that opens the dialog. */
    trigger(): unknown
    /** Body content under the header and the warning or error alert: a field, a list of what the action affects. */
    default(): unknown
    /** Replaces the Cancel and confirm buttons; receives a close function. */
    actions(props: { close: () => void }): unknown
    /** Controls at the end of the error alert, such as a link to what still uses the resource. */
    'error-actions'(): unknown
  }>()

  const attrs = useAttrs()
  const slots = useSlots()
  const { t } = useTranslate({ confirmDialog: en.confirmDialog })

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'confirm-dialog')

  const { failure, ask } = useRequestOutcome({
    open,
    startsOpen: props.defaultOpen,
    loading: () => props.loading,
    error: () => props.error,
    standing: () => Boolean(slots['error-actions'])
  })

  const contentAttrs = computed(() =>
    Object.fromEntries(Object.entries(attrs).filter(([key]) => key !== 'data-testid'))
  )

  const phraseId = `${useId()}-phrase`
  const mismatchId = `${phraseId}-mismatch`
  const typed = ref('')
  const mismatch = ref(false)
  const confirmEl = ref<{ $el: HTMLElement } | null>(null)

  const phraseLabel = computed(() => t('confirmDialog.typeToConfirm').split('{phrase}'))
  const phraseSentence = computed(() =>
    t('confirmDialog.typeToConfirm').replace('{phrase}', props.confirmationPhrase)
  )

  const mismatchMessage = computed(() =>
    t('confirmDialog.phraseMismatch').replace('{phrase}', props.confirmationPhrase)
  )
  const phraseMatches = computed(
    () => !props.confirmationPhrase || typed.value.trim() === props.confirmationPhrase
  )
  const notice = computed(() => failure.value || props.warning)
  const hasBody = () =>
    Boolean(slots['default']) || props.confirmationPhrase !== '' || notice.value !== ''
  const noticeEndsBody = () =>
    !props.confirmationPhrase && !hasRenderedContent(slots['default']?.() ?? [])
  const confirmDisabled = computed(() => props.disabled || !phraseMatches.value)

  watch(
    () => [open.value, props.confirmationPhrase],
    () => {
      typed.value = ''
      mismatch.value = false
    }
  )

  watch(typed, () => {
    mismatch.value = false
  })

  const onPhraseKeydown = (event: KeyboardEvent) => {
    if (event.key !== 'Enter' || event.isComposing) return
    event.preventDefault()
    if (props.loading) return
    if (!phraseMatches.value) {
      mismatch.value = !!typed.value.trim()
      return
    }
    if (confirmDisabled.value) return
    confirmEl.value?.$el.click()
  }

  const close = () => {
    open.value = false
  }

  const cancel = (event: MouseEvent) => {
    if (props.loading) return
    emit('cancel', event)
    close()
  }

  const confirm = (event: MouseEvent) => {
    if (confirmDisabled.value || props.loading) return
    ask()
    emit('confirm', event)
  }
</script>

<template>
  <Dialog
    data-slot="confirm-dialog"
    v-model:open="open"
    :default-open="defaultOpen"
    :data-testid="testId"
    :size="size"
    :dismissible="!loading"
    :closable="false"
  >
    <DialogTrigger
      :data-testid="`${testId}__trigger`"
      v-if="$slots['trigger']"
    >
      <slot name="trigger" />
    </DialogTrigger>
    <DialogContent
      :data-testid="`${testId}__panel`"
      v-bind="contentAttrs"
      role="alertdialog"
    >
      <PanelHeader
        class="w-full"
        :class="hasBody() ? undefined : 'border-b-0 py-(--spacing-lg)'"
      >
        <div class="flex min-w-0 flex-1 flex-col gap-(--spacing-xs)">
          <DialogTitle :data-testid="`${testId}__title`">{{ title }}</DialogTitle>
          <DialogDescription
            :data-testid="`${testId}__description`"
            v-if="description"
            >{{ description }}</DialogDescription
          >
        </div>
      </PanelHeader>
      <PanelBody v-if="hasBody()">
        <Alert
          v-if="notice"
          :key="failure ? 'error' : 'warning'"
          :data-testid="`${testId}__${failure ? 'error' : 'warning'}`"
          :severity="failure ? 'danger' : 'warning'"
          :label="notice"
          :class="noticeEndsBody() ? undefined : 'mb-(--spacing-md)'"
        >
          <template
            v-if="failure && $slots['error-actions']"
            #actions
          >
            <slot name="error-actions" />
          </template>
        </Alert>
        <slot />
        <div
          v-if="confirmationPhrase"
          class="mt-(--spacing-md) flex flex-col gap-(--spacing-xs) first:mt-0"
        >
          <p
            class="m-0 flex flex-wrap items-center gap-x-(--spacing-2xs) text-body-sm text-(--text-default)"
          >
            <span v-if="phraseLabel[0]?.trim()">{{ phraseLabel[0].trim() }}</span>
            <CopyText
              :data-testid="`${testId}__phrase-text`"
              :value="confirmationPhrase"
              size="small"
            />
            <span v-if="phraseLabel[1]?.trim()">{{ phraseLabel[1].trim() }}</span>
          </p>
          <Input
            v-model="typed"
            :data-testid="`${testId}__phrase`"
            :aria-label="phraseSentence"
            :aria-describedby="mismatch ? mismatchId : undefined"
            :invalid="mismatch"
            :readonly="loading"
            :spellcheck="false"
            autocomplete="off"
            autocapitalize="off"
            autocorrect="off"
            size="large"
            class="w-full"
            data-autofocus
            @keydown="onPhraseKeydown"
          />
          <p
            v-if="mismatch"
            :id="mismatchId"
            :data-testid="`${testId}__mismatch`"
            role="alert"
            class="m-0 text-body-sm text-(--text-danger)"
          >
            {{ mismatchMessage }}
          </p>
        </div>
      </PanelBody>
      <PanelFooter>
        <div
          :data-testid="`${testId}__actions`"
          class="flex w-full flex-col gap-(--spacing-sm) md:flex-row md:items-center md:justify-end"
        >
          <slot
            name="actions"
            :close="close"
          >
            <Button
              :data-testid="`${testId}__cancel`"
              :data-autofocus="confirmationPhrase ? undefined : ''"
              :label="cancelLabel || t('confirmDialog.cancel')"
              variant="ghost"
              size="medium"
              :disabled="loading"
              @click="cancel"
            />
            <Button
              ref="confirmEl"
              :data-testid="`${testId}__confirm`"
              :label="confirmLabel || t('confirmDialog.confirm')"
              :variant="variant"
              :loading="loading"
              :disabled="confirmDisabled"
              size="medium"
              @click="confirm"
            />
          </slot>
        </div>
      </PanelFooter>
    </DialogContent>
  </Dialog>
</template>
