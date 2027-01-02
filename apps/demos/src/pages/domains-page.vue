<script setup lang="ts">
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import type { DropdownMenuItemValue } from '@aziontech/ui/data-table'
  import PageHeader from '@aziontech/ui/page-header'
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref, watch } from 'vue'
  import { useRouter } from 'vue-router'

  import { sampleDomainOptions } from '../blocks/create-drawer.sample'
  import CreateDrawer, {
    type CreateDrawerSubmission,
    type CreateDrawerValues
  } from '../blocks/create-drawer.vue'
  import DetailDomainsCard, { type DomainsCardDomain } from '../blocks/detail-domains-card.vue'
  import { useDemoState } from '../lib/demo-state'
  import { domainDetails, domainFormValues } from '../lib/domains'
  import { useMockRequest } from '../lib/mock-request'
  import { eventsOf, metricsOf } from '../lib/observe'
  import { domains, removeDomain, updateDomain } from '../lib/products'

  const router = useRouter()
  const { state, clear } = useDemoState()
  const { loading: refreshing, run: refresh } = useMockRequest(700)
  const loading = computed(() => state.value === 'loading' || refreshing.value)
  const error = computed(() =>
    state.value === 'error' && !refreshing.value
      ? 'The domains could not load. The server did not answer.'
      : ''
  )
  const rows = computed(() => (state.value ? [] : domains.value))

  const editOpen = ref(false)
  const edited = ref<DomainsCardDomain | null>(null)
  const editValues = ref<Partial<CreateDrawerValues>>({})
  const environmentOpen = ref(false)
  const saving = useMockRequest()

  const deleteOpen = ref(false)
  const pending = ref<DomainsCardDomain | null>(null)
  const deleting = useMockRequest()

  watch(environmentOpen, (asked) => {
    if (!asked) return
    environmentOpen.value = false
    router.push('/console/settings/environments')
  })

  const onRowAction = (
    _event: Event,
    { value, domain }: { value: DropdownMenuItemValue; domain: DomainsCardDomain }
  ) => {
    if (value === 'edit') {
      edited.value = domain
      editValues.value = domainFormValues(domain)
      editOpen.value = true
    }
    if (value === 'delete') {
      pending.value = domain
      deleteOpen.value = true
    }
  }

  const onEdit = (_event: Event, values: CreateDrawerSubmission) =>
    saving.run(() => {
      if (!edited.value) return
      updateDomain(edited.value.id, domainDetails(values))
      editOpen.value = false
      toast.success(`${values.host} saved.`, { closable: true })
    })

  const confirmDelete = () =>
    deleting.run(() => {
      if (!pending.value) return
      removeDomain(pending.value.id)
      toast.success(`${pending.value.domain} removed.`, { closable: true })
    })
</script>

<template>
  <div class="layout-boundary">
    <div class="layout-column flex flex-col">
      <PageHeader
        title="Domains"
        description="The hostnames your workloads answer on, their environment and certificate."
      />
      <section class="layout-section-start pb-(--layout-section-gap)">
        <DetailDomainsCard
          :domains="rows"
          :logs-href="(domain) => eventsOf('host', domain.domain)"
          :metrics-href="(domain) => metricsOf('host', domain.domain)"
          :loading="loading"
          :error="error"
          :domain-href="(domain) => `/console/domains/${domain.id}`"
          @create="router.push('/console/domains/create')"
          @retry="refresh(clear)"
          @row-action="onRowAction"
        />
      </section>
    </div>

    <div hidden>
      <CreateDrawer
        v-model:open="editOpen"
        v-model:environment-open="environmentOpen"
        title="Edit domain"
        description="Change the address, the environment it answers in or its certificate."
        mode="edit"
        v-bind="sampleDomainOptions"
        :default-values="editValues"
        :loading="saving.loading.value"
        @submit="onEdit"
      />
    </div>
    <ConfirmDialog
      v-model:open="deleteOpen"
      title="Delete domain"
      confirm-label="Delete domain"
      :loading="deleting.loading.value"
      @confirm="confirmDelete"
    >
      <p class="m-0 text-body-sm text-(--text-muted)">
        {{ pending?.domain }} stops answering, and requests to it fail until you add it again.
      </p>
    </ConfirmDialog>
  </div>
</template>
