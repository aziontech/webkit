<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import EmptyState from '@aziontech/ui/empty-state'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import PageHeader from '@aziontech/ui/page-header'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import { toast } from '@aziontech/ui/toast'
  import { computed, nextTick, reactive, ref, watch } from 'vue'

  import { DRAWER_COPY, type DrawerCopy } from './create-drawer.drawer-copy'
  import { useDrawerGuard } from './create-drawer.use-drawer-guard'
  import FormDrawer from './create-drawer-form-drawer.vue'
  import NestedFormDrawer from './create-drawer-nested-form-drawer.vue'
  import UnsavedChangesDialog from './create-drawer-unsaved-changes-dialog.vue'

  /** A connector a page can be fetched from. */
  export interface DrawerConnector {
    /** Connector id. */
    value: string
    /** Connector name. */
    label: string
  }

  /** The page a resource serves for one status code. */
  export interface DrawerCustomPage {
    /** Page id. */
    id: string
    /** The status code it replaces. */
    code: string
    /** The connector it is fetched from. */
    connectorId: string
    /** Its path on the connector. */
    path: string
  }

  const props = withDefaults(
    defineProps<{
      /** The custom pages of the resource, before any is added here. Empty, the page says so. */
      defaultPages?: DrawerCustomPage[]
      /** The connectors of the resource a page can be fetched from. */
      defaultConnectors?: DrawerConnector[]
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<DrawerCopy>
    }>(),
    { defaultPages: () => [], defaultConnectors: () => [], labels: () => ({}) }
  )

  const copy = computed<DrawerCopy>(() => ({ ...DRAWER_COPY, ...props.labels }))

  let nextId = 0
  const STATUS_CODES = ['400', '403', '404', '500', '502', '503', '504']

  const connectors = ref([...props.defaultConnectors])
  const connectorLabel = (value: string) =>
    connectors.value.find((connector) => connector.value === value)?.label ?? ''

  const pages = ref([...props.defaultPages])

  const itemOpen = ref(false)
  const form = reactive({ code: '', connectorId: '', path: '' })
  const errors = reactive({ code: '', connectorId: '', path: '' })
  const connectorSelectOpen = ref(false)

  const connectorOpen = ref(false)
  const connectorDefaults = { name: '', address: '' }
  const connectorErrors = reactive({ name: '', address: '' })

  const { guard, onOpenChange } = useDrawerGuard({
    open: itemOpen,
    busy: () => false,
    source: () => form,
    onDiscard: (baseline) => Object.assign(form, baseline)
  })

  watch(itemOpen, (open) => {
    if (!open) return
    Object.assign(form, { code: '', connectorId: '', path: '' })
    Object.assign(errors, { code: '', connectorId: '', path: '' })
    nextTick(() => guard.commit())
  })

  watch(connectorOpen, (open) => {
    if (open) Object.assign(connectorErrors, { name: '', address: '' })
  })

  const onCreateConnector = () => {
    connectorOpen.value = true
  }

  const onConnectorModel = (value: string) => {
    form.connectorId = value
    errors.connectorId = ''
  }

  const submitItem = () => {
    errors.code = form.code ? '' : copy.value.statusCodeRequired
    errors.connectorId = form.connectorId ? '' : copy.value.connectorRequired
    errors.path = form.path.trim().startsWith('/') ? '' : copy.value.pathInvalid
    if (errors.code || errors.connectorId || errors.path) return
    pages.value = [
      ...pages.value,
      { id: `new-page-${(nextId += 1)}`, ...form, path: form.path.trim() }
    ]
    itemOpen.value = false
    toast.success(copy.value.pageAdded(form.code))
  }

  const submitConnector = (_event: Event, values: typeof connectorDefaults) => {
    connectorErrors.name = values.name.trim() ? '' : copy.value.required
    connectorErrors.address = values.address.trim() ? '' : copy.value.required
    if (connectorErrors.name || connectorErrors.address) return
    const value = `connector-${(nextId += 1)}`
    connectors.value = [{ value, label: values.name.trim() }, ...connectors.value]
    onConnectorModel(value)
    connectorOpen.value = false
  }
</script>

