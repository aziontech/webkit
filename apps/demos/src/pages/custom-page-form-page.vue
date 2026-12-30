<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref } from 'vue'
  import { useRoute } from 'vue-router'

  import CustomPageForm, {
    type ViewCustomPagesFormValues
  } from '../blocks/view-custom-pages-custom-page-form.vue'
  import { useSettledLeave } from '../lib/leave'
  import { eventsOf } from '../lib/observe'
  import { connectors, customPageFormValues, findCustomPage, saveCustomPage } from '../lib/products'
  import NotFoundPage from './not-found-page.vue'

  const route = useRoute()
  const { leave, leaveLater } = useSettledLeave()
  const creating = computed(() => route.name === 'custom-page-create')
  const id = computed(() => String(route.params.id ?? ''))
  const values = computed(() => (creating.value ? undefined : customPageFormValues(id.value)))
  const missing = computed(() => !creating.value && !findCustomPage(id.value))
  const saving = ref(false)
  const connectorOptions = computed(() =>
    connectors.value.map((connector) => ({ id: connector.id, name: connector.name }))
  )

  const onSubmit = (_event: Event, submitted: ViewCustomPagesFormValues) => {
    const created = creating.value
    const target = id.value
    const leaveForm = leaveLater()
    saving.value = true
    setTimeout(() => {
      const saved = saveCustomPage(created ? null : target, submitted)
      toast.success(created ? `${submitted.name} created.` : `${submitted.name} saved.`, {
        closable: true
      })
      if (created) leaveForm(`/console/custom-pages/${saved}`)
      saving.value = false
    }, 600)
  }
</script>

<template>
  <NotFoundPage v-if="missing" />
  <CustomPageForm
    v-else
    :key="creating ? 'new' : id"
    :mode="creating ? 'create' : 'edit'"
    :custom-page="values"
    :custom-page-id="creating ? '' : id"
    :events-href="eventsOf('customPage', values?.name ?? id)"
    :connectors="connectorOptions"
    :saving="saving"
    @submit="onSubmit"
    @cancel="leave('/console/custom-pages')"
  />
</template>
