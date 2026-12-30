<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConsoleLayout from '@aziontech/ui/console-layout'
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import StateErrorPage from '../blocks/state-error-page.vue'
  import { sampleReferenceTime } from '../blocks/view-revocation-lists.sample'
  import type { RevocationList, RevocationListValues } from '../blocks/view-revocation-lists.vue'
  import RevocationListDetailPage from '../blocks/view-revocation-lists-revocation-list-detail.vue'
  import {
    deleteRevocationList,
    downloadRevocationList,
    findRevocationList,
    replaceRevocationList,
    revocationListDetail
  } from '../lib/certificates'
  import { eventsOf } from '../lib/observe'

  const route = useRoute()
  const router = useRouter()
  const now = new Date(sampleReferenceTime)

  const downloadPem = (list: RevocationList) =>
    toast.success(`${downloadRevocationList(list)} downloaded.`, { closable: true })

  const saving = ref(false)
  const deleting = ref(false)

  const list = computed(() => {
    const found = findRevocationList(route.params.id)
    return found ? revocationListDetail(found) : undefined
  })

  const breadcrumb = computed(() => [
    { label: 'Certificate Manager', href: '/console/certificate-manager' },
    { label: list.value?.name ?? 'Not found' }
  ])

  const onReplace = (_event: Event, values: RevocationListValues) => {
    const current = list.value
    if (!current) return
    saving.value = true
    setTimeout(() => {
      replaceRevocationList(current.id, values)
      saving.value = false
      toast.success(`${current.name} was replaced.`, { closable: true })
    }, 600)
  }

  const onDelete = (_event: Event, removed: RevocationList) => {
    deleting.value = true
    setTimeout(() => {
      deleting.value = false
      deleteRevocationList(removed.id)
      toast.success(`${removed.name} deleted.`, { closable: true })
      void router.push('/console/certificate-manager')
    }, 600)
  }
</script>

<template>
  <ConsoleLayout.Breadcrumb :items="breadcrumb" />
  <RevocationListDetailPage
    v-if="list"
    :list="list"
    :events-href="eventsOf('revocationList', list.name)"
    :now="now"
    :saving="saving"
    :deleting="deleting"
    @replace="onReplace"
    @delete="onDelete"
    @download="(_event, item) => downloadPem(item)"
  />
  <StateErrorPage
    v-else
    :code="404"
    error-code="REVOCATION_LIST_NOT_FOUND"
    :labels="{ heading: () => 'Revocation list not found' }"
    :title="`No revocation list matches ${String(route.params.id)}`"
    description="It may have been deleted, or the link may be out of date."
  >
    <template #actions>
      <Button
        label="Back to Certificate Manager"
        variant="secondary"
        size="medium"
        icon="az az-arrow-left"
        href="/console/certificate-manager"
      />
    </template>
  </StateErrorPage>
</template>