<template>
  <div
    data-block="create/create-drawer"
    class="layout-boundary flex min-h-0 flex-1 flex-col"
  >
    <PageHeader
      :title="copy.customPages"
      :description="copy.customPagesDescription"
      size="small"
    >
      <template #actions>
        <Button
          :label="copy.addPage"
          icon="az az-plus"
          variant="outline"
          size="medium"
          @click="itemOpen = true"
        />
      </template>
    </PageHeader>

    <div
      v-if="!pages.length"
      class="layout-section-start"
    >
      <EmptyState
        bordered
        :title="copy.noPages"
        :description="copy.noPagesDescription"
      />
    </div>
    <ul
      v-else
      class="layout-section-start flex flex-col gap-(--spacing-xs)"
    >
      <li
        v-for="page in pages"
        :key="page.id"
        class="flex items-center justify-between gap-(--spacing-sm) rounded-(--shape-card) border border-(--border-default) bg-(--bg-surface) px-(--spacing-md) py-(--spacing-sm)"
      >
        <span
          dir="ltr"
          class="text-label-code-sm text-(--text-default)"
          >{{ page.code }} {{ page.path }}</span
        >
        <span class="text-body-xs text-(--text-muted)">{{ connectorLabel(page.connectorId) }}</span>
      </li>
    </ul>

    <FormDrawer
      :open="itemOpen"
      :title="copy.addPage"
      :description="copy.addPageDescription"
      :shortcut-label="copy.addPage"
      :labels="labels"
      @update:open="onOpenChange"
      @submit="submitItem"
    >
      <SettingsGroup
        :label="copy.general"
        :hint="copy.pageGeneralHint"
      >
        <Card :padded="false">
          <template #default>
            <Item.List>
              <SettingsRow
                required
                :title="copy.statusCode"
                :description="copy.statusCodeDescription"
              >
                <div class="flex w-full flex-col gap-(--spacing-xs)">
                  <Select
                    v-model="form.code"
                    size="large"
                    class="w-full"
                    :placeholder="copy.selectStatusCode"
                    required
                    :invalid="!!errors.code"
                    @update:model-value="errors.code = ''"
                  >
                    <Select.Trigger
                      :aria-label="copy.statusCode"
                      :aria-describedby="errors.code ? 'page-code-error' : undefined"
                    />
                    <Select.Content>
                      <Select.Item
                        v-for="code in STATUS_CODES"
                        :key="code"
                        :value="code"
                        >{{ code }}</Select.Item
                      >
                    </Select.Content>
                  </Select>
                  <FieldError
                    v-if="errors.code"
                    id="page-code-error"
                    >{{ errors.code }}</FieldError
                  >
                </div>
              </SettingsRow>
              <SettingsRow
                required
                :title="copy.connector"
                :description="copy.connectorDescription"
              >
                <div class="flex w-full flex-col gap-(--spacing-xs)">
                  <Select
                    v-model:open="connectorSelectOpen"
                    :model-value="form.connectorId"
                    size="large"
                    class="w-full"
                    :placeholder="copy.selectConnector"
                    required
                    :invalid="!!errors.connectorId"
                    :display-value="connectorLabel"
                    @update:model-value="onConnectorModel"
                  >
                    <Select.Trigger
                      :aria-label="copy.connector"
                      :aria-describedby="errors.connectorId ? 'page-connector-error' : undefined"
                    />
                    <Select.Content
                      :action-label="copy.createConnector"
                      @action="onCreateConnector"
                    >
                      <Select.Item
                        v-for="connector in connectors"
                        :key="connector.value"
                        :value="connector.value"
                        >{{ connector.label }}</Select.Item
                      >
                    </Select.Content>
                  </Select>
                  <FieldError
                    v-if="errors.connectorId"
                    id="page-connector-error"
                    >{{ errors.connectorId }}</FieldError
                  >
                </div>
              </SettingsRow>
              <SettingsRow
                required
                :title="copy.path"
                :description="copy.pathDescription"
              >
                <div class="flex w-full flex-col gap-(--spacing-xs)">
                  <Input
                    v-model="form.path"
                    size="large"
                    class="w-full"
                    :aria-label="copy.path"
                    :placeholder="copy.pathPlaceholder"
                    required
                    :invalid="!!errors.path"
                    :aria-describedby="errors.path ? 'page-path-error' : undefined"
                    @update:model-value="errors.path = ''"
                  />
                  <FieldError
                    v-if="errors.path"
                    id="page-path-error"
                    >{{ errors.path }}</FieldError
                  >
                </div>
              </SettingsRow>
            </Item.List>
          </template>
        </Card>
      </SettingsGroup>
    </FormDrawer>

    <NestedFormDrawer
      v-model:open="connectorOpen"
      :title="copy.createConnector"
      :description="copy.createConnectorDescription"
      :submit-label="copy.create"
      :default-values="connectorDefaults"
      :labels="labels"
      @submit="submitConnector"
    >
      <template #default="{ values }">
        <SettingsGroup
          :label="copy.general"
          :hint="copy.connectorGeneralHint"
        >
          <Card :padded="false">
            <template #default>
              <Item.List>
                <SettingsRow
                  required
                  :title="copy.nameTitle"
                  :description="copy.connectorNameDescription"
                >
                  <div class="flex w-full flex-col gap-(--spacing-xs)">
                    <Input
                      v-model="values.name"
                      size="large"
                      class="w-full"
                      :aria-label="copy.nameTitle"
                      :placeholder="copy.connectorNamePlaceholder"
                      required
                      :invalid="!!connectorErrors.name"
                      :aria-describedby="connectorErrors.name ? 'connector-name-error' : undefined"
                      @update:model-value="connectorErrors.name = ''"
                    />
                    <FieldError
                      v-if="connectorErrors.name"
                      id="connector-name-error"
                      >{{ connectorErrors.name }}</FieldError
                    >
                  </div>
                </SettingsRow>
                <SettingsRow
                  required
                  :title="copy.address"
                  :description="copy.connectorAddressDescription"
                  stackable
                >
                  <div class="flex w-full flex-col gap-(--spacing-xs)">
                    <Input
                      v-model="values.address"
                      size="large"
                      class="w-full"
                      :aria-label="copy.address"
                      :placeholder="copy.addressPlaceholder"
                      required
                      :invalid="!!connectorErrors.address"
                      :aria-describedby="
                        connectorErrors.address ? 'connector-address-error' : undefined
                      "
                      @update:model-value="connectorErrors.address = ''"
                    />
                    <FieldError
                      v-if="connectorErrors.address"
                      id="connector-address-error"
                      >{{ connectorErrors.address }}</FieldError
                    >
                  </div>
                </SettingsRow>
              </Item.List>
            </template>
          </Card>
        </SettingsGroup>
      </template>
    </NestedFormDrawer>

    <UnsavedChangesDialog
      :guard="guard"
      data-testid="unsaved-changes-dialog"
    />
  </div>
</template>
