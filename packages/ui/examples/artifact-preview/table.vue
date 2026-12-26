<script setup>
  import ArtifactPreview from '@aziontech/ui/artifact-preview'
  import Table from '@aziontech/ui/table'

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
</script>

<template>
  <div class="w-full max-w-(--container-3xl)">
    <ArtifactPreview
      title="cache-hits-by-country.csv"
      description="Last 7 days"
      meta="3 rows"
      icon="az az-table"
      :download-href="downloadHref"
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
    </ArtifactPreview>
  </div>
</template>
