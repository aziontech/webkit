<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import { ref, watch } from 'vue'

  import DeployDrawerFrame from '../parts/deploy-drawer-frame.vue'

  const open = ref(false)
  const retrying = ref(false)

  watch(open, (isOpen) => {
    if (isOpen) retrying.value = false
  })
</script>

<template>
  <DeployDrawerFrame
    v-model:open="open"
    description="Deploy project-01. Review what goes live and where."
    :loading="retrying"
    blocked
  >
    <SettingsGroup label="Deploy targets">
      <div class="flex min-w-0 flex-col items-start gap-(--spacing-sm)">
        <Alert
          severity="danger"
          label="The deploy targets for project-01 could not be loaded. Check your connection and try again."
        />
        <Button
          label="Try again"
          variant="outline"
          size="small"
          icon="az az-refresh"
          @click="retrying = true"
        />
      </div>
    </SettingsGroup>
  </DeployDrawerFrame>
</template>
