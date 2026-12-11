<script setup>
  import Button from '@aziontech/ui/button'
  import PopoverClose from '@aziontech/ui/popover-close'
  import PopoverContent from '@aziontech/ui/popover-content'
  import PopoverHeader from '@aziontech/ui/popover-header'
  import PopoverRoot from '@aziontech/ui/popover-root'
  import PopoverTitle from '@aziontech/ui/popover-title'
  import PopoverTrigger from '@aziontech/ui/popover-trigger'

  const workloads = [
    { name: 'production', domain: 'example.com' },
    { name: 'staging', domain: 'staging.example.com' },
    { name: 'site-assets', domain: 'assets.example.com' },
    { name: 'docs-site', domain: 'docs.example.com' },
    { name: 'acme-store', domain: 'store.example.com' },
    { name: 'api', domain: 'api.example.com' },
    { name: 'preview', domain: 'preview.example.com' },
    { name: 'sandbox', domain: 'sandbox.example.com' }
  ]
</script>

<template>
  <ul
    aria-label="Workloads"
    class="h-[20rem] w-full max-w-(--container-md) overflow-y-auto rounded-(--shape-card) border border-(--border-default)"
  >
    <li
      v-for="workload in workloads"
      :key="workload.name"
      class="flex items-center justify-between gap-(--spacing-sm) px-(--spacing-md) py-(--spacing-sm) not-last:border-b not-last:border-(--border-default)"
    >
      <span class="min-w-0 truncate text-body-md text-(--text-default)">{{ workload.name }}</span>
      <PopoverRoot side="auto">
        <PopoverTrigger>
          <Button
            variant="outline"
            size="small"
            label="Details"
          />
        </PopoverTrigger>
        <PopoverContent>
          <PopoverHeader>
            <PopoverTitle>{{ workload.name }}</PopoverTitle>
            <PopoverClose />
          </PopoverHeader>
          <p class="p-(--spacing-md) text-body-sm text-(--text-default)">
            Serves {{ workload.domain }}. This panel opens below its row, and above it when the list
            has no room below.
          </p>
        </PopoverContent>
      </PopoverRoot>
    </li>
  </ul>
</template>
