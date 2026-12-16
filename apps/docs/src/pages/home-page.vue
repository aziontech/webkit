<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import CopyPromptButton from '@aziontech/ui/copy-prompt-button'
  import DocCard from '@aziontech/ui/doc-card'
  import DocCardGroup from '@aziontech/ui/doc-card-group'
  import DocHero from '@aziontech/ui/doc-hero'
  import Link from '@aziontech/ui/link'
  import { useHead } from '@unhead/vue'
  import index from 'virtual:docs-nav'
  import { computed } from 'vue'

  import InteractiveOnly from '../components/interactive-only.vue'
  import { format, messages, pageTitle } from '../lib/i18n'
  import { buildPrompt, contributePrompt } from '../lib/role-prompts'

  const t = messages
  useHead({
    title: pageTitle(),
    meta: [{ name: 'description', content: computed(() => t.homeLead) }]
  })

  const exampleCount = index.components.reduce((sum, item) => sum + item.exampleCount, 0)

  const paths = computed(() => [
    {
      to: '/product-ui',
      title: t.pathBuildTitle,
      icon: 'az az-code',
      text: t.pathBuildBody,
      link: t.pathBuildLink,
      prompt: buildPrompt,
      promptLabel: t.copyBuildPrompt
    },
    {
      to: '/ai#contribute',
      title: t.pathContributeTitle,
      icon: 'az az-git-pull-request',
      text: t.pathContributeBody,
      link: t.pathContributeLink,
      prompt: contributePrompt,
      promptLabel: t.copyContributePrompt
    }
  ])

  const aiFeatures = computed(() => [
    {
      to: '/ai#the-mcp-server',
      icon: 'az az-server',
      title: t.aiMcpTitle,
      body: t.aiMcpBody
    },
    {
      to: '/ai#set-up-your-agent-in-one-step',
      icon: 'az az-terminal',
      title: t.aiInitTitle,
      body: t.aiInitBody
    },
    {
      to: '/ai#the-guidance-agents-load',
      icon: 'az az-book',
      title: t.aiGuidanceTitle,
      body: t.aiGuidanceBody
    },
    {
      to: '/ai#the-checks-that-hold-the-line',
      icon: 'az az-circle-check',
      title: t.aiChecksTitle,
      body: t.aiChecksBody
    }
  ])

  const explore = computed(() => [
    {
      to: '/foundations',
      label: t.foundations,
      icon: 'az az-palette',
      text: t.exploreFoundations
    },
    {
      to: '/components',
      label: t.components,
      icon: 'az az-layout-grid',
      text: t.exploreComponents
    },
    {
      to: '/patterns',
      label: t.patterns,
      icon: 'az az-list-check',
      text: t.explorePatterns
    },
    {
      to: '/blocks',
      label: t.blocks,
      icon: 'az az-app-window',
      text: t.exploreBlocks
    },
    {
      to: '/brand',
      label: t.areaBrand,
      icon: 'az az-images',
      text: t.brandIntro
    },
    { to: '/ai', label: t.forAi, icon: 'az az-sparkles', text: t.exploreAi }
  ])

  const features = computed(() => [
    { title: t.whyQualityTitle, body: t.whyQualityBody },
    { title: t.whyPeopleTitle, body: t.whyPeopleBody },
    { title: t.whyNextTitle, body: t.whyNextBody }
  ])

  const sections = computed(() => [
    { id: 'azion-ui-for-ai', title: t.aiTitle, lead: t.aiLead },
    { id: 'explore-azion-ui', title: t.exploreTitle, lead: t.exploreLead },
    {
      id: 'why-azion-ui',
      title: t.whyTitle,
      lead: format(t.whyLead, {
        components: index.components.length,
        examples: exampleCount,
        blocks: index.blocks.length
      })
    }
  ])
</script>

<template>
  <div
    class="flex w-full max-w-(--container-7xl) flex-col gap-(--layout-section-gap) px-(--spacing-md) pt-(--spacing-xl) pb-(--spacing-2xl) lg:px-(--spacing-xl)"
  >
    <DocHero
      class="pb-0!"
      :title="t.homeTitle"
      :description="t.homeLead"
    >
      <template #actions>
        <InteractiveOnly>
          <Button
            :label="t.pathBuildLink"
            variant="primary"
            size="large"
            href="/product-ui"
          />
          <template #placeholder>
            <span class="flex h-10 items-center">
              <Link
                :label="t.pathBuildLink"
                href="/product-ui"
              />
            </span>
          </template>
        </InteractiveOnly>
      </template>
    </DocHero>

    <section
      class="flex flex-col gap-(--spacing-lg)"
      aria-labelledby="start-by-role"
    >
      <header class="flex flex-col gap-(--spacing-sm)">
        <h2
          id="start-by-role"
          class="m-0 text-heading-md text-(--text-default)"
        >
          {{ t.pathsTitle }}
        </h2>
        <p class="m-0 max-w-(--container-2xl) text-body-lg text-(--text-muted)">
          {{ t.pathsLead }}
        </p>
      </header>
      <div class="grid grid-cols-1 gap-(--layout-group-gap) sm:grid-cols-2">
        <div
          v-for="path in paths"
          :key="path.to"
          class="flex flex-col gap-(--spacing-md)"
        >
          <DocCardGroup
            :columns="1"
            :mobile-columns="1"
          >
            <DocCard
              :href="path.to"
              :title="path.title"
              :icon="path.icon"
              :label="path.text"
              :link-label="path.link"
            />
          </DocCardGroup>
          <CopyPromptButton
            :value="path.prompt"
            :label="path.promptLabel"
          />
        </div>
      </div>
    </section>

    <section
      v-for="(section, position) in sections"
      :key="section.id"
      class="flex flex-col gap-(--spacing-lg)"
      :aria-labelledby="section.id"
    >
      <header class="flex flex-col gap-(--spacing-sm)">
        <h2
          :id="section.id"
          class="m-0 text-heading-md text-(--text-default)"
        >
          {{ section.title }}
        </h2>
        <p class="m-0 max-w-(--container-2xl) text-body-lg text-(--text-muted)">
          {{ section.lead }}
        </p>
      </header>
      <DocCardGroup
        key="ai-features"
        v-if="position === 0"
        :columns="2"
        :mobile-columns="1"
      >
        <DocCard
          v-for="feature in aiFeatures"
          :key="feature.to"
          :href="feature.to"
          :title="feature.title"
          :icon="feature.icon"
          :label="feature.body"
        />
      </DocCardGroup>
      <DocCardGroup
        key="explore"
        v-else-if="position === 1"
        :columns="3"
        :mobile-columns="1"
      >
        <DocCard
          v-for="item in explore"
          :key="item.to"
          :href="item.to"
          :title="item.label"
          :icon="item.icon"
          :label="item.text"
        />
      </DocCardGroup>
      <DocCardGroup
        key="features"
        v-else
        :columns="3"
        :mobile-columns="1"
      >
        <DocCard
          v-for="feature in features"
          :key="feature.title"
          :title="feature.title"
          icon="az az-asterisk"
          :label="feature.body"
        />
      </DocCardGroup>
    </section>
  </div>
</template>
