<script setup lang="ts">
  import Button from '@aziontech/ui/button'

  import CreateResourcePicker from '../create-resource-picker.vue'
</script>

<template>
  <CreateResourcePicker mode="new">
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
