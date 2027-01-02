<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import PageHeader from '@aziontech/ui/page-header'
  import Tabs from '@aziontech/ui/tabs'
  import { computed } from 'vue'
  import { useRouter } from 'vue-router'

  export type MarketplaceSection = 'templates' | 'integrations'

  const props = defineProps<{
    section: MarketplaceSection
  }>()

  const router = useRouter()

  const SECTIONS: { value: MarketplaceSection; label: string }[] = [
    { value: 'templates', label: 'Templates' },
    { value: 'integrations', label: 'Integrations' }
  ]

  const tab = computed<string>({
    get: () => props.section,
    set: (value) => {
      if (value !== props.section)
        router.push(
          value === 'templates' ? '/console/marketplace/templates' : '/console/marketplace'
        )
    }
  })
</script>

<template>
  <PageHeader
    title="Marketplace"
    description="Start a project from a template, or add an integration to your applications."
  >
    <template #actions>
      <Button
        label="Documentation"
        aria-label="Documentation (opens in a new tab)"
        icon="az az-book"
        variant="outline"
        size="medium"
        href="https://example.com/docs/marketplace"
        target="_blank"
      />
    </template>
    <template #tabs>
      <Tabs v-model="tab">
        <Tabs.List>
          <Tabs.Trigger
            v-for="item in SECTIONS"
            :key="item.value"
            :value="item.value"
            :label="item.label"
          />
        </Tabs.List>
      </Tabs>
    </template>
  </PageHeader>
</template>
