<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConsoleLayoutRoot, { type ConsoleLayoutNavGroup } from '@aziontech/ui/console-layout-root'
  import DockedPanel from '@aziontech/ui/docked-panel'
  import EmptyState from '@aziontech/ui/empty-state'
  import FieldLabel from '@aziontech/ui/field-label'
  import Field from '@aziontech/ui/field-root'
  import PageHeader from '@aziontech/ui/page-header'
  import Textarea from '@aziontech/ui/textarea'
  import { ref, useTemplateRef } from 'vue'

  const navigation: ConsoleLayoutNavGroup[] = [
    {
      items: [
        { id: 'overview', label: 'Overview', icon: 'az az-home', href: '/' },
        { id: 'workloads', label: 'Workloads', icon: 'az az-workloads', href: '/workloads' },
        { id: 'functions', label: 'Functions', icon: 'az az-functions', href: '/functions' }
      ]
    }
  ]

  const panel = useTemplateRef('panel')
  const open = ref(true)
  const pinned = ref(true)
  const notes = ref('')
</script>

<template>
  <ConsoleLayoutRoot
    :navigation="navigation"
    :breadcrumbs="[{ label: 'Workloads', href: '/workloads' }, { label: 'edge-shop' }]"
    :account="{ name: 'Jane Doe', email: 'jane.doe@example.com' }"
    active-key="workloads"
  >
    <template #actions>
      <Button
        label="Notes"
        variant="outline"
        size="medium"
        :aria-expanded="panel?.shown() ?? false"
        @click="panel?.toggle()"
      />
    </template>

    <div class="layout-boundary">
      <div class="layout-column flex flex-col gap-(--layout-group-gap)">
        <PageHeader
          title="edge-shop"
          description="The workload that serves the storefront."
        />
        <EmptyState
          title="No deployments yet"
          description="Deploy the workload to see its history here."
        />
      </div>
    </div>

    <template #docked-panels>
      <DockedPanel
        ref="panel"
        v-model:open="open"
        v-model:pinned="pinned"
        title="Notes"
      >
        <div class="flex min-h-0 flex-1 flex-col px-(--spacing-lg) py-(--spacing-md)">
          <Field>
            <FieldLabel>Notes about edge-shop</FieldLabel>
            <Textarea
              v-model="notes"
              :rows="6"
            />
          </Field>
        </div>
      </DockedPanel>
    </template>
  </ConsoleLayoutRoot>
</template>
