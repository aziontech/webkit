<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import Item from '@aziontech/ui/item'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import Tag from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './resource-detail.resource-copy'
  import ProductionProgressTag, { type ProductionStep } from './resource-detail-production-progress-tag.vue'

  export interface ProductionChecklistDrawerProps {
    /** The steps of the checklist. */
    steps: ProductionStep[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ProductionChecklistDrawerProps>(), { labels: () => ({}) })

  const open = defineModel<boolean>('open', { required: true })

  const emit = defineEmits<{
    step: [event: MouseEvent, id: string]
  }>()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const STEP_MEDIA_CLASS =
    'flex size-8 items-center justify-center rounded-(--shape-control) border border-(--border-muted) bg-(--bg-surface) text-(--text-default) transition-colors duration-fast-02 ' +
    'ease-productive-entrance ' +
    'group-data-done/item:border-(--primary) group-data-done/item:bg-transparent group-data-done/item:text-(--primary) ' +
    'motion-reduce:transition-none'
</script>

<template>
  <Drawer
    v-model:open="open"
    size="large"
    side="end"
  >
    <DrawerContent>
      <PanelHeader class="w-full">
        <div class="flex min-w-0 flex-1 flex-col gap-(--spacing-2xs)">
          <div class="flex min-w-0 items-center gap-(--spacing-sm)">
            <DrawerTitle>{{ copy.productionTitle }}</DrawerTitle>
            <ProductionProgressTag
              :steps="steps"
              :labels="labels"
            />
          </div>
          <p class="text-body-sm text-(--text-muted)">
            {{ copy.productionDescription }}
          </p>
        </div>
      </PanelHeader>

      <PanelBody>
        <div class="flex flex-col gap-(--spacing-lg)">
          <Item
            v-for="step in steps"
            :key="`${step.id}:${step.done ? 'done' : 'todo'}`"
            variant="inline"
            size="medium"
            :data-done="step.done || null"
          >
            <Item.Media>
              <span
                :class="STEP_MEDIA_CLASS"
                aria-hidden="true"
              >
                <i
                  :class="step.done ? 'az az-check' : step.icon"
                  class="text-body-sm leading-none"
                />
              </span>
            </Item.Media>

            <Item.Content>
              <Item.Title>
                {{ step.title }}
              </Item.Title>
              <Item.Description>
                {{ step.description }}
              </Item.Description>
              <Tag
                v-if="step.done"
                class="mt-(--spacing-sm) self-start"
                icon="az az-check"
                :label="step.doneNote || copy.stepDone"
                severity="neutral"
                size="medium"
              />
              <Button
                v-else
                class="mt-(--spacing-sm) self-start"
                :label="step.actionLabel || step.title"
                variant="outline"
                size="small"
                @click="(event: MouseEvent) => emit('step', event, step.id)"
              />
            </Item.Content>
          </Item>
        </div>
      </PanelBody>

      <PanelFooter>
        <div class="flex w-full items-center justify-end gap-(--spacing-sm)">
          <Button
            :label="copy.closeChecklist"
            variant="primary"
            size="medium"
            @click="open = false"
          />
        </div>
      </PanelFooter>
    </DrawerContent>
  </Drawer>
</template>
