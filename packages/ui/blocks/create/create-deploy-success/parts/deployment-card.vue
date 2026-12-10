<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Link from '@aziontech/ui/link'
  import Tag from '@aziontech/ui/tag'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed } from 'vue'

  import { DEPLOY_SUCCESS_COPY, type DeploySuccessCopy } from '../lib/deploy-success-copy'
  import type { DeploySuccessDeployment } from '../types'

  export interface DeploymentCardProps {
    /** The deployment that went live. */
    deployment: DeploySuccessDeployment
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<DeploySuccessCopy>
  }

  const props = withDefaults(defineProps<DeploymentCardProps>(), { labels: () => ({}) })

  const copy = computed<DeploySuccessCopy>(() => ({ ...DEPLOY_SUCCESS_COPY, ...props.labels }))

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
              <Tag
                :label="copy.live"
                severity="success"
                size="small"
              />
            </div>
            <span class="text-body-sm text-(--text-muted)">{{ deployment.created }}</span>
          </div>

          <Button
            :label="copy.visitSite"
            :aria-label="copy.visitSiteLabel"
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
              <div class="min-w-0">
                <Tooltip
                  :content="copy.openInNewTab(deployment.domain)"
                  class="w-full"
                >
                  <span class="text-body-sm">
                    <Link
                      :label="deployment.domain"
                      :href="deployment.url"
                      target="_blank"
                      inline
                    />
                  </span>
                </Tooltip>
              </div>
            </span>
            <Button
              :label="copy.addCustomDomain"
              variant="link"
              size="small"
              icon="az az-circle-plus"
              :href="deployment.addDomainHref"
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
              <div class="min-w-0">
                <Tooltip
                  :content="copy.openInNewTab(source.repository)"
                  class="w-full"
                >
                  <span class="text-body-sm">
                    <Link
                      :label="source.repository"
                      :href="source.href"
                      target="_blank"
                      inline
                    />
                  </span>
                </Tooltip>
              </div>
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
