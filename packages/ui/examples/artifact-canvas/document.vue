<script setup>
  import ArtifactCanvas from '@aziontech/ui/artifact-canvas'
  import Button from '@aziontech/ui/button'
  import IconButton from '@aziontech/ui/icon-button'
  import StreamingResponse from '@aziontech/ui/streaming-response'
  import { computed, nextTick, ref } from 'vue'

  const summary = [
    '# Cache migration plan',
    '',
    'Move acme-store from one cache setting for every route to a setting per route, so product pages stay cached for a day and the cart is never cached.',
    '',
    '## Steps',
    '',
    '1. Create a cache setting for `/products/*` with a TTL of 86400 seconds.',
    '2. Bypass the cache for `/cart` and `/checkout`.',
    '3. Purge the cache of shop.example.com after the deploy.'
  ]
  const versions = [
    summary.join('\n'),
    [
      ...summary,
      '',
      '## Rollback',
      '',
      'Redeploy the previous version of the workload from its deployment history. The old cache setting comes back with it.'
    ].join('\n')
  ]
  const version = ref(versions.length - 1)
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
  const status = ref('')
  const meta = computed(() => {
    const sections = versions[version.value].split('\n## ').length - 1
    return `Markdown, ${sections} ${sections === 1 ? 'section' : 'sections'}`
  })

  const onCopy = () => {
    status.value = `Version ${version.value + 1} copied.`
  }
  const onEdit = () => {
    status.value = `Version ${version.value + 1} opened in the editor.`
  }
</script>

<template>
  <div
    ref="rootEl"
    class="flex w-full max-w-(--container-md) flex-col gap-(--spacing-sm)"
  >
    <div
      v-if="open"
      class="h-(--container-sm) overflow-hidden rounded-(--shape-card) border border-(--border-default)"
    >
      <ArtifactCanvas
        ref="canvasEl"
        v-model:version="version"
        title="cache-migration-plan.md"
        :meta="meta"
        type="document"
        :versions="versions.length"
        :copy-value="versions[version]"
        :download-href="`data:text/markdown;charset=utf-8,${encodeURIComponent(versions[version])}`"
        @copy="onCopy"
        @close="hide"
      >
        <template #actions>
          <IconButton
            icon="az az-file-pen"
            variant="ghost"
            size="small"
            aria-label="Edit cache-migration-plan.md"
            @click="onEdit"
          />
        </template>
        <template #default="{ version: shown }">
          <div class="p-(--spacing-md)">
            <StreamingResponse :content="versions[shown]" />
          </div>
        </template>
      </ArtifactCanvas>
    </div>
    <Button
      v-if="!open"
      class="self-start"
      label="Open cache-migration-plan.md"
      variant="outline"
      size="small"
      @click="show"
    />
    <p
      role="status"
      class="m-0 min-h-5 text-body-sm text-(--text-muted)"
    >
      {{ status }}
    </p>
  </div>
</template>
