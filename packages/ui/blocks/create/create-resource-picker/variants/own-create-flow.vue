<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import { ref } from 'vue'

  import CreateResourcePicker, { type ResourcePickerMode } from '../create-resource-picker.vue'
  import { sampleProjects } from '../sample'

  const mode = ref<ResourcePickerMode>('new')
</script>

<template>
  <CreateResourcePicker
    v-model:mode="mode"
    :projects="sampleProjects"
  >
    <template #create="{ create }">
      <div class="flex flex-col items-start gap-(--spacing-sm)">
        <p class="text-body-sm text-(--text-muted)">
          The project is created with its own build settings before the service is deployed.
        </p>
        <Button
          label="Create project"
          icon="az az-plus"
          variant="outline"
          size="medium"
          @click="create"
        />
      </div>
    </template>
  </CreateResourcePicker>
</template>
