<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import Kbd from '@aziontech/ui/kbd'
  import PageHeader from '@aziontech/ui/page-header'
  import SaveBar from '@aziontech/ui/save-bar'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Skeleton from '@aziontech/ui/skeleton'
  import Switch from '@aziontech/ui/switch'
  import Tag from '@aziontech/ui/tag'
  import { useEscapeToCancel } from '@aziontech/ui/use-escape-to-cancel'
  import { useUnsavedChanges } from '@aziontech/ui/use-unsaved-changes'
  import { focusFirstInvalid } from '@aziontech/ui/utils/focus-invalid'
  import { computed, ref, watch } from 'vue'

  import {
    blankCustomPage,
    copyCustomPage,
    customPageErrors,
    customPageResource,
    customPageStatusLabel
  } from '../lib/custom-page-resource'
  import { sampleConnectorOptions, sampleCustomPage } from '../sample'
  import CustomPageEntriesGroup from './custom-page-entries-group.vue'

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
    /** The saved custom page in edit mode, the starting values in create mode. Left out, the sample (edit) or a blank form (create) renders. */
    customPage?: ViewCustomPagesFormValues
    /** The ID of the custom page being edited, shown beside its title. */
    customPageId?: string
    /** The connectors a page can be served from. Left out, the sample renders. */
    connectors?: ViewCustomPagesConnectorOption[]
    /** The custom page is loading: the page shows its skeleton. */
    loading?: boolean
    /** Why the custom page could not load: a danger alert with Retry replaces the form. */
    error?: string
    /** The save is in flight: the fields lock and the primary action spins. */
    saving?: boolean
    /** Why the last save failed, shown under the title with Retry; the values stay. */
    saveError?: string
  }

  const props = withDefaults(defineProps<ViewCustomPagesFormProps>(), {
    mode: 'edit',
    customPage: undefined,
    customPageId: '30418',
    connectors: undefined,
    loading: false,
    error: '',
    saving: false,
    saveError: ''
  })

  const emit = defineEmits<{
    submit: [event: Event, values: ViewCustomPagesFormValues]
    cancel: [event: Event]
    retry: [event: MouseEvent]
  }>()

  const { noun } = customPageResource
  const creating = computed(() => props.mode === 'create')
  const seed = () =>
    copyCustomPage(props.customPage ?? (creating.value ? blankCustomPage() : sampleCustomPage))

  const form = ref<ViewCustomPagesFormValues>(seed())
  const submitted = ref(false)
  const formEl = ref<HTMLFormElement | null>(null)

  const errors = computed(() => (submitted.value ? customPageErrors(form.value) : {}))
  const title = computed(() =>
    creating.value ? `Create ${noun.lower}` : props.customPage?.name || sampleCustomPage.name
  )

  const guard = useUnsavedChanges(() => form.value, { enabled: () => !props.saving })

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
    const found = customPageErrors(form.value)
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
      <PageHeader
        :title="title"
        :description="
          creating
            ? 'Choose the page each error shows, served from one of your connectors.'
            : `${form.pages.length} error ${form.pages.length === 1 ? 'page' : 'pages'}`
        "
        size="small"
      >
        <template
          v-if="!creating && !loading && !error"
          #meta
        >
          <Tag
            :label="customPageStatusLabel(form.active ? 'active' : 'inactive')"
            :severity="form.active ? 'success' : 'neutral'"
            size="small"
          />
          <span class="text-body-sm text-(--text-muted)">ID {{ customPageId }}</span>
        </template>
      </PageHeader>
      <div
        v-if="loading"
        class="layout-section-start flex flex-col gap-(--layout-group-gap)"
        role="status"
        aria-busy="true"
        :aria-label="`Loading ${noun.lower}`"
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
          action-label="Retry"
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
            :title="creating ? `The ${noun.lower} was not created` : 'Your changes were not saved'"
            :label="saveError"
            action-label="Retry"
            @action="submit"
          />
        </div>
        <fieldset
          :disabled="saving"
          class="layout-section-start mx-0 flex min-w-0 flex-col gap-(--layout-section-gap) border-0 p-0"
        >
          <legend class="sr-only">{{ title }}</legend>
          <SettingsGroup
            label="General"
            hint="Name the set of pages; workloads pick it by name."
            anchor="general"
          >
            <Card :padded="false">
              <template #default>
                <Item.List>
                  <SettingsRow
                    title="Name"
                    required
                    description="A unique name, shown where workloads choose their error pages."
                  >
                    <Input
                      v-model="form.name"
                      size="large"
                      class="w-full"
                      aria-label="Name"
                      placeholder="acme-store-errors"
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
                    title="Active"
                    variant="compact"
                    description="An inactive set keeps its pages; workloads that use it show the default error pages."
                  >
                    <Switch
                      v-model="form.active"
                      aria-label="Active"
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
            :connectors="connectors ?? sampleConnectorOptions"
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
          label="Cancel"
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
          :label="`Create ${noun.lower}`"
        />
      </template>
    </SaveBar>
    <SaveBar
      key="edit"
      v-else-if="guard.isDirty.value || saving"
      shortcut="meta+s"
      @save="submit"
    >
      <span>{{ saving ? 'Saving changes…' : 'You have unsaved changes.' }}</span>
      <template #actions>
        <Button
          type="button"
          label="Discard"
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
          Save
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
