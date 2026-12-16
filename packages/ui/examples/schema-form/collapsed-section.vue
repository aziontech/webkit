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
        description: 'The text the function returns on every request.',
        default: 'Hello from the edge',
        maxLength: 80
      },
      region: {
        type: 'string',
        title: 'Region',
        enum: ['sa-east', 'us-east', 'eu-west'],
        'x-enum-labels': { 'sa-east': 'South America', 'us-east': 'US East', 'eu-west': 'EU West' }
      },
      timeout: {
        type: 'integer',
        title: 'Timeout (ms)',
        description: 'How long the function waits for its origin.',
        minimum: 100,
        maximum: 30000,
        default: 3000
      },
      retries: {
        type: 'integer',
        title: 'Retries',
        enum: [0, 1, 3, 5],
        default: 3
      },
      debug: {
        type: 'boolean',
        title: 'Debug headers',
        description: 'Adds timing headers to every response.',
        default: false
      }
    }
  }

  const ui = {
    '': { sections: [{ keys: ['timeout', 'retries', 'debug'], collapsed: true }] }
  }

  const args = ref({ greeting: 'Hello from the edge', region: 'us-east' })
</script>

<template>
  <SchemaForm
    v-model="args"
    class="w-full max-w-(--container-sm)"
    :schema="schema"
    :ui="ui"
  />
</template>
