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
  import Switch from '@aziontech/ui/switch'
  import { toast } from '@aziontech/ui/toast'
  import { computed, nextTick, reactive, ref, watch } from 'vue'

  import { DRAWER_COPY, type DrawerCopy } from './create-drawer.drawer-copy'
  import { useDrawerGuard } from './create-drawer.use-drawer-guard'
  import FormDrawer from './create-drawer-form-drawer.vue'
  import UnsavedChangesDialog from './create-drawer-unsaved-changes-dialog.vue'

  /** An origin a resource fetches content from. */
  export interface DrawerOrigin {
    /** Origin id. */
    id: string
    /** Origin name. */
    name: string
    /** How the resource connects to it: https, http or match. */
    protocol: string
  }

  const props = withDefaults(
    defineProps<{
      /** The origins of the resource, before any is added here. Empty, the page says so. */
      defaultOrigins?: DrawerOrigin[]
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<DrawerCopy>
    }>(),
    { defaultOrigins: () => [], labels: () => ({}) }
  )

  const copy = computed<DrawerCopy>(() => ({ ...DRAWER_COPY, ...props.labels }))
  const protocols = computed(() => [
    { label: copy.value.protocolHttps, value: 'https' },
    { label: copy.value.protocolHttp, value: 'http' },
    { label: copy.value.protocolMatch, value: 'match' }
  ])
  const protocolLabel = (value: string) =>
    protocols.value.find((option) => option.value === value)?.label ?? ''
  const regions = computed(() => [
    { label: copy.value.regionUsEast, value: 'us-east' },
    { label: copy.value.regionSaEast, value: 'sa-east' },
    { label: copy.value.regionEuWest, value: 'eu-west' }
  ])
  const regionLabel = (value: string) =>
    regions.value.find((option) => option.value === value)?.label ?? ''

  const origins = ref<DrawerOrigin[]>([...props.defaultOrigins])
  let nextOrigin = 0

  const drawerOpen = ref(false)
  const blankForm = {
    name: '',
    description: '',
    protocol: '',
    region: 'us-east',
    active: true,
    logging: false
  }
  const form = reactive({ ...blankForm })
  const errors = reactive({ name: '', protocol: '' })
  const submitting = ref(false)

  const openCreate = () => {
    drawerOpen.value = true
  }

  watch(drawerOpen, (open) => {
    if (!open) return
    Object.assign(form, blankForm)
    errors.name = ''
    errors.protocol = ''
    nextTick(() => guard.commit())
  })

  const NAME_PATTERN = /^[a-z0-9-]+$/

  const validate = () => {
    const name = form.name.trim()
    if (!name) errors.name = copy.value.required
    else if (!NAME_PATTERN.test(name)) errors.name = copy.value.originNameInvalid
    else errors.name = ''
    errors.protocol = form.protocol ? '' : copy.value.required
    return !errors.name && !errors.protocol
  }

  const submit = () => {
    if (!validate()) return
    origins.value = [
      { id: `new-origin-${(nextOrigin += 1)}`, name: form.name.trim(), protocol: form.protocol },
      ...origins.value
    ]
    drawerOpen.value = false
    toast.success(copy.value.added(form.name.trim()))
  }

  const { guard, onOpenChange: onDrawerOpenChange } = useDrawerGuard({
    open: drawerOpen,
    busy: () => submitting.value,
    source: () => form,
    onDiscard: (baseline) => Object.assign(form, baseline)
  })
</script>

