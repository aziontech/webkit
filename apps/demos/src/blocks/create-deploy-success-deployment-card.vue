<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Link from '@aziontech/ui/link'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import { computed } from 'vue'

  import type { DeploySuccessDeployment } from './create-deploy-success.types'

  export interface DeploymentCardProps {
    /** The deployment that went live. */
    deployment: DeploySuccessDeployment
  }

  const props = defineProps<DeploymentCardProps>()

  const source = computed(() => props.deployment.source)
</script>

<template>
  <Card>
    <template #default>
      <div class="flex min-w-0 flex-col gap-(--spacing-md)">
        <div class="flex flex-wrap items-start justify-between gap-(--spacing-sm)">
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
            <div class="flex min-w-0 flex-wrap items-center gap-(--spacing-xs)">
              <h2 class="min-w-0 truncate text-title-sm text-(--text-default)">
                {{ deployment.name }}
              </h2>
              <StatusIndicator
                label="Live"
                severity="success"
              />
            </div>
            <span class="text-body-sm text-(--text-muted)">{{ deployment.created }}</span>
          </div>

          <Button
            label="Visit site"
            aria-label="Visit site (opens in a new tab)"
            variant="outline"
            size="medium"
            icon="az az-external-link"
            icon-position="trailing"
            :href="deployment.url"
            target="_blank"
          />
        </div>

        <ul class="flex flex-col gap-(--spacing-xs)">
          <li class="flex min-h-7 min-w-0 flex-wrap items-center gap-x-(--spacing-md)">
            <span class="flex min-w-0 items-center gap-(--spacing-xs)">
              <i
                class="az az-globe shrink-0 text-(--text-muted)"
                aria-hidden="true"
              />
              <TableCellLink
                :label="deployment.domain"
                :href="deployment.url"
              />
            </span>
            <Link
              :href="deployment.addDomainHref"
              label="Add custom domain"
              icon="az az-circle-plus"
              size="small"
            />
          </li>
          <li
            v-if="source"
            class="flex min-h-7 min-w-0 flex-wrap items-center gap-x-(--spacing-md)"
          >
            <span class="flex min-w-0 items-center gap-(--spacing-xs)">
              <i
                :class="source.icon"
                class="shrink-0 text-(--text-muted)"
                aria-hidden="true"
              />
              <TableCellLink
                :label="source.repository"
                :href="source.href"
              />
            </span>
            <span class="flex min-w-0 items-center gap-(--spacing-2xs)">
              <i
                class="az az-git-branch shrink-0 text-(--text-muted)"
                aria-hidden="true"
              />
              <span class="truncate text-body-sm text-(--text-default)">{{ source.branch }}</span>
            </span>
          </li>
        </ul>
      </div>
    </template>
  </Card>
</template>
