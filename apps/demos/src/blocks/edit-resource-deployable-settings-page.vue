<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import type { DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import PageHeader from '@aziontech/ui/page-header'
  import PageTabs from '@aziontech/ui/page-tabs'
  import type { SelectOptionItem } from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import Tabs from '@aziontech/ui/tabs'
  import { focusFirstInvalid } from '@aziontech/ui/utils/focus-invalid'
  import { computed, ref, useId, watch } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy, resourceMenu } from './edit-resource.resource-copy'
  import { deployableTabs } from './edit-resource.resource-options'
  import {
    type DeployableDomainRow,
    type DeployableEnvironment,
    type DeployableLinkedEnvironment,
    type DeployableResourceRecord,
    NO_DEPLOYABLE_RESOURCE,
    provideDeployableSettings
  } from './edit-resource.use-deployable-settings'
  import DeployableAddDomainDrawer from './edit-resource-deployable-add-domain-drawer.vue'
  import DeployableAdvancedGroup from './edit-resource-deployable-advanced-group.vue'
  import DeployableDomainsGroup from './edit-resource-deployable-domains-group.vue'
  import DeployableEnvironmentSwitcher from './edit-resource-deployable-environment-switcher.vue'
  import SettingsNoRecord from './edit-resource-settings-no-record.vue'
  import SettingsSaveBar from './edit-resource-settings-save-bar.vue'

  export interface DeployableSettingsPageProps {
    /** The saved resource the form opens on, domains included. Left out, an empty state takes the form's place. */
    record?: DeployableResourceRecord
    /** The environments the breadcrumb switcher lists; left out, the trail ends on the resource. */
    environments?: DeployableEnvironment[]
    /** The environments and the deployment settings each can use; left out, only the link to manage them shows. */
    linkedEnvironments?: DeployableLinkedEnvironment[]
    /** The trusted CA certificates of the account; left out, the picker is empty. */
    trustedCas?: SelectOptionItem[]
    /** The certificate revocation lists of the account; left out, the picker is empty. */
    revocationLists?: SelectOptionItem[]
    /** The save is in flight: the fields turn read-only and Save spins. */
    loading?: boolean
    /** Why the save failed; the edits are kept for a retry. */
    error?: string
    /** The delete request is in flight: Delete resource spins; the dialog closes when it ends. */
    deleting?: boolean
    /** Draws the tab bar and the hidden h1; false renders the page body alone, inside the app's own tabs. */
    pageTabs?: boolean
    /** Sets the layout's breadcrumb with the environment switcher; false leaves it to the page that owns the tabs. */
    showBreadcrumb?: boolean
    /** Address of the Events page filtered to this resource; left out, View in Events is hidden. */
    eventsHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<DeployableSettingsPageProps>(), {
    record: undefined,
    environments: () => [],
    linkedEnvironments: () => [],
    trustedCas: () => [],
    revocationLists: () => [],
    loading: false,
    error: '',
    deleting: false,
    pageTabs: true,
    showBreadcrumb: true,
    eventsHref: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** A valid resource to save, domains included. */
    submit: [event: Event, values: DeployableResourceRecord]
    /** Delete resource was confirmed with the typed name. */
    delete: [event: MouseEvent]
    /** Deploy in the tab bar. */
    deploy: [event: MouseEvent]
    /** An item of the … menu on the tabs line was picked, `copy-url` or `events`. */
    'resource-action': [
      event: globalThis.MouseEvent | globalThis.KeyboardEvent,
      value: DropdownMenuItemValue
    ]
    /** Manage deployment settings in Advanced settings. */
    'manage-deployment-settings': [event: MouseEvent]
    /** Add environment at the foot of the breadcrumb switcher. */
    'add-environment': [event: MouseEvent | KeyboardEvent]
  }>()

  /** The environment picked in the breadcrumb switcher; the first one while unset. */
  const environment = defineModel<string>('environment', { default: '' })

  const activeTab = ref('settings')
  const record = computed(() => props.record ?? NO_DEPLOYABLE_RESOURCE)
  const savedName = computed(() => record.value.name)
  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))
  const tabs = computed(() => deployableTabs(copy.value))
  const menu = computed(() =>
    resourceMenu(copy.value, {
      address: record.value.domains[0]?.domain,
      eventsHref: props.eventsHref
    })
  )
  const nameId = useId()
  const formEl = ref<HTMLFormElement | null>(null)

  const {
    form,
    saving,
    dirty,
    save,
    discard,
    missing,
    removeDomain,
    addDomain,
    renameDomain,
    domains,
    leave
  } = provideDeployableSettings(
    {
      record,
      loading: () => props.loading,
      error: () => props.error,
      submit: (event, values) => emit('submit', event, values)
    },
    {
      failure: () => ({ title: copy.value.settingsSaveFailed, retry: copy.value.retry }),
      focusInvalid: () => void focusFirstInvalid(formEl.value)
    }
  )
  const nameError = computed(() => missing.value.includes('name'))
  const domainOpen = ref(false)
  const editedDomain = ref<DeployableDomainRow | null>(null)
  const takenDomains = computed(() =>
    domains.value.filter((row) => row.id !== editedDomain.value?.id).map((row) => row.domain)
  )

  const openDomain = (row: DeployableDomainRow | null) => {
    editedDomain.value = row
    domainOpen.value = true
  }

  const onDomainSubmit = (_event: Event, domain: string) => {
    if (editedDomain.value) renameDomain(editedDomain.value.id, domain)
    else addDomain(domain)
  }

  const shownTab = computed({
    get: () => activeTab.value,
    set: async (value: string) => {
      if (!value || value === activeTab.value) return
      if (!(await leave.confirmLeave())) return
      activeTab.value = value
    }
  })

  const deleteOpen = ref(false)

  const confirmDelete = (event: MouseEvent) => {
    if (!props.deleting) emit('delete', event)
  }

  watch(
    () => props.deleting,
    (now, before) => {
      if (before && !now) deleteOpen.value = false
    }
  )

  const pendingDomain = ref<DeployableDomainRow | null>(null)
  const domainDeleteOpen = ref(false)

  const onDomainRemove = (_event: Event, row: DeployableDomainRow) => {
    pendingDomain.value = row
    domainDeleteOpen.value = true
  }

  const confirmDomainDelete = () => {
    const removed = pendingDomain.value
    if (!removed) return
    removeDomain(removed.id)
    domainDeleteOpen.value = false
  }
