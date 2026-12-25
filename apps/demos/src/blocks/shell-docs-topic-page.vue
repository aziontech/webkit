<script setup lang="ts">
  import DocCard from '@aziontech/ui/doc-card'
  import DocCardGroup from '@aziontech/ui/doc-card-group'
  import DocHeading from '@aziontech/ui/doc-heading'
  import DocItem from '@aziontech/ui/doc-item'
  import DocPageHeader from '@aziontech/ui/doc-page-header'
  import DocPreviousNext from '@aziontech/ui/doc-previous-next'
  import DocProse from '@aziontech/ui/doc-prose'
  import ItemList from '@aziontech/ui/item-list'
  import RegistrationFrame from '@aziontech/ui/registration-frame'
  import { computed } from 'vue'

  import { DOCS_COPY, type DocsCopy } from './shell-docs.docs-copy'
  import { sampleTopics } from './shell-docs.sample'
  import type { ShellDocsLabels, ShellDocsTopic } from './shell-docs.vue'

  export interface ShellDocsTopicPageProps {
    /** Path of the page to render; it names one of `topics`. */
    href?: string
    /** Every page of the docs tree, in reading order. Left out, the sample tree renders. */
    topics?: ShellDocsTopic[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: ShellDocsLabels
  }

  const props = withDefaults(defineProps<ShellDocsTopicPageProps>(), {
    href: '/docs/functions',
    topics: () => sampleTopics,
    labels: () => ({})
  })

  const copy = computed<DocsCopy>(() => ({ ...DOCS_COPY, ...props.labels }))

  const topic = computed<ShellDocsTopic | undefined>(
    () => props.topics.find((item) => item.href === props.href) ?? props.topics[0]
  )

  const byHref = (href?: string) => props.topics.find((item) => item.href === href)

  const ancestors = computed(() => {
    const chain: ShellDocsTopic[] = []
    let parent = byHref(topic.value?.parent)
    while (parent && !chain.includes(parent)) {
      chain.unshift(parent)
      parent = byHref(parent.parent)
    }
    return chain
  })

  const crumbs = computed(() => [
    { label: copy.value.docsHome, href: '/docs' },
    ...ancestors.value.map((item) => ({ label: item.title, href: item.href })),
    { label: topic.value?.title ?? '' }
  ])

  const children = computed(() => {
    const current = topic.value
    return current ? props.topics.filter((item) => item.parent === current.href) : []
  })

  const peers = computed(() => {
    const current = topic.value
    return current ? props.topics.filter((item) => item.parent === current.parent) : []
  })

  const related = computed(() => peers.value.filter((item) => item !== topic.value).slice(0, 4))

  const neighbour = (step: number) => {
    if (!topic.value) return null
    const item = peers.value[peers.value.indexOf(topic.value) + step]
    return item ? { label: item.title, href: item.href } : null
  }
</script>

<template>
  <article
    v-if="topic"
    data-block="shell/shell-docs"
    class="layout-column-content layout-boundary-inline flex flex-col gap-(--spacing-lg) pt-(--spacing-md) pb-(--spacing-2xl)"
  >
    <DocPageHeader
      :title="topic.title"
      :description="topic.description"
      :breadcrumbs="crumbs"
    />
    <DocProse>
      <template v-if="children.length">
        <DocHeading
          anchor="in-this-section"
          :level="2"
          >{{ copy.topicChildrenHeading }}</DocHeading
        >
        <DocCardGroup :columns="children.length > 2 ? 3 : 2">
          <DocCard
            v-for="item in children"
            :key="item.href"
            :title="item.title"
            :icon="item.icon"
            :href="item.href"
            >{{ item.description }}</DocCard
          >
        </DocCardGroup>
      </template>

      <template v-if="related.length">
        <DocHeading
          anchor="related-pages"
          :level="2"
          >{{ copy.topicRelatedHeading }}</DocHeading
        >
        <RegistrationFrame
          data-doc-block
          data-doc-chrome
          class="w-full bg-(--bg-surface)"
        >
          <ItemList>
            <DocItem
              v-for="item in related"
              :key="item.href"
              :title="item.title"
              :icon="item.icon"
              :href="item.href"
              >{{ item.description }}</DocItem
            >
          </ItemList>
        </RegistrationFrame>
      </template>
    </DocProse>
    <DocPreviousNext
      :previous="neighbour(-1)"
      :next="neighbour(1)"
    />
  </article>
</template>
