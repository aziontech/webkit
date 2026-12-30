<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import FieldError from '@aziontech/ui/field-error'
  import IconButton from '@aziontech/ui/icon-button'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import Kbd from '@aziontech/ui/kbd'
  import PageHeader from '@aziontech/ui/page-header'
  import SaveBar from '@aziontech/ui/save-bar'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Skeleton from '@aziontech/ui/skeleton'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import Switch from '@aziontech/ui/switch'
  import Tooltip from '@aziontech/ui/tooltip'
  import { useEscapeToCancel } from '@aziontech/ui/use-escape-to-cancel'
  import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'
  import { focusFirstInvalid } from '@aziontech/ui/utils/focus-invalid'
  import { computed, ref, watch } from 'vue'

  import {
    blankCustomPage,
    copyCustomPage,
    customPageErrors,
    customPageStatusLabel
  } from './view-custom-pages.custom-page-resource'
  import { CUSTOM_PAGES_COPY, type CustomPagesCopy } from './view-custom-pages.custom-pages-copy'
  import CustomPageEntriesGroup from './view-custom-pages-custom-page-entries-group.vue'

  /** One page of the set: the file a status code shows. */
  export interface ViewCustomPagesEntry {
    /** The status code it replaces, or default for any code not listed. */
    code: string
    /** The ID of the connector that serves the file. */
    connector: string
    /** The path of the file on the connector. */
    path: string
    /** Seconds the page stays in the edge cache; 0 does not cache it. */
    ttl: number | null
    /** The code the visitor receives; empty keeps the original. */
    responseCode: number | null
  }

  /** Everything the create and settings form edits. */
  export interface ViewCustomPagesFormValues {
    /** Unique name. */
    name: string
    /** Whether workloads can use it. */
    active: boolean
    /** One page per status code. */
    pages: ViewCustomPagesEntry[]
  }

  /** A connector a page can be served from. */
  export interface ViewCustomPagesConnectorOption {
    /** Connector ID, the value a page stores. */
    id: string
    /** Connector name, the label of the option. */
    name: string
  }

  export interface ViewCustomPagesFormProps {
    /** Create a custom page, or edit the one in `customPage`. */
    mode?: 'create' | 'edit'
    /** The saved custom page in edit mode, the starting values in create mode. Left out, a blank form shows, with no name in the title in edit mode. */
    customPage?: ViewCustomPagesFormValues
    /** The ID of the custom page being edited, shown beside its title; left out, no ID shows. */
    customPageId?: string
    /** The connectors a page can be served from. */
    connectors?: ViewCustomPagesConnectorOption[]
    /** The custom page is loading: the page shows its skeleton. */
    loading?: boolean
    /** Why the custom page could not load: a danger alert with Try again replaces the form. */
    error?: string
    /** The save is in flight: the fields lock and the primary action spins. */
    saving?: boolean
    /** Why the last save failed, shown under the title with Try again; the values stay. */
    saveError?: string
    /** Address of the Events page filtered to this custom page; left out, View in Events is hidden. */
    eventsHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<CustomPagesCopy>
  }

  const props = withDefaults(defineProps<ViewCustomPagesFormProps>(), {
    mode: 'edit',
    customPage: undefined,
    customPageId: '',
    connectors: () => [],
    loading: false,
    error: '',
    saving: false,
    saveError: '',
    eventsHref: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    submit: [event: Event, values: ViewCustomPagesFormValues]
    cancel: [event: Event]
    retry: [event: MouseEvent]
  }>()

  const copy = computed<CustomPagesCopy>(() => ({ ...CUSTOM_PAGES_COPY, ...props.labels }))

  const headingMenu = computed(() => [
    {
      value: 'events',
      label: copy.value.viewInEvents,
      icon: 'az az-real-time-events',
      href: props.eventsHref
    }
  ])
  const creating = computed(() => props.mode === 'create')
  const unread = computed(() => !creating.value && !props.customPage)
  const seed = () => copyCustomPage(props.customPage ?? blankCustomPage())

  const form = ref<ViewCustomPagesFormValues>(seed())
  const submitted = ref(false)
  const formEl = ref<HTMLFormElement | null>(null)

  const errors = computed(() => (submitted.value ? customPageErrors(form.value, copy.value) : {}))
  const title = computed(() => {
    if (creating.value) return copy.value.createCustomPage
    return props.customPage?.name || copy.value.nounSingular
  })
  const description = computed(() => {
    if (creating.value) return copy.value.createDescription
    return unread.value ? '' : copy.value.errorPageCount(form.value.pages.length)
  })

  const guard = useLeaveGuard(() => form.value, { enabled: () => !props.saving })

  watch(
    () => props.customPage,
    () => {
      form.value = seed()
      submitted.value = false
      guard.commit(copyCustomPage(form.value))
    }
  )

  const leave = async (event: Event) => {
    if (await guard.confirmLeave()) emit('cancel', event)
  }

  useEscapeToCancel((event) => void leave(event), {
    enabled: () => creating.value && !props.saving
  })

  const submit = async (event: Event) => {
    if (props.saving) return
    submitted.value = true
    const found = customPageErrors(form.value, copy.value)
    if (Object.keys(found).length) {
      await focusFirstInvalid(formEl.value)
      return
    }
    emit('submit', event, copyCustomPage(form.value))
  }

  const discard = () => {
    form.value = copyCustomPage(guard.discard())
    submitted.value = false
  }
</script>

<template>
  <form
    ref="formEl"
    data-block="view/view-custom-pages"
    class="flex min-h-0 min-w-0 flex-1 flex-col"
    :aria-label="title"
    novalidate
    @submit.prevent="submit"
  >
    <div class="layout-column-form layout-boundary flex min-w-0 flex-1 flex-col">
      <div class="flex min-w-0 items-start gap-(--spacing-sm)">
        <PageHeader
          class="min-w-0 flex-1"
          :title="title"
          :description="description"
          size="small"
        >
          <template
            v-if="!creating && !unread && !loading && !error"
            #meta
          >
            <StatusIndicator
              :label="customPageStatusLabel(copy, form.active ? 'active' : 'inactive')"
              :severity="form.active ? 'success' : 'neutral'"
            />
            <span
              v-if="customPageId"
              class="text-body-sm text-(--text-muted)"
              >{{ copy.idLabel(customPageId) }}</span
            >
          </template>
        </PageHeader>
        <DropdownMenu
          v-if="eventsHref && !creating && !unread && !loading && !error"
          :items="headingMenu"
          side="bottom"
          align="end"
        >
          <DropdownMenu.Trigger>
            <Tooltip :content="copy.pageActions">
              <IconButton
                icon="az az-ellipsis"
                variant="outline"
                size="medium"
                :aria-label="copy.pageActions"
              />
            </Tooltip>
          </DropdownMenu.Trigger>
        </DropdownMenu>
      </div>
      <div
        v-if="loading"
        class="layout-section-start flex flex-col gap-(--layout-group-gap)"
        role="status"
        aria-busy="true"
        :aria-label="copy.loadingCustomPage"
      >
        <Skeleton
          v-for="band in 3"
          :key="band"
          height="8rem"
        />
      </div>
      <div
        v-else-if="error"
        class="layout-section-start"
      >
        <Alert
          severity="danger"
          :label="error"
          :action-label="copy.retry"
          @action="(event: MouseEvent) => emit('retry', event)"
        />
      </div>
      <template v-else>
        <div
          v-if="saveError"
          class="layout-section-start"
        >
          <Alert
            severity="danger"
            :title="creating ? copy.notCreatedTitle : copy.notSavedTitle"
            :label="saveError"
            :action-label="copy.retry"
            @action="submit"
          />
        </div>
        <fieldset
          :disabled="saving"
          class="layout-section-start mx-0 flex min-w-0 flex-col border-0 p-0"
        >
          <legend class="sr-only">{{ title }}</legend>
          <SettingsGroup
            :label="copy.generalTitle"
            :hint="copy.generalHint"
            anchor="general"
          >
            <Card :padded="false">
              <template #default>
                <Item.List>
                  <SettingsRow
                    :title="copy.nameTitle"
                    required
                    :description="copy.nameDescription"
                  >
                    <Input
                      v-model="form.name"
                      size="large"
                      class="w-full"
                      :aria-label="copy.nameTitle"
                      :placeholder="copy.namePlaceholder"
                      autocomplete="off"
                      required
                      :invalid="!!errors.name"
                      :aria-describedby="errors.name ? 'custom-page-name-message' : undefined"
                    />
                    <FieldError
                      v-if="errors.name"
                      id="custom-page-name-message"
                      >{{ errors.name }}</FieldError
                    >
                  </SettingsRow>
                  <SettingsRow
                    :title="copy.activeTitle"
                    variant="compact"
                    :description="copy.activeDescription"
                  >
                    <Switch
                      v-model="form.active"
                      :aria-label="copy.activeTitle"
                    />
                  </SettingsRow>
                </Item.List>
              </template>
            </Card>
          </SettingsGroup>
          <CustomPageEntriesGroup
            v-model:values="form"
            :error="errors.pages"
            :show-row-errors="submitted"
            :connectors="connectors"
            :labels="labels"
          />
        </fieldset>
      </template>
    </div>
    <SaveBar
      key="create"
      v-if="creating"
      variant="centered"
    >
      <template #actions>
        <Button
          type="button"
          :label="copy.cancel"
          variant="outline"
          size="medium"
          :disabled="saving"
          @click="leave"
        />
        <Button
          type="submit"
          variant="primary"
          size="medium"
          :loading="saving"
          :disabled="loading || !!error"
          :label="copy.createCustomPage"
        />
      </template>
    </SaveBar>
    <SaveBar
      key="edit"
      v-else-if="guard.isDirty.value || saving"
      shortcut="meta+s"
      @save="submit"
    >
      <span>{{ saving ? copy.savingChanges : copy.unsavedChanges }}</span>
      <template #actions>
        <Button
          type="button"
          :label="copy.discard"
          variant="outline"
          size="medium"
          :disabled="saving"
          @click="discard"
        />
        <Button
          type="submit"
          variant="primary"
          size="medium"
          :loading="saving"
        >
          {{ copy.save }}
          <Kbd
            meta
            size="small"
            aria-hidden="true"
            >S</Kbd
          >
        </Button>
      </template>
    </SaveBar>
    <ConfirmDialog
      v-bind="guard.dialogProps.value"
      data-testid="unsaved-changes-dialog"
    >
      <template #actions>
        <Button
          :label="guard.labels.value.keepEditing"
          variant="ghost"
          size="medium"
          data-autofocus
          @click="guard.keepEditing"
        />
        <Button
          :label="guard.labels.value.discard"
          variant="danger"
          size="medium"
          @click="guard.discardAndLeave"
        />
      </template>
    </ConfirmDialog>
  </form>
</template>
