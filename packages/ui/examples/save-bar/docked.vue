<script setup>
  import Button from '@aziontech/ui/button'
  import SaveBar from '@aziontech/ui/save-bar'
  import { ref } from 'vue'

  const dirty = ref(true)
</script>

<template>
  <SaveBar
    v-if="dirty"
    variant="docked"
  >
    Project settings changed.
    <span class="text-(--text-muted)">Saving publishes them on the next deployment.</span>
    <template #actions>
      <Button
        type="button"
        label="Discard"
        variant="outline"
        size="medium"
        @click="dirty = false"
      />
      <Button
        label="Save"
        variant="primary"
        size="medium"
        @click="dirty = false"
      />
    </template>
  </SaveBar>
  <Button
    v-else
    type="button"
    label="Change a setting"
    variant="outline"
    size="small"
    @click="dirty = true"
  />
</template>