<template>
  <div
    data-block="create/create-drawer"
    class="layout-boundary flex min-h-0 flex-1 flex-col"
  >
    <PageHeader
      :title="copy.origins"
      :description="copy.originsDescription"
      size="small"
    >
      <template #actions>
        <Button
          :label="copy.addOrigin"
          icon="az az-plus"
          variant="outline"
          size="medium"
          @click="openCreate"
        />
      </template>
    </PageHeader>

    <div
      v-if="!origins.length"
      class="layout-section-start"
    >
      <EmptyState
        bordered
        :title="copy.noOrigins"
        :description="copy.noOriginsDescription"
      />
    </div>
    <ul
      v-else
      class="layout-section-start flex flex-col gap-(--spacing-xs)"
    >
      <li
        v-for="origin in origins"
        :key="origin.id"
        class="flex items-center justify-between rounded-(--shape-card) border border-(--border-default) bg-(--bg-surface) px-(--spacing-md) py-(--spacing-sm)"
      >
        <span class="text-label-code-sm text-(--text-default)">{{ origin.name }}</span>
        <span class="text-body-xs text-(--text-muted)">{{ protocolLabel(origin.protocol) }}</span>
      </li>
    </ul>

    <FormDrawer
      :open="drawerOpen"
      :title="copy.addOrigin"
      :description="copy.addOriginDescription"
      :shortcut-label="copy.addOrigin"
      :labels="labels"
      :busy="submitting"
      @update:open="onDrawerOpenChange"
      @submit="submit"
    >
      <SettingsGroup :label="copy.general">
        <Card :padded="false">
          <template #default>
            <Item.List>
              <SettingsRow
                required
                :title="copy.nameTitle"
                :description="copy.originNameDescription"
              >
                <div class="flex w-full items-center justify-end gap-(--spacing-xs)">
                  <div class="flex w-full flex-col gap-(--spacing-xs)">
                    <div class="contents">
                      <Input
                        v-model="form.name"
                        size="large"
                        :disabled="submitting"
                        class="w-full"
                        :aria-label="copy.nameTitle"
                        :placeholder="copy.originNamePlaceholder"
                        required
                        :invalid="!!errors.name"
                        :aria-describedby="errors.name ? 'origin-name-error' : undefined"
                        @update:model-value="errors.name = ''"
                      />
                    </div>
                    <FieldError
                      v-if="errors.name"
                      id="origin-name-error"
                      >{{ errors.name }}</FieldError
                    >
                  </div>
                </div>
              </SettingsRow>
              <SettingsRow
                :title="copy.description"
                :description="copy.originDescriptionHint"
              >
                <div class="flex w-full items-center justify-end gap-(--spacing-xs)">
                  <Input
                    v-model="form.description"
                    size="large"
                    :disabled="submitting"
                    class="w-full"
                    :aria-label="copy.description"
                    :placeholder="copy.optional"
                  />
                </div>
              </SettingsRow>
            </Item.List>
          </template>
        </Card>
      </SettingsGroup>

      <SettingsGroup :label="copy.connection">
        <Card :padded="false">
          <template #default>
            <Item.List>
              <SettingsRow
                required
                :title="copy.protocol"
                :description="copy.protocolDescription"
              >
                <div class="flex w-full items-center justify-end gap-(--spacing-xs)">
                  <div class="flex w-full flex-col gap-(--spacing-xs)">
                    <Select
                      :options="protocols"
                      v-model="form.protocol"
                      size="large"
                      :disabled="submitting"
                      class="w-full"
                      :placeholder="copy.selectProtocol"
                      required
                      :invalid="!!errors.protocol"
                      :display-value="protocolLabel"
                      @update:model-value="errors.protocol = ''"
                    >
                      <Select.Trigger
                        id="origin-protocol"
                        :aria-label="copy.protocol"
                        :aria-describedby="errors.protocol ? 'origin-protocol-error' : undefined"
                      />
                      <Select.Content />
                    </Select>
                    <FieldError
                      v-if="errors.protocol"
                      id="origin-protocol-error"
                      >{{ errors.protocol }}</FieldError
                    >
                  </div>
                </div>
              </SettingsRow>
              <SettingsRow
                :title="copy.region"
                :description="copy.regionDescription"
              >
                <div class="flex w-full items-center justify-end gap-(--spacing-xs)">
                  <Select
                    :options="regions"
                    v-model="form.region"
                    size="large"
                    :disabled="submitting"
                    class="w-full"
                    :display-value="regionLabel"
                  >
                    <Select.Trigger
                      id="origin-region"
                      :aria-label="copy.region"
                    />
                    <Select.Content />
                  </Select>
                </div>
              </SettingsRow>
            </Item.List>
          </template>
        </Card>
      </SettingsGroup>

      <SettingsGroup :label="copy.options">
        <Card :padded="false">
          <template #default>
            <Item.List>
              <SettingsRow
                :title="copy.active"
                :description="copy.originActiveDescription"
                variant="compact"
              >
                <Switch
                  v-model="form.active"
                  :aria-label="copy.active"
                  :disabled="submitting"
                />
              </SettingsRow>
              <SettingsRow
                :title="copy.requestLogging"
                :description="copy.requestLoggingDescription"
                variant="compact"
              >
                <Switch
                  v-model="form.logging"
                  :aria-label="copy.requestLogging"
                  :disabled="submitting"
                />
              </SettingsRow>
            </Item.List>
          </template>
        </Card>
      </SettingsGroup>
    </FormDrawer>

    <UnsavedChangesDialog
      :guard="guard"
      data-testid="unsaved-changes-dialog"
    />
  </div>
</template>
