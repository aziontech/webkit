<script setup>
  import HeroFormSection from '@aziontech/ui/hero-form-section'
  import { ref } from 'vue'

  const fields = [
    {
      name: 'firstname',
      autocomplete: 'given-name',
      type: 'text',
      label: 'First name',
      half: true,
      required: true
    },
    {
      name: 'lastname',
      autocomplete: 'family-name',
      type: 'text',
      label: 'Last name',
      half: true
    },
    {
      name: 'email',
      type: 'email',
      label: 'Work email',
      placeholder: 'm@example.com',
      required: true
    },
    {
      name: 'company',
      autocomplete: 'organization',
      type: 'text',
      label: 'Company',
      half: true,
      required: true
    },
    {
      name: 'mobilephone',
      type: 'phone',
      label: 'Phone',
      country: 'US'
    }
  ]

  const messages = {
    missing: 'This field is required.',
    invalidEmail: 'Enter a valid email address.',
    success: 'Thanks, we received your request.',
    successDescription: 'A specialist will reply by email within one business day.',
    error: 'We could not send your message. Try again.'
  }

  const submission = {
    endpoint: 'https://api.example.com/forms/scale-up',
    pageName: 'Scale Up'
  }

  const loading = ref(false)
  const submitted = ref(false)
  const error = ref(false)

  const onSubmit = async (_event, values) => {
    loading.value = true
    error.value = false
    try {
      const response = await fetch(submission.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fields: Object.entries(values).map(([name, value]) => ({ name, value })),
          context: { pageName: submission.pageName }
        })
      })
      submitted.value = response.ok
      error.value = !response.ok
    } catch {
      error.value = true
    } finally {
      loading.value = false
    }
  }

  const DESCRIPTION =
    'Up to $120,000 in service credits for your company. Azion Scale Up gives startups free credits, onboarding with Azion experts and 24/7 technical support while they build on the ' +
    'platform.'
</script>

<template>
  <HeroFormSection
    title="Azion Scale Up Credit Program"
    :description="DESCRIPTION"
    form-aria-label="Request immediate contact"
    :fields="fields"
    submit-label="Request immediate contact"
    :messages="messages"
    :loading="loading"
    :submitted="submitted"
    :failed="error"
    @submit="onSubmit"
  />
</template>
