<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import { useContentHeight } from '@aziontech/ui/use-content-height'
  import { ref } from 'vue'

  export interface SignInCardProps {
    /** The accessible name of the form. */
    label: string
    /** A request is in flight: the form is busy. */
    busy: boolean
  }

  defineProps<SignInCardProps>()

  const emit = defineEmits<{
    submit: [event: Event]
  }>()

  defineSlots<{
    /** The heading, the notice, the step body and the primary action. */
    default(): unknown
  }>()

  const cardContentEl = ref<HTMLElement | null>(null)
  const { height: cardHeight, resizing, onTransitionend } = useContentHeight(cardContentEl)
</script>

<template>
  <Card
    class="w-full max-w-(--container-sm)"
    :padded="false"
  >
    <template #default>
      <div class="p-(--spacing-lg)">
        <div
          :style="cardHeight ? { height: `${cardHeight}px` } : undefined"
          :data-resizing="resizing || null"
          class="transition-[height] duration-moderate-02 ease-productive-entrance motion-safe:data-resizing:overflow-hidden motion-reduce:transition-none"
          @transitionend.self="onTransitionend"
        >
          <form
            ref="cardContentEl"
            class="flex flex-col gap-(--spacing-lg)"
            :aria-label="label"
            :aria-busy="busy || undefined"
            novalidate
            @submit.prevent="(event: Event) => emit('submit', event)"
          >
            <slot />
          </form>
        </div>
      </div>
    </template>
  </Card>
</template>
