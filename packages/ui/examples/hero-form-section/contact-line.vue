<script setup>
  import HeroFormSection from '@aziontech/ui/hero-form-section'
  import { nextTick, ref } from 'vue'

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
      half: true,
      required: true
    },
    {
      name: 'email',
      type: 'email',
      label: 'Work email',
      placeholder: 'm@example.com',
      required: true
    },
    {
      name: 'role',
      type: 'select',
      label: 'Role',
      placeholder: 'Select your role',
      half: true,
      required: true,
      options: [
        'Administrator',
        'Advisor',
        'Analyst',
        'Architect',
        'Assistant',
        'Auditor',
        'Buyer',
        'CDO - Chief Data Officer',
        'CDO - Chief Digital Officer',
        'CEO – Chief Executive Officer',
        'CFO – Chief Financial Officer',
        'CHRO – Chief Human Resources Officer',
        'CIO - Chief Information Officer',
        'CISO - Chief Information Security Officer',
        'CMO – Chief Marketing Officer',
        'Consultant',
        'Controller',
        'COO – Chief Operating Officer',
        'Coordinator',
        'CPO - Chief Product Owner',
        'CRO - Chief Revenue Officer',
        'CTO - Chief Technology Officer',
        'CXO - Chief Experience officer',
        'Dean',
        'Designer',
        'Developer',
        'Director',
        'Engineer',
        'Expert',
        'Founder',
        'Head',
        'Manager',
        'Owner',
        'Partner',
        'President',
        'Secretary',
        'Specialist',
        'Superintendent',
        'Supervisor',
        'Vice President'
      ]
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
      country: 'US',
      required: true
    },
    {
      name: 'message',
      type: 'textarea',
      label: 'How can we help?',
      placeholder:
        'Tell us about your current stack, your use case, and what you want to run on Azion.',
      required: true
    }
  ]

  const messages = {
    missing: 'This field is required.',
    invalidEmail: 'Enter a valid email address.',
    success: 'Thanks, we received your request.',
    successDescription: 'A specialist will reply by email within one business day.',
    error: 'We could not send your message. Try again.',
    formTitle: 'Tell us about your project'
  }

  const marqueeMarks = [
    'global-fashion-group',
    'herospark',
    'itau',
    'nzn',
    'netshoes',
    'caixa',
    'agibank',
    'prime-video',
    'america-movil',
    'gpa',
    'fourbank'
  ]

  const submitted = ref(false)

  const onSubmit = async () => {
    submitted.value = false
    await nextTick()
    submitted.value = true
  }
</script>

<template>
  <HeroFormSection
    anchor="contact"
    eyebrow="Sales"
    title="Talk to our sales team"
    description="Get a custom demo and explore plans built for your company. Prefer to talk now? Call"
    :description-link="{ label: '+1 555-0100', href: 'tel:+15550100' }"
    description-after="."
    :paragraphs="[
      { lead: 'Response time:', text: 'a specialist replies within one business day.' },
      { text: 'Already a customer? Open a ticket from Console for technical support.' }
    ]"
    :primary-action="{ label: 'See pricing', href: '/pricing', trailing: true }"
    :secondary-action="{ label: 'Docs', href: '/docs' }"
    form-aria-label="Contact sales"
    :fields="fields"
    submit-label="Contact sales"
    :messages="messages"
    marquee-label="Trusted by teams running critical workloads"
    :marquee-marks="marqueeMarks"
    :submitted="submitted"
    @submit="onSubmit"
  />
</template>
