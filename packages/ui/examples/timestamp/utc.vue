<script setup>
  import ConfigProvider from '@aziontech/ui/config-provider'
  import Timestamp from '@aziontech/ui/timestamp'

  const NOW = Date.UTC(2026, 10, 14, 12, 10)
  const VALUE = '2026-11-14T12:04:31Z'
</script>

<template>
  <ConfigProvider
    :now="NOW"
    time-zone="America/New_York"
  >
    <p class="text-body-sm text-(--text-default)">
      Request received
      <Timestamp
        :value="VALUE"
        format="utc"
      />
    </p>
  </ConfigProvider>
</template>
