<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import Popover from '@aziontech/ui/popover'
  import Tag from '@aziontech/ui/tag'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { computed, ref } from 'vue'

  import { DEPLOY_DRAWER_COPY, type DeployDrawerCopy } from '../lib/deploy-drawer-copy'
  import type { DeployDrawerBoundProject } from '../sample'
  import type { DeployDrawerProject } from '../types'
  import ProjectMedia from './project-media.vue'

  export interface BoundProjectCardProps {
    /** The project the deployment goes live on. */
    project: DeployDrawerProject
    /** The projects the service is bound to, the last used first. */
    boundProjects: DeployDrawerBoundProject[]
    /** The picked project is the one last deployed to. */
    lastUsed?: boolean
    /** The service the projects serve, named over the project list. */
    serviceName?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<DeployDrawerCopy>
  }

  const props = withDefaults(defineProps<BoundProjectCardProps>(), {
    lastUsed: false,
    serviceName: 'web-app',
    labels: () => ({})
  })

  /** Use an existing project or create one. */
  const projectMode = defineModel<string>('projectMode', { required: true })

  /** The existing project picked. */
  const projectId = defineModel<string>('projectId', { required: true })

  const copy = computed<DeployDrawerCopy>(() => ({ ...DEPLOY_DRAWER_COPY, ...props.labels }))

  const projectModes = computed(() => [
    { value: 'existing', label: copy.value.useExisting },
    { value: 'new', label: copy.value.createNew }
  ])

  const projectOpen = ref(false)

  const pickProject = (id: string) => {
    projectId.value = id
    projectOpen.value = false
  }
</script>

<template>
  <Card :padded="false">
    <template #header>
      <ToggleGroup
        v-model="projectMode"
        :options="projectModes"
        size="medium"
        fluid
        :aria-label="copy.project"
        class="w-full"
      />
    </template>
    <template #default>
      <div class="p-(--spacing-lg)">
        <Item
          variant="outline"
          size="small"
        >
          <ProjectMedia />
          <Item.Content>
            <span class="flex min-w-0 items-center gap-(--spacing-xs)">
              <Item.Title>{{ project.name }}</Item.Title>
              <Tag
                v-if="lastUsed"
                :label="copy.lastUsed"
                severity="info"
                size="small"
                class="shrink-0"
              />
            </span>
            <Item.Description>{{ project.domain }}</Item.Description>
          </Item.Content>
          <Item.Actions
            v-if="projectMode === 'existing'"
            class="basis-full sm:basis-auto"
          >
            <Popover
              v-model:open="projectOpen"
              side="bottom"
              align="end"
              size="small"
            >
              <Popover.Trigger>
                <Button
                  :label="copy.change"
                  variant="outline"
                  size="small"
                  icon="az az-chevron-down"
                  icon-position="trailing"
                />
              </Popover.Trigger>
              <Popover.Content>
                <div class="flex min-w-0 flex-col p-(--spacing-2xs)">
                  <p class="px-(--spacing-xs) py-(--spacing-2xs) text-label-sm text-(--text-muted)">
                    {{ copy.projectsServing(serviceName) }}
                  </p>
                  <div class="max-h-72 overflow-y-auto overscroll-contain">
                    <Item
                      v-for="(entry, index) in boundProjects"
                      :key="entry.id"
                      clickable
                      variant="option"
                      :aria-current="entry.id === project.id || undefined"
                      @click="pickProject(entry.id)"
                    >
                      <span class="flex min-w-0 flex-1 flex-col gap-(--spacing-2xs)">
                        <span class="flex min-w-0 items-center gap-(--spacing-xs)">
                          <span class="truncate text-body-sm text-(--text-default)">
                            {{ entry.name }}
                          </span>
                          <Tag
                            v-if="index === 0 && entry.environment"
                            :label="copy.lastUsed"
                            severity="info"
                            size="small"
                            class="shrink-0"
                          />
                        </span>
                        <span
                          v-if="entry.environment"
                          class="truncate text-body-xs text-(--text-muted)"
                        >
                          {{ entry.environment }}
                        </span>
                      </span>
                      <i
                        v-if="entry.id === project.id"
                        class="az az-check shrink-0 text-body-xs text-(--text-default)"
                        aria-hidden="true"
                      />
                    </Item>
                  </div>
                </div>
              </Popover.Content>
            </Popover>
          </Item.Actions>
        </Item>
      </div>
    </template>
  </Card>
</template>
