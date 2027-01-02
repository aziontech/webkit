<script setup>
  import Field from '@aziontech/ui/field'
  import Slider from '@aziontech/ui/slider'
  import { ref } from 'vue'

  const sampling = ref(60)
  const band = ref([30, 70])
</script>

<template>
  <div class="flex flex-wrap gap-(--spacing-2xl)">
    <Field class="max-w-max">
      <Field.Label>Log sampling</Field.Label>
      <Slider
        v-model="sampling"
        orientation="vertical"
        :min="0"
        :max="100"
        :step="5"
        :reference-values="[0, 50, 100]"
        unit="%"
      />
      <Field.Description>
        <span class="tabular-nums"><bdi>{{ sampling }}%</bdi></span> of requests
      </Field.Description>
    </Field>
    <Field class="max-w-max">
      <Field.Label>Memory target</Field.Label>
      <Slider
        v-model="band"
        orientation="vertical"
        :min="0"
        :max="100"
        :step="5"
        :reference-values="[0, 50, 100]"
        unit="%"
      />
      <Field.Description>
        <span
          class="tabular-nums"
          dir="ltr"
          >{{ band[0] }}–{{ band[1] }}%</span
        >
      </Field.Description>
    </Field>
  </div>
</template>
