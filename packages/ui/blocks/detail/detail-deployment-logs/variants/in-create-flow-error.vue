<script setup lang="ts">
  import { ref } from 'vue'

  import CreateFlowCard from '../parts/create-flow-card.vue'
  import { sampleCreateFlowFailedSteps } from '../sample'

  const redeploying = ref(false)

  const redeploy = () => {
    redeploying.value = true
  }
</script>

<template>
  <CreateFlowCard
    :steps="sampleCreateFlowFailedSteps"
    edit-href="/create/templates/nuxt-ecommerce"
    :redeploying="redeploying"
    @redeploy="redeploy"
  />
</template>
