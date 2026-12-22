<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import ConsoleLayout from '@aziontech/ui/console-layout'
  import { toast } from '@aziontech/ui/toast'
  import { copyText } from '@aziontech/ui/utils/clipboard'
  import { computed, ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import DomainNotFound from '../components/domain-not-found.vue'
  import DomainSummaryCard from '../components/domain-summary-card.vue'
  import { findDomain, removeDomain } from '../lib/domains'

  const route = useRoute()
  const router = useRouter()

  const id = computed(() => String(route.params.id ?? ''))
  const domain = computed(() => findDomain(id.value))

  const deleteOpen = ref(false)
  const deleting = ref(false)

  const onAction = async (_event: Event, value: unknown) => {
    const record = domain.value
    if (!record) return
    if (value === 'delete') deleteOpen.value = true
    if (value === 'copy-domain') {
      if (await copyText(record.domain)) toast.success('Domain copied.', { closable: true })
      else toast.error('The domain could not be copied.', { closable: true })
    }
    if (value === 'copy-id') {
      if (await copyText(record.id)) toast.success('Domain ID copied.', { closable: true })
      else toast.error('The domain ID could not be copied.', { closable: true })
    }
  }

  const confirmDelete = () => {
    const record = domain.value
    if (!record || deleting.value) return
    deleting.value = true
    setTimeout(() => {
      removeDomain(record.id)
      deleting.value = false
      deleteOpen.value = false
      toast.success(`Domain ${record.domain} deleted.`, { closable: true })
      void router.push('/console/domains')
    }, 600)
  }

  const breadcrumb = computed(() => [
    { label: 'Domains', href: '/console/domains' },
    { label: domain.value?.domain ?? 'Not found' }
  ])
</script>

<template>
  <ConsoleLayout.Breadcrumb :items="breadcrumb" />
  <div
    v-if="domain"
    class="layout-column layout-boundary flex min-w-0 flex-col"
  >
    <h1 class="sr-only">{{ domain.domain }}</h1>
    <section
      class="layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap) pb-(--layout-section-gap)"
    >
      <DomainSummaryCard
        :record="domain"
        @action="onAction"
      >
        <p
          class="m-0 min-w-0 flex-1 basis-(--container-2xs) text-pretty text-body-sm text-(--text-muted)"
        >
          <template v-if="!domain.certificate">
            No certificate serves {{ domain.domain }} yet, so browsers reach it over HTTP only.
          </template>
          <template v-else-if="domain.workload">
            {{ domain.domain }} sends its requests to {{ domain.workload }}, served over HTTPS.
          </template>
          <template v-else>
            {{ domain.domain }} is attached to no workload yet, so its requests reach nothing.
          </template>
        </p>
      </DomainSummaryCard>
    </section>

    <ConfirmDialog
      v-model:open="deleteOpen"
      title="Delete domain"
      confirm-label="Delete domain"
      cancel-label="Cancel"
      :loading="deleting"
      :confirmation-phrase="domain.domain"
      @confirm="confirmDelete"
    >
      <div class="flex flex-col gap-(--spacing-md)">
        <Alert
          severity="warning"
          label="Once confirmed, this action can't be reversed."
        />
        <p class="m-0 text-body-sm text-(--text-muted)">
          {{ domain.domain }} stops answering, and requests to it fail until you add it again.
        </p>
      </div>
    </ConfirmDialog>
  </div>
  <DomainNotFound
    v-else
    :id="id"
  />
</template>
