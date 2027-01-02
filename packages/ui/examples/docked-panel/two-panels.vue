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

  const activity = [
    { id: 'purge', text: 'Jane Doe purged www.example.com', time: '14:12' },
    { id: 'deploy', text: 'Build b-4791 went live', time: '13:58' },
    { id: 'domain', text: 'Alex Kim added shop.example.com', time: '11:20' }
  ]

  const notesPanel = useTemplateRef('notes-panel')
  const activityPanel = useTemplateRef('activity-panel')
  const notesOpen = ref(true)
  const activityOpen = ref(true)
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
        :aria-expanded="notesPanel?.shown() ?? false"
        @click="notesPanel?.toggle()"
      />
      <Button
        label="Activity"
        variant="outline"
        size="medium"
        :aria-expanded="activityPanel?.shown() ?? false"
        @click="activityPanel?.toggle()"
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
        ref="notes-panel"
        v-model:open="notesOpen"
        pinned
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
      <DockedPanel
        ref="activity-panel"
        v-model:open="activityOpen"
        pinned
        side="bottom"
        title="Activity"
      >
        <ul
          class="m-0 flex min-h-0 flex-1 list-none flex-col overflow-auto px-(--spacing-lg) py-(--spacing-sm)"
        >
          <li
            v-for="entry in activity"
            :key="entry.id"
            class="flex justify-between gap-(--spacing-md) border-b border-(--border-muted) py-(--spacing-sm) text-body-sm"
          >
            <span class="min-w-0">{{ entry.text }}</span>
            <span class="shrink-0 text-(--text-muted)">{{ entry.time }}</span>
          </li>
        </ul>
      </DockedPanel>
    </template>
  </ConsoleLayoutRoot>
</template>
