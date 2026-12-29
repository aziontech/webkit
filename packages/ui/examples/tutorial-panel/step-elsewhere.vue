<script setup>
  import Button from '@aziontech/ui/button'
  import PageHeader from '@aziontech/ui/page-header'
  import TutorialPanel from '@aziontech/ui/tutorial-panel'
  import TutorialPanelHotspot from '@aziontech/ui/tutorial-panel-hotspot'
  import { ref, watch } from 'vue'

  const tutorials = [
    {
      id: 'first-deployment',
      title: 'Publish your first service',
      description: 'Two tasks, about three minutes.',
      tasks: [
        {
          title: 'Create a service',
          steps: [
            {
              title: 'Start a new service',
              content: 'Select New service.',
              hotspotId: 'new-service'
            }
          ]
        },
        {
          title: 'Publish it',
          steps: [
            {
              title: 'Deploy',
              content: 'Select Deploy on the Deployments page.',
              hotspotId: 'deploy'
            },
            {
              title: 'Read the log',
              content: 'Select View log to follow the deployment.',
              hotspotId: 'view-log'
            }
          ]
        }
      ]
    }
  ]

  const pageOfStep = ['services', 'deployments', 'deployments']

  const active = ref('first-deployment')
  const step = ref(1)
  const page = ref('services')

  const openPageOf = (index) => {
    page.value = pageOfStep[index] ?? page.value
  }

  watch(step, openPageOf)
</script>

<template>
  <TutorialPanel.Provider
    v-model:active-key="active"
    v-model:step="step"
    :tutorials="tutorials"
    @open-step="(event, target) => openPageOf(target.index)"
  >
    <div class="@container flex w-full flex-wrap items-start gap-(--spacing-lg)">
      <main class="flex min-w-0 flex-1 basis-(--container-xs) flex-col gap-(--spacing-md)">
        <template v-if="page === 'services'">
          <PageHeader
            title="Services"
            description="Everything your team runs, in one list."
          />
          <div class="flex">
            <TutorialPanelHotspot hotspot-id="new-service">
              <Button
                label="New service"
                icon="az az-plus"
                variant="outline"
                size="medium"
              />
            </TutorialPanelHotspot>
          </div>
        </template>
        <template v-else>
          <PageHeader
            title="Deployments"
            description="Every version you published."
          />
          <div class="flex flex-wrap items-center gap-(--spacing-xs)">
            <TutorialPanelHotspot hotspot-id="deploy">
              <Button
                label="Deploy"
                variant="outline"
                size="medium"
              />
            </TutorialPanelHotspot>
            <TutorialPanelHotspot hotspot-id="view-log">
              <Button
                label="View log"
                variant="outline"
                size="medium"
              />
            </TutorialPanelHotspot>
          </div>
        </template>
      </main>
      <div
        class="w-full rounded-(--shape-card) border border-(--border-default) @3xl:w-(--container-2xs)"
      >
        <TutorialPanel />
      </div>
    </div>
  </TutorialPanel.Provider>
</template>
