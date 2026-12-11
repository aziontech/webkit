<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import ListState from '@aziontech/ui/list-state'
  import Skeleton from '@aziontech/ui/skeleton'
  import { useAnnouncer } from '@aziontech/ui/use-announcer'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, ref, watch } from 'vue'

  import { HUB_COPY, type HubCopy } from './create-hub.hub-copy'
  import type { CreateHubRepository } from './create-hub.types'

  export interface RepositoryListProps {
    /** The repositories that match the search. */
    repositories: CreateHubRepository[]
    /** The search typed above the list. */
    query: string
    /** The scope the list shows; picking another one pages back to the start. */
    scope: string
    /** The repositories are loading; skeleton rows show. */
    loading?: boolean
    /** Why the repositories failed to load. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<HubCopy>
  }

  const props = withDefaults(defineProps<RepositoryListProps>(), {
    loading: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    import: [event: MouseEvent, repository: CreateHubRepository]
    retry: [event: MouseEvent]
    'clear-search': []
  }>()

  const copy = computed<HubCopy>(() => ({ ...HUB_COPY, ...props.labels }))

  const REPO_PAGE = 10
  const skeletonRows = 6

  const limit = ref(REPO_PAGE)

  watch(
    () => props.scope,
    () => {
      limit.value = REPO_PAGE
    }
  )

  const failed = computed(() => props.error !== '')

  const { announce } = useAnnouncer()
  watch(
    () => props.loading && !failed.value,
    (now) => {
      if (now) announce(copy.value.loadingRepositories)
    },
    { immediate: true }
  )
  const shown = computed(() => props.repositories.slice(0, limit.value))
  const hidden = computed(() => props.repositories.length - shown.value.length)

  const showMore = () => {
    limit.value += REPO_PAGE
  }

  const relativeTime = useLocale().formatRelativeTime
  const ago = (value: Date | string) => (value ? relativeTime(new Date(value)) : '')
</script>

<template>
  <div class="flex lg:min-h-0">
    <Card
      :padded="false"
      class="w-full"
    >
      <template #default>
        <div class="overflow-y-auto overscroll-contain lg:min-h-0">
          <div
            v-if="failed"
            key="repos-failed"
            class="p-(--spacing-md)"
          >
            <Alert
              severity="danger"
              :label="error"
              :action-label="copy.retry"
              @action="(event: MouseEvent) => emit('retry', event)"
            />
          </div>
          <div
            v-else-if="loading"
            key="repos-loading"
            aria-busy="true"
          >
            <p class="sr-only">
              {{ copy.loadingRepositories }}
            </p>
            <Item.List aria-hidden="true">
              <Item
                v-for="n in skeletonRows"
                :key="'repo-skeleton-' + n"
                size="small"
              >
                <Item.Media>
                  <Skeleton
                    variant="rectangle"
                    width="1.75rem"
                    height="1.75rem"
                  />
                </Item.Media>
                <Item.Content>
                  <div class="flex flex-col gap-(--spacing-xs)">
                    <Skeleton
                      width="40%"
                      height="0.875rem"
                    />
                    <Skeleton
                      width="25%"
                      height="0.75rem"
                    />
                  </div>
                </Item.Content>
                <Item.Actions>
                  <Skeleton
                    width="4.5rem"
                    height="1.75rem"
                  />
                </Item.Actions>
              </Item>
            </Item.List>
          </div>
          <div
            v-else
            key="repos-list"
          >
            <Item.List
              v-if="shown.length"
              :aria-label="copy.repositoriesIn(scope)"
            >
              <Item
                v-for="repo in shown"
                :key="repo.name"
                size="small"
              >
                <Item.Media>
                  <span
                    class="flex size-7 shrink-0 items-center justify-center rounded-(--shape-control) border border-(--border-muted) bg-(--bg-surface-raised)"
                  >
                    <i
                      :class="repo.icon"
                      class="text-body-md leading-none text-(--text-default)"
                      aria-hidden="true"
                    />
                  </span>
                </Item.Media>
                <Item.Content>
                  <Item.Title>{{ repo.name }}</Item.Title>
                  <Item.Description>
                    <span class="flex items-center gap-(--spacing-2xs) text-body-xs">
                      <i
                        class="az az-history"
                        aria-hidden="true"
                      />
                      {{ ago(repo.pushedAt) }}
                    </span>
                  </Item.Description>
                </Item.Content>
                <Item.Actions>
                  <Button
                    :label="copy.import"
                    variant="outline"
                    size="small"
                    :aria-label="copy.importRepository(repo.name)"
                    @click="(event: MouseEvent) => emit('import', event, repo)"
                  />
                </Item.Actions>
              </Item>
            </Item.List>
            <div class="p-(--spacing-xs) empty:hidden">
              <ListState
                size="small"
                :count="shown.length"
                :filtered="Boolean(query.trim())"
                :no-match="copy.noRepositories"
                :no-match-description="copy.noRepositoriesDescription(scope, query)"
                :more-rows="hidden > 0"
                @load-more="showMore"
              >
                <template #no-match-actions>
                  <Button
                    :label="copy.clearSearch"
                    variant="outline"
                    size="small"
                    @click="emit('clear-search')"
                  />
                </template>
              </ListState>
            </div>
          </div>
        </div>
      </template>
    </Card>
  </div>
</template>
