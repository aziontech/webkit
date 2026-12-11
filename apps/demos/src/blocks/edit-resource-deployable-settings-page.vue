<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import PageHeader from '@aziontech/ui/page-header'
  import PageTabs from '@aziontech/ui/page-tabs'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import Tabs from '@aziontech/ui/tabs'
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './edit-resource.resource-copy'
  import {
    type DeployableDomainRow,
    sampleDeployableResource as record,
    sampleDeployableTabs as tabs
  } from './edit-resource.sample'
  import { provideDeployableSettings } from './edit-resource.use-deployable-settings'
  import DeployableAdvancedGroup from './edit-resource-deployable-advanced-group.vue'
  import DeployableDomainsGroup from './edit-resource-deployable-domains-group.vue'
  import DeployableEnvironmentSwitcher from './edit-resource-deployable-environment-switcher.vue'
  import SettingsSaveBar from './edit-resource-settings-save-bar.vue'

  export interface DeployableSettingsPageProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<DeployableSettingsPageProps>(), {
    labels: () => ({})
  })

  const activeTab = ref('settings')

  const { form, saving, dirty, save, discard, nameError, removeDomain, leave } =
    provideDeployableSettings()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const shownTab = computed({
    get: () => activeTab.value,
    set: async (value: string) => {
      if (!value || value === activeTab.value) return
      if (!(await leave.confirmLeave())) return
      activeTab.value = value
    }
  })

  const deleteOpen = ref(false)
  const deleting = ref(false)

  const confirmDelete = () => {
    if (deleting.value) return
    deleting.value = true
    setTimeout(() => {
      deleting.value = false
      deleteOpen.value = false
    }, 900)
  }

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
    toast.success(copy.value.domainDeletedToast(removed.domain))
  }
</script>

<template>
  <div
    data-block="edit/edit-resource"
    class="flex min-h-0 flex-1 flex-col"
  >
    <DeployableEnvironmentSwitcher :labels="labels" />
    <h1 class="sr-only">{{ record.name }}</h1>
    <div class="sticky top-0 z-1 bg-(--bg-canvas)">
      <PageTabs v-model="shownTab">
        <Tabs.Trigger
          v-for="tab in tabs"
          :key="tab.value"
          :value="tab.value"
          :label="tab.label"
        />
        <template #actions>
          <Button
            :label="copy.deploy"
            variant="outline"
            size="medium"
            icon="az az-cloud-upload"
          />
        </template>
      </PageTabs>
    </div>

    <section class="min-h-0 flex-1">
      <div>
        <div
          class="layout-column-form layout-boundary-inline flex min-w-0 flex-col pb-(--layout-section-gap) pt-(--layout-section-gap)"
        >
          <PageHeader
            :title="copy.settingsTitle"
            :description="copy.deployableDescription"
            size="small"
            :heading-level="2"
          />

          <form
            class="mt-(--layout-section-gap) flex min-w-0 flex-col"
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
                            id="resource-name"
                            v-model="form.name"
                            size="large"
                            class="w-full"
                            :aria-label="copy.nameTitle"
                            :readonly="saving"
                            required
                            :invalid="nameError"
                            :aria-describedby="nameError ? 'resource-name-message' : undefined"
                          />
                          <FieldError
                            v-if="nameError"
                            id="resource-name-message"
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
              />

              <DeployableAdvancedGroup :labels="labels" />

              <SettingsGroup
                :label="copy.dangerZoneLabel"
                :hint="copy.dangerZoneHint"
                anchor="danger-zone"
              >
                <Card :padded="false">
                  <template #default>
                    <Item.List>
                      <SettingsRow
                        :title="copy.deleteResourceRowTitle"
                        :description="copy.deleteResourceRowDescription"
                        variant="compact"
                      >
                        <ConfirmDialog
                          v-model:open="deleteOpen"
                          :title="copy.deleteResource"
                          size="medium"
                          :confirm-label="copy.deleteResource"
                          :confirmation-phrase="record.name"
                          :loading="deleting"
                          @confirm="confirmDelete"
                        >
                          <template #trigger>
                            <Button
                              type="button"
                              :label="copy.deleteResource"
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
                              {{ copy.deleteResourceConsequence }}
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
      :title="copy.deleteDomain"
      size="medium"
      :confirm-label="copy.deleteDomain"
      @confirm="confirmDomainDelete"
    >
      <p class="m-0 text-body-sm text-(--text-muted)">
        {{ copy.deleteDomainConsequence(pendingDomain?.domain ?? '') }}
      </p>
    </ConfirmDialog>
  </div>
</template>
