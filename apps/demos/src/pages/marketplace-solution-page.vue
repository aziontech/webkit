<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed, onBeforeUnmount, ref } from 'vue'
  import { useRoute } from 'vue-router'

  import { sampleSolutionInstalls } from '../blocks/view-marketplace.sample'
  import SolutionPage, {
    type SolutionInstall
  } from '../blocks/view-marketplace-parts-solution-page.vue'
  import { findSolution } from '../lib/products'
  import NotFoundPage from './not-found-page.vue'

  const RUN_TOAST = 'marketplace-solution-run'
  const route = useRoute()
  const solution = computed(() => findSolution(route.params.id))
  const installs = ref<SolutionInstall[]>(sampleSolutionInstalls.map((item) => ({ ...item })))
  const running = ref('')
  let timer: ReturnType<typeof setTimeout> | undefined

  const onInstall = (app: string, updating: boolean) => {
    const found = solution.value
    if (!found) return
    const { name, version } = found
    running.value = app
    toast.loading(
      updating ? `Updating ${name} on ${app} to ${version}…` : `Installing ${name} on ${app}…`,
      { id: RUN_TOAST, description: 'It keeps running if you leave this page.' }
    )
    clearTimeout(timer)
    timer = setTimeout(() => {
      installs.value = [
        ...installs.value.filter((item) => item.application !== app),
        { application: app, version }
      ]
      running.value = ''
      toast.success(
        updating ? `${app} runs ${name} ${version}.` : `${name} is installed on ${app}.`,
        {
          id: RUN_TOAST,
          description: 'It runs from the next request to the application.',
          closable: true
        }
      )
    }, 2000)
  }

  onBeforeUnmount(() => {
    clearTimeout(timer)
    toast.dismiss(RUN_TOAST)
  })
</script>

<template>
  <SolutionPage
    v-if="solution"
    :installs="installs"
    :running="running"
    @install="onInstall"
  />
  <NotFoundPage v-else />
</template>
