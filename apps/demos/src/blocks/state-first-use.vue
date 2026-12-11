<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import EmptyState from '@aziontech/ui/empty-state'
  import Link from '@aziontech/ui/link'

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

  export interface FirstUseProps {
    /** The account is still loading; skeletons draw the block's footprint. */
    loading?: boolean
    /** The empty state's title, naming the resource. */
    title?: string
    /** The sentence under the title. */
    description?: string
    /** Where Documentation goes; it opens in a new tab. */
    docsHref?: string
    /** The ways to create the first resource; empty hides the list. */
    methods?: FirstUseMethod[]
    /** The promo cards under the frame; empty hides them. */
    promos?: FirstUsePromo[]
  }

  withDefaults(defineProps<FirstUseProps>(), {
    loading: false,
    title: 'Create your first resource',
    description: 'Start from scratch, from a template or by importing your code.',
    docsHref: 'https://example.com/docs/resources',
    methods: () => [],
    promos: () => []
  })

  const emit = defineEmits<{
    select: [event: MouseEvent, method: FirstUseMethod]
  }>()
</script>

<template>
  <Transition
    mode="out-in"
    enter-active-class="animate-content-enter motion-reduce:animate-none"
  >
    <FirstUseLoading
      v-if="loading"
      :methods="methods.length"
      :promos="promos.length"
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
            :title="title"
            :description="description"
          >
            <template #actions>
              <Link
                label="Documentation"
                :href="docsHref"
                target="_blank"
              />
            </template>
          </EmptyState>

          <FirstUseMethods
            v-if="methods.length"
            :methods="methods"
            @select="(event: MouseEvent, method: FirstUseMethod) => emit('select', event, method)"
          />
        </template>
      </Card>

      <FirstUsePromos
        v-if="promos.length"
        :promos="promos"
      />
    </div>
  </Transition>
</template>
