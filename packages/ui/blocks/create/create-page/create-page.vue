<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import AppHeader from '@aziontech/ui/app-header'
  import AppHeaderAccount from '@aziontech/ui/app-header-account'
  import Brand from '@aziontech/ui/brand'
  import Breadcrumb, { type BreadcrumbItemData } from '@aziontech/ui/breadcrumb-root'
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import IconButton from '@aziontech/ui/icon-button'
  import Kbd from '@aziontech/ui/kbd'
  import PageHeader from '@aziontech/ui/page-header'
  import SaveBar from '@aziontech/ui/save-bar'
  import { useEscapeToCancel } from '@aziontech/ui/use-escape-to-cancel'
  import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { focusFirstInvalid } from '@aziontech/ui/utils/focus-invalid'
  import { nextTick, onMounted, ref, useSlots, watch } from 'vue'

  import CreateDomainFields from './parts/create-domain-fields.vue'

  /** The values of the Create domain form. */
  export interface CreatePageValues {
    /** What the domain is called in the list. */
    name: string
    /** The root hostname it answers for. */
    domain: string
    /** Whether DNSSEC signs its answers. */
    dnssec: boolean
    /** Whether it answers authoritative DNS queries. */
    active: boolean
    /** Key and value tags of the domain; a tag with an empty key is left out. */
    tags: { key: string; value: string }[]
  }

  export interface CreatePageProps {
    /** The values the Create domain form starts from; each field falls back to empty, DNSSEC off and Active on. */
    defaultValues?: Partial<CreatePageValues>
    /** The create request is in flight; the form locks and Save spins. */
    loading?: boolean
    /** Why the create request failed, shown in an inline error with Retry under the page title. */
    error?: string
    /** The page title, fieldset legend and form name. */
    title?: string
    /** The line under the title. */
    description?: string
    /** The trail beside the brand: the list, then the page title. */
    breadcrumb?: BreadcrumbItemData[]
    /** Name of the back control, read by screen readers. */
    backLabel?: string
    /** The signed-in account, the avatar label. */
    account?: string
    /** Where the brand in the header leads, the console home. */
    homeHref?: string
    /** The title of the inline error. */
    errorTitle?: string
    /** With your own fields in the default slot: the values they edit, which the leave guard watches. */
    values?: object
    /** With your own fields: checks them and flags the invalid ones; false stops the submit. */
    validate?: () => boolean
  }

  const props = withDefaults(defineProps<CreatePageProps>(), {
    defaultValues: () => ({}),
    loading: false,
    error: '',
    title: 'Create domain',
    description: 'A domain holds the DNS records that answer authoritatively for a hostname.',
    breadcrumb: () => [{ label: 'Domains', href: '/domains' }, { label: 'Create domain' }],
    backLabel: 'Back to domains',
    account: 'name@example.com',
    homeHref: '/home',
    errorTitle: 'Could not create the domain.',
    values: undefined,
    validate: undefined
  })

  const emit = defineEmits<{
    submit: [event: Event, values: CreatePageValues]
    create: [event: Event]
    cancel: [event: MouseEvent | KeyboardEvent]
  }>()

  defineSlots<{
    /** Your own sections in place of the Create domain fields; Save then emits `create`. */
    default?(props: { disabled: boolean }): unknown
  }>()

  const slots = useSlots()
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const domainEl = ref<InstanceType<typeof CreateDomainFields> | null>(null)

  const guard = useLeaveGuard(() => (slots.default ? props.values : domainEl.value?.form), {
    enabled: () => !props.loading
  })
  onMounted(() => guard.commit())
  const discardDialog = guard.dialogProps
  const discardLabels = guard.labels

  const onCancel = async (event: MouseEvent | KeyboardEvent) => {
    if (await guard.confirmLeave()) emit('cancel', event)
  }

  useEscapeToCancel(onCancel, { enabled: () => !props.loading })

  const formEl = ref<HTMLFormElement | null>(null)

  useShortcuts(
    ['meta+enter', 'meta+s'].map((keys) => ({
      keys,
      label: props.title,
      group: 'Page',
      element: formEl,
      when: () => !props.loading,
      handler: () => formEl.value?.requestSubmit()
    }))
  )

  const submit = (event: Event) => {
    if (props.loading) return
    const domain = slots.default ? null : domainEl.value
    const valid = domain ? domain.validate() : (props.validate?.() ?? true)
    if (!valid) {
      focusFirstInvalid(formEl.value)
      return
    }
    if (domain) emit('submit', event, domain.values())
    else emit('create', event)
  }

  const attempt = ref(0)

  watch(
    () => props.loading,
    (now, before) => {
      if (before && !now) attempt.value += 1
    }
  )

  watch([() => props.error, attempt], async ([next]) => {
    if (!next) return
    await nextTick()
    formEl.value?.querySelector('[role="alert"]')?.scrollIntoView({ block: 'nearest' })
  })
</script>

<template>
  <div class="flex h-dvh flex-col bg-(--bg-canvas)">
    <AppHeader aria-label="Console">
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
          aria-label="Azion home"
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
          :name="account"
          aria-label="Account settings"
        />
      </AppHeader.End>
    </AppHeader>

    <main class="animate-page-enter motion-reduce:animate-none flex min-h-0 flex-1 flex-col">
      <form
        ref="formEl"
        class="flex min-h-0 flex-1 flex-col"
        aria-labelledby="create-page-title"
        novalidate
        @submit.prevent="submit"
      >
        <div class="flex min-h-0 flex-1 flex-col overflow-auto">
          <div
            class="layout-column-form-single layout-boundary-inline flex flex-1 flex-col pb-(--layout-section-gap) pt-(--layout-section-gap)"
          >
            <PageHeader
              :title="title"
              :description="description"
              size="small"
              title-id="create-page-title"
            />

            <Alert
              v-if="error"
              :key="attempt"
              class="mt-(--layout-section-gap)"
              severity="danger"
              :title="errorTitle"
              :label="error"
              action-label="Retry"
              @action="submit"
            />
            <fieldset
              :disabled="loading"
              class="mx-0 mt-(--layout-section-gap) flex min-w-0 flex-col border-0 p-0"
            >
              <legend class="sr-only">{{ title }}</legend>

              <slot :disabled="loading">
                <CreateDomainFields
                  ref="domainEl"
                  :default-values="defaultValues"
                  :loading="loading"
                />
              </slot>
            </fieldset>
          </div>
          <SaveBar variant="centered">
            <template #actions>
              <Button
                type="button"
                label="Cancel"
                variant="outline"
                size="medium"
                @click="onCancel"
              />
              <Button
                variant="primary"
                size="medium"
                type="submit"
                :loading="loading"
                :aria-keyshortcuts="
                  shortcutsEnabled
                    ? `${toAriaKeyshortcuts('meta+enter')} ${toAriaKeyshortcuts('meta+s')}`
                    : undefined
                "
              >
                Save
                <Kbd
                  meta
                  key-name="enter"
                  size="small"
                  aria-hidden="true"
                />
              </Button>
            </template>
          </SaveBar>
        </div>
      </form>
    </main>
    <ConfirmDialog
      v-bind="discardDialog"
      data-testid="unsaved-changes-dialog"
    >
      <template #actions>
        <Button
          :label="discardLabels.keepEditing"
          variant="ghost"
          size="medium"
          data-autofocus
          @click="guard.keepEditing"
        />
        <Button
          :label="discardLabels.discard"
          variant="danger"
          size="medium"
          @click="guard.discardAndLeave"
        />
      </template>
    </ConfirmDialog>
  </div>
</template>
