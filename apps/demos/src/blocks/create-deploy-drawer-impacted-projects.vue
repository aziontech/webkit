<script setup lang="ts">
  import Item from '@aziontech/ui/item'
  import Skeleton from '@aziontech/ui/skeleton'
  import Tag from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import { DEPLOY_DRAWER_COPY, type DeployDrawerCopy } from './create-deploy-drawer.deploy-drawer-copy'
  import type { DeployDrawerDomainGroup, DeployDrawerImpact } from './create-deploy-drawer.types'
  import DomainGroupItem from './create-deploy-drawer-domain-group-item.vue'
  import ProjectMedia from './create-deploy-drawer-project-media.vue'

  export interface ImpactedProjectsProps {
    /** The projects reached through shared Deployment Settings, per environment. */
    impacted: DeployDrawerImpact[]
    /** The projects are reloading; skeleton rows stand in. */
    loading?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<DeployDrawerCopy>
  }

  const props = withDefaults(defineProps<ImpactedProjectsProps>(), {
    loading: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    'load-domains': [event: MouseEvent, projectId: string, group: DeployDrawerDomainGroup]
  }>()

  const copy = computed<DeployDrawerCopy>(() => ({ ...DEPLOY_DRAWER_COPY, ...props.labels }))

  const impactedCount = computed(() =>
    props.impacted.reduce((total, group) => total + group.projects.length, 0)
  )
</script>

<template>
  <Transition
    mode="out-in"
    enter-active-class="animate-content-enter motion-reduce:animate-none"
  >
    <div
      v-if="loading"
      aria-busy="true"
      class="flex min-w-0 flex-col gap-(--spacing-xs)"
    >
      <div
        v-for="row in impactedCount"
        :key="row"
        aria-hidden="true"
        class="flex min-w-0 items-center gap-(--spacing-sm) rounded-(--shape-control) border border-(--border-default) p-(--spacing-sm)"
      >
        <Skeleton
          width="var(--size-7)"
          height="var(--size-7)"
        />
        <div class="flex min-w-0 flex-1 flex-col gap-(--spacing-xs)">
          <Skeleton
            width="40%"
            height="var(--size-3)"
          />
          <Skeleton
            width="70%"
            height="var(--size-3)"
          />
        </div>
      </div>
    </div>
    <div
      v-else
      class="flex min-w-0 flex-col gap-(--spacing-md)"
    >
      <div
        v-for="group in impacted"
        :key="group.environment"
        class="flex min-w-0 flex-col gap-(--spacing-xs)"
      >
        <p
          v-if="impacted.length > 1"
          class="flex items-center gap-(--spacing-xs) text-label-sm text-(--text-muted)"
        >
          <i
            class="az az-sitemap text-body-xs"
            aria-hidden="true"
          />
          <span>{{
            copy.impactedGroup(group.environment, copy.projectsCount(group.projects.length))
          }}</span>
        </p>
        <ul
          class="m-0 flex min-w-0 list-none flex-col gap-(--spacing-xs) p-0"
          :aria-label="copy.impactedIn(group.environment, group.projects.length)"
        >
          <li
            v-for="target in group.projects"
            :key="target.id"
            class="min-w-0"
          >
            <Item
              variant="outline"
              size="small"
            >
              <ProjectMedia />
              <Item.Content>
                <span class="flex min-w-0 items-center gap-(--spacing-xs)">
                  <Item.Title>{{ target.name }}</Item.Title>
                  <Tag
                    v-if="target.selected"
                    :label="copy.selected"
                    severity="neutral"
                    size="small"
                    class="shrink-0"
                  />
                </span>
                <ul class="m-0 flex min-w-0 list-none flex-col gap-(--spacing-2xs) p-0">
                  <DomainGroupItem
                    v-for="domainGroup in target.domains"
                    :key="domainGroup.environment"
                    :group="domainGroup"
                    :labels="labels"
                    @load-more="
                      (event: MouseEvent, shown: DeployDrawerDomainGroup) =>
                        emit('load-domains', event, target.id, shown)
                    "
                  />
                </ul>
              </Item.Content>
            </Item>
          </li>
        </ul>
      </div>
    </div>
  </Transition>
</template>
