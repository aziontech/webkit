<script setup>
  import ArtifactCanvas from '@aziontech/ui/artifact-canvas'
  import Button from '@aziontech/ui/button'
  import Table from '@aziontech/ui/table'
  import { nextTick, onBeforeUnmount, ref } from 'vue'

  const rows = [
    { country: 'United States', requests: '1,204,330', hit: '92%' },
    { country: 'United Kingdom', requests: '884,102', hit: '89%' },
    { country: 'Portugal', requests: '120,448', hit: '95%' }
  ]
  const csv = [
    'country,requests,hit',
    ...rows.map((row) => `${row.country},"${row.requests}",${row.hit}`)
  ].join('\n')
  const downloadHref = `data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`
  const open = ref(true)
  const canvasEl = ref(null)
  const rootEl = ref(null)

  const show = async () => {
    open.value = true
    await nextTick()
    canvasEl.value?.focus()
  }
  const hide = async () => {
    open.value = false
    await nextTick()
    rootEl.value?.querySelector('button')?.focus()
  }
  const streaming = ref(false)
  let timer = 0

  const regenerate = () => {
    streaming.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      streaming.value = false
    }, 1500)
  }
  onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div
    ref="rootEl"
    class="flex w-full max-w-(--container-md) flex-col gap-(--spacing-sm)"
  >
    <div
      v-if="open"
      class="h-(--container-3xs) overflow-hidden rounded-(--shape-card) border border-(--border-default)"
    >
      <ArtifactCanvas
        ref="canvasEl"
        title="cache-hits-by-country.csv"
        meta="Last 7 days, 3 rows"
        type="table"
        :streaming="streaming"
        :download-href="downloadHref"
        @close="hide"
      >
        <Table density="compact">
          <Table.Header>
            <Table.Row>
              <Table.HeadCell principal>Country</Table.HeadCell>
              <Table.HeadCell align="end">Requests</Table.HeadCell>
              <Table.HeadCell align="end">Hit ratio</Table.HeadCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            <Table.Row
              v-for="row in rows"
              :key="row.country"
            >
              <Table.Cell principal>{{ row.country }}</Table.Cell>
              <Table.Cell align="end"
                ><span class="tabular-nums"><bdi>{{ row.requests }}</bdi></span></Table.Cell
              >
              <Table.Cell align="end"
                ><span class="tabular-nums"><bdi>{{ row.hit }}</bdi></span></Table.Cell
              >
            </Table.Row>
          </Table.Body>
        </Table>
      </ArtifactCanvas>
    </div>
    <Button
      key="button-1"
      v-if="!open"
      class="self-start"
      label="Open cache-hits-by-country.csv"
      variant="outline"
      size="small"
      @click="show"
    />
    <Button
      key="button-2"
      v-else
      class="self-start"
      label="Regenerate"
      variant="outline"
      size="small"
      icon="az az-refresh"
      :loading="streaming"
      @click="regenerate"
    />
  </div>
</template>
