<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import ListState from '@aziontech/ui/list-state'
  import Skeleton from '@aziontech/ui/skeleton'
  import { computed } from 'vue'

  import { EXECUTIVE_SUMMARY_COPY, type ExecutiveSummaryCopy } from './dashboard-executive-summary.executive-summary-copy'
  import type { ExecutiveSummaryDashboardNote } from './dashboard-executive-summary.vue'

  export interface CommentaryCardProps {
    /** The quarter the notes belong to. */
    quarter: string
    /** The notes from the leads, newest first. */
    notes: ExecutiveSummaryDashboardNote[]
    /** The notes are loading. */
    loading: boolean
    /** Why the notes could not load. */
    error: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ExecutiveSummaryCopy>
  }

  const props = withDefaults(defineProps<CommentaryCardProps>(), {
    labels: () => ({})
  })

  const copy = computed<ExecutiveSummaryCopy>(() => ({
    ...EXECUTIVE_SUMMARY_COPY,
    ...props.labels
  }))
</script>

<template>
  <Card
    :title="copy.commentary"
    :padded="error !== ''"
  >
    <template #default>
      <div
        v-if="error"
        data-slot="unavailable-band"
        aria-hidden="true"
        class="h-12 w-full rounded-(--shape-control) bg-(--bg-placeholder)"
      />
      <Item.List
        key="item.list-2"
        v-else-if="!loading && notes.length"
      >
        <Item
          v-for="note in notes"
          :key="note.id"
          size="small"
          role="listitem"
        >
          <Item.Media>
            <Avatar
              :src="note.avatar"
              :alt="note.author"
              :label="note.initials"
              size="medium"
            />
          </Item.Media>
          <Item.Content>
            <Item.Title>{{ note.author }}</Item.Title>
            <Item.Description>
              {{ note.role }}, <time :datetime="note.date">{{ note.dateLabel }}</time>
            </Item.Description>
            <p class="mt-(--spacing-xs) text-pretty text-body-sm text-(--text-default)">
              {{ note.body }}
            </p>
          </Item.Content>
        </Item>
      </Item.List>
      <ListState
        v-else
        size="medium"
        :loading="loading"
        :count="notes.length"
        empty-icon="az az-comment"
        :empty-title="copy.notesEmptyTitle(quarter)"
        :empty-description="copy.notesEmptyDescription"
      >
        <template #loading>
          <Item.List
            key="item.list-1"
            aria-busy="true"
          >
            <Item
              v-for="index in 3"
              :key="index"
              size="small"
              role="listitem"
            >
              <Item.Media>
                <Skeleton
                  width="2rem"
                  height="2rem"
                />
              </Item.Media>
              <Item.Content>
                <div class="flex flex-col gap-(--spacing-xs)">
                  <Skeleton
                    width="45%"
                    height="1rem"
                  />
                  <Skeleton height="2.5rem" />
                </div>
              </Item.Content>
            </Item>
          </Item.List>
        </template>
      </ListState>
    </template>
  </Card>
</template>
