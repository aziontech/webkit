<script setup>
  import AppHeader from '@aziontech/ui/app-header'
  import AppLayout from '@aziontech/ui/app-layout'
  import Brand from '@aziontech/ui/brand'
  import Breadcrumb from '@aziontech/ui/breadcrumb-root'
  import HelpPanel from '@aziontech/ui/help-panel'
  import IconButton from '@aziontech/ui/icon-button'
  import Link from '@aziontech/ui/link'
  import PageHeader from '@aziontech/ui/page-header'
  import { onMounted, ref } from 'vue'

  const frameEl = ref(null)
  const toolsOpen = ref(false)

  onMounted(() => {
    toolsOpen.value = (frameEl.value?.clientWidth ?? 0) >= 768
  })

  const crumbs = [{ label: 'Workloads', href: '/workloads' }, { label: 'Firewall' }]
</script>

<template>
  <div
    ref="frameEl"
    class="h-dvh"
  >
    <AppLayout
      v-model:tools-open="toolsOpen"
      tools-label="Help: Firewall"
    >
      <template #header="{ toggleTools }">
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
          <AppHeader.End>
            <IconButton
              icon="az az-circle-help"
              aria-label="Help"
              variant="outline"
              size="medium"
              :aria-pressed="toolsOpen"
              @click="toggleTools"
            />
          </AppHeader.End>
        </AppHeader>
      </template>

      <template #breadcrumbs>
        <Breadcrumb :items="crumbs" />
      </template>

      <main
        class="flex flex-col gap-(--spacing-lg) px-(--layout-boundary-inline) py-(--spacing-md)"
      >
        <PageHeader
          title="Firewall"
          description="The rules that decide which requests reach your workloads."
        />
      </main>

      <template #tools>
        <HelpPanel aria-label="Help: Firewall">
          <HelpPanel.Header
            title="Firewall"
            description="Rules run in order, before the request reaches your code."
          />
          <HelpPanel.Group label="How rules are matched">
            <p>The first rule whose criteria match the request runs its behaviors.</p>
          </HelpPanel.Group>
          <HelpPanel.Footer>
            <Link
              label="Firewall documentation"
              href="https://example.com/docs"
              target="_blank"
            />
          </HelpPanel.Footer>
        </HelpPanel>
      </template>
    </AppLayout>
  </div>
</template>
