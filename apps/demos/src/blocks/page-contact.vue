<script setup lang="ts">
  import SitePage, { type SitePageProps, type SitePageSubmit } from '@aziontech/ui/site-page'
  import { computed } from 'vue'

  import { sampleContactPage } from './page-contact.sample'

  export interface PageContactProps {
    /** The page JSON `{ hero, sections }`, each entry `{ _id, props }`. Left out, the sample contact page renders. */
    page?: SitePageProps
    /** The site is sending the form: bound onto the form entry as its `loading`. */
    loading?: boolean
    /** The site sent the form: bound onto the form entry as its `submitted`. */
    submitted?: boolean
    /** The site could not send the form: bound onto the form entry as its `failed`. */
    failed?: boolean
  }

  const props = withDefaults(defineProps<PageContactProps>(), {
    page: () => sampleContactPage,
    loading: false,
    submitted: false,
    failed: false
  })

  const emit = defineEmits<{
    /** The form passed its own validation; the payload carries the entry (with its `submission`) and the values. */
    submit: [event: SubmitEvent, payload: SitePageSubmit]
  }>()

  const hero = computed(() =>
    (props.page.hero ?? []).map((entry) =>
      entry._id === 'hero-form-section'
        ? {
            ...entry,
            props: {
              ...entry.props,
              loading: props.loading,
              submitted: props.submitted,
              failed: props.failed
            }
          }
        : entry
    )
  )
</script>

<template>
  <SitePage
    data-block="page/page-contact"
    :hero="hero"
    :sections="page.sections"
    @submit="(event, payload) => emit('submit', event, payload)"
  />
</template>
