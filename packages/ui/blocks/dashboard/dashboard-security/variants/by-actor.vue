<script setup lang="ts">
  import ActorPage from '../parts/actor-page.vue'
  import {
    sampleActorCategories,
    sampleActorDestinations,
    sampleActorFigures,
    sampleActorIntervals,
    sampleActorOutcomes,
    sampleActorRows,
    sampleActors
  } from '../sample'

  const emit = defineEmits<{ refresh: [event: MouseEvent] }>()
</script>

<template>
  <ActorPage
    :figures="sampleActorFigures"
    :intervals="sampleActorIntervals"
    :outcomes="sampleActorOutcomes"
    :actors="sampleActors"
    :categories="sampleActorCategories"
    :destinations="sampleActorDestinations"
    :rows="sampleActorRows"
    @refresh="(event: MouseEvent) => emit('refresh', event)"
  />
</template>
