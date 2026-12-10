<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTrigger from '@aziontech/ui/drawer-trigger'
  import PageHeader from '@aziontech/ui/page-header'
  import { toast } from '@aziontech/ui/toast'
  import { ref, watch } from 'vue'

  import { provideNetworkListForm, useNetworkListForm } from '../composables/use-network-list-form'
  import { plural } from '../lib/variables-format'
  import NetworkListFields from '../parts/network-list-fields.vue'
  import VariablesDrawerForm from '../parts/variables-drawer-form.vue'
  import { sampleNetworkList } from '../sample'

  const form = useNetworkListForm()
  provideNetworkListForm(form)

  const drawerOpen = ref(true)
  const submitting = ref(false)

  watch(
    drawerOpen,
    (isOpen) => {
      if (isOpen) form.reset('Office and partners', sampleNetworkList)
    },
    { immediate: true }
  )

  const submit = async (_event: Event, formEl: HTMLFormElement | null) => {
    if (submitting.value || !(await form.check(formEl))) return
    submitting.value = true
    await new Promise((resolve) => setTimeout(resolve, 900))
    const count = form.count()
    submitting.value = false
    drawerOpen.value = false
    toast.success(`${form.name.value.trim()} created.`, {
      description: `${plural(count, 'entry', 'entries')}, ready to use in firewall rules.`
    })
  }
</script>

<template>
  <div
    data-block="edit/edit-variables"
    class="layout-column layout-boundary flex flex-col"
  >
    <PageHeader
      title="Network lists"
      description="Lists of addresses, ASNs or countries that firewall rules allow or refuse."
    >
      <template #actions>
        <Drawer
          v-model:open="drawerOpen"
          size="large"
          side="end"
        >
          <DrawerTrigger>
            <Button
              label="Create network list"
              icon="az az-plus"
              variant="primary"
              size="medium"
            />
          </DrawerTrigger>
          <VariablesDrawerForm
            title="Create network list"
            description="A list of addresses, ASNs or countries that firewall rules allow or refuse."
            shortcut-label="Save network list"
            :active="drawerOpen"
            :submitting="submitting"
            @submit="submit"
            @cancel="drawerOpen = false"
          >
            <NetworkListFields />
          </VariablesDrawerForm>
        </Drawer>
      </template>
    </PageHeader>
  </div>
</template>
