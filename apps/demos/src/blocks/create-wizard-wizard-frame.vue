<script setup lang="ts">
  import AppHeader from '@aziontech/ui/app-header'
  import AppHeaderAccount from '@aziontech/ui/app-header-account'
  import Brand from '@aziontech/ui/brand'
  import Breadcrumb, { type BreadcrumbItemData } from '@aziontech/ui/breadcrumb-root'
  import IconButton from '@aziontech/ui/icon-button'
  import PageHeader from '@aziontech/ui/page-header'
  import { useEntryFocus } from '@aziontech/ui/use-entry-focus'
  import { useEscapeToCancel } from '@aziontech/ui/use-escape-to-cancel'
  import { useShortcuts } from '@aziontech/ui/use-shortcuts'
  import type { UseUnsavedChangesReturn } from '@aziontech/ui/use-unsaved-changes'
  import Wizard from '@aziontech/ui/wizard-root'
  import { type ComponentPublicInstance, computed, ref } from 'vue'

  import { WIZARD_COPY, type WizardCopy } from './create-wizard.wizard-copy'
  import DiscardDialog from './create-wizard-discard-dialog.vue'

  export interface WizardFrameProps {
    /** Name of the back control, read by screen readers. */
    backLabel: string
    /** The trail beside the brand: the module, then the page title. */
    breadcrumb: BreadcrumbItemData[]
    /** Page title and wizard name. */
    title: string
    /** The line under the title. */
    description: string
    /** Label of the submit button on the last step. */
    submitLabel: string
    /** Name of the Cmd+Enter shortcut in the shortcut list. */
    shortcutLabel: string
    /** The request is in flight: the wizard locks. */
    loading?: boolean
    /** The account shown at the end of the header. Left out, the catalog's sample account shows. */
    accountName?: string
    /** Replaces the built-in message of the leave dialog. */
    leaveDescription?: string
    /** The unsaved-changes guard; the header Back and Escape ask before leaving a changed draft. */
    guard: Pick<
      UseUnsavedChangesReturn<unknown>,
      'confirmLeave' | 'dialogProps' | 'labels' | 'keepEditing' | 'discardAndLeave'
    >
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<WizardCopy>
    /** Where the Home breadcrumb links. */
    homeHref?: string
  }

  const props = withDefaults(defineProps<WizardFrameProps>(), {
    loading: false,
    accountName: '',
    leaveDescription: '',
    homeHref: '/home',
    labels: () => ({})
  })

  const emit = defineEmits<{
    next: [event: MouseEvent, position: number]
    submit: [event: MouseEvent]
    cancel: [event: MouseEvent | KeyboardEvent]
  }>()

  /** The step the wizard is on. */
  const stepIndex = defineModel<number>({ required: true })

  defineSlots<{
    /** The steps of the wizard. */
    default(): unknown
  }>()

  const copy = computed<WizardCopy>(() => ({ ...WIZARD_COPY, ...props.labels }))

  const onCancel = async (event: MouseEvent | KeyboardEvent) => {
    if (await props.guard.confirmLeave()) emit('cancel', event)
  }

  useEscapeToCancel(onCancel, { enabled: () => !props.loading })

  const wizardEl = ref<ComponentPublicInstance | null>(null)

  const FIELD_SELECTOR =
    'input:not([type="hidden"]), textarea, select, [role="combobox"], [role="radio"][tabindex="0"]'

  const wizardRoot = () => (wizardEl.value?.$el as HTMLElement | undefined) ?? null

  const focusFirstField = () => {
    const root = wizardRoot()
    const field = root?.querySelector<HTMLElement>(FIELD_SELECTOR)
    const checked =
      field instanceof HTMLInputElement && field.type === 'radio'
        ? root?.querySelector<HTMLElement>(`input[name="${CSS.escape(field.name)}"]:checked`)
        : null
    ;(checked ?? field)?.focus()
  }

  useShortcuts({
    keys: 'meta+enter',
    label: () => props.shortcutLabel,
    group: () => copy.value.shortcutGroup,
    element: wizardRoot,
    when: () => !props.loading,
    handler: () =>
      wizardRoot()
        ?.querySelector<HTMLButtonElement>(
          '[data-testid$="__footer"] button[data-variant="primary"]'
        )
        ?.click()
  })

  useEntryFocus(focusFirstField)
</script>

<template>
  <div class="flex h-dvh flex-col bg-(--bg-canvas)">
    <AppHeader :aria-label="copy.console">
      <AppHeader.Start>
        <IconButton
          icon="az az-chevron-left"
          :aria-label="backLabel"
          variant="outline"
          size="small"
          @click="onCancel"
        />
        <AppHeader.Brand
          :href="homeHref"
          :aria-label="copy.home"
        >
          <Brand
            variant="default"
            size="small"
          />
        </AppHeader.Brand>
        <div class="min-w-0 max-sm:hidden">
          <Breadcrumb :items="breadcrumb" />
        </div>
      </AppHeader.Start>
      <AppHeader.Center />
      <AppHeader.End>
        <AppHeaderAccount
          :name="accountName || copy.account"
          :aria-label="copy.accountSettings"
        />
      </AppHeader.End>
    </AppHeader>

    <main class="animate-page-enter motion-reduce:animate-none flex min-h-0 flex-1 flex-col">
      <Wizard
        ref="wizardEl"
        v-model="stepIndex"
        :aria-label="title"
        :submit-label="submitLabel"
        :loading="loading"
        @next="(event: MouseEvent, position: number) => emit('next', event, position)"
        @submit="(event: MouseEvent) => emit('submit', event)"
      >
        <template #header>
          <PageHeader
            :title="title"
            :description="description"
          />
        </template>
        <slot />
      </Wizard>
    </main>
    <DiscardDialog
      :guard="guard"
      :description="leaveDescription"
      data-testid="unsaved-changes-dialog"
    />
  </div>
</template>
