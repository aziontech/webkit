<script setup>
  import Field from '@aziontech/ui/field'
  import Rating from '@aziontech/ui/rating'
  import { ref } from 'vue'

  const score = ref(0)
  const scoreLabels = ['Very poor', 'Poor', 'Okay', 'Good', 'Excellent']
</script>

<template>
  <Field class="max-w-(--container-sm)">
    <Field.Title>Rate this conversation</Field.Title>
    <Rating
      v-model="score"
      name="satisfaction"
      :score-labels="scoreLabels"
      clearable
    />
    <Field.Description>Pick from 1 to 5 stars.</Field.Description>
  </Field>
</template>
