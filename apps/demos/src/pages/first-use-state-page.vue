<script setup lang="ts">
  import PageHeader from '@aziontech/ui/page-header'
  import { onBeforeUnmount, onMounted, ref } from 'vue'
  import { useRouter } from 'vue-router'

  import { sampleMethods, samplePromos } from '../blocks/state-first-use.sample'
  import StateFirstUse, {
    type FirstUseMethod,
    type FirstUsePromo
  } from '../blocks/state-first-use.vue'
  import { useInAppLinks } from '../lib/in-app-links'

  const METHOD_ROUTES: Record<string, string> = {
    import: '/console/create',
    create: '/console/resources/new'
  }

  const router = useRouter()
  const loading = ref(true)
  let loadTimer: ReturnType<typeof setTimeout> | undefined

  useInAppLinks()

  const promos: FirstUsePromo[] = samplePromos.map((promo) =>
    promo.id === 'agent' ? { ...promo, href: '/console/assistant' } : promo
  )

  const onSelect = (_event: MouseEvent, method: FirstUseMethod) =>
    router.push(METHOD_ROUTES[method.id] ?? '/console/create')

  onMounted(() => {
    loadTimer = setTimeout(() => {
      loading.value = false
    }, 700)
  })

  onBeforeUnmount(() => clearTimeout(loadTimer))
</script>

<template>
  <div class="layout-boundary">
    <div class="layout-column flex flex-col">
      <PageHeader
        title="Resources"
        description="Everything you deploy shows up here."
      />
      <section class="layout-section-start pb-(--layout-section-gap)">
        <StateFirstUse
          :loading="loading"
          :methods="sampleMethods"
          :promos="promos"
          @select="onSelect"
        />
      </section>
    </div>
  </div>
</template>
