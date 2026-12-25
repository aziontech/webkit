<script setup>
  import Button from '@aziontech/ui/button'
  import ConversationHistory from '@aziontech/ui/conversation-history'
  import ScrollArea from '@aziontech/ui/scroll-area'
  import Tag from '@aziontech/ui/tag'
  import { computed, ref } from 'vue'

  const now = '2026-11-11T15:00:00Z'
  const projects = ref([
    { id: 'p1', title: 'acme-store', pinned: true },
    { id: 'p2', title: 'docs-site' }
  ])
  const items = ref([
    {
      id: 'c1',
      title: 'Fix the checkout 502 errors',
      updatedAt: '2026-11-11T14:50:00Z',
      status: 'running',
      tag: 'Bug',
      tagSeverity: 'danger',
      tagIcon: 'az az-bug',
      branch: 'fix/checkout-timeout',
      description: 'acme-store',
      pinned: true,
      pullRequests: [
        {
          title: 'Raise the upstream timeout for checkout',
          repository: 'acme/store',
          number: 1184,
          href: 'https://example.com/acme/store/pull/1184',
          state: 'merged',
          additions: 18,
          deletions: 2
        },
        {
          title: 'Retry the payment call once on a 502',
          repository: 'acme/store',
          number: 1187,
          href: 'https://example.com/acme/store/pull/1187',
          state: 'merged',
          additions: 64,
          deletions: 11
        },
        {
          title: 'Log the origin status next to each checkout error',
          repository: 'acme/store',
          number: 1190,
          href: 'https://example.com/acme/store/pull/1190',
          state: 'merged',
          additions: 27,
          deletions: 0
        },
        {
          title: 'Cache the shipping rates for five minutes',
          repository: 'acme/store',
          number: 1193,
          href: 'https://example.com/acme/store/pull/1193',
          state: 'closed',
          additions: 40,
          deletions: 6
        },
        {
          title: 'Alert when checkout errors pass 1% of requests',
          repository: 'acme/infra',
          number: 312,
          href: 'https://example.com/acme/infra/pull/312',
          state: 'merged',
          additions: 35,
          deletions: 4
        },
        {
          title: 'Move the payment client to the new SDK',
          repository: 'acme/store',
          number: 1201,
          href: 'https://example.com/acme/store/pull/1201',
          state: 'open',
          additions: 212,
          deletions: 148
        },
        {
          title: 'Add a checkout load test to the pipeline',
          repository: 'acme/store',
          number: 1204,
          href: 'https://example.com/acme/store/pull/1204',
          state: 'open',
          additions: 96,
          deletions: 0
        }
      ]
    },
    {
      id: 'c2',
      title: 'Cache the product images at the edge',
      updatedAt: '2026-11-11T13:10:00Z',
      projectId: 'p1',
      branch: 'feat/image-cache',
      pullRequests: [
        {
          title: 'Cache product images for a day at the edge',
          repository: 'acme/store',
          number: 1176,
          href: 'https://example.com/acme/store/pull/1176',
          state: 'merged',
          additions: 18,
          deletions: 2
        }
      ]
    },
    {
      id: 'c3',
      title: 'Redirect the old docs.example.com links',
      updatedAt: '2026-11-10T16:10:00Z',
      projectId: 'p2',
      status: 'error'
    },
    {
      id: 'c4',
      title: 'Purge the cache after a deploy',
      updatedAt: '2026-11-11T09:05:00Z',
      locked: true,
      branch: 'chore/purge-on-deploy',
      pullRequests: [
        {
          title: 'Purge the cache from the deploy workflow',
          repository: 'acme/site',
          number: 87,
          href: 'https://example.com/acme/site/pull/87',
          state: 'open',
          additions: 22,
          deletions: 3
        },
        {
          title: 'Document the purge step in the README',
          repository: 'acme/site',
          number: 88,
          href: 'https://example.com/acme/site/pull/88',
          state: 'open',
          additions: 9,
          deletions: 1
        }
      ]
    },
    {
      id: 'c5',
      title: 'A WAF rule for login attempts',
      updatedAt: '2026-11-08T11:00:00Z',
      tag: 'Security',
      description: 'acme-store'
    },
    { id: 'c6', title: 'Move DNS records to Azion', updatedAt: '2026-10-28T16:30:00Z' }
  ])
  const active = ref('c2')
  const openKeys = ref(['p1'])
  const note = ref('')
  const removed = ref(null)

  const update = (id, patch) => {
    items.value = items.value.map((chat) => (chat.id === id ? { ...chat, ...patch } : chat))
  }
  const pin = (event, item) => update(item.id, { pinned: !item.pinned })
  const lock = (event, item) => update(item.id, { locked: !item.locked })
  const toggleArchived = (event, item) => update(item.id, { archived: !item.archived })
  const rename = (event, { item, title }) => update(item.id, { title })
  const move = (event, { item, project }) => {
    update(item.id, { projectId: project.id })
    openKeys.value = [...new Set([...openKeys.value, project.id])]
  }
  const pinProject = (event, project) => {
    projects.value = projects.value.map((p) =>
      p.id === project.id ? { ...p, pinned: !p.pinned } : p
    )
  }
  const remove = (event, id) => {
    removed.value = items.value.find((chat) => chat.id === id) ?? null
    items.value = items.value.filter((chat) => chat.id !== id)
    note.value = `Deleted “${removed.value?.title}”.`
  }
  const undo = () => {
    if (removed.value) items.value = [...items.value, removed.value]
    removed.value = null
    note.value = ''
  }
  const say = (text) => {
    removed.value = null
    note.value = text
  }

  const activeItem = computed(() => items.value.find((item) => item.id === active.value))
