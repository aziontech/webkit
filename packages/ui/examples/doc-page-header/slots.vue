<script setup>
  import DocPageHeader from '@aziontech/ui/doc-page-header'
  import Eyebrow from '@aziontech/ui/eyebrow'
  import Tag from '@aziontech/ui/tag'

  const onActionClick = (event, action) => action
</script>

<template>
  <DocPageHeader
    :breadcrumbs="[{ label: 'Agent setup', href: '/docs/agent-setup' }, { label: 'Claude Code' }]"
    :meta-actions="[
      {
        value: 'copy',
        label: 'Copy as Markdown',
        icon: 'az az-copy',
        tip: 'Copy this page as Markdown, ready to paste into an assistant.'
      },
      {
        value: 'agent-setup',
        label: 'Agent setup',
        icon: 'az az-microchip-ai',
        href: '/docs/agent-setup',
        tip: 'Set up your coding agent to build on Azion.'
      }
    ]"
    @action-click="onActionClick"
  >
    <template #title>
      <div
        class="flex min-w-0 flex-col items-start gap-(--spacing-sm) sm:flex-1 sm:flex-row sm:items-center sm:gap-(--spacing-md)"
      >
        <span
          class="flex size-14 shrink-0 items-center justify-center rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface-raised) sm:size-16"
        >
          <i
            class="az az-microchip-ai text-heading-lg text-(--text-default)"
            aria-hidden="true"
          />
        </span>
        <div class="min-w-0 flex-1">
          <Eyebrow>Anthropic</Eyebrow>
          <h1 class="m-0 text-heading-2xl text-(--text-default) sm:text-heading-xl">
            Claude Code + Azion
          </h1>
        </div>
      </div>
    </template>
    <template #description>
      Terminal agent that reads your codebase, runs commands, and edits files.
      <code>npx @aziontech/ui init</code> connects the Azion MCP server.
    </template>
    <template #details>
      <div class="flex flex-wrap items-center gap-(--spacing-xs)">
        <Tag
          label="Terminal"
          severity="neutral"
          size="medium"
        />
        <Tag
          label="Subscription"
          severity="neutral"
          size="medium"
        />
        <Tag
          label="Project Memory"
          severity="neutral"
          size="medium"
        />
      </div>
    </template>
  </DocPageHeader>
</template>
