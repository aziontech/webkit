<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { onBeforeUnmount, onMounted, ref } from 'vue'
  import { useRouter } from 'vue-router'

  import StateProjectIntake, { type ProjectIntakeUpload } from '../blocks/state-project-intake.vue'
  import { projectNameOf, takePickedFiles } from '../lib/create'
  import { useDeployRun } from '../lib/deploy-run'
  import { createResource, resources } from '../lib/store'

  const TICK_MS = 250
  const STEP = 20

  const router = useRouter()
  const { deploy } = useDeployRun()
  const uploads = ref<ProjectIntakeUpload[]>()
  let tickTimer: ReturnType<typeof setTimeout> | undefined
  let interrupted = false
  let projectName = ''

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

  const freeName = (name: string) => {
    const names = new Set(resources.value.map((resource) => resource.name))
    let free = name
    for (let n = 2; names.has(free); n += 1) free = `${name}-${n}`
    return free
  }

  const stop = () => {
    clearTimeout(tickTimer)
    uploads.value = undefined
    toast.info('Upload canceled.', { closable: true })
  }

  const finish = () => {
    const name = freeName(projectName)
    const resource = createResource({ name, domain: `${name}.example.com`, dnssec: false })
    toast.success(`${name} uploaded.`, { closable: true })
    deploy({ id: resource.id, name, domain: resource.domain, scope: 'acme' })
    router.push(`/console/resources/${resource.id}/deploy`)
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
      if (uploads.value.some((upload) => upload.status === 'success')) finish()
      else stop()
      return
    }
    if (live.length) tickTimer = setTimeout(tick, TICK_MS)
  }

  const start = (files: File[]) => {
    clearTimeout(tickTimer)
    projectName = projectNameOf(files)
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
      stop()
      return
    }
    uploads.value = (uploads.value ?? []).map((upload) =>
      upload.id === id ? { ...upload, status: 'canceled' } : upload
    )
  }

  onMounted(() => {
    const files = takePickedFiles()
    if (files.length) start(files)
  })

  onBeforeUnmount(() => clearTimeout(tickTimer))
</script>

<template>
  <StateProjectIntake
    :uploads="uploads"
    @select="(_event, files) => start(files)"
    @retry="onRetry"
    @cancel="onCancel"
  />
</template>
