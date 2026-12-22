<script setup>
  import Button from '@aziontech/ui/button'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import DrawerDescription from '@aziontech/ui/drawer-description'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import DrawerTrigger from '@aziontech/ui/drawer-trigger'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelHeader from '@aziontech/ui/panel-header'
  import { ref } from 'vue'

  const open = ref(false)
  const regions = ['US East', 'US West', 'Europe', 'Asia Pacific']
</script>

<template>
  <Drawer
    v-model:open="open"
    side="bottom"
    size="small"
  >
    <DrawerTrigger>
      <Button
        label="Choose region"
        variant="outline"
      />
    </DrawerTrigger>
    <DrawerContent>
      <PanelHeader>
        <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
          <DrawerTitle>Region</DrawerTitle>
          <DrawerDescription>Where new deployments run first.</DrawerDescription>
        </div>
      </PanelHeader>
      <PanelBody>
        <div class="flex flex-col gap-(--spacing-2xs)">
          <Button
            v-for="region in regions"
            :key="region"
            :label="region"
            variant="ghost"
            @click="open = false"
          />
        </div>
      </PanelBody>
    </DrawerContent>
  </Drawer>
</template>
