<script setup>
  import ConfigProvider from '@aziontech/ui/config-provider'
  import Countdown from '@aziontech/ui/countdown'

  const NOW = Date.UTC(2026, 10, 24, 9, 0)
</script>

<template>
  <ConfigProvider :now="NOW">
    <Countdown
      deadline="2026-12-24T09:00:00Z"
      type="expiry"
      label="Certificate"
    />
  </ConfigProvider>
</template>
