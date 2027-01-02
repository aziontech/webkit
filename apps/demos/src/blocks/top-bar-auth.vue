<script setup lang="ts">
  import AppHeader from '@aziontech/ui/app-header'
  import Brand from '@aziontech/ui/brand'
  import Button from '@aziontech/ui/button'
  import { computed } from 'vue'

  import { AUTH_COPY, type AuthCopy } from './top-bar-auth.auth-copy'

  /** Copy that replaces the English defaults, key by key. */
  export type AuthBarLabels = Partial<AuthCopy>

  export interface AuthBarProps {
    /** Where the brand goes. */
    homeHref?: string
    /** Where Documentation goes. */
    docsHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: AuthBarLabels
  }

  const props = withDefaults(defineProps<AuthBarProps>(), {
    homeHref: '/home',
    docsHref: '/docs',
    labels: () => ({})
  })

  const emit = defineEmits<{
    docs: [event: MouseEvent]
  }>()

  const copy = computed<AuthCopy>(() => ({ ...AUTH_COPY, ...props.labels }))
</script>

<template>
  <div
    data-block="top-bar/top-bar-auth"
    class="w-full bg-(--bg-canvas)"
  >
    <AppHeader
      :aria-label="copy.headerLabel"
      class="shrink-0"
    >
      <AppHeader.Brand
        :href="homeHref"
        :aria-label="copy.homeLabel"
      >
        <Brand
          variant="default"
          size="small"
        />
      </AppHeader.Brand>
      <AppHeader.Center />
      <AppHeader.End>
        <Button
          :label="copy.documentation"
          variant="outline"
          size="medium"
          icon="az az-book"
          :href="docsHref"
          @click="(event: MouseEvent) => emit('docs', event)"
        />
      </AppHeader.End>
    </AppHeader>
  </div>
</template>
