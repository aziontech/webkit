<script setup lang="ts">
  import CodeBlock from '@aziontech/ui/code-block'
  import ListState from '@aziontech/ui/list-state'
  import Select from '@aziontech/ui/select'
  import { computed, ref, useId, watch } from 'vue'

  import { format, messages as t } from '../lib/i18n'
  import type { Highlighted } from '../lib/types'

  const props = defineProps<{
    files: string[]
    folder: string
    load: () => Promise<Record<string, Highlighted>>
  }>()

  const fileLabelId = useId()
  const file = ref('')
  const loading = ref(false)
  const failed = ref(false)
  const sources = ref<Record<string, Highlighted>>({})

  const options = computed(() => props.files.map((name) => ({ value: name, label: name })))
  const tabs = computed(() => {
    const source = sources.value[file.value]
    if (!source) return []
    const vue = file.value.endsWith('.vue')
    return [
      {
        label: file.value,
        value: 'source',
        code: source.code,
        language: vue ? 'vue' : 'ts',
        fileName: `${props.folder}/${file.value}`,
        ...(vue ? { fileIcon: 'az-color az-vue' } : {})
      }
    ]
  })

  async function read() {
    const { files } = props
    loading.value = true
    failed.value = false
    const loaded = await props.load().catch(() => ({}))
    if (files !== props.files) return
    sources.value = loaded
    failed.value = !Object.keys(loaded).length
    loading.value = false
  }

  watch(
    () => props.files,
    (files) => {
      file.value = files[0] ?? ''
      void read()
    },
    { immediate: true }
  )
</script>

<template>
  <div
    class="flex h-[max(20rem,min(42rem,calc(100svh-16rem)))] min-w-0 flex-col gap-(--spacing-sm) p-(--spacing-md)"
  >
    <div
      v-if="files.length > 1"
      class="flex min-w-0 items-center gap-(--spacing-xs)"
    >
      <span
        :id="fileLabelId"
        class="shrink-0 text-label-sm text-(--text-muted)"
        >{{ t.blockFile }}</span
      >
      <Select
        v-model="file"
        :options="options"
        :aria-labelledby="fileLabelId"
        size="medium"
        class="w-full max-w-(--container-sm)"
      >
        <Select.Trigger />
        <Select.Content />
      </Select>
    </div>
    <CodeBlock
      v-if="tabs.length"
      :key="file"
      class="min-h-0 flex-1"
      :tabs="tabs"
      :copy-aria-label="format(t.copyBlockCode, { file })"
      default-value="source"
      fill
    />
    <ListState
      v-else
      :loading="loading"
      :error="failed ? t.codeLoadFailed : ''"
      :count="0"
      @retry="read"
    />
  </div>
</template>
