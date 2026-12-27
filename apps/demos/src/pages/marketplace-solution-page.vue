<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import {
    sampleApplications,
    sampleSolution,
    sampleSolutionChangelog
  } from '../blocks/view-marketplace.sample'
  import SolutionPage, {
    type SolutionIntegration
  } from '../blocks/view-marketplace-parts-solution-page.vue'
  import WaitingRoomUsage from '../blocks/view-marketplace-waiting-room-usage.vue'
  import {
    applicationPath,
    findSolution,
    runSolutionInstall,
    solutionInstalls,
    solutionRunning
  } from '../lib/products'
  import NotFoundPage from './not-found-page.vue'

  const RUN_TOAST = 'marketplace-solution-run'
  const CONTEXTS = { application: 'Application', firewall: 'Firewall' }

  const route = useRoute()
  const router = useRouter()
  const solution = computed(() => findSolution(route.params.id))

  const described = computed<SolutionIntegration | undefined>(() => {
    const found = solution.value
    if (!found) return undefined
    if (found.configurable) return sampleSolution
    return {
      ...found,
      context: CONTEXTS[found.context],
      overview:
        'Installing adds a function instance to the application you choose and one rule that runs it.',
      needs: [
        'Read the application’s rules.',
        'Add a function instance to the application.',
        'Add one rule that runs the function.'
      ]
    }
  })

  const open = (path: string) => {
    toast.dismiss(RUN_TOAST)
    router.push(path)
  }

  const onInstall = (app: string, updating: boolean) => {
    const found = solution.value
    if (!found) return
    const { id, name, version, configurable } = found
    toast.loading(
      updating ? `Updating ${name} on ${app} to ${version}…` : `Installing ${name} on ${app}…`,
      { id: RUN_TOAST, description: 'It keeps running if you leave this page.' }
    )
    runSolutionInstall(found, app, () =>
      toast.success(
        updating ? `${app} runs ${name} ${version}.` : `${name} is installed on ${app}.`,
        {
          id: RUN_TOAST,
          description: 'It runs from the next request to the application.',
          closable: true,
          actions: [
            ...(configurable
              ? [
                  {
                    label: 'Configure',
                    onClick: () => open(`/console/marketplace/${id}/configure`)
                  }
                ]
              : []),
            { label: 'Open application', onClick: () => open(applicationPath(app)) }
          ]
        }
      )
    )
  }
</script>

<template>
  <SolutionPage
    v-if="solution"
    :key="solution.id"
    :integration="described"
    :installs="solutionInstalls(solution.id)"
    :applications="sampleApplications"
    :changelog="solution.configurable ? sampleSolutionChangelog : []"
    :running="solutionRunning(solution.id)"
    @install="onInstall"
  >
    <template
      v-if="solution.configurable"
      #usage
      ><WaitingRoomUsage
    /></template>
  </SolutionPage>
  <NotFoundPage v-else />
</template>
