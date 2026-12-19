<script setup lang="ts">
  import LogViewer, { type LogViewerStep } from '@aziontech/ui/log-viewer'
  import StatusIndicator from '@aziontech/ui/status-indicator'

  const steps: LogViewerStep[] = [
    {
      id: 'token',
      title: 'Access token',
      description: 'Deploy token created and added to the CLI',
      status: 'success',
      duration: '3s',
      lines: [
        { id: '0', time: '13:47:33', type: 'success', message: 'Deploy started successfully!' },
        { id: '1', time: '13:47:35', type: 'text', message: 'Adding token to the CLI' },
        { id: '2', time: '13:47:36', type: 'success', message: 'Token added successfully!' }
      ]
    },
    {
      id: 'build',
      title: 'Build',
      description: 'Static assets bundled for the edge',
      status: 'success',
      duration: '9s',
      lines: [
        { id: '0', time: '13:47:41', type: 'text', message: 'Running npm run build' },
        {
          id: '1',
          time: '13:47:47',
          type: 'text',
          level: 'warn',
          message: 'Bundle larger than recommended'
        },
        { id: '2', time: '13:47:50', type: 'success', message: 'Build finished' }
      ]
    },
    {
      id: 'publish',
      title: 'Publish',
      description: 'Deploy published to the edge',
      status: 'success',
      duration: '4s',
      lines: [
        { id: '0', time: '13:47:52', type: 'text', message: 'Uploading 24 files' },
        { id: '1', time: '13:47:54', type: 'success', message: 'Deploy finalized successfully!' }
      ]
    }
  ]
</script>

<template>
  <div class="w-full rounded-(--shape-control) border border-(--border-default)">
    <LogViewer.Steps
      :steps="steps"
      open-step="build"
    >
      <template #header>
        <h2 class="m-0 text-heading-2xs text-(--text-default)">Deployment logs</h2>
        <StatusIndicator
          label="Completed"
          severity="success"
        />
        <span class="text-label-sm text-(--text-muted)">Deployed in 16s</span>
      </template>
    </LogViewer.Steps>
  </div>
</template>
