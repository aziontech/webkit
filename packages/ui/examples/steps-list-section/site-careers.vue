<script setup>
  import BrandGlobeScene from '@aziontech/ui/assets/brand-globe-scene'
  import Container from '@aziontech/ui/container'
  import Spacer from '@aziontech/ui/spacer'
  import StepsListSection from '@aziontech/ui/steps-list-section'

  const steps = [
    {
      title: 'Role request',
      description: 'A hiring manager requests a new role.'
    },
    {
      title: 'Scope and posting',
      description:
        'We define the role’s scope, write the job description, and post the opening on selected channels.'
    },
    {
      title: 'Recruiting and interviews',
      description:
        'We source and screen candidates, then schedule interviews and, when the role needs one, a technical assessment.'
    },
    {
      title: 'Calibration',
      description: 'Interviewers meet to compare feedback and choose the candidate.'
    },
    {
      title: 'Offer letter',
      description: 'We prepare the offer and send it to the chosen candidate.'
    }
  ]
</script>

<template>
  <Container max-width="site">
    <Spacer hatch />

    <StepsListSection
      eyebrow="How we hire"
      title="Hiring process"
      description="Every role goes through the same five stages, from the first request to the offer."
      aria-label="Hiring process stages"
      :steps="steps"
    >
      <template #scene>
        <BrandGlobeScene />
      </template>
    </StepsListSection>

    <Spacer hatch />
  </Container>
</template>
