<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import EmptyState from '@aziontech/ui/empty-state'
  import Link from '@aziontech/ui/link'
  import { computed } from 'vue'

  import { FIRST_USE_COPY, type FirstUseCopy } from './state-first-use.first-use-copy'
  import FirstUseLoading from './state-first-use-first-use-loading.vue'
  import FirstUseMethods from './state-first-use-first-use-methods.vue'
  import FirstUsePromos from './state-first-use-first-use-promos.vue'

  export interface FirstUseMethod {
    /** Identifies the method in the `select` payload. */
    id: string
    /** The `az` glyph class in the method's media frame. */
    icon: string
    /** Two or three words for how: `From GitHub`. */
    title: string
    /** One sentence on what happens. */
    description: string
    /** The button's verb; left out, the row shows the command instead. */
    action?: string
    /** The one recommended method; its button is primary. */
    primary?: boolean
    /** The command the row shows and copies, in place of a button. */
    command?: string
  }

  export interface FirstUsePromo {
    /** Identifies the promo. */
    id: string
    /** Sentence case, product names capitalized. */
    title: string
    /** One sentence on the result. */
    description: string
    /** Where the card goes. */
    href: string
    /** Opens in a new tab with the external-link glyph. */
    external?: boolean
    /** The decorative marks stacked on the card. */
    marks?: 'frameworks' | 'agents'
  }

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
    /** The ways to create the first resource, in order; empty hides the list. */
    methods?: FirstUseMethod[]
    /** The promo cards under the frame; empty hides them. */
    promos?: FirstUsePromo[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: FirstUseLabels
  }

  const props = withDefaults(defineProps<FirstUseProps>(), {
    loading: false,
    title: '',
    description: '',
    docsHref: 'https://example.com/docs/resources',
    methods: () => [],
    promos: () => [],
    labels: () => ({})
  })

  const emit = defineEmits<{
    select: [event: MouseEvent, method: FirstUseMethod]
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
      :data-fill="!promos.length || undefined"
      class="flex flex-col items-start gap-(--spacing-lg) data-[fill]:flex-1"
    >
      <Card
        :padded="false"
        class="w-full flex-1"
      >
        <template #default>
          <EmptyState
            class="flex-1"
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
            :methods="methods"
            :labels="labels"
            @select="(event: MouseEvent, method: FirstUseMethod) => emit('select', event, method)"
          />
        </template>
      </Card>

      <FirstUsePromos
        v-if="promos.length"
        :promos="promos"
        :labels="labels"
      />
    </div>
  </Transition>
</template>
