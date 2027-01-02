<script setup>
  import AgentQuestion from '@aziontech/ui/agent-question'
</script>

<template>
  <div class="w-full max-w-(--container-3xl)">
    <AgentQuestion
      title="Which plan should Acme Inc. move to?"
      :options="[
        { value: 'pro', label: 'Pro' },
        { value: 'business', label: 'Business' },
        {
          value: 'enterprise',
          label: 'Enterprise',
          description: 'Needs a contract with the Azion sales team.',
          disabled: true
        }
      ]"
      submit-label="Change plan"
    />
  </div>
</template>
