<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref } from 'vue'
  import { useRoute } from 'vue-router'

  import EditTeamPage, {
    type EditTeamRecord
  } from '../blocks/account-team-permissions-edit-team-page.vue'
  import StateErrorPage from '../blocks/state-error-page.vue'
  import { findTeam, removeTeam, saveTeam, teamRecord, teamUsers } from '../lib/account'
  import { useSettledLeave } from '../lib/leave'

  const route = useRoute()
  const { leaveLater } = useSettledLeave()
  const id = computed(() => String(route.params.id ?? ''))
  const team = computed(() => {
    const found = findTeam(id.value)
    return found ? teamRecord(found) : undefined
  })
  const saving = ref(false)
  const deleting = ref(false)

  const onSubmit = (values: EditTeamRecord) => {
    const target = id.value
    saving.value = true
    setTimeout(() => {
      saveTeam(target, values)
      saving.value = false
      toast.success(`Team "${values.name}" updated.`, { closable: true })
    }, 700)
  }

  const onDelete = () => {
    const name = team.value?.name ?? ''
    const target = id.value
    const leaveTeam = leaveLater()
    deleting.value = true
    setTimeout(() => {
      removeTeam(target)
      deleting.value = false
      toast.success(`Team "${name}" deleted.`, { closable: true })
      leaveTeam('/console/settings/teams')
    }, 700)
  }
</script>

<template>
  <div
    v-if="team"
    class="h-(--demo-viewport-height) overflow-auto"
  >
    <EditTeamPage
      :key="id"
      :team="team"
      :users="teamUsers"
      :saving="saving"
      :deleting="deleting"
      @submit="onSubmit"
      @delete="onDelete"
    />
  </div>
  <StateErrorPage
    v-else
    :code="404"
    error-code="TEAM_NOT_FOUND"
    :labels="{ heading: () => 'Team not found' }"
    :title="`No team matches ${id}`"
    description="It may have been deleted, or the link may be out of date."
  >
    <template #actions>
      <Button
        label="Back to teams"
        variant="secondary"
        size="medium"
        icon="az az-arrow-left"
        href="/console/settings/teams"
      />
    </template>
  </StateErrorPage>
</template>
