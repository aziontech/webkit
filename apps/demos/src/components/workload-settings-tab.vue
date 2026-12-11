<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import PageHeader from '@aziontech/ui/page-header'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'

  import {
    type DeployableDomainRow,
    sampleDeployableResource
  } from '../blocks/edit-resource.sample'
  import {
    type DeployableResourceRecord,
    provideDeployableSettings
  } from '../blocks/edit-resource.use-deployable-settings'
  import DeployableAdvancedGroup from '../blocks/edit-resource-deployable-advanced-group.vue'
  import DeployableDomainsGroup from '../blocks/edit-resource-deployable-domains-group.vue'
  import SettingsSaveBar from '../blocks/edit-resource-settings-save-bar.vue'
  import { certificateOf } from '../lib/domains'
  import { generatedDomain } from '../lib/workload-topology'
  import type { Workload } from '../lib/workloads'

  export interface WorkloadSettingsTabProps {
    /** The workload the settings edit. */
    workload: Workload
  }

  const props = defineProps<WorkloadSettingsTabProps>()

  const emit = defineEmits<{
    save: [record: DeployableResourceRecord]
    delete: [event: Event]
  }>()

  const domains: DeployableDomainRow[] = [
    {
      id: 'generated',
      domain: generatedDomain(props.workload),
      environment: props.workload.environment,
      policy: 'Single',
      certificate: 'Platform (free)',
      generated: true
    },
    ...props.workload.domains.map((domain, index) => ({
      id: `d-${index + 1}`,
      domain,
      environment: props.workload.environment,
      policy: 'Single',
      certificate: certificateOf(domain, props.workload.name, props.workload.status === 'Live'),
      generated: false
    }))
  ]

  const { form, saving, dirty, save, discard, nameError, removeDomain, leave } =
    provideDeployableSettings({
      record: {
        ...structuredClone(sampleDeployableResource),
        name: props.workload.name,
        active: props.workload.status === 'Live'
      },
      domains,
      onSaved: (record) => {
        emit('save', record)
        toast.success('Settings saved.', {
          description: 'They apply with the next deploy.',
          closable: true
        })
      }
    })

  const deleteOpen = ref(false)
  const deleting = ref(false)

  const confirmDelete = (event: Event) => {
    if (deleting.value) return
    deleting.value = true
    setTimeout(() => {
      deleting.value = false
      deleteOpen.value = false
      emit('delete', event)
    }, 900)
  }

  const pendingDomain = ref<DeployableDomainRow | null>(null)
  const domainRemoveOpen = ref(false)

  const onDomainRemove = (_event: Event, row: DeployableDomainRow) => {
    pendingDomain.value = row
    domainRemoveOpen.value = true
  }

  const confirmDomainRemove = () => {
    const removed = pendingDomain.value
    if (!removed) return
    removeDomain(removed.id)
    domainRemoveOpen.value = false
    toast.success(`${removed.domain} removed from ${props.workload.name}.`, { closable: true })
  }

  defineExpose({
    /** Asks before leaving while the form holds unsaved edits; resolves true to leave. */
    confirmLeave: () => leave.confirmLeave(),
    /** The form holds unsaved edits. */
    dirty
  })
</script>

<template>
  <div>
    <div
      class="layout-column-form layout-boundary flex min-w-0 flex-col"
    >
      <PageHeader
        title="Settings"
        :description="`Manage how ${workload.name} is named, where it answers and what it accepts.`"
        size="small"
      />

      <form
        class="mt-(--layout-section-gap) flex min-w-0 flex-col"
        aria-label="Workload settings"
        novalidate
        @submit.prevent="save"
      >
        <fieldset class="m-0 flex min-w-0 flex-col border-0 p-0">
          <legend class="sr-only">Workload settings</legend>

          <SettingsGroup
            label="General"
            hint="How this workload is identified across the platform, and whether it answers at all."
            anchor="general"
          >
            <Card :padded="false">
              <template #default>
                <Item.List>
                  <SettingsRow
                    title="Name"
                    required
                    description="A unique and descriptive name to identify the workload."
                  >
                    <div class="flex w-full flex-col gap-(--spacing-xs)">
                      <Input
                        id="resource-name"
                        v-model="form.name"
                        size="large"
                        class="w-full"
                        aria-label="Name"
                        :readonly="saving"
                        required
                        :invalid="nameError"
                        :aria-describedby="nameError ? 'resource-name-message' : undefined"
                      />
                      <FieldError
                        v-if="nameError"
                        id="resource-name-message"
                        >Name is required. Enter a name to save the workload.</FieldError
                      >
                    </div>
                  </SettingsRow>
                  <SettingsRow
                    title="Active"
                    description="When disabled, the workload stops answering and traffic to its domains is refused. Its deployments are kept."
                    variant="compact"
                  >
                    <Switch
                      v-model="form.active"
                      aria-label="Active"
                      :readonly="saving"
                    />
                  </SettingsRow>
                </Item.List>
              </template>
            </Card>
          </SettingsGroup>

          <DeployableDomainsGroup @remove="onDomainRemove" />

          <DeployableAdvancedGroup />

          <SettingsGroup
            label="Danger zone"
            hint="Actions that cannot be undone."
            anchor="danger-zone"
          >
            <Card :padded="false">
              <template #default>
                <Item.List>
                  <SettingsRow
                    title="Delete this workload"
                    description="Once deleted, the workload and its deployments cannot be recovered."
                    variant="compact"
                  >
                    <ConfirmDialog
                      v-model:open="deleteOpen"
                      title="Delete workload"
                      size="medium"
                      confirm-label="Delete workload"
                      :confirmation-phrase="workload.name"
                      :loading="deleting"
                      @confirm="confirmDelete"
                    >
                      <template #trigger>
                        <Button
                          type="button"
                          label="Delete workload"
                          variant="danger"
                          size="medium"
                          icon="az az-trash"
                          :disabled="saving"
                        />
                      </template>
                      <div class="flex flex-col gap-(--spacing-md)">
                        <Alert
                          severity="warning"
                          label="Once confirmed, this action can't be reversed."
                        />
                        <p class="m-0 text-body-sm text-(--text-muted)">
                          {{ workload.name }} stops serving its
                          {{
                            workload.domains.length === 1
                              ? 'domain'
                              : `${workload.domains.length} domains`
                          }}, and its deployments are deleted.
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

    <SettingsSaveBar
      :visible="dirty || saving"
      :guard="leave"
      :saving="saving"
      @save="save"
      @discard="discard"
    >
      You have unsaved changes.
    </SettingsSaveBar>
    <ConfirmDialog
      v-model:open="domainRemoveOpen"
      title="Remove domain"
      confirm-label="Remove domain"
      @confirm="confirmDomainRemove"
    >
      <p class="m-0 text-body-sm text-(--text-muted)">
        {{ pendingDomain?.domain }} stops answering for {{ workload.name }}. Requests to it get no
        response until a workload answers for it again.
      </p>
    </ConfirmDialog>
  </div>
</template>
