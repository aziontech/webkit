<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import IntegrationCard, { type IntegrationCardBadge } from '@aziontech/ui/integration-card'
  import Item from '@aziontech/ui/item'
  import Tag from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import { DEPLOY_SUCCESS_COPY, type DeploySuccessCopy } from './create-deploy-success.deploy-success-copy'
  import type {
    DeploySuccessDeployment,
    DeploySuccessNextStep,
    DeploySuccessResource
  } from './create-deploy-success.types'
  import ConnectPaths from './create-deploy-success-connect-paths.vue'
  import DeploymentCard from './create-deploy-success-deployment-card.vue'

  export type {
    DeploySuccessDeployment,
    DeploySuccessNextStep,
    DeploySuccessResource,
    DeploySuccessResourceState,
    DeploySuccessSource
  } from './create-deploy-success.types'

  /** Copy that replaces the English defaults, key by key. */
  export type DeploySuccessLabels = Partial<DeploySuccessCopy>

  export interface DeploySuccessProps {
    /** The outcome heading. */
    title?: string
    /** The lead sentence under the heading. */
    description?: string
    /** The live service; left out or null, the card is not shown, because nothing serves the resource yet. */
    deployment?: DeploySuccessDeployment | null
    /** What the flow created or bound. Empty, the Resources section is not shown. */
    resources?: DeploySuccessResource[]
    /** The next-step tiles. Empty, the Next steps section is not shown. */
    nextSteps?: DeploySuccessNextStep[]
    /** Resource name the Get started commands link; empty leaves the Get started section out. */
    getStarted?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: DeploySuccessLabels
  }

  const props = withDefaults(defineProps<DeploySuccessProps>(), {
    title: '',
    description: '',
    deployment: null,
    resources: () => [],
    nextSteps: () => [],
    getStarted: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** A next-step tile without href was activated. */
    'next-step': [event: MouseEvent, step: DeploySuccessNextStep]
    /** Manage service, or Manage resource when nothing serves it yet, was pressed. */
    manage: [event: MouseEvent]
  }>()

  const copy = computed<DeploySuccessCopy>(() => ({ ...DEPLOY_SUCCESS_COPY, ...props.labels }))

  const recommendedBadge = computed<IntegrationCardBadge[]>(() => [
    { label: copy.value.recommended, variant: 'primary' }
  ])

  const lead = computed(() => props.description || copy.value.description)
  const manageLabel = computed(() =>
    props.deployment ? copy.value.manageService : copy.value.manageResource
  )
</script>

<template>
  <div
    data-block="create/create-deploy-success"
    class="flex min-h-dvh flex-col bg-(--bg-canvas)"
  >
    <div class="flex min-h-full flex-1 flex-col pb-(--layout-section-gap)">
      <div
        class="layout-column-form layout-boundary-inline flex min-w-0 flex-1 flex-col pt-(--layout-section-gap)"
      >
        <div class="layout-column-content my-auto flex flex-col gap-(--spacing-xl)">
          <header
            class="animate-content-enter motion-reduce:animate-none flex w-full flex-col gap-(--spacing-2xs)"
          >
            <h1 class="text-balance text-title-md text-(--text-default)">
              {{ title || copy.title }}
            </h1>
            <p class="text-body-sm text-(--text-muted)">{{ lead }}</p>
          </header>

          <div
            class="animate-content-enter motion-reduce:animate-none flex w-full flex-col gap-(--spacing-lg) [--content-enter-delay:var(--transition-duration-fast-01)]"
          >
            <DeploymentCard
              v-if="deployment"
              :deployment="deployment"
              :labels="labels"
            />

            <section
              v-if="resources.length"
              class="flex flex-col gap-(--spacing-sm)"
            >
              <h2 class="text-label-md text-(--text-default)">{{ copy.resources }}</h2>
              <Card :padded="false">
                <template #default>
                  <Item.List>
                    <Item
                      v-for="resource in resources"
                      :key="resource.key"
                      size="small"
                    >
                      <Item.Media>
                        <span
                          class="flex size-8 items-center justify-center rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface)"
                        >
                          <i
                            :class="resource.icon"
                            class="text-body-sm leading-none text-(--text-default)"
                            aria-hidden="true"
                          />
                        </span>
                      </Item.Media>
                      <Item.Content>
                        <Item.Title>{{ resource.name }}</Item.Title>
                        <Item.Description>
                          {{ copy.resourceReference(resource.kind, resource.reference) }}
                        </Item.Description>
                      </Item.Content>
                      <Item.Actions>
                        <Tag
                          :label="resource.state === 'bound' ? copy.stateBound : copy.stateCreated"
                          :severity="resource.state === 'bound' ? 'info' : 'success'"
                          size="small"
                        />
                      </Item.Actions>
                    </Item>
                  </Item.List>
                </template>
              </Card>
            </section>

            <section
              v-if="nextSteps.length"
              class="flex flex-col gap-(--spacing-sm)"
            >
              <h2 class="text-label-md text-(--text-default)">{{ copy.nextSteps }}</h2>
              <div
                class="grid grid-cols-1 gap-(--spacing-sm)"
                data-testid="create-deploy-success__next-steps"
              >
                <IntegrationCard
                  v-for="step in nextSteps"
                  :key="step.title"
                  :title="step.title"
                  :logo="step.icon"
                  :description="step.description"
                  :href="step.href ?? ''"
                  :badges="step.recommended ? recommendedBadge : []"
                  @select="(event: MouseEvent) => emit('next-step', event, step)"
                />
              </div>
            </section>

            <ConnectPaths
              v-if="getStarted"
              :get-started="getStarted"
              :labels="labels"
            />

            <div class="flex self-end max-sm:self-stretch">
              <Button
                class="flex-1"
                :label="manageLabel"
                variant="secondary"
                size="large"
                @click="(event: MouseEvent) => emit('manage', event)"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
