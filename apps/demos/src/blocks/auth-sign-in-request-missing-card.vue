<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import PageHeader from '@aziontech/ui/page-header'

  import AuthCard from './auth-sign-in-auth-card.vue'

  export interface RequestMissingCardProps {
    /** What was not found, as the card's heading. */
    title: string
    /** What the person can do about it. */
    description: string
    /** The name of the one action; empty shows none. */
    actionLabel?: string
    /** Where the action leads. */
    actionHref?: string
  }

  withDefaults(defineProps<RequestMissingCardProps>(), { actionLabel: '', actionHref: '' })
</script>

<template>
  <AuthCard>
    <div class="flex flex-col gap-(--spacing-lg) p-(--spacing-lg)">
      <PageHeader
        size="large"
        :title="title"
        :description="description"
      />
      <Button
        v-if="actionLabel"
        :label="actionLabel"
        variant="secondary"
        size="large"
        class="w-full"
        :href="actionHref"
      />
    </div>
  </AuthCard>
</template>
