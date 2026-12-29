<script setup>
  import Button from '@aziontech/ui/button'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import DrawerTrigger from '@aziontech/ui/drawer-trigger'
  import FieldLabel from '@aziontech/ui/field-label'
  import Field from '@aziontech/ui/field-root'
  import IconButton from '@aziontech/ui/icon-button'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import Textarea from '@aziontech/ui/textarea'
  import { useMediaQuery } from '@aziontech/ui/use-media-query'
  import { ref } from 'vue'

  const open = ref(false)
  const fullScreen = ref(false)
  const notes = ref('')
  const roomy = useMediaQuery('(min-width: 40rem)', true)
</script>

<template>
  <Drawer
    v-model:open="open"
    :full-screen="fullScreen"
  >
    <DrawerTrigger>
      <Button
        label="Write release notes"
        variant="primary"
      />
    </DrawerTrigger>
    <DrawerContent>
      <PanelHeader class="w-full">
        <DrawerTitle>Release notes</DrawerTitle>
        <IconButton
          v-if="roomy"
          :icon="fullScreen ? 'az az-minimize' : 'az az-maximize'"
          :aria-label="fullScreen ? 'Exit full screen' : 'Enter full screen'"
          variant="ghost"
          size="medium"
          @click="fullScreen = !fullScreen"
        />
      </PanelHeader>
      <PanelBody>
        <div class="mx-auto w-full max-w-(--container-2xl)">
          <Field>
            <FieldLabel>Notes</FieldLabel>
            <Textarea
              v-model="notes"
              :rows="10"
            />
          </Field>
        </div>
      </PanelBody>
      <PanelFooter>
        <Button
          label="Cancel"
          variant="outline"
          @click="open = false"
        />
        <Button
          label="Save"
          variant="primary"
          @click="open = false"
        />
      </PanelFooter>
    </DrawerContent>
  </Drawer>
</template>
