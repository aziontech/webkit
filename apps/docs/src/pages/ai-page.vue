<script setup lang="ts">
  import CopyPromptButton from '@aziontech/ui/copy-prompt-button'
  import DocProse from '@aziontech/ui/doc-prose'
  import { useHead } from '@unhead/vue'
  import { computed } from 'vue'

  import DocPageHeader from '../components/docs-page-header.vue'
  import MarkdownParts from '../components/markdown-parts.vue'
  import TableOfContents from '../components/table-of-contents.vue'
  import { AI_DOC } from '../lib/ai-doc'
  import { cached, keys } from '../lib/data'
  import { messages, pageTitle } from '../lib/i18n'
  import { contributePrompt } from '../lib/role-prompts'
  import type { DocPart, MarkdownDoc } from '../lib/types'

  const t = messages
  const doc = computed(() => cached<MarkdownDoc>(keys.markdown(AI_DOC)))
  const AGENTS_SECTION = 'brand-and-content-for-agents'
  const CONTRIBUTE_SECTION = 'contribute'
  const CONTRIBUTE_HEADING = `<h2 id="${CONTRIBUTE_SECTION}"`
  const NEXT_HEADING = '<h2 '

  const sections = computed(() => {
    const lead: DocPart[] = []
    const contribute: DocPart[] = []
    const rest: DocPart[] = []
    let target = lead
    for (const part of doc.value?.parts ?? []) {
      if (!('html' in part)) {
        target.push(part)
        continue
      }
      let html = part.html
      if (target === lead) {
        const at = html.indexOf(CONTRIBUTE_HEADING)
        if (at < 0) {
          lead.push(part)
          continue
        }
        if (at > 0) lead.push({ html: html.slice(0, at) })
        html = html.slice(at)
        target = contribute
      }
      if (target === contribute) {
        const end = html.indexOf(NEXT_HEADING, html.startsWith(CONTRIBUTE_HEADING) ? 1 : 0)
        if (end >= 0) {
          if (end > 0) contribute.push({ html: html.slice(0, end) })
          html = html.slice(end)
          target = rest
        }
      }
      target.push({ html })
    }
    return { lead, contribute, rest }
  })
  const toc = computed(() =>
    doc.value
      ? [...(doc.value.toc ?? []), { id: AGENTS_SECTION, text: t.aiBrandContentTitle, depth: 2 }]
      : []
  )

  const metaActions = computed(() => [
    {
      value: 'markdown',
      label: t.viewMarkdown,
      icon: 'az az-file',
      href: `https://github.com/aziontech/webkit/blob/main/${AI_DOC}`,
      target: '_blank' as const
    }
  ])

  useHead({
    title: computed(() => pageTitle(t.forAi)),
    meta: [{ name: 'description', content: computed(() => t.aiPageSummary) }]
  })
</script>

<template>
  <div
    class="flex w-full gap-(--spacing-xl) px-(--spacing-md) py-(--spacing-lg) max-xl:pb-[calc(var(--spacing-lg)+var(--size-14))] lg:px-(--spacing-xl)"
  >
    <article class="flex min-w-0 flex-1 flex-col gap-(--spacing-xl)">
      <DocPageHeader
        :title="t.forAi"
        :description="t.aiPageSummary"
        :breadcrumbs="[{ label: t.homeNav, href: '/' }, { label: t.forAi }]"
        :meta-actions="metaActions"
      />
      <TableOfContents
        :items="toc"
        compact
      />
      <section
        v-if="doc"
        class="flex max-w-4xl flex-col gap-(--spacing-sm)"
      >
        <MarkdownParts :parts="sections.lead" />
      </section>
      <section
        v-if="sections.contribute.length"
        :aria-labelledby="CONTRIBUTE_SECTION"
        class="flex max-w-4xl flex-col gap-(--layout-group-gap)"
      >
        <MarkdownParts :parts="sections.contribute" />
        <div>
          <CopyPromptButton
            :value="contributePrompt"
            :label="t.copyContributePrompt"
          />
        </div>
      </section>
      <section
        v-if="sections.rest.length"
        class="flex max-w-4xl flex-col gap-(--spacing-sm)"
      >
        <MarkdownParts :parts="sections.rest" />
      </section>
      <section
        :aria-labelledby="AGENTS_SECTION"
        class="flex max-w-4xl flex-col gap-(--spacing-sm)"
      >
        <DocProse class="[&_:is(p,h2)]:max-w-[68ch]">
          <h2 :id="AGENTS_SECTION">{{ t.aiBrandContentTitle }}</h2>
          <p>{{ t.aiBrandContentLead }}</p>
        </DocProse>
      </section>
    </article>
    <TableOfContents :items="toc" />
  </div>
</template>
