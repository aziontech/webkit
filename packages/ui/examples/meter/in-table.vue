<script setup>
  import Meter from '@aziontech/ui/meter'
  import Table from '@aziontech/ui/table'

  const bands = [
    { value: 75, severity: 'warning', label: 'Near the limit' },
    { value: 90, severity: 'danger', label: 'At the limit' }
  ]
  const buckets = [
    { name: 'site-assets', used: 3.1 },
    { name: 'video-archive', used: 8.4 },
    { name: 'logs-2026', used: 9.7 }
  ]
  const gb = (value) => `${value} GB`
</script>

<template>
  <Table
    bordered
    class="max-w-xl"
  >
    <Table.Header>
      <Table.Row>
        <Table.HeadCell principal>Bucket</Table.HeadCell>
        <Table.HeadCell>Used of 10 GB</Table.HeadCell>
      </Table.Row>
    </Table.Header>
    <Table.Body>
      <Table.Row
        v-for="bucket in buckets"
        :key="bucket.name"
      >
        <Table.Cell principal>{{ bucket.name }}</Table.Cell>
        <Table.Cell>
          <div class="flex w-full min-w-0 items-center gap-(--spacing-sm)">
            <Meter
              :aria-label="`Storage used by ${bucket.name}`"
              :value="bucket.used"
              :max="10"
              :thresholds="bands.map((band) => ({ ...band, value: band.value / 10 }))"
              :format-value="gb"
              size="small"
              class="min-w-0 flex-1"
            />
            <span
              aria-hidden="true"
              class="shrink-0 tabular-nums"
              ><bdi>{{ gb(bucket.used) }}</bdi></span
            >
          </div>
        </Table.Cell>
      </Table.Row>
    </Table.Body>
  </Table>
</template>
