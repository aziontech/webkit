<script setup lang="ts">
  import KeyValueList from '@aziontech/ui/key-value-list'
  import PageHeader from '@aziontech/ui/page-header'
  import Spinner from '@aziontech/ui/spinner'
  import { onMounted, ref } from 'vue'
  import { useRoute } from 'vue-router'

  import { type Application, getApplication } from '../api/applications'

  const route = useRoute()
  const application = ref<Application | null>(null)
  const error = ref<Error | null>(null)

  onMounted(async () => {
    try {
      application.value = await getApplication(Number(route.params.id))
    } catch (reason) {
      error.value = reason as Error
    }
  })
</script>

<template>
  <div class="layout-boundary">
    <div class="layout-column flex flex-col gap-(--layout-group-gap)">
      <pre v-if="error">{{ error.stack }}</pre>
      <template v-else-if="application">
        <PageHeader :title="application.name" />
        <KeyValueList aria-label="Application details">
          <KeyValueList.Item label="Domain">{{ application.domain }}</KeyValueList.Item>
          <KeyValueList.Item label="Status">{{ application.status }}</KeyValueList.Item>
        </KeyValueList>
      </template>
      <Spinner v-else />
    </div>
  </div>
</template>
