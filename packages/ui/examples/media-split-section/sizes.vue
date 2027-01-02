<script setup>
  import MediaSplitSection from '@aziontech/ui/media-split-section'

  const sizes = [
    { value: 'medium', label: 'Medium' },
    { value: 'large', label: 'Large' }
  ]
</script>

<template>
  <div class="flex w-full flex-col">
    <MediaSplitSection
      v-for="size in sizes"
      :key="size.value"
      :size="size.value"
      :eyebrow="size.label"
      title="Four values shape every role at Azion"
      description="Quality, Drive, Accountability, and Innovation guide how we work every day."
      :scene="{ component: 'BrandGlobeScene' }"
    />
  </div>
</template>
