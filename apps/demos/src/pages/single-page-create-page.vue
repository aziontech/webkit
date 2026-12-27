<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'

  import CreatePage, {
    type CreatePageLabels,
    type CreatePageValues
  } from '../blocks/create-page.vue'
  import { useSettledLeave } from '../lib/leave'
  import { account, createResource } from '../lib/store'

  const LABELS: CreatePageLabels = {
    account: account.email,
    domains: 'Resources',
    createDomain: 'Create resource',
    backToDomains: 'Back to resources',
    domainDescription: 'A resource serves your app on its domains.',
    domainError: 'Could not create the resource.',
    domainGeneralHint:
      'The two fields a resource needs: what it is called here, and the domain it serves.',
    domainNameDescription: 'Identifies the resource in this list. It is not the domain.',
    domainNamePlaceholder: 'my-resource',
    domainHostDescription: 'The hostname the resource serves, such as example.com.',
    domainTags: 'Resource tags',
    dnssecDescription:
      "Signs the DNS answers for the resource's domain so a resolver can detect spoofing.",
    domainActiveDescription: 'When active, the resource serves traffic on its domain.'
  }

  const router = useRouter()
  const { leave, leaveLater } = useSettledLeave()
  const saving = ref(false)

  const onSubmit = (_event: Event, values: CreatePageValues) => {
    const leaveForm = leaveLater()
    saving.value = true
    setTimeout(() => {
      const resource = createResource(values)
      saving.value = false
      toast.success(`${resource.name} created.`, { closable: true })
      leaveForm(`/console/resources/${resource.id}`)
    }, 600)
  }
</script>

<template>
  <CreatePage
    account="name@example.com"
    class="max-h-(--demo-viewport-height)"
    :loading="saving"
    :labels="LABELS"
    home-href="/console/resources"
    list-href="/console/resources"
    @submit="onSubmit"
    @cancel="leave('/console/resources')"
    @account="router.push('/console/settings')"
  />
</template>
