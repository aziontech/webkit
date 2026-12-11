<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import CustomPageForm, {
    type ViewCustomPagesFormValues
  } from '../blocks/view-custom-pages-custom-page-form.vue'
  import { connectors, customPageFormValues, findCustomPage, saveCustomPage } from '../lib/products'
  import NotFoundPage from './not-found-page.vue'

  const route = useRoute()
  const router = useRouter()
  const creating = computed(() => route.name === 'custom-page-create')
  const id = computed(() => String(route.params.id ?? ''))
  const values = computed(() => (creating.value ? undefined : customPageFormValues(id.value)))
  const missing = computed(() => !creating.value && !findCustomPage(id.value))
  const saving = ref(false)
  const connectorOptions = computed(() =>
    connectors.value.map((connector) => ({ id: connector.id, name: connector.name }))
  )

  const onSubmit = (_event: Event, submitted: ViewCustomPagesFormValues) => {
    saving.value = true
    setTimeout(() => {
      const created = creating.value
      const saved = saveCustomPage(created ? null : id.value, submitted)
      toast.success(created ? `${submitted.name} was created.` : `${submitted.name} was saved.`, {
        closable: true
      })
      if (created) router.push(`/app/custom-pages/${saved}`)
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
    :connectors="connectorOptions"
    :saving="saving"
    @submit="onSubmit"
    @cancel="router.push('/app/custom-pages')"
  />
</template>
