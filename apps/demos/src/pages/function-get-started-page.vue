<script setup lang="ts">
  import PageHeader from '@aziontech/ui/page-header'
  import { computed, ref } from 'vue'
  import { useRoute } from 'vue-router'

  import DetailGetStarted, { type GetStartedPath } from '../blocks/detail-get-started.vue'
  import FunctionNotFound from '../components/function-not-found.vue'
  import { findFunction } from '../lib/functions'

  const route = useRoute()
  const name = computed(() => String(route.params.name ?? ''))
  const path = ref<GetStartedPath>('cli')
</script>

<template>
  <FunctionNotFound
    v-if="!findFunction(name)"
    :name="name"
  />
  <div
    v-else
    class="layout-boundary"
  >
    <div class="layout-column flex flex-col">
      <PageHeader
        :title="name"
        description="Build and deploy this function from your terminal or from GitHub Actions."
      />
      <section class="layout-section-start pb-(--layout-section-gap)">
        <DetailGetStarted
          v-model="path"
          :resource-name="name"
        />
      </section>
    </div>
  </div>
</template>
