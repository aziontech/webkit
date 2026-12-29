<script setup>
  import CopyText from '@aziontech/ui/copy-text'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import TableCellLink from '@aziontech/ui/table-cell-link'
</script>

<template>
  <KeyValueList aria-label="Workload details">
    <KeyValueList.Item label="Workload ID">
      <CopyText
        value="1752167890"
        aria-label="Copy workload ID"
        size="small"
        :bordered="false"
      />
    </KeyValueList.Item>
    <KeyValueList.Item label="Status">
      <StatusIndicator
        severity="success"
        label="Active"
      />
    </KeyValueList.Item>
    <KeyValueList.Item label="Created">Nov 10, 2026, 2:32 PM</KeyValueList.Item>
    <KeyValueList.Item label="Region">US East (Virginia)</KeyValueList.Item>
    <KeyValueList.Item label="Domain">
      <TableCellLink
        label="shop.example.com"
        href="https://shop.example.com"
        icon="az az-globe"
      />
    </KeyValueList.Item>
  </KeyValueList>
</template>
