<script setup>
  import ConfigProvider from '@aziontech/ui/config-provider'
  import Countdown from '@aziontech/ui/countdown'

  const NOW = Date.UTC(2026, 10, 24, 14, 45)
</script>

<template>
  <ConfigProvider :now="NOW">
    <Countdown
      deadline="2026-11-25T18:00:00Z"
      label="Resolution"
      paused
    />
  </ConfigProvider>
</template>
