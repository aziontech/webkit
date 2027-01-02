<script setup>
  import SchemaForm from '@aziontech/ui/schema-form'
  import { ref } from 'vue'

  const schema = {
    type: 'object',
    required: ['greeting', 'region'],
    properties: {
      greeting: {
        type: 'string',
        title: 'Greeting',
        description: 'The text the function returns on every request.'
      },
      region: {
        type: 'string',
        title: 'Region',
        description: 'Where the function reads its data from.',
        enum: ['sa-east', 'us-east', 'eu-west']
      },
      timeout: {
        type: 'integer',
        title: 'Timeout (ms)',
        description: 'How long the function waits for its origin.',
        minimum: 100,
        maximum: 30000
      },
      debug: {
        type: 'boolean',
        title: 'Debug headers',
        description: 'Adds timing headers to every response.'
      }
    }
  }

  const args = ref({
    greeting: 'Hello from the edge',
    region: 'us-east',
    timeout: 3000,
    debug: true
  })
</script>

<template>
  <SchemaForm
    v-model="args"
    class="w-full max-w-(--container-sm)"
    :schema="schema"
    disabled
  />
</template>
