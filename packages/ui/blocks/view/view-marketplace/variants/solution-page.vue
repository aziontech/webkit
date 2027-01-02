<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { onBeforeUnmount, ref } from 'vue'

  import { MARKETPLACE_COPY as copy } from '../marketplace-copy'
  import SolutionPage, { type SolutionInstall } from '../parts/solution-page.vue'
  import WaitingRoomUsage from '../parts/waiting-room-usage.vue'
  import {
    sampleSolution,
    sampleSolutionApplications,
    sampleSolutionChangelog,
    sampleSolutionInstalls
  } from '../sample'

  const RUN_TOAST = 'marketplace-solution-run'
  const { name, version } = sampleSolution
  const installs = ref<SolutionInstall[]>(sampleSolutionInstalls.map((item) => ({ ...item })))
  const running = ref('')
  let timer: ReturnType<typeof setTimeout> | undefined

  const go = (path: string) => {
    toast.dismiss(RUN_TOAST)
    window.location.assign(path)
  }

  const onInstall = (app: string, updating: boolean) => {
    running.value = app
    toast.loading(
      updating ? copy.updatingToast(name, app, version) : copy.installingToast(name, app),
      { id: RUN_TOAST, description: copy.installingToastDescription }
    )
    clearTimeout(timer)
    timer = setTimeout(() => {
      installs.value = [
        ...installs.value.filter((item) => item.application !== app),
        { application: app, version }
      ]
      running.value = ''
      toast.success(
        updating ? copy.updatedToast(name, app, version) : copy.installedToast(name, app),
        {
          id: RUN_TOAST,
          description: copy.installedToastDescription,
          closable: true,
          actions: [
            { label: copy.configure, onClick: () => go(`/marketplace/waiting-room/${app}`) },
            { label: copy.openApplication, onClick: () => go(`/applications/${app}`) }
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
    :integration="sampleSolution"
    :installs="installs"
    :applications="sampleSolutionApplications"
    :changelog="sampleSolutionChangelog"
    :running="running"
    @install="onInstall"
  >
    <template #usage><WaitingRoomUsage /></template>
  </SolutionPage>
</template>
