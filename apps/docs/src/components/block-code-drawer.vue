<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Drawer from '@aziontech/ui/drawer'
  import ListState from '@aziontech/ui/list-state'
  import Select from '@aziontech/ui/select'
  import { computed, ref, useId, watch } from 'vue'

  import { blockInstallTabs } from '../lib/block-install'
  import { format, messages as t } from '../lib/i18n'
  import { loadBlockSources } from '../lib/route-data'
  import type { BlockDoc, BlockIndexItem, BlockStateDoc, Highlighted } from '../lib/types'
  import { sentenceTitle } from '../lib/words'
  import CodeBlock from './docs-code-block.vue'
  import RawHtml from './raw-html.vue'

  const props = defineProps<{
    block: BlockIndexItem
    doc: BlockDoc
    state: BlockStateDoc | null
  }>()

  const open = defineModel<boolean>('open', { default: false })

  const fileLabelId = useId()
  const file = ref('')
  const loading = ref(false)
  const failed = ref(false)
  const sources = ref<Record<string, Highlighted>>({})

  const title = computed(() => (props.state ? sentenceTitle(props.state.name) : ''))
  const files = computed(() =>
    [...new Set([...(props.state ? [props.state.file] : []), ...props.doc.files])].map((name) => ({
      value: name,
      label: name
    }))
  )
  const codeTabs = computed(() => {
    const source = sources.value[file.value]
    if (!source) return []
    const vue = file.value.endsWith('.vue')
    return [
      {
        label: file.value,
        value: 'source',
        code: source.code,
        language: vue ? 'vue' : 'ts',
        fileName: `blocks/${props.block.dir}/${file.value}`,
        ...(vue ? { fileIcon: 'az-color az-vue' } : {})
      }
    ]
  })
  const frameHref = computed(() =>
    props.state ? `/frame/block/${props.block.id}/${props.state.slug}/` : ''
  )

  async function load() {
    const { dir } = props.block
    loading.value = true
    failed.value = false
    const loaded = await loadBlockSources(dir).catch(() => ({}))
    if (dir !== props.block.dir) return
    sources.value = loaded
    failed.value = !Object.keys(loaded).length
    loading.value = false
  }

  watch(
    () => [open.value, props.state?.file] as const,
    ([isOpen, stateFile]) => {
      if (!isOpen || !stateFile) return
      file.value = stateFile
      if (!sources.value[stateFile]) void load()
    },
    { immediate: true }
  )
</script>

<template>
  <Drawer
    v-model:open="open"
    dismissible
    side="end"
    size="large"
  >
    <Drawer.Content>
      <Drawer.Header class="w-full">
        <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
          <p class="text-label-sm text-(--text-muted)">{{ block.title }}</p>
          <Drawer.Title>{{ title }}</Drawer.Title>
          <Drawer.Description v-if="state?.summary">
            <span class="[&_code]:text-body-code-sm [&_code]:text-(--text-default)">
              <RawHtml
                tag="span"
                :html="state.summary"
              />
            </span>
          </Drawer.Description>
        </div>
      </Drawer.Header>
      <Drawer.Body>
        <div
          v-if="state"
          class="flex h-full min-h-0 min-w-0 flex-col gap-(--layout-group-gap)"
        >
          <section
            class="flex min-w-0 flex-col gap-(--spacing-xs)"
            aria-labelledby="block-code-install"
          >
            <h3
              id="block-code-install"
              class="text-title-sm"
            >
              {{ t.galleryInstallation }}
            </h3>
            <CodeBlock
              :tabs="blockInstallTabs(block.id)"
              default-value="cli"
              :show-line-numbers="false"
            />
          </section>
          <section
            class="flex min-h-80 min-w-0 flex-1 flex-col gap-(--spacing-xs)"
            aria-labelledby="block-code-source"
          >
            <div class="flex min-w-0 flex-wrap items-center justify-between gap-(--spacing-xs)">
              <h3
                id="block-code-source"
                class="text-title-sm"
              >
                {{ t.code }}
              </h3>
              <Button
                :label="t.openInNewTab"
                :aria-label="`${t.openInNewTab}: ${block.title} ${title}`"
                :href="frameHref"
                target="_blank"
                icon="az az-external-link"
                icon-position="trailing"
                variant="outline"
                size="small"
              />
            </div>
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
                :options="files"
                :aria-labelledby="fileLabelId"
                size="medium"
                class="w-full max-w-(--container-sm)"
              >
                <Select.Trigger />
                <Select.Content />
              </Select>
            </div>
            <CodeBlock
              v-if="codeTabs.length"
              :key="file"
              class="min-h-0 flex-1"
              :tabs="codeTabs"
              :copy-aria-label="format(t.copyBlockCode, { file })"
              default-value="source"
              fill
            />
            <ListState
              v-else
              :loading="loading"
              :error="failed ? t.codeLoadFailed : ''"
              :count="0"
              @retry="load"
            />
          </section>
        </div>
      </Drawer.Body>
    </Drawer.Content>
  </Drawer>
</template>
