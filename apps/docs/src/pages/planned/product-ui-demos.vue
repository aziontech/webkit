<script setup lang="ts">
  import CopyButton from '@aziontech/ui/copy-button'
  import Link from '@aziontech/ui/link'
  import { computed } from 'vue'

  import data from '../../../../demos/flows.json' with { type: 'json' }
  import InteractiveOnly from '../../components/interactive-only.vue'
  import { messages } from '../../lib/i18n'

  interface DemoFlow {
    name: string
    title: string
    description: string
    routes: string[]
  }

  const t = messages

  const flows = computed(() =>
    (data.flows as DemoFlow[]).map((flow) => {
      const start = flow.routes.find((route) => !route.includes(':')) ?? flow.routes[0]
      return {
        ...flow,
        href: `/demos${start}`,
        command: `npx @aziontech/ui add flow/${flow.name}`
      }
    })
  )
</script>

<template>
  <section
    class="flex max-w-5xl flex-col gap-(--spacing-lg)"
    data-docs-demos
  >
    <p class="text-body-md text-(--text-default)">{{ t.planned.productUiDemos.lead }}</p>
    <p class="text-body-md text-(--text-muted)">{{ t.demosInstallNote }}</p>
    <ul class="grid grid-cols-1 gap-(--spacing-md) md:grid-cols-2">
      <li
        v-for="flow in flows"
        :key="flow.name"
        class="flex flex-col gap-(--spacing-xs) rounded-(--shape-card) border border-(--border-default) bg-(--bg-surface) p-(--spacing-md)"
      >
        <h2
          class="text-heading-xs text-(--text-default)"
          lang="en"
        >
          {{ flow.title }}
        </h2>
        <p
          class="text-body-sm text-(--text-muted)"
          lang="en"
        >
          {{ flow.description }}
        </p>
        <div class="flex min-w-0 items-center gap-(--spacing-2xs)">
          <code
            dir="ltr"
            class="min-w-0 flex-1 truncate text-body-code-sm text-(--text-default)"
            >{{ flow.command }}</code
          >
          <InteractiveOnly
            ><CopyButton
              :value="flow.command"
              :aria-label="`${t.demosCopyCommand}: ${flow.title}`"
              size="small" /><template #placeholder><div class="size-7" /></template
          ></InteractiveOnly>
        </div>
        <Link
          :href="flow.href"
          :label="t.demosOpen"
          :aria-label="`${t.demosOpen}: ${flow.title}`"
          icon="az az-arrow-right"
          class="mt-auto self-start"
        />
      </li>
    </ul>
  </section>
</template>
