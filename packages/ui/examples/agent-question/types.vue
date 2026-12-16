<script setup>
  import AgentQuestion from '@aziontech/ui/agent-question'
  import KeyValueList from '@aziontech/ui/key-value-list'
</script>

<template>
  <div class="flex w-full max-w-(--container-3xl) flex-col gap-(--spacing-md)">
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
    <AgentQuestion
      multiple
      title="Which regions should serve the new workload?"
      description="Select every region your customers are in."
      :options="[
        { value: 'americas', label: 'Americas' },
        { value: 'europe', label: 'Europe' },
        { value: 'asia', label: 'Asia Pacific' }
      ]"
      submit-label="Use these regions"
    />
    <AgentQuestion
      type="text"
      title="Which domain should the new workload answer on?"
      description="I could not find a domain in the repository settings."
      placeholder="shop.example.com"
      submit-label="Use this domain"
      skippable
      skip-label="Use the azion.app domain"
    />
    <AgentQuestion
      type="confirm"
      title="Turn on Brotli compression for the new workload?"
      description="Text responses get smaller; older clients still receive gzip."
      submit-label="Turn it on"
      decline-label="Leave it off"
    >
      <KeyValueList aria-label="Workload compression">
        <KeyValueList.Item label="Workload">acme-store</KeyValueList.Item>
        <KeyValueList.Item label="Compression">gzip</KeyValueList.Item>
      </KeyValueList>
    </AgentQuestion>
  </div>
</template>
