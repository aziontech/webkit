<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ConsoleLayoutRoot, { type ConsoleLayoutNavGroup } from '@aziontech/ui/console-layout-root'
  import IconButton from '@aziontech/ui/icon-button'
  import PageHeader from '@aziontech/ui/page-header'
  import Progress from '@aziontech/ui/progress'
  import Tooltip from '@aziontech/ui/tooltip'
  import { ref } from 'vue'

  const navigation: ConsoleLayoutNavGroup[] = [
    {
      items: [
        { id: 'overview', label: 'Overview', icon: 'az az-home', href: '/' },
        { id: 'workloads', label: 'Workloads', icon: 'az az-workloads', href: '/workloads' },
        { id: 'functions', label: 'Functions', icon: 'az az-functions', href: '/functions' }
      ]
    }
  ]

  const navigationOpen = ref(true)
  const requests = { used: 8.4, included: 10 }
  const share = Math.round((requests.used / requests.included) * 100)
</script>

<template>
  <ConsoleLayoutRoot
    v-model:navigation-open="navigationOpen"
    :navigation="navigation"
    :account="{ name: 'Jane Doe', email: 'jane.doe@example.com' }"
    navigation-collapsible="icon"
    active-key="workloads"
  >
    <template #sidebar-secondary="{ rail, compact }">
      <div
        v-if="rail"
        class="flex justify-center"
      >
        <Tooltip
          :content="`Requests: ${share}% of the plan`"
          side="end"
        >
          <IconButton
            icon="az az-gauge"
            :aria-label="`Plan usage: requests at ${share}%`"
            variant="ghost"
            size="medium"
            href="/billing"
          />
        </Tooltip>
      </div>
      <Card v-else-if="!compact">
        <div class="flex flex-col gap-(--spacing-sm)">
          <div class="flex items-baseline justify-between gap-(--spacing-xs)">
            <span class="text-label-sm text-(--text-default)">Requests</span>
            <span class="text-body-xs text-(--text-muted)"
              >{{ requests.used }}M of {{ requests.included }}M</span
            >
          </div>
          <Progress
            :value="share"
            severity="warning"
            size="small"
            aria-label="Requests used this month"
          />
          <Button
            label="Upgrade plan"
            variant="outline"
            size="small"
            href="/billing"
          />
        </div>
      </Card>
    </template>

    <div class="layout-boundary">
      <div class="layout-column">
        <PageHeader
          title="Workloads"
          description="Applications and functions running in this account."
        />
      </div>
    </div>
  </ConsoleLayoutRoot>
</template>
