<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { onBeforeUnmount, ref } from 'vue'
  import { useRouter } from 'vue-router'

  import StateProjectIntake, { type ProjectIntakeUpload } from '../blocks/state-project-intake.vue'

  const TICK_MS = 250
  const STEP = 20

  const router = useRouter()
  const uploads = ref<ProjectIntakeUpload[]>()
  let tickTimer: ReturnType<typeof setTimeout> | undefined
  let interrupted = false

  const fileName = (file: File) => file.webkitRelativePath || file.name

  const advance = (upload: ProjectIntakeUpload, index: number): ProjectIntakeUpload => {
    if (upload.status !== 'running') return upload
    const progress = Math.min(100, (upload.progress ?? 0) + STEP)
    if (!interrupted && index === 2 && progress >= 60) {
      interrupted = true
      return {
        ...upload,
        progress,
        status: 'error',
        error: 'The upload stopped. Check your connection and retry.'
      }
    }
    return { ...upload, progress, status: progress >= 100 ? 'success' : 'running' }
  }

  const finish = () => {
    toast.success('Project uploaded.', { closable: true })
    router.push('/console/create/templates/nuxt-ecommerce')
  }

  const tick = () => {
    const list = (uploads.value ?? []).map(advance)
    const live = list.filter((upload) => upload.status === 'running' || upload.status === 'pending')
    const waiting = live.filter((upload) => upload.status === 'pending')
    const running = list.filter((upload) => upload.status === 'running').length
    uploads.value = list.map((upload) =>
      upload.status === 'pending' && running < 3 && upload === waiting[0]
        ? { ...upload, status: 'running', progress: 0 }
        : upload
    )
    const settled = uploads.value.every(
      (upload) => upload.status === 'success' || upload.status === 'canceled'
    )
    if (settled) {
      finish()
      return
    }
    if (live.length) tickTimer = setTimeout(tick, TICK_MS)
  }

  const onSelect = (_event: Event, files: File[]) => {
    clearTimeout(tickTimer)
    interrupted = false
    uploads.value = files.map((file, index) => ({
      id: `${index}-${fileName(file)}`,
      name: fileName(file),
      size: file.size,
      status: index < 3 ? 'running' : 'pending',
      progress: 0
    }))
    tickTimer = setTimeout(tick, TICK_MS)
  }

  const onRetry = (_event: MouseEvent, id: string | undefined) => {
    uploads.value = (uploads.value ?? []).map((upload) =>
      upload.status === 'error' && (!id || upload.id === id)
        ? { ...upload, status: 'running', error: undefined }
        : upload
    )
    clearTimeout(tickTimer)
    tickTimer = setTimeout(tick, TICK_MS)
  }

  const onCancel = (_event: MouseEvent, id: string | undefined) => {
    if (!id) {
      clearTimeout(tickTimer)
      uploads.value = undefined
      toast.info('Upload canceled.')
      return
    }
    uploads.value = (uploads.value ?? []).map((upload) =>
      upload.id === id ? { ...upload, status: 'canceled' } : upload
    )
  }

  onBeforeUnmount(() => clearTimeout(tickTimer))
</script>

<template>
  <StateProjectIntake
    :uploads="uploads"
    @select="onSelect"
    @retry="onRetry"
    @cancel="onCancel"
  />
</template>
