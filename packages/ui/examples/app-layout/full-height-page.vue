<script setup>
  import AppHeader from '@aziontech/ui/app-header'
  import AppLayout from '@aziontech/ui/app-layout'
  import Brand from '@aziontech/ui/brand'
  import Breadcrumb from '@aziontech/ui/breadcrumb-root'
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'
  import PageHeader from '@aziontech/ui/page-header'

  const crumbs = [{ label: 'Workloads', href: '/workloads' }, { label: 'Domains' }]
</script>

<template>
  <div class="h-dvh">
    <AppLayout>
      <template #header>
        <AppHeader aria-label="Console">
          <AppHeader.Start>
            <AppHeader.Brand
              href="/"
              aria-label="Azion home"
            >
              <Brand size="small" />
            </AppHeader.Brand>
          </AppHeader.Start>
          <AppHeader.Center />
          <AppHeader.End />
        </AppHeader>
      </template>

      <template #breadcrumbs>
        <Breadcrumb :items="crumbs" />
      </template>

      <main
        class="flex min-h-full flex-col gap-(--spacing-lg) px-(--layout-boundary-inline) py-(--spacing-md)"
      >
        <PageHeader
          title="Domains"
          description="The addresses this workload answers on."
        />
        <div class="flex flex-1 items-center justify-center">
          <EmptyState
            title="No domain yet"
            description="Add a domain to route its traffic to this workload."
            icon="az az-globe"
          >
            <template #actions>
              <Button
                variant="primary"
                label="Add domain"
              />
            </template>
          </EmptyState>
        </div>
      </main>
    </AppLayout>
  </div>
</template>
