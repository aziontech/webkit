<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import IconButton from '@aziontech/ui/icon-button'
  import Item from '@aziontech/ui/item-root'
  import Popover from '@aziontech/ui/popover'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed } from 'vue'

  import type { QueryEntry } from './view-events-explorer.event-query'
  import { EVENTS_EXPLORER_COPY, type EventsExplorerCopy } from './view-events-explorer.events-explorer-copy'

  export interface RecentQueriesProps {
    /** The last queries run, newest first. */
    entries: QueryEntry[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<EventsExplorerCopy>
  }

  const props = withDefaults(defineProps<RecentQueriesProps>(), { labels: () => ({}) })

  const emit = defineEmits<{
    apply: [entry: QueryEntry]
    clear: []
  }>()

  const open = defineModel<boolean>('open', { required: true })

  const copy = computed<EventsExplorerCopy>(() => ({ ...EVENTS_EXPLORER_COPY, ...props.labels }))
</script>

<template>
  <Popover
    v-model:open="open"
    side="bottom"
    align="end"
    size="small"
  >
    <Popover.Trigger>
      <Tooltip :content="copy.recentQueries">
        <IconButton
          icon="az az-history"
          variant="outline"
          size="medium"
          :aria-label="copy.recentQueries"
          data-testid="recent-queries__trigger"
        />
      </Tooltip>
    </Popover.Trigger>
    <Popover.Content>
      <div
        class="flex flex-col gap-(--spacing-xs) p-(--spacing-2xs)"
        data-testid="recent-queries"
      >
        <h2 class="px-(--spacing-xs) pt-(--spacing-2xs) text-label-sm text-(--text-muted)">
          {{ copy.recentQueries }}
        </h2>
        <ul
          v-if="entries.length"
          class="flex flex-col"
          :aria-label="copy.recentQueries"
        >
          <li
            v-for="entry in entries"
            :key="entry.text"
          >
            <Item
              clickable
              variant="option"
              data-testid="recent-queries__apply"
              @click="emit('apply', entry)"
            >
              <span class="flex min-w-0 flex-1 items-center gap-(--spacing-xs)">
                <i
                  class="az az-history shrink-0 text-(--text-muted)"
                  aria-hidden="true"
                />
                <span class="min-w-0 flex-1 truncate text-label-code-sm text-(--text-default)">
                  {{ entry.text }}
                </span>
              </span>
            </Item>
          </li>
        </ul>
        <p
          v-else
          class="px-(--spacing-xs) text-body-sm text-(--text-muted)"
        >
          {{ copy.recentEmpty }}
        </p>
        <div
          v-if="entries.length"
          class="border-t border-(--border-default) pt-(--spacing-2xs)"
        >
          <Button
            :label="copy.clearHistory"
            variant="ghost"
            size="small"
            data-testid="recent-queries__clear"
            @click="emit('clear')"
          />
        </div>
      </div>
    </Popover.Content>
  </Popover>
</template>
