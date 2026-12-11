<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed } from 'vue'
  import { useRoute } from 'vue-router'

  import SolutionPage from '../blocks/view-marketplace-parts-solution-page.vue'
  import {
    findSolution,
    runSolutionInstall,
    solutionInstalls,
    solutionRunning
  } from '../lib/products'
  import NotFoundPage from './not-found-page.vue'

  const RUN_TOAST = 'marketplace-solution-run'
  const route = useRoute()
  const solution = computed(() => findSolution(route.params.id))

  const onInstall = (app: string, updating: boolean) => {
    const found = solution.value
    if (!found) return
    const { name, version } = found
    const started = runSolutionInstall(app, version, () =>
      toast.success(
        updating ? `${app} runs ${name} ${version}.` : `${name} is installed on ${app}.`,
        {
          id: RUN_TOAST,
          description: 'It runs from the next request to the application.',
          closable: true
        }
      )
    )
    if (!started) return
    toast.loading(
      updating ? `Updating ${name} on ${app} to ${version}…` : `Installing ${name} on ${app}…`,
      { id: RUN_TOAST, description: 'It keeps running if you leave this page.' }
    )
  }
</script>

<template>
  <SolutionPage
    v-if="solution"
    :installs="solutionInstalls"
    :running="solutionRunning"
    @install="onInstall"
  />
  <NotFoundPage v-else />
</template>
