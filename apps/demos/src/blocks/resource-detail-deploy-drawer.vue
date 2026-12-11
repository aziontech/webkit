<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import DrawerDescription from '@aziontech/ui/drawer-description'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './resource-detail.resource-copy'

  export interface DeployDrawerProps {
    /** The drawer title. */
    title: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<DeployDrawerProps>(), { labels: () => ({}) })

  const open = defineModel<boolean>('open', { required: true })

  const emit = defineEmits<{
    deploy: [event: MouseEvent]
  }>()

  defineSlots<{
    description(): unknown
    default(): unknown
  }>()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))
</script>

<template>
  <Drawer
    v-model:open="open"
    side="end"
    size="large"
  >
    <DrawerContent>
      <PanelHeader class="w-full">
        <DrawerTitle>{{ title }}</DrawerTitle>
      </PanelHeader>
      <PanelBody>
        <div class="flex flex-col gap-(--spacing-md)">
          <DrawerDescription>
            <slot name="description" />
          </DrawerDescription>
          <slot />
        </div>
      </PanelBody>
      <PanelFooter>
        <div class="flex w-full justify-end gap-(--spacing-xs)">
          <Button
            :label="copy.cancel"
            variant="outline"
            @click="open = false"
          />
          <Button
            :label="copy.deploy"
            variant="primary"
            icon="az az-cloud-upload"
            @click="(event: MouseEvent) => emit('deploy', event)"
          />
        </div>
      </PanelFooter>
    </DrawerContent>
  </Drawer>
</template>
