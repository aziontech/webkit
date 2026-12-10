<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTrigger from '@aziontech/ui/drawer-trigger'
  import PageHeader from '@aziontech/ui/page-header'
  import { toast } from '@aziontech/ui/toast'
  import { ref, watch } from 'vue'

  import { provideVariablesForm, useVariablesForm } from '../composables/use-variables-form'
  import { plural } from '../lib/variables-format'
  import VariablesDrawerForm from '../parts/variables-drawer-form.vue'
  import VariablesEnvEntries from '../parts/variables-env-entries.vue'
  import VariablesScopeGroup from '../parts/variables-scope-group.vue'
  import { sampleEnv, sampleVariables } from '../sample'

  const form = useVariablesForm({ existingKeys: sampleVariables.map((variable) => variable.key) })
  provideVariablesForm(form)

  const drawerOpen = ref(true)
  const submitting = ref(false)

  watch(
    drawerOpen,
    (isOpen) => {
      if (isOpen) form.reset([form.createEntry('CACHE_TTL', '120')])
    },
    { immediate: true }
  )

  const submit = async (_event: Event, formEl: HTMLFormElement | null) => {
    if (submitting.value || !(await form.check(formEl))) return
    submitting.value = true
    await new Promise((resolve) => setTimeout(resolve, 900))
    const created = form.drafts()
    submitting.value = false
    drawerOpen.value = false
    toast.success(
      `${created.length === 1 ? created[0]?.key : plural(created.length, 'variable', 'variables')} created.`
    )
  }
</script>

<template>
  <div
    data-block="edit/edit-variables"
    class="layout-column layout-boundary flex flex-col"
  >
    <PageHeader
      title="Variables"
      description="Configure variable names, values, and settings for use across your projects."
    >
      <template #actions>
        <Drawer
          v-model:open="drawerOpen"
          size="large"
          side="end"
        >
          <DrawerTrigger>
            <Button
              label="Create variable"
              icon="az az-plus"
              variant="primary"
              size="medium"
            />
          </DrawerTrigger>
          <VariablesDrawerForm
            title="Create variable"
            description="Create one or more variables and define where they are available."
            shortcut-label="Save variable"
            :active="drawerOpen"
            :submitting="submitting"
            @submit="submit"
            @cancel="drawerOpen = false"
          >
            <VariablesEnvEntries
              :active="drawerOpen"
              :seed="sampleEnv"
            />
            <VariablesScopeGroup />
          </VariablesDrawerForm>
        </Drawer>
      </template>
    </PageHeader>
  </div>
</template>
