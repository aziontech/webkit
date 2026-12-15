<script setup lang="ts">
  import AgentSetupCard, {
    type AgentSetupCardAgentId,
    type AgentSetupCardConnection
  } from '@aziontech/ui/agent-setup-card'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Illustration from '@aziontech/ui/illustration'
  import SearchTrigger from '@aziontech/ui/search-trigger'
  import { useConsoleLayout } from '@aziontech/ui/use-console-layout'
  import { computed } from 'vue'

  import { HOME_COPY, type HomeCopy } from './dashboard-home.home-copy'
  import type { HomeDashboardDomainAvailability } from './dashboard-home.vue'
  import HomeDomainCheck from './dashboard-home-home-domain-check.vue'

  export interface HomeFirstAccessProps {
    /** Time-of-day greeting before the name. */
    greeting: string
    /** First name in the greeting. */
    name: string
    /** Answer to the last check-domain event. */
    domainAvailability?: HomeDashboardDomainAvailability
    /** The domain check is in flight. */
    checkingDomain?: boolean
    /** What the app knows about the coding agent's first call. */
    agentConnection?: AgentSetupCardConnection
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<HomeCopy>
  }

  const props = withDefaults(defineProps<HomeFirstAccessProps>(), {
    domainAvailability: undefined,
    checkingDomain: false,
    agentConnection: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    'create-project': [event: MouseEvent]
    'check-domain': [event: Event, name: string]
    'register-domain': [event: MouseEvent, name: string]
    'copy-command': [event: MouseEvent, agent: AgentSetupCardAgentId]
    'copy-prompt': [event: MouseEvent, agent: AgentSetupCardAgentId]
  }>()

  const agentSetup = defineModel<boolean>('agentSetup', { required: true })

  const layout = useConsoleLayout({ optional: true })

  const copy = computed<HomeCopy>(() => ({ ...HOME_COPY, ...props.labels }))

  const openSearch = () => layout?.openSearch()
</script>

<template>
  <div class="layout-column layout-boundary relative flex min-h-full flex-1 flex-col">
    <div class="my-auto flex w-full flex-col gap-(--layout-section-gap) py-(--spacing-xl)">
      <div class="flex flex-col items-center gap-(--spacing-lg)">
        <div class="flex flex-col items-center gap-(--spacing-xs)">
          <p class="text-center text-body-md text-(--text-muted)">{{ greeting }}, {{ name }}</p>
          <h1 class="text-balance text-center text-title-md text-(--text-default)">
            {{ copy.firstAccessTitle }}
          </h1>
        </div>

        <div class="flex w-full max-w-(--container-2xl) flex-col items-stretch">
          <SearchTrigger
            class="w-full"
            :label="copy.searchLabel"
            @open="openSearch"
          />
        </div>
      </div>

      <div class="grid grid-cols-1 gap-(--spacing-lg) md:grid-cols-2">
        <Card :padded="false">
          <template #default>
            <div class="flex h-full flex-col p-(--spacing-sm)">
              <div
                class="flex aspect-4/3 shrink-0 items-center justify-center overflow-hidden rounded-(--shape-control) border border-(--border-muted) bg-(--bg-surface-raised)"
              >
                <Illustration name="modern-frontends" />
              </div>

              <div
                class="flex flex-1 flex-col gap-(--spacing-md) px-(--spacing-sm) pb-(--spacing-sm) pt-(--spacing-md)"
              >
                <div class="flex flex-1 flex-col gap-(--spacing-xs)">
                  <h3 class="text-label-md text-(--text-default)">{{ copy.shipTitle }}</h3>
                  <p class="text-pretty text-body-sm text-(--text-muted)">
                    {{ copy.shipDescription }}
                  </p>
                </div>
                <div class="flex items-center gap-(--spacing-xs)">
                  <Button
                    :label="copy.createProject"
                    variant="outline"
                    size="medium"
                    @click="(event) => emit('create-project', event)"
                  />
                </div>
              </div>
            </div>
          </template>
        </Card>
        <Card :padded="false">
          <template #default>
            <div class="flex h-full flex-col p-(--spacing-sm)">
              <div
                class="flex aspect-4/3 shrink-0 items-center justify-center overflow-hidden rounded-(--shape-control) border border-(--border-muted) bg-(--bg-surface-raised)"
              >
                <Illustration name="dns-protection" />
              </div>

              <div
                class="flex flex-1 flex-col gap-(--spacing-md) px-(--spacing-sm) pb-(--spacing-sm) pt-(--spacing-md)"
              >
                <div class="flex flex-1 flex-col gap-(--spacing-xs)">
                  <h3 class="text-label-md text-(--text-default)">{{ copy.domainTitle }}</h3>
                  <p class="text-pretty text-body-sm text-(--text-muted)">
                    {{ copy.domainDescription }}
                  </p>
                </div>
                <div class="flex items-center gap-(--spacing-xs)">
                  <HomeDomainCheck
                    :domain-availability="domainAvailability"
                    :checking="checkingDomain"
                    :labels="labels"
                    @check-domain="(event, value) => emit('check-domain', event, value)"
                    @register-domain="(event, value) => emit('register-domain', event, value)"
                  />
                </div>
              </div>
            </div>
          </template>
        </Card>
      </div>

      <AgentSetupCard
        v-model:open="agentSetup"
        :connection="agentConnection"
        @copy-command="(event, agent) => emit('copy-command', event, agent)"
        @copy-prompt="(event, agent) => emit('copy-prompt', event, agent)"
      />
    </div>
  </div>
</template>
