<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { toast } from '@aziontech/ui/toast'
  import { useUnsavedChanges } from '@aziontech/ui/use-unsaved-changes'
  import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue'
  import { onBeforeRouteLeave } from 'vue-router'

  import ApplicationBuildForm from '../blocks/resource-detail-application-build-form.vue'
  import { useApplicationPage } from '../lib/application-page'
  import {
    applicationBuild,
    applicationOrigin,
    connectApplicationRepository,
    saveApplicationBuild
  } from '../lib/applications'

  const { application, buildDirty } = useApplicationPage()

  const build = reactive(applicationBuild(application.value.name))
  const origin = computed(() => applicationOrigin(application.value.name))
  const CONNECT_HINT = {
    git: '',
    cli: 'This application deploys from the CLI. Connect a repository to deploy every push to its production branch as well.',
    drop: 'This application deploys from uploads. Connect a repository to deploy every push to its production branch instead.',
    platform: 'Connect a repository to build this application from it.'
  } as const

  const connecting = ref(false)
  const connect = () => {
    if (connecting.value) return
    connecting.value = true
    setTimeout(() => {
      connectApplicationRepository(application.value.name)
      connecting.value = false
      toast.success(`Connected ${origin.value.repository}.`, { closable: true })
    }, 800)
  }
  const saving = ref(false)

  const commitSave = () =>
    new Promise<void>((resolve) => {
      saving.value = true
      setTimeout(() => {
        saveApplicationBuild(application.value.name, build)
        guard.commit()
        saving.value = false
        toast.success('Build settings saved.', { closable: true })
        resolve()
      }, 800)
    })

  const guard = useUnsavedChanges(() => build, {
    onDiscard: (baseline) => Object.assign(build, baseline),
    onSave: commitSave
  })
  guard.commit()
  const dirty = guard.isDirty
  const leaveDialog = guard.dialogProps
  const leaveLabels = guard.labels

  watch(dirty, (value) => (buildDirty.value = value), { immediate: true })
  onBeforeUnmount(() => (buildDirty.value = false))
  onBeforeRouteLeave(() => guard.confirmLeave())

  const onSaveShortcut = () => {
    if (!dirty.value || saving.value) return
    void commitSave()
  }

  const onDisconnect = () =>
    toast.info('Disconnecting the repository is not part of this demo.', { closable: true })
</script>

<template>
  <ApplicationBuildForm
    :form="build"
    :repository="origin.repository"
    :connect-hint="CONNECT_HINT[origin.source]"
    :connecting="connecting"
    :dirty="dirty"
    :saving="saving"
    @save="commitSave"
    @save-shortcut="onSaveShortcut"
    @discard="guard.discard()"
    @disconnect="onDisconnect"
    @connect="connect"
  />

  <ConfirmDialog v-bind="leaveDialog">
    <template #actions>
      <Button
        :label="leaveLabels.keepEditing"
        variant="ghost"
        size="medium"
        :disabled="leaveDialog.loading"
        @click="guard.keepEditing"
      />
      <Button
        :label="leaveLabels.discard"
        variant="outline"
        size="medium"
        :disabled="leaveDialog.loading"
        @click="guard.discardAndLeave"
      />
      <Button
        :label="leaveLabels.save"
        variant="primary"
        size="medium"
        :loading="leaveDialog.loading"
        @click="guard.saveAndLeave"
      />
    </template>
  </ConfirmDialog>
</template>
