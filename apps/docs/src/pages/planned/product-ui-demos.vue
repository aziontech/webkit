<script setup lang="ts">
  import Accordion from '@aziontech/ui/accordion'
  import index from '@aziontech/ui/catalog/demos.json'
  import CopyButton from '@aziontech/ui/copy-button'
  import Link from '@aziontech/ui/link'
  import { computed, onMounted } from 'vue'

  import InteractiveOnly from '../../components/interactive-only.vue'
  import { demoFlowAnchor, DEMOS_BASE, demoSurface } from '../../lib/demos'
  import { messages } from '../../lib/i18n'

  const t = messages

  const GROUPS = [
    { surface: 'app', title: 'demosConsole', summary: 'demosConsoleSummary' },
    { surface: 'site', title: 'demosSite', summary: 'demosSiteSummary' },
    { surface: 'docs', title: 'demosDocs', summary: 'demosDocsSummary' }
  ] as const

  const flows = index.flows.map((flow) => ({
    name: flow.name,
    title: flow.title,
    description: flow.description,
    anchor: demoFlowAnchor(flow.name),
    surface: demoSurface(flow.name),
    href: `${DEMOS_BASE}${flow.items[0]?.url ?? ''}`,
    command: `npx @aziontech/ui add flow/${flow.name}`,
    pages: flow.items.map((item) => ({ label: item.label, href: `${DEMOS_BASE}${item.url}` })),
    blocks: flow.blocks.map((id) => ({ id, href: `/blocks/${id}` }))
  }))

  const groups = computed(() =>
    GROUPS.map((group) => ({
      id: `demos-${group.surface}`,
      title: t[group.title],
      summary: t[group.summary],
      flows: flows.filter((flow) => flow.surface === group.surface)
    })).filter((group) => group.flows.length > 0)
  )

  onMounted(() => {
    const id = decodeURIComponent(location.hash.slice(1))
    if (id.startsWith('flow-')) document.getElementById(id)?.scrollIntoView({ block: 'start' })
  })
</script>

<template>
  <section
    class="flex max-w-5xl flex-col gap-(--spacing-xl)"
    data-docs-demos
  >
    <div class="flex flex-col gap-(--spacing-sm)">
      <p class="text-body-md text-(--text-default)">{{ t.planned.productUiDemos.lead }}</p>
      <p class="text-body-md text-(--text-muted)">{{ t.demosInstallNote }}</p>
      <nav
        :aria-label="t.onThisPage"
        class="flex flex-wrap gap-x-(--spacing-md) gap-y-(--spacing-2xs)"
      >
        <Link
          v-for="group in groups"
          :key="group.id"
          :href="`#${group.id}`"
          :label="group.title"
          inline
        />
      </nav>
    </div>
    <section
      v-for="group in groups"
      :key="group.id"
      :aria-labelledby="group.id"
      class="flex flex-col gap-(--spacing-md)"
    >
      <div class="flex flex-col gap-(--spacing-2xs)">
        <h2
          :id="group.id"
          class="scroll-mt-20 text-heading-sm text-(--text-default) md:scroll-mt-24"
        >
          {{ group.title }}
        </h2>
        <p class="text-body-sm text-(--text-muted)">{{ group.summary }}</p>
      </div>
      <ul class="grid grid-cols-1 gap-(--spacing-md) lg:grid-cols-2">
        <li
          v-for="flow in group.flows"
          :id="flow.anchor"
          :key="flow.name"
          class="flex scroll-mt-20 flex-col gap-(--spacing-sm) rounded-(--shape-card) border border-(--border-default) bg-(--bg-surface) p-(--spacing-md) target:border-(--primary) md:scroll-mt-24"
        >
          <div class="flex flex-col gap-(--spacing-2xs)">
            <h3
              class="text-heading-xs text-(--text-default)"
              lang="en"
            >
              {{ flow.title }}
            </h3>
            <p
              class="text-body-sm text-(--text-muted)"
              lang="en"
            >
              {{ flow.description }}
            </p>
          </div>
          <div class="flex flex-col gap-(--spacing-2xs)">
            <span class="text-label-sm text-(--text-muted)">{{ t.demosPages }}</span>
            <span
              class="flex flex-wrap gap-x-(--spacing-sm) gap-y-(--spacing-2xs) text-body-sm"
              lang="en"
            >
              <Link
                v-for="page in flow.pages"
                :key="page.href"
                :href="page.href"
                :label="page.label"
                inline
              />
            </span>
          </div>
          <InteractiveOnly v-if="flow.blocks.length">
            <Accordion
              type="single"
              collapsible
              size="medium"
              icon-position="trailing"
            >
              <Accordion.Item value="blocks">
                <Accordion.Trigger>{{
                  `${t.demosBlocksUsed} (${flow.blocks.length})`
                }}</Accordion.Trigger>
                <Accordion.Content>
                  <span
                    class="flex flex-wrap gap-x-(--spacing-sm) gap-y-(--spacing-2xs) text-body-sm"
                  >
                    <Link
                      v-for="block in flow.blocks"
                      :key="block.id"
                      :href="block.href"
                      :label="block.id"
                      inline
                    />
                  </span>
                </Accordion.Content>
              </Accordion.Item>
            </Accordion>
            <template #placeholder>
              <p class="flex min-h-8 items-center text-label-md text-(--text-default)">
                {{ `${t.demosBlocksUsed} (${flow.blocks.length})` }}
              </p>
            </template>
          </InteractiveOnly>
          <div class="mt-auto flex flex-col gap-(--spacing-sm) pt-(--spacing-2xs)">
            <div
              class="flex min-w-0 items-center gap-(--spacing-2xs) rounded-(--shape-control) border border-(--border-default) bg-(--bg-canvas) py-(--spacing-2xs) ps-(--spacing-xs) pe-(--spacing-2xs)"
            >
              <code
                dir="ltr"
                class="min-w-0 flex-1 truncate text-body-code-sm text-(--text-default)"
                >{{ flow.command }}</code
              >
              <InteractiveOnly>
                <CopyButton
                  :value="flow.command"
                  :aria-label="`${t.demosCopyCommand}: ${flow.title}`"
                  size="small"
                />
                <template #placeholder><div class="size-7" /></template>
              </InteractiveOnly>
            </div>
            <Link
              :href="flow.href"
              :label="t.demosOpen"
              :aria-label="`${t.demosOpen}: ${flow.title}`"
              icon="az az-arrow-right"
              class="self-start"
            />
          </div>
        </li>
      </ul>
    </section>
  </section>
</template>
