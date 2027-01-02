<script setup lang="ts">
  import Item from '@aziontech/ui/item'
  import Spinner from '@aziontech/ui/spinner'
  import Tag from '@aziontech/ui/tag'
  import { useAnnouncer } from '@aziontech/ui/use-announcer'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, onMounted } from 'vue'

  import { DEPLOY_DRAWER_COPY, type DeployDrawerCopy } from './create-deploy-drawer.deploy-drawer-copy'
  import type { DeployDrawerBuild } from './create-deploy-drawer.types'

  export interface BuildItemProps {
    /** The build in progress. */
    build: DeployDrawerBuild
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<DeployDrawerCopy>
  }

  const props = withDefaults(defineProps<BuildItemProps>(), { labels: () => ({}) })

  const copy = computed<DeployDrawerCopy>(() => ({ ...DEPLOY_DRAWER_COPY, ...props.labels }))

  const { announce } = useAnnouncer()
  onMounted(() => announce(copy.value.building))

  const { formatNumber } = useLocale()
  const seconds = (value: number) =>
    formatNumber(value, { style: 'unit', unit: 'second', unitDisplay: 'narrow' })
</script>

<template>
  <Item
    variant="outline"
    size="small"
  >
    <Item.Media>
      <span
        class="flex size-7 items-center justify-center rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface-raised)"
      >
        <i
          class="az az-server text-body-xs text-(--text-default)"
          aria-hidden="true"
        />
      </span>
    </Item.Media>
    <Item.Content>
      <span class="flex min-w-0 items-center gap-(--spacing-xs)">
        <Item.Title>{{ build.name }}</Item.Title>
        <Tag
          :label="build.version"
          severity="neutral"
          size="small"
          class="shrink-0"
        />
      </span>
      <Item.Description>{{ copy.building }}</Item.Description>
    </Item.Content>
    <Item.Actions>
      <span
        class="whitespace-nowrap text-label-code-sm tabular-nums text-(--text-muted)"
        data-testid="build-item__elapsed"
        ><bdi>{{ seconds(build.elapsed) }}</bdi></span
      >
      <span class="flex size-4 shrink-0 text-(--text-default)">
        <Spinner class="w-full" />
      </span>
    </Item.Actions>
  </Item>
</template>
