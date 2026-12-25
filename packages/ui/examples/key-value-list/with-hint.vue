<script setup>
  import Hint from '@aziontech/ui/hint'
  import KeyValueList from '@aziontech/ui/key-value-list'
</script>

<template>
  <KeyValueList aria-label="Workload placement">
    <KeyValueList.Item label="Region">
      <template #info>
        <Hint content="Where the workload was first provisioned." />
      </template>
      US East (Virginia)
    </KeyValueList.Item>
    <KeyValueList.Item label="Created">Nov 10, 2026, 2:32 PM</KeyValueList.Item>
  </KeyValueList>
</template>
