<script setup>
  import ArtifactPreview from '@aziontech/ui/artifact-preview'
  import Button from '@aziontech/ui/button'
  import CodeBlock from '@aziontech/ui/code-block'
  import StreamingResponse from '@aziontech/ui/streaming-response'
  import { onBeforeUnmount, onMounted, ref } from 'vue'

  const full = [
    'Your cache hit ratio dropped because **query strings** reach the cache key.',
    '',
    'Ignore the parameters that do not change the response, then purge the affected paths so the new key takes effect:',
    '',
    '```bash',
    'azion purge urls --urls https://www.example.com/search',
    '```'
  ].join('\n')
  const rules = JSON.stringify(
    { cache_by_query_string: 'ignore', query_string_fields: ['utm_source'] },
    null,
    2
  )

  const content = ref('')
  const streaming = ref(false)
  let timer

  function play() {
    clearInterval(timer)
    content.value = ''
    streaming.value = true
    let index = 0
    timer = setInterval(() => {
      index = Math.min(full.length, index + 4)
      content.value = full.slice(0, index)
      if (index >= full.length) {
        clearInterval(timer)
        streaming.value = false
      }
    }, 40)
  }

  onMounted(play)
  onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <div class="flex w-full max-w-(--container-3xl) flex-col items-start gap-(--spacing-md)">
    <StreamingResponse
      :content="content"
      :streaming="streaming"
    />
    <ArtifactPreview
      v-if="!streaming && content"
      class="w-full"
      title="cache-rules.json"
      description="Cache settings for storefront"
      meta="JSON"
      icon="az az-json"
      :copy-value="rules"
    >
      <CodeBlock
        :code="rules"
        language="json"
        :show-line-numbers="false"
        :copyable="false"
        :bordered="false"
      />
    </ArtifactPreview>
    <Button
      label="Replay"
      variant="outline"
      size="small"
      icon="az az-refresh"
      :disabled="streaming"
      @click="play"
    />
  </div>
</template>
