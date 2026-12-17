<script setup>
  import ConfigProvider from '@aziontech/ui/config-provider'
  import Countdown from '@aziontech/ui/countdown'

  const NOW = Date.UTC(2026, 10, 24, 14, 45)
  const HOUR = 3_600_000
</script>

<template>
  <ConfigProvider :now="NOW">
    <Countdown
      :deadline="NOW - 0.25 * HOUR"
      label="First reply"
    />
  </ConfigProvider>
</template>
