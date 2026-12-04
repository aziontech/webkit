<script setup>
  import Container from '@aziontech/ui/container'
  import JobPostingSection from '@aziontech/ui/job-posting-section'
  import Spacer from '@aziontech/ui/spacer'
  import { ref } from 'vue'

  const posting = {
    area: 'Engineering',
    title: 'Senior Platform Engineer',
    applyLabel: 'Apply for this position',
    facets: [
      {
        label: 'Engineering',
        icon: 'az az-sitemap'
      },
      {
        label: 'San Francisco, California',
        icon: 'az az-map-pin'
      },
      {
        label: 'Hybrid',
        icon: 'az az-building'
      },
      {
        label: 'Full-time',
        icon: 'az az-clock'
      }
    ],
    sections: [
      {
        title: 'About Acme',
        blocks: [
          {
            type: 'text',
            text: 'Acme builds the platform teams use to ship and run their applications worldwide. We are a small team with a big footprint, and we care about tools that get out of the way.'
          }
        ]
      },
      {
        title: 'About the role',
        blocks: [
          {
            type: 'text',
            text:
              'As a Senior Platform Engineer you will turn quality into a built-in capability of our engineering platform: ' +
              'automation, internal tools and standards that remove manual steps from the delivery cycle.'
          },
          {
            type: 'text',
            text: 'You will work with the development, platform and infrastructure teams on self-service tools, standard pipelines and automated release checks.'
          }
        ]
      },
      {
        title: 'What you will do',
        blocks: [
          {
            type: 'list',
            items: [
              'Build and evolve standard CI/CD pipelines for tests, checks and releases.',
              'Write internal frameworks and tools for test automation.',
              'Automate functional, integration and end-to-end tests.',
              'Guide engineers in testing and automation practices.'
            ]
          }
        ]
      },
      {
        title: 'What you bring',
        blocks: [
          {
            type: 'list',
            items: [
              'Experience with test automation and quality engineering.',
              'Solid experience with CI/CD and pipeline automation.',
              'Tooling written in TypeScript, Python or Go.',
              'Working knowledge of Linux and containers.'
            ]
          }
        ]
      }
    ],
    form: {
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
        },
        {
          name: 'phone',
          type: 'phone',
          label: 'Contact number',
          required: true
        },
        {
          name: 'linkedin',
          type: 'url',
          label: 'LinkedIn profile URL',
          helper: 'Optional.'
        },
        {
          name: 'resume',
          type: 'file',
          label: 'Resume',
          required: true,
          accept: 'application/pdf,.docx,.doc',
          helper: '.pdf, .docx or .doc, up to 5 MB'
        }
      ]
    },
    messages: {
      missing: 'This field is required.',
      invalidEmail: 'Enter an email address like name@example.com.',
      invalidUrl: 'Enter the full URL, starting with https://.',
      error: 'We could not send your application. Try again in a few minutes.',
      successTitle: 'Application sent',
      successDescription:
        'Thank you for applying. We read every application and will reply by email.',
      done: 'Done',
      browse: 'Browse files'
    },
    secondaryAction: {
      label: 'See open positions',
      href: '/careers'
    }
  }

  const endpoint = 'https://api.example.com/careers/applications'

  const loading = ref(false)
  const submitted = ref(false)
  const failed = ref(false)

  // The form's FormData carries the picked resume file next to the text values.
  const onSubmit = async (event) => {
    loading.value = true
    failed.value = false
    submitted.value = false
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        body: new FormData(event.target)
      })
      submitted.value = response.ok
      failed.value = !response.ok
    } catch {
      failed.value = true
    } finally {
      loading.value = false
    }
  }
</script>

<template>
  <Container max-width="site">
    <Spacer hatch />
    <JobPostingSection
      v-bind="posting"
      :loading="loading"
      :submitted="submitted"
      :failed="failed"
      @submit="onSubmit"
    />
    <Spacer hatch />
  </Container>
</template>
