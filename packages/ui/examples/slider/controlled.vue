<script setup>
  import Field from '@aziontech/ui/field'
  import NumberInput from '@aziontech/ui/number-input'
  import Slider from '@aziontech/ui/slider'
  import { ref } from 'vue'

  const value = ref(250)
</script>

<template>
  <Field class="w-full max-w-(--container-xs)">
    <div class="flex items-center justify-between gap-(--spacing-xs)">
      <Field.Label>Bandwidth limit</Field.Label>
      <div class="flex items-center gap-(--spacing-2xs)">
        <NumberInput
          id="bandwidth-limit-value"
          aria-label="Bandwidth limit in Mbps"
          v-model="value"
          class="max-w-20"
          size="small"
          :min="0"
          :max="1000"
          :step="50"
          :show-buttons="false"
        />
        <span
          class="text-body-sm text-(--text-muted)"
          aria-hidden="true"
          >Mbps</span
        >
      </div>
    </div>
    <Slider
      v-model="value"
      :min="0"
      :max="1000"
      :step="50"
      unit=" Mbps"
    />
    <Field.Description
      >Drag the slider or type an exact value. Both stay in sync.</Field.Description
    >
  </Field>
</template>
