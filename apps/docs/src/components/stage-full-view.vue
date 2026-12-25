<script setup lang="ts">
  import ButtonGroup, { type ButtonGroupItem } from '@aziontech/ui/button-group'
  import Drawer from '@aziontech/ui/drawer'

  import type { StageItem, StageTheme } from '../lib/stage'
  import BlockFrame from './block-frame.vue'

  defineProps<{
    name: string
    item: StageItem
    place: string
    moves: ButtonGroupItem[]
    label: string
    frameKey: string
    theme: StageTheme | null
  }>()

  const emit = defineEmits<{
    move: [event: MouseEvent | KeyboardEvent, id: string]
  }>()

  const open = defineModel<boolean>('open', { default: false })
</script>

<template>
  <Drawer v-model:open="open">
    <Drawer.Content class="md:max-w-none!">
      <Drawer.Header>
        <div class="flex min-w-0 flex-1 flex-col gap-(--spacing-2xs)">
          <Drawer.Title class="min-w-0"
            ><span class="block truncate">{{ item.title }}</span></Drawer.Title
          >
          <p
            v-if="place"
            class="truncate text-label-sm text-(--text-muted)"
          >
            <bdi>{{ place }}</bdi>
          </p>
        </div>
        <ButtonGroup
          v-if="moves.length"
          :items="moves"
          variant="outline"
          size="medium"
          :aria-label="label"
          class="shrink-0 self-start"
          @click="(event, id) => emit('move', event, id)"
        />
      </Drawer.Header>
      <div class="min-h-0 flex-1">
        <BlockFrame
          :key="frameKey"
          :src="item.src"
          :title="`${name}: ${item.title}`"
          :theme="theme"
          fill
          @escape="open = false"
        />
      </div>
    </Drawer.Content>
  </Drawer>
</template>
