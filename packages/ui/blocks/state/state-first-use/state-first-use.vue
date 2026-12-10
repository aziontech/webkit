<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import EmptyState from '@aziontech/ui/empty-state'
  import Link from '@aziontech/ui/link'
  import { computed } from 'vue'

  import { FIRST_USE_COPY, type FirstUseCopy } from './first-use-copy'
  import FirstUseLoading from './parts/first-use-loading.vue'
  import FirstUseMethods from './parts/first-use-methods.vue'
  import FirstUsePromos from './parts/first-use-promos.vue'

  /** A way to create the first resource: import from GitHub, the CLI command, or from scratch. */
  export type FirstUseMethod = 'github' | 'cli' | 'scratch'

  /** A promotion under the methods: the Catalog templates or the coding agent setup. */
  export type FirstUsePromo = 'templates' | 'agent'

  /** Copy that replaces the English defaults, key by key. */
  export type FirstUseLabels = Partial<FirstUseCopy>

  export interface FirstUseProps {
    /** The account is still loading; skeletons draw the block's footprint. */
    loading?: boolean
    /** The empty state's title, naming the resource. */
    title?: string
    /** The sentence under the title. */
    description?: string
    /** Where Documentation goes; it opens in a new tab. */
    docsHref?: string
    /** The command the Via CLI row shows and copies. */
    command?: string
    /** Where Set up your coding agent goes: Home, whose AgentSetupCard holds the setup. */
    agentSetupHref?: string
    /** The ways this resource can be created, in order; leave out the ones it does not support. */
    methods?: FirstUseMethod[]
    /** The promotions that apply to this resource; empty hides the promo row. */
    promos?: FirstUsePromo[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: FirstUseLabels
  }

  const props = withDefaults(defineProps<FirstUseProps>(), {
    loading: false,
    title: '',
    description: '',
    docsHref: 'https://example.com/docs/resources',
    command: 'azion deploy',
    agentSetupHref: '/',
    methods: () => ['github', 'cli', 'scratch'],
    promos: () => ['templates', 'agent'],
    labels: () => ({})
  })

  const emit = defineEmits<{
    import: [event: MouseEvent]
    create: [event: MouseEvent]
  }>()

  const copy = computed<FirstUseCopy>(() => ({ ...FIRST_USE_COPY, ...props.labels }))
</script>

<template>
  <Transition
    data-block="state/state-first-use"
    mode="out-in"
    enter-active-class="animate-content-enter motion-reduce:animate-none"
  >
    <FirstUseLoading
      v-if="loading"
      :methods="methods"
      :promos="promos"
      :labels="labels"
    />
    <div
      v-else
      class="flex flex-col items-start gap-(--spacing-lg)"
    >
      <Card
        :padded="false"
        class="w-full"
      >
        <template #default>
          <EmptyState
            icon="az az-box"
            :title="title || copy.title"
            :description="description || copy.description"
          >
            <template #actions>
              <Link
                :label="copy.documentation"
                :href="docsHref"
                target="_blank"
              />
            </template>
          </EmptyState>

          <FirstUseMethods
            v-if="methods.length"
            :command="command"
            :methods="methods"
            :labels="labels"
            @import="(event: MouseEvent) => emit('import', event)"
            @create="(event: MouseEvent) => emit('create', event)"
          />
        </template>
      </Card>

      <FirstUsePromos
        v-if="promos.length"
        :agent-setup-href="agentSetupHref"
        :promos="promos"
        :labels="labels"
      />
    </div>
  </Transition>
</template>
