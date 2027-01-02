<script setup lang="ts">
  import ChartCard from '@aziontech/ui/chart-card'
  import Hint from '@aziontech/ui/hint'
  import Item from '@aziontech/ui/item'
  import Link from '@aziontech/ui/link'
  import ListState from '@aziontech/ui/list-state'
  import Skeleton from '@aziontech/ui/skeleton'
  import Tag from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import { SECURITY_COPY, type SecurityCopy } from './dashboard-security.security-copy'
  import type { SecurityAttentionEntry } from './dashboard-security.vue'

  export interface AttentionCardProps {
    /** The entries that need a decision. */
    attention: SecurityAttentionEntry[]
    /** The period is loading or failed; the open count is hidden. */
    blocked: boolean
    /** The period is loading. */
    loading: boolean
    /** Why the period could not load; the card shows a quiet band in place of its content, and the page alert carries the message. */
    error: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<SecurityCopy>
  }

  const props = withDefaults(defineProps<AttentionCardProps>(), { labels: () => ({}) })

  const copy = computed<SecurityCopy>(() => ({ ...SECURITY_COPY, ...props.labels }))
</script>

<template>
  <ChartCard :span="4">
    <ChartCard.Header>
      <span class="inline-flex min-w-0 flex-1 items-center gap-(--spacing-2xs)">
        <ChartCard.Title class="grow-0">{{ copy.attentionTitle }}</ChartCard.Title>
        <Hint :content="copy.attentionHint" />
      </span>
      <ChartCard.Action v-if="!blocked && attention.length">
        <Tag
          :label="copy.openCount(attention.length)"
          severity="neutral"
          size="small"
        />
      </ChartCard.Action>
    </ChartCard.Header>
    <ChartCard.Content>
      <div
        v-if="error"
        data-slot="unavailable-band"
        aria-hidden="true"
        class="h-12 w-full rounded-(--shape-control) bg-(--bg-placeholder)"
      />
      <Item.Group
        v-else-if="!loading && attention.length"
        :aria-label="copy.attentionTitle"
      >
        <Item
          v-for="entry in attention"
          :key="entry.id"
          role="listitem"
          size="small"
        >
          <Item.Media>
            <i
              :class="entry.icon"
              class="text-body-sm leading-none text-(--text-muted)"
              aria-hidden="true"
            />
          </Item.Media>
          <Item.Content>
            <Item.Title>{{ entry.title }}</Item.Title>
            <Item.Description>{{ entry.description }}</Item.Description>
            <span class="flex flex-wrap items-center gap-(--spacing-xs)">
              <Tag
                :label="entry.tag"
                :severity="entry.severity"
                size="small"
              />
              <Link
                :label="entry.action.label"
                :href="entry.action.href"
                size="small"
              />
            </span>
          </Item.Content>
        </Item>
      </Item.Group>
      <ListState
        v-else
        size="medium"
        :heading-level="3"
        :loading="loading"
        :count="attention.length"
        empty-icon="az az-circle-check"
        :empty-title="copy.attentionEmptyTitle"
        :empty-description="copy.attentionEmptyDescription"
      >
        <template #loading>
          <div class="flex flex-col gap-(--spacing-md)">
            <div
              v-for="row in 3"
              :key="row"
              class="flex flex-col gap-(--spacing-xs)"
            >
              <Skeleton
                width="60%"
                height="0.875rem"
              />
              <Skeleton
                width="90%"
                height="0.75rem"
              />
            </div>
          </div>
        </template>
      </ListState>
    </ChartCard.Content>
  </ChartCard>
</template>
