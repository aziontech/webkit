<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import PageHeader from '@aziontech/ui/page-header'
  import Select from '@aziontech/ui/select'
  import SettingsRow from '@aziontech/ui/settings-row'
  import { toast } from '@aziontech/ui/toast'
  import { nextTick, onBeforeUnmount, reactive, ref, watch } from 'vue'

  import { useDrawerGuard } from './create-drawer.use-drawer-guard'
  import FormDrawer from './create-drawer-form-drawer.vue'
  import NestedFormDrawer from './create-drawer-nested-form-drawer.vue'
  import UnsavedChangesDialog from './create-drawer-unsaved-changes-dialog.vue'

  let nextId = 0
  const STATUS_CODES = ['400', '403', '404', '500', '502', '503', '504']
  const CREATE_CONNECTOR = '__create-connector__'

  const connectors = ref([
    { value: 'connector-storage', label: 'error-pages-bucket' },
    { value: 'connector-http', label: 'static-site' }
  ])
  const connectorLabel = (value: string) =>
    connectors.value.find((connector) => connector.value === value)?.label ?? ''

  const pages = ref([
    { id: 'page-1', code: '404', connectorId: 'connector-storage', path: '/404.html' }
  ])

  const itemOpen = ref(false)
  const form = reactive({ code: '', connectorId: '', path: '' })
  const errors = reactive({ code: '', connectorId: '', path: '' })
  const connectorSelectOpen = ref(false)

  const connectorOpen = ref(false)
  const connectorDefaults = { name: '', address: '' }
  const connectorErrors = reactive({ name: '', address: '' })
  const connectorSaving = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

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

  const onConnectorModel = (value: string) => {
    if (value === CREATE_CONNECTOR) {
      connectorSelectOpen.value = false
      connectorOpen.value = true
      return
    }
    form.connectorId = value
    errors.connectorId = ''
  }

  const submitItem = () => {
    errors.code = form.code ? '' : 'Select a status code.'
    errors.connectorId = form.connectorId ? '' : 'Select a connector.'
    errors.path = form.path.trim().startsWith('/') ? '' : 'Enter a path that starts with /.'
    if (errors.code || errors.connectorId || errors.path) return
    pages.value = [...pages.value, { id: `page-${(nextId += 1)}`, ...form, path: form.path.trim() }]
    itemOpen.value = false
    toast.success(`Page for ${form.code} added.`)
  }

  const submitConnector = (_event: Event, values: typeof connectorDefaults) => {
    connectorErrors.name = values.name.trim() ? '' : 'This field is required.'
    connectorErrors.address = values.address.trim() ? '' : 'This field is required.'
    if (connectorErrors.name || connectorErrors.address) return
    connectorSaving.value = true
    timer = setTimeout(() => {
      const value = `connector-${(nextId += 1)}`
      connectors.value = [{ value, label: values.name.trim() }, ...connectors.value]
      onConnectorModel(value)
      connectorSaving.value = false
    }, 400)
  }

  onBeforeUnmount(() => clearTimeout(timer))

  const PAGE_DESCRIPTION =
    'The pages the storefront resource serves in place of an error. Each status code is fetched from a connector; a connector the resource does not have yet is created in a second drawer.'
</script>

<template>
  <div class="layout-boundary flex min-h-0 flex-1 flex-col">
    <PageHeader
      title="Custom pages"
      :description="PAGE_DESCRIPTION"
      size="small"
    >
      <template #actions>
        <Button
          label="Add page"
          icon="az az-plus"
          variant="outline"
          size="medium"
          @click="itemOpen = true"
        />
      </template>
    </PageHeader>

    <ul class="layout-section-start flex flex-col gap-(--spacing-xs)">
      <li
        v-for="page in pages"
        :key="page.id"
        class="flex items-center justify-between gap-(--spacing-sm) rounded-(--shape-card) border border-(--border-default) bg-(--bg-surface) px-(--spacing-md) py-(--spacing-sm)"
      >
        <span class="text-label-code-sm text-(--text-default)"
          >{{ page.code }} {{ page.path }}</span
        >
        <span class="text-body-xs text-(--text-muted)">{{ connectorLabel(page.connectorId) }}</span>
      </li>
    </ul>

    <FormDrawer
      :open="itemOpen"
      title="Add page"
      description="The page served for one status code, fetched from a connector of this resource. Select the connector, or create it here."
      shortcut-label="Add page"
      @update:open="onOpenChange"
      @submit="submitItem"
    >
      <Card :padded="false">
        <template #default>
          <Item.List>
            <SettingsRow
              required
              title="Status code"
              description="The error this page replaces."
            >
              <div class="flex w-full flex-col gap-(--spacing-xs)">
                <Select
                  v-model="form.code"
                  size="large"
                  class="w-full"
                  placeholder="Select a status code"
                  :invalid="!!errors.code"
                  @update:model-value="errors.code = ''"
                >
                  <Select.Trigger
                    aria-label="Status code"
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
              title="Connector"
              description="Where the page is fetched from, or create one."
            >
              <div class="flex w-full flex-col gap-(--spacing-xs)">
                <Select
                  v-model:open="connectorSelectOpen"
                  :model-value="form.connectorId"
                  size="large"
                  class="w-full"
                  placeholder="Select a connector"
                  :invalid="!!errors.connectorId"
                  :display-value="connectorLabel"
                  @update:model-value="onConnectorModel"
                >
                  <Select.Trigger
                    aria-label="Connector"
                    :aria-describedby="errors.connectorId ? 'page-connector-error' : undefined"
                  />
                  <Select.Content>
                    <Select.Item
                      v-for="connector in connectors"
                      :key="connector.value"
                      :value="connector.value"
                      >{{ connector.label }}</Select.Item
                    >
                    <template #footer>
                      <Select.Item
                        :value="CREATE_CONNECTOR"
                        icon="az az-circle-plus"
                        class="w-full"
                        >Create connector</Select.Item
                      >
                    </template>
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
              title="Path"
              description="The page's path on the connector."
            >
              <div class="flex w-full flex-col gap-(--spacing-xs)">
                <Input
                  v-model="form.path"
                  size="large"
                  class="w-full"
                  aria-label="Path"
                  placeholder="/404.html"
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
    </FormDrawer>

    <NestedFormDrawer
      v-model:open="connectorOpen"
      title="Create connector"
      description="A host this resource fetches content from. Once saved, it is selected for the page."
      submit-label="Create"
      :default-values="connectorDefaults"
      :saving="connectorSaving"
      @submit="submitConnector"
    >
      <template #default="{ values }">
        <Card :padded="false">
          <template #default>
            <Item.List>
              <SettingsRow
                required
                title="Name"
                description="A unique name for the connector."
              >
                <div class="flex w-full flex-col gap-(--spacing-xs)">
                  <Input
                    v-model="values.name"
                    size="large"
                    class="w-full"
                    aria-label="Name"
                    placeholder="my-connector"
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
                title="Address"
                description="The host the pages are fetched from."
                stackable
              >
                <div class="flex w-full flex-col gap-(--spacing-xs)">
                  <Input
                    v-model="values.address"
                    size="large"
                    class="w-full"
                    aria-label="Address"
                    placeholder="pages.example.com"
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
      </template>
    </NestedFormDrawer>

    <UnsavedChangesDialog
      :guard="guard"
      data-testid="unsaved-changes-dialog"
    />
  </div>
</template>