</script>

<template>
  <div
    data-block="edit/edit-resource"
    class="flex min-h-0 flex-1 flex-col"
  >
    <DeployableEnvironmentSwitcher
      v-if="showBreadcrumb"
      v-model:environment="environment"
      :name="savedName || copy.settingsTitle"
      :environments="environments"
      @add-environment="(event: MouseEvent | KeyboardEvent) => emit('add-environment', event)"
      :labels="labels"
    />
    <h1
      v-if="pageTabs"
      class="sr-only"
    >
      {{ savedName || copy.settingsTitle }}
    </h1>
    <div
      v-if="pageTabs"
      class="sticky top-0 z-10 bg-(--bg-canvas)"
    >
      <PageTabs
        v-model="shownTab"
        :menu="menu"
        :menu-label="copy.resourceActions"
        @menu-select="(event, value) => emit('resource-action', event, value)"
      >
        <Tabs.Trigger
          v-for="tab in tabs"
          :key="tab.value"
          :value="tab.value"
          :label="tab.label"
        />
        <template
          v-if="props.record"
          #actions
        >
          <Button
            :label="copy.deploy"
            variant="outline"
            size="medium"
            icon="az az-cloud-upload"
            @click="(event: MouseEvent) => emit('deploy', event)"
          />
        </template>
      </PageTabs>
    </div>

    <section class="min-h-0 flex-1">
      <SettingsNoRecord
        v-if="!props.record"
        :heading-level="pageTabs ? 2 : 1"
        :labels="labels"
      />
      <div v-else>
        <div class="layout-column-form layout-boundary flex min-w-0 flex-col">
          <PageHeader
            :title="copy.settingsTitle"
            :description="copy.deployableDescription"
            size="small"
            :heading-level="2"
          />

          <form
            ref="formEl"
            class="layout-section-start flex min-w-0 flex-col"
            :aria-label="copy.deployableFormLabel"
            novalidate
            @submit.prevent="save"
          >
            <fieldset class="m-0 flex min-w-0 flex-col border-0 p-0">
              <legend class="sr-only">{{ copy.deployableFormLabel }}</legend>

              <SettingsGroup
                :label="copy.generalLabel"
                :hint="copy.deployableGeneralHint"
                anchor="general"
              >
                <Card :padded="false">
                  <template #default>
                    <Item.List>
                      <SettingsRow
                        :title="copy.nameTitle"
                        required
                        :description="copy.deployableNameDescription"
                      >
                        <div class="flex w-full flex-col gap-(--spacing-xs)">
                          <Input
                            :id="nameId"
                            v-model="form.name"
                            size="large"
                            class="w-full"
                            :aria-label="copy.nameTitle"
                            :readonly="saving"
                            required
                            :invalid="nameError"
                            :aria-describedby="nameError ? `${nameId}-message` : undefined"
                          />
                          <FieldError
                            v-if="nameError"
                            :id="`${nameId}-message`"
                            >{{ copy.requiredError }}</FieldError
                          >
                        </div>
                      </SettingsRow>
                      <SettingsRow
                        :title="copy.activeTitle"
                        :description="copy.deployableActiveDescription"
                        variant="compact"
                      >
                        <Switch
                          v-model="form.active"
                          :aria-label="copy.activeTitle"
                          :readonly="saving"
                        />
                      </SettingsRow>
                    </Item.List>
                  </template>
                </Card>
              </SettingsGroup>

              <DeployableDomainsGroup
                :labels="labels"
                @remove="onDomainRemove"
                @add="openDomain(null)"
                @edit="(_event, row) => openDomain(row)"
              />

              <DeployableAdvancedGroup
                :linked-environments="linkedEnvironments"
                :trusted-cas="trustedCas"
                :revocation-lists="revocationLists"
                :labels="labels"
                @manage-deployment-settings="
                  (event: MouseEvent) => emit('manage-deployment-settings', event)
                "
              />

              <SettingsGroup
                :label="copy.dangerZoneLabel"
                :hint="copy.dangerZoneHint"
                anchor="danger-zone"
              >
                <Card :padded="false">
                  <template #default>
                    <Item.List>
                      <SettingsRow
                        :title="copy.deleteRowTitle(copy.resourceNoun)"
                        :description="copy.deleteRowDescription(copy.resourceNoun)"
                        variant="compact"
                        stackable
                      >
                        <ConfirmDialog
                          v-model:open="deleteOpen"
                          :title="copy.deleteAction(copy.resourceNoun)"
                          :confirm-label="copy.deleteAction(savedName)"
                          :confirmation-phrase="savedName"
                          :loading="deleting"
                          @confirm="confirmDelete"
                        >
                          <template #trigger>
                            <Button
                              type="button"
                              :label="copy.deleteAction(copy.resourceNoun)"
                              variant="danger"
                              size="medium"
                              icon="az az-trash"
                              :disabled="saving"
                            />
                          </template>
                          <div class="flex flex-col gap-(--spacing-md)">
                            <Alert
                              severity="warning"
                              :label="copy.deleteWarning"
                            />
                            <p class="m-0 text-body-sm text-(--text-muted)">
                              {{ copy.deleteConsequence(copy.resourceNoun) }}
                            </p>
                          </div>
                        </ConfirmDialog>
                      </SettingsRow>
                    </Item.List>
                  </template>
                </Card>
              </SettingsGroup>
            </fieldset>
          </form>
        </div>
      </div>
    </section>

    <SettingsSaveBar
      :visible="dirty || saving"
      :guard="leave"
      :saving="saving"
      :labels="labels"
      @save="save"
      @discard="discard"
    >
      {{ copy.unsavedChanges }}
    </SettingsSaveBar>
    <ConfirmDialog
      v-model:open="domainDeleteOpen"
      :title="copy.deleteAction(copy.domainNoun)"
      :confirm-label="copy.deleteAction(copy.domainNoun)"
      @confirm="confirmDomainDelete"
    >
      <p class="m-0 text-body-sm text-(--text-muted)">
        {{ copy.deleteDomainConsequence(pendingDomain?.domain ?? '') }}
      </p>
    </ConfirmDialog>
    <DeployableAddDomainDrawer
      v-model:open="domainOpen"
      :domain="editedDomain?.domain"
      :taken="takenDomains"
      :labels="labels"
      @add="onDomainSubmit"
    />
  </div>
</template>