</script>

<template>
  <div
    class="flex h-112 w-full flex-col overflow-hidden rounded-(--shape-card) border border-(--border-default) sm:flex-row"
  >
    <div
      class="min-h-0 w-full flex-1 bg-(--bg-surface) sm:w-(--container-3xs) sm:flex-none sm:border-e sm:border-(--border-default)"
    >
      <ScrollArea
        fade
        class="h-full w-full"
      >
        <div class="p-(--spacing-xs)">
          <ConversationHistory
            v-model="active"
            v-model:open-keys="openKeys"
            :items="items"
            :projects="projects"
            :now="now"
            :item-actions="['pin', 'rename', 'share', 'lock', 'move', 'archive']"
            :project-actions="['pin', 'settings', 'remove', 'chat-create']"
            show-toolbar
            show-time
            creatable
            project-creatable
            removable
            @create="active = null"
            @search-open="say('The app opens its search palette.')"
            @project-create="say('The app asks for a project name.')"
            @item-pin="pin"
            @item-rename="rename"
            @item-share="(event, item) => say(`Share “${item.title}”.`)"
            @item-lock="lock"
            @item-move="move"
            @item-archive="toggleArchived"
            @remove="remove"
            @project-pin="pinProject"
            @project-settings-open="(event, project) => say(`Settings of ${project.title}.`)"
            @project-remove="(event, project) => say(`The app confirms deleting ${project.title}.`)"
            @project-chat-create="(event, project) => say(`New chat in ${project.title}.`)"
          />
        </div>
      </ScrollArea>
    </div>
    <section
      aria-label="Chat"
      class="flex min-w-0 shrink-0 flex-col gap-(--spacing-xs) border-t border-(--border-default) p-(--spacing-md) sm:flex-1 sm:border-t-0"
    >
      <div class="flex min-w-0 items-center gap-(--spacing-xs)">
        <Tag
          v-if="activeItem?.tag"
          :label="activeItem.tag"
          :severity="activeItem.tagSeverity ?? 'neutral'"
          :icon="activeItem.tagIcon ?? ''"
          size="small"
        />
        <h2 class="m-0 min-w-0 truncate text-label-md text-(--text-default)">
          {{ activeItem?.title ?? 'New chat' }}
        </h2>
      </div>
      <p
        class="m-0 flex min-h-(--height-row-md) items-center gap-(--spacing-xs) text-body-sm text-(--text-muted)"
        aria-live="polite"
      >
        {{ note }}
        <span
          v-if="removed"
          class="hidden sm:inline-flex"
        >
          <Button
            label="Undo"
            variant="ghost"
            size="small"
            @click="undo"
          />
        </span>
      </p>
    </section>
  </div>
</template>
