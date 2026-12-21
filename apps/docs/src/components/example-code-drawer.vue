<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Drawer from '@aziontech/ui/drawer'
  import { computed } from 'vue'

  import { format, messages as t } from '../lib/i18n'
  import { setupCommands } from '../lib/install-commands'
  import { cached, keys } from '../lib/route-data'
  import { PACKAGE_MANAGERS, setPackageManager, settings } from '../lib/settings'
  import type { ComponentDoc, ComponentExample, Highlighted } from '../lib/types'
  import { exampleStem } from '../lib/usage-example'
  import { sentenceTitle } from '../lib/words'
  import CodeBlock from './docs-code-block.vue'
  import RawHtml from './raw-html.vue'

  const props = defineProps<{
    doc: ComponentDoc
    component: string
    example: ComponentExample | null
  }>()

  const dir = computed(() => props.doc.exampleDir ?? '')

  const open = defineModel<boolean>('open', { default: false })

  const installTabs = PACKAGE_MANAGERS.map((manager) => ({
    label: manager,
    value: manager,
    language: 'bash',
    code: setupCommands(manager)
  }))

  const manager = computed({
    get: () => settings.packageManager as string,
    set: setPackageManager
  })

  const title = computed(() => (props.example ? sentenceTitle(props.example.name) : ''))
  const context = computed(() =>
    props.example?.group
      ? format(t.galleryDrawerContext, { component: props.component, group: props.example.group })
      : props.component
  )

  const codeTabs = computed(() => {
    const example = props.example
    if (!example) return []
    const source = cached<Highlighted>(keys.exampleSource(dir.value, example.file))
    const data = example.json
      ? cached<Highlighted>(keys.exampleSource(dir.value, example.json))
      : undefined
    return [
      ...(source
        ? [
            {
              label: example.file,
              value: 'source',
              code: source.code,
              language: 'vue',
              fileName: `examples/${dir.value}/${example.file}`,
              fileIcon: 'az-color az-vue'
            }
          ]
        : []),
      ...(data && example.json
        ? [
            {
              label: example.json,
              value: 'data',
              code: data.code,
              language: 'json',
              fileName: `examples/${dir.value}/${example.json}`
            }
          ]
        : [])
    ]
  })

  const frameHref = computed(() =>
    props.example
      ? `/frame/example/${dir.value}/${exampleStem(props.example.file)}?view=centered`
      : ''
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
          <p
            class="text-label-sm text-(--text-muted)"
            data-gallery-drawer-context
          >
            {{ context }}
          </p>
          <Drawer.Title>{{ title }}</Drawer.Title>
          <Drawer.Description
            v-if="example?.summary"
            data-gallery-drawer-description
          >
            <span class="[&_code]:text-body-code-sm [&_code]:text-(--text-default)">
              <RawHtml
                tag="span"
                :html="example.summary"
              />
            </span>
          </Drawer.Description>
        </div>
      </Drawer.Header>
      <Drawer.Body>
        <div
          v-if="example"
          class="flex h-full min-h-0 min-w-0 flex-col gap-(--layout-group-gap)"
        >
          <section
            class="flex min-w-0 flex-col gap-(--spacing-xs)"
            aria-labelledby="example-code-install"
          >
            <h3
              id="example-code-install"
              class="text-title-sm"
            >
              {{ t.galleryInstallation }}
            </h3>
            <CodeBlock
              v-model="manager"
              :tabs="installTabs"
              :copy-aria-label="format(t.galleryCopySetup, { manager })"
              :show-line-numbers="false"
            />
          </section>
          <section
            class="flex min-h-80 min-w-0 flex-1 flex-col gap-(--spacing-xs)"
            aria-labelledby="example-code-source"
            data-gallery-drawer-code
          >
            <div class="flex min-w-0 flex-wrap items-center justify-between gap-(--spacing-xs)">
              <h3
                id="example-code-source"
                class="text-title-sm"
              >
                {{ t.code }}
              </h3>
              <Button
                :label="t.openInNewTab"
                :aria-label="`${t.openInNewTab}: ${component} ${title}`"
                :href="frameHref"
                target="_blank"
                icon="az az-external-link"
                icon-position="trailing"
                variant="outline"
                size="small"
              />
            </div>
            <CodeBlock
              v-if="codeTabs.length"
              :key="example.file"
              class="min-h-0 flex-1"
              :tabs="codeTabs"
              :copy-aria-label="format(t.galleryCopyExampleCode, { example: title })"
              default-value="source"
              fill
            />
          </section>
        </div>
      </Drawer.Body>
    </Drawer.Content>
  </Drawer>
</template>
