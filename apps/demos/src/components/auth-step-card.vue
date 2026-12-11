<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Card from '@aziontech/ui/card'

  export interface AuthStepCardProps {
    /** The card heading, the page h1. */
    title: string
    /** The error shown at the top of the form; empty shows none. */
    error?: string
  }

  withDefaults(defineProps<AuthStepCardProps>(), { error: '' })

  defineSlots<{
    /** The lines under the title. */
    description?(): unknown
    /** The form of the step. */
    default(): unknown
  }>()
</script>

<template>
  <div class="animate-content-enter motion-reduce:animate-none flex w-full justify-center">
    <Card
      class="w-full max-w-(--container-sm)"
      :padded="false"
    >
      <template #default>
        <div class="flex flex-col gap-(--spacing-lg) p-(--spacing-lg)">
          <header class="flex flex-col gap-(--spacing-xs)">
            <h1
              tabindex="-1"
              class="text-balance text-title-lg text-(--text-default) outline-none"
            >
              {{ title }}
            </h1>
            <p
              v-if="$slots['description']"
              class="text-body-sm text-(--text-muted)"
            >
              <slot name="description" />
            </p>
          </header>

          <Alert
            v-if="error"
            :key="error"
            severity="danger"
            size="small"
            :label="error"
          />

          <slot />
        </div>
      </template>
    </Card>
  </div>
</template>
