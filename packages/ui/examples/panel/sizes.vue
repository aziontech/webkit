<script setup>
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelHeader from '@aziontech/ui/panel-header'
  import Panel from '@aziontech/ui/panel-root'

  const sizes = [
    { value: 'small', label: 'Small', use: 'A confirmation or a short form.' },
    { value: 'medium', label: 'Medium', use: 'A form or a setting with a few fields.' },
    { value: 'large', label: 'Large', use: 'A form with sections, or code.' },
    { value: 'xlarge', label: 'Extra large', use: 'A table or a wide preview.' }
  ]
</script>

<template>
  <div class="flex w-full flex-col gap-(--spacing-md)">
    <Panel
      v-for="size in sizes"
      :key="size.value"
      :size="size.value"
    >
      <PanelHeader>
        <h2 class="text-title-lg text-(--text-default)">{{ size.label }}</h2>
      </PanelHeader>
      <PanelBody>
        <p class="text-body-sm text-(--text-muted)">{{ size.use }}</p>
      </PanelBody>
    </Panel>
  </div>
</template>
