<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { onBeforeUnmount, ref } from 'vue'

  import SolutionPage, { type SolutionInstall } from '../parts/solution-page.vue'
  import { sampleSolution, sampleSolutionInstalls } from '../sample'

  const RUN_TOAST = 'marketplace-solution-run'
  const { name, version } = sampleSolution
  const installs = ref<SolutionInstall[]>(sampleSolutionInstalls.map((item) => ({ ...item })))
  const running = ref('')
  let timer: ReturnType<typeof setTimeout> | undefined

  const onInstall = (app: string, updating: boolean) => {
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
          closable: true,
          actions: [
            { label: 'Configure', onClick: () => toast.dismiss(RUN_TOAST) },
            { label: 'Open application', onClick: () => toast.dismiss(RUN_TOAST) }
          ]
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
    :installs="installs"
    :running="running"
    @install="onInstall"
  />
</template>
