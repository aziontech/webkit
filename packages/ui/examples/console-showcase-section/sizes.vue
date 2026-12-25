<script setup>
  import ConsoleMockup from '@aziontech/ui/console-mockup'
  import ConsoleShowcaseSection from '@aziontech/ui/console-showcase-section'

  const sizes = [
    { value: 'small', label: 'Small' },
    { value: 'medium', label: 'Medium' },
    { value: 'large', label: 'Large' }
  ]
</script>

<template>
  <div class="flex w-full flex-col">
    <ConsoleShowcaseSection
      v-for="size in sizes"
      :key="size.value"
      :size="size.value"
      :eyebrow="size.label"
      title="One console for every workload"
      description="Deploy, observe and secure from the same place."
      :crop="0.22"
    >
      <template #scene>
        <ConsoleMockup name="workloads-list" />
      </template>
    </ConsoleShowcaseSection>
  </div>
</template>
