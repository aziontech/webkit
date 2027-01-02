<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Input from '@aziontech/ui/input'
  import Link from '@aziontech/ui/link'
  import ListState from '@aziontech/ui/list-state'
  import Popover from '@aziontech/ui/popover'
  import Tag from '@aziontech/ui/tag'
  import Tooltip from '@aziontech/ui/tooltip'
  import { useAnnouncer } from '@aziontech/ui/use-announcer'
  import { computed, ref, watch } from 'vue'

  import { DEPLOY_DRAWER_COPY, type DeployDrawerCopy } from './create-deploy-drawer.deploy-drawer-copy'
  import type { DeployDrawerDomainGroup } from './create-deploy-drawer.types'

  export interface DomainGroupItemProps {
    /** The domains of a project in one environment. */
    group: DeployDrawerDomainGroup
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<DeployDrawerCopy>
  }

  const props = withDefaults(defineProps<DomainGroupItemProps>(), { labels: () => ({}) })

  const emit = defineEmits<{
    'load-more': [event: MouseEvent, group: DeployDrawerDomainGroup]
  }>()

  const copy = computed<DeployDrawerCopy>(() => ({ ...DEPLOY_DRAWER_COPY, ...props.labels }))

  const domainsOpen = ref(false)
  const query = ref('')
  const shownDomains = computed(() => {
    const term = query.value.trim().toLowerCase()
    return props.group.domains.filter((domain) => domain.toLowerCase().includes(term))
  })
  const { announce } = useAnnouncer()
  watch(domainsOpen, (now) => {
    query.value = ''
    if (now) announce(props.group.summary)
  })
</script>

<template>
  <li class="flex min-w-0 items-center gap-(--spacing-xs)">
    <Tag
      :label="group.environment"
      severity="neutral"
      size="small"
      class="shrink-0"
    />
    <div class="flex min-w-0">
      <Tooltip
        :content="copy.openInNewTab(group.domains[0] ?? '')"
        class="w-full"
      >
        <Link
          class="max-w-full"
          :href="`https://${group.domains[0]}`"
          target="_blank"
          size="small"
        >
          <span class="grid grid-cols-1">
            <span
              class="truncate"
              dir="ltr"
              data-testid="domain-group-item__domain"
              >{{ group.domains[0] }}</span
            >
          </span>
        </Link>
      </Tooltip>
    </div>
    <Popover
      v-if="group.total > 1"
      v-model:open="domainsOpen"
      side="bottom"
      align="start"
      size="small"
    >
      <Popover.Trigger :aria-label="copy.moreDomains(group.total - 1)">
        <div class="relative shrink-0 cursor-pointer">
          <span
            aria-hidden="true"
            data-slot="touch-target"
            class="absolute hidden inset-[min(0rem,calc(50%-22px))] pointer-coarse:block"
          />
          <Tag
            :label="`+${group.total - 1}`"
            severity="neutral"
            size="small"
          />
        </div>
      </Popover.Trigger>
      <Popover.Content>
        <div
          class="flex flex-col gap-(--spacing-xs) border-b border-(--border-default) px-(--spacing-sm) pb-(--spacing-xs) pt-(--spacing-sm)"
        >
          <p class="text-label-sm text-(--text-muted)">
            {{ group.summary }}
          </p>
          <Input
            v-if="group.total > 10"
            v-model="query"
            size="medium"
            :placeholder="copy.searchDomains"
            :aria-label="copy.searchDomains"
          >
            <template #leading>
              <i
                class="az az-search"
                aria-hidden="true"
              />
            </template>
          </Input>
        </div>

        <div class="max-h-(--container-xs) overflow-auto overscroll-contain p-(--spacing-2xs)">
          <div
            v-for="domain in shownDomains"
            :key="domain"
            class="flex min-w-0 px-(--spacing-xs) py-(--spacing-2xs)"
          >
            <Link
              :label="domain"
              :href="`https://${domain}`"
              target="_blank"
              size="small"
            />
          </div>
        </div>

        <div
          v-if="!shownDomains.length"
          class="px-(--spacing-sm) pb-(--spacing-xs)"
        >
          <ListState
            size="small"
            filtered
            :no-match="copy.noDomainMatch(query.trim())"
          />
        </div>

        <div
          v-if="group.total > group.domains.length"
          class="border-t border-(--border-default) p-(--spacing-2xs)"
        >
          <Button
            :label="copy.loadMore(Math.min(10, group.total - group.domains.length))"
            variant="ghost"
            size="small"
            class="w-full"
            @click="(event: MouseEvent) => emit('load-more', event, group)"
          />
        </div>
      </Popover.Content>
    </Popover>
  </li>
</template>
