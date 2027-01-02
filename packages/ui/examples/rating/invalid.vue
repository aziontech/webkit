<script setup>
  import Field from '@aziontech/ui/field'
  import Rating from '@aziontech/ui/rating'
  import { ref } from 'vue'

  const score = ref(0)
</script>

<template>
  <Field
    invalid
    required
    class="max-w-(--container-sm)"
  >
    <Field.Title>
      How would you rate the onboarding?
      <span
        aria-hidden="true"
        class="text-(--text-default)"
        >*</span
      >
    </Field.Title>
    <Rating
      v-model="score"
      name="onboarding"
    />
    <Field.Error>Pick a score from 1 to 5 to send your review.</Field.Error>
  </Field>
</template>
