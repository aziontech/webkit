<script setup>
  import JobPostingSection from '@aziontech/ui/job-posting-section'

  const form = {
    anchor: 'apply',
    title: 'Do you want to build with us?',
    description: 'Fill in the form to apply for this position.',
    submitLabel: 'Submit application',
    fields: [
      {
        name: 'name',
        type: 'text',
        label: 'Name',
        required: true,
        autocomplete: 'name'
      },
      {
        name: 'email',
        type: 'email',
        label: 'Email address',
        required: true,
        helper: 'We answer every application at this address.'
      }
    ]
  }

  const messages = {
    missing: 'This field is required.',
    invalidEmail: 'Enter an email address like name@example.com.',
    invalidUrl: 'Enter the full URL, starting with https://.',
    error: 'We could not send your application. Try again in a few minutes.',
    successTitle: 'Application sent',
    successDescription:
      'Thank you for applying. We read every application and will reply by email.',
    done: 'Done',
    browse: 'Browse files'
  }
</script>

<template>
  <JobPostingSection
    area="Engineering"
    title="Senior Platform Engineer"
    apply-label="Apply for this position"
    :facets="[{ label: 'Engineering', icon: 'az az-sitemap' }]"
    :sections="[
      {
        title: 'About the role',
        blocks: [{ type: 'text', text: 'You will build the tools our engineers ship with.' }]
      }
    ]"
    :form="form"
    :messages="messages"
    :secondary-action="{ label: 'See open positions', href: '/careers' }"
    loading
  />
</template>
