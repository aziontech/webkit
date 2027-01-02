<script setup>
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import ConversationHistory from '@aziontech/ui/conversation-history'
  import IconButton from '@aziontech/ui/icon-button'
  import ScrollArea from '@aziontech/ui/scroll-area'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed, ref, watch } from 'vue'

  const now = '2026-11-11T15:00:00Z'
  const products = {
    functions: { icon: 'az az-functions', label: 'Functions' },
    firewall: { icon: 'az az-firewall', label: 'Firewall' },
    storage: { icon: 'az az-object-storage', label: 'Object Storage' }
  }
  const items = ref([
    {
      id: 'c1',
      title: 'Why is my function returning 502?',
      updatedAt: '2026-11-11T14:20:00Z',
      product: 'functions',
      unread: true
    },
    {
      id: 'c2',
      title: 'Block login attempts from one country',
      updatedAt: '2026-11-11T09:05:00Z',
      product: 'firewall',
      unread: true
    },
    {
      id: 'c3',
      title: 'Move the product photos to a new bucket',
      updatedAt: '2026-11-08T18:40:00Z',
      product: 'storage'
    }
  ])
  const active = ref('c3')

  watch(active, (id) => {
    items.value = items.value.map((item) => (item.id === id ? { ...item, unread: false } : item))
  })

  const pendingArchiveId = ref(null)
  const archiveOpen = ref(false)
  const pendingArchiveTitle = computed(
    () => items.value.find((item) => item.id === pendingArchiveId.value)?.title ?? ''
  )

  const askArchive = (item) => {
    pendingArchiveId.value = item.id
    archiveOpen.value = true
  }

  const confirmArchive = () => {
    items.value = items.value.map((chat) =>
      chat.id === pendingArchiveId.value ? { ...chat, archived: true } : chat
    )
    archiveOpen.value = false
  }

  const activeTitle = computed(
    () => items.value.find((item) => item.id === active.value)?.title ?? 'New chat'
  )
</script>

<template>
  <div
    class="flex h-112 w-full overflow-hidden rounded-(--shape-card) border border-(--border-default)"
  >
    <div
      class="w-full shrink-0 bg-(--bg-surface) sm:w-(--container-3xs) sm:border-e sm:border-(--border-default) [--conversation-history-item-actions-width:--spacing(8)]"
    >
      <ScrollArea
        fade
        class="h-full w-full"
      >
        <div class="p-(--spacing-xs)">
          <ConversationHistory
            v-model="active"
            :items="items"
            :now="now"
            creatable
            aria-label="Chats by product"
            @create="active = null"
          >
            <template #item="{ item }">
              <span class="flex min-w-0 items-center gap-(--spacing-xs)">
                <i
                  :class="products[item.product].icon"
                  class="shrink-0 text-(--text-muted)"
                  aria-hidden="true"
                />
                <span class="min-w-0 truncate">{{ item.title }}</span>
                <span class="sr-only">, {{ products[item.product].label }}</span>
              </span>
            </template>
            <template #item-meta="{ item }">
              <span
                v-if="item.unread"
                class="flex size-4 shrink-0 items-center justify-center"
              >
                <span class="size-2 rounded-full bg-(--primary)" />
                <span class="sr-only">New replies</span>
              </span>
            </template>
            <template #item-actions="{ item }">
              <Tooltip
                content="Archive"
                side="end"
              >
                <IconButton
                  icon="az az-archive"
                  :aria-label="`Archive ${item.title}`"
                  variant="ghost"
                  size="small"
                  @click="askArchive(item)"
                />
              </Tooltip>
            </template>
          </ConversationHistory>
        </div>
      </ScrollArea>
    </div>
    <ConfirmDialog
      v-model:open="archiveOpen"
      title="Archive conversation"
      :description="`${pendingArchiveTitle} moves to Archived. You can restore it later.`"
      confirm-label="Archive conversation"
      size="small"
      @confirm="confirmArchive"
    />
    <section
      aria-label="Chat"
      class="hidden min-w-0 flex-1 flex-col gap-(--spacing-xs) p-(--spacing-md) sm:flex"
    >
      <h2 class="m-0 truncate text-label-md text-(--text-default)">
        {{ activeTitle }}
      </h2>
    </section>
  </div>
</template>
