<script setup>
  import ArtifactPreview from '@aziontech/ui/artifact-preview'
  import CodeBlock from '@aziontech/ui/code-block'
  import IconButton from '@aziontech/ui/icon-button'
  import { ref } from 'vue'

  const query = [
    'SELECT id, customer_id, total',
    'FROM orders',
    'WHERE created_at > now() - interval 7 day',
    'ORDER BY total DESC',
    'LIMIT 10;'
  ].join('\n')
  const status = ref('')

  const onRun = () => {
    status.value = 'Query sent to SQL Database.'
  }
  const onCopy = () => {
    status.value = 'Query copied.'
  }
</script>

<template>
  <div class="flex w-full max-w-(--container-3xl) flex-col gap-(--spacing-sm)">
    <ArtifactPreview
      title="top-orders.sql"
      description="Ten biggest orders of the last 7 days"
      meta="5 lines, SQL"
      icon="az az-sql"
      :copy-value="query"
      @copy="onCopy"
    >
      <template #actions>
        <IconButton
          icon="az az-play"
          variant="ghost"
          size="small"
          aria-label="Run top-orders.sql"
          @click="onRun"
        />
      </template>
      <CodeBlock
        :tabs="[{ label: 'SQL', value: 'sql', code: query, language: 'sql' }]"
        :show-line-numbers="false"
        :copyable="false"
        :bordered="false"
      />
    </ArtifactPreview>
    <p
      role="status"
      class="m-0 min-h-5 text-body-sm text-(--text-muted)"
    >
      {{ status }}
    </p>
  </div>
</template>
