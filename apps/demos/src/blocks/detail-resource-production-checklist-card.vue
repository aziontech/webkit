<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import IconButton from '@aziontech/ui/icon-button'
  import Item from '@aziontech/ui/item'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './detail-resource.resource-copy'
  import ProductionProgressTag, { type ProductionStep } from './detail-resource-production-progress-tag.vue'

  export interface ProductionChecklistCardProps {
    /** The steps of the checklist. */
    steps: ProductionStep[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ProductionChecklistCardProps>(), { labels: () => ({}) })

  const emit = defineEmits<{
    /** The expand button or a step was pressed. */
    expand: [event: MouseEvent]
  }>()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const complete = computed(() => props.steps.length > 0 && props.steps.every((step) => step.done))
</script>

<template>
  <Card
    :padded="false"
    :data-complete="complete || null"
  >
    <template #header>
      <div class="flex min-w-0 flex-1 items-center gap-(--spacing-sm)">
        <h2 class="truncate text-label-md text-(--text-default)">{{ copy.productionTitle }}</h2>

        <ProductionProgressTag
          :steps="steps"
          :labels="labels"
        />
      </div>

      <IconButton
        icon="az az-app-window"
        :aria-label="copy.productionExpand"
        variant="outline"
        size="small"
        class="shrink-0"
        @click="(event: MouseEvent) => emit('expand', event)"
      />
    </template>

    <template #default>
      <div
        v-if="!complete"
        class="flex flex-col"
      >
        <div
          v-for="step in steps"
          :key="`${step.id}:${step.done ? 'done' : 'todo'}`"
          :data-done="step.done || null"
          class="group/step transition-colors duration-fast-02 ease-productive-entrance data-done:bg-(--primary-mask) motion-reduce:transition-none"
        >
          <Item
            size="small"
            clickable
            @click="(event: MouseEvent) => emit('expand', event)"
          >
            <Item.Media>
              <i
                :class="step.icon"
                class="text-body-sm leading-none text-(--text-muted) group-data-done/step:text-(--primary)"
                aria-hidden="true"
              />
            </Item.Media>

            <Item.Content>
              <Item.Title>
                {{ step.title }}
              </Item.Title>
            </Item.Content>

            <Item.Actions>
              <i
                v-if="step.done"
                class="az az-check text-body-sm leading-none text-(--primary)"
                aria-hidden="true"
              />
              <span class="sr-only">{{ step.done ? copy.stepDone : copy.stepNotStarted }}</span>
            </Item.Actions>
          </Item>
        </div>
      </div>
    </template>
  </Card>
</template>
