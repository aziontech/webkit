<script setup lang="ts">
  import AppHeader from '@aziontech/ui/app-header'
  import Brand from '@aziontech/ui/brand'
  import Button from '@aziontech/ui/button'
  import IconButton from '@aziontech/ui/icon-button'
  import { computed } from 'vue'

  import { ONBOARDING_FORM_COPY, type OnboardingFormCopy } from './account-onboarding-form.onboarding-form-copy'

  export interface OnboardingHeaderProps {
    /** The create request is in flight: Cancel setup is locked. */
    creating: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<OnboardingFormCopy>
  }

  const props = withDefaults(defineProps<OnboardingHeaderProps>(), {
    labels: () => ({})
  })

  const emit = defineEmits<{ cancel: [event: MouseEvent] }>()

  const copy = computed<OnboardingFormCopy>(() => ({ ...ONBOARDING_FORM_COPY, ...props.labels }))
</script>

<template>
  <AppHeader
    :aria-label="copy.headerLabel"
    class="shrink-0"
  >
    <AppHeader.Start>
      <IconButton
        icon="az az-chevron-left"
        :aria-label="copy.cancelSetup"
        variant="outline"
        size="medium"
        :disabled="creating"
        @click="(event: MouseEvent) => emit('cancel', event)"
      />
      <AppHeader.Brand
        href="/"
        :aria-label="copy.homeLabel"
      >
        <Brand
          variant="default"
          size="small"
        />
      </AppHeader.Brand>
    </AppHeader.Start>
    <AppHeader.Center />
    <AppHeader.End>
      <Button
        :label="copy.documentation"
        variant="outline"
        size="medium"
        icon="az az-book"
        href="https://example.com/docs"
      />
    </AppHeader.End>
  </AppHeader>
</template>
