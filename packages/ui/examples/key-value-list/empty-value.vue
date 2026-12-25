<script setup>
  import KeyValueList from '@aziontech/ui/key-value-list'
  import TableCellLink from '@aziontech/ui/table-cell-link'
</script>

<template>
  <KeyValueList aria-label="Domain settings">
    <KeyValueList.Item label="Domain">
      <TableCellLink
        label="shop.example.com"
        href="https://shop.example.com"
      />
    </KeyValueList.Item>
    <KeyValueList.Item label="Custom certificate" />
    <KeyValueList.Item label="Origin shield" />
  </KeyValueList>
</template>
