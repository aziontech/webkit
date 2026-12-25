<script setup>
  import ConsoleMockup from '@aziontech/ui/console-mockup'
</script>

<template>
  <div class="grid w-full grid-cols-1 gap-(--spacing-lg) md:grid-cols-2">
    <div class="h-80 w-full [--console-mockup-fade-start:80%]">
      <ConsoleMockup
        name="workload-topology"
        variant="window"
        fade="bottom"
      />
    </div>
    <div class="h-80 w-full min-w-0 overflow-clip p-(--spacing-xl)">
      <ConsoleMockup
        name="edge-dns-record"
        variant="window"
      />
    </div>
  </div>
</template>
