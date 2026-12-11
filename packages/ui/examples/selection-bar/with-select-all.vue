<script setup>
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import DataTable from '@aziontech/ui/data-table'
  import SelectionBar from '@aziontech/ui/selection-bar'
  import { computed, ref } from 'vue'

  const rows = [
    { id: '4821', subject: 'Cannot purge the cache of app.example.com', requester: 'Jane Doe' },
    { id: '4822', subject: 'Firewall blocks the checkout callback', requester: 'John Smith' },
    {
      id: '4823',
      subject: 'Certificate renewal failed for api.example.com',
      requester: 'Alex Morgan'
    },
    { id: '4824', subject: 'Invoice shows the wrong billing email', requester: 'Sam Lee' },
    { id: '4825', subject: 'Function logs stopped after the last deploy', requester: 'Priya Patel' }
  ]

  const columns = [
    { accessorKey: 'id', header: 'Ticket' },
    { accessorKey: 'subject', header: 'Subject', grow: 3 },
    { accessorKey: 'requester', header: 'Requester', grow: 2 }
  ]

  const totalCount = 128
  const selectedKeys = ref(rows.map((row) => row.id))
  const allMatching = ref(false)
  const count = computed(() => (allMatching.value ? totalCount : selectedKeys.value.length))

  const clear = () => {
    allMatching.value = false
    selectedKeys.value = []
  }
</script>

<template>
  <div class="flex min-h-96 flex-col">
    <Card :padded="false">
      <DataTable
        v-model:selected-keys="selectedKeys"
        :data="rows"
        :columns="columns"
        row-key="id"
        selectable
        :bordered="false"
      />
    </Card>
    <SelectionBar
      v-if="count"
      :count="count"
      @clear="clear"
    >
      <template
        v-if="!allMatching"
        #start
      >
        <Button
          :label="`Select all ${totalCount} tickets`"
          variant="ghost"
          size="small"
          @click="allMatching = true"
        />
      </template>
      <template #actions>
        <Button
          :label="`Assign (${count})`"
          icon="az az-user"
          variant="outline"
          size="small"
        />
        <Button
          :label="`Close (${count})`"
          icon="az az-circle-check"
          variant="outline"
          size="small"
        />
      </template>
    </SelectionBar>
  </div>
</template>
