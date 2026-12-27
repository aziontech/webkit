<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import Item from '@aziontech/ui/item'
  import Link from '@aziontech/ui/link'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import { onBeforeUnmount, ref } from 'vue'

  import EditResource from '../edit-resource.vue'
  import { RESOURCE_COPY as copy } from '../lib/resource-copy'
  import { sampleProject } from '../sample'

  const noun = copy.projectNoun
  const [docsBefore, docsAfter] = copy.deleteDocs.split('{link}')

  const saving = ref(false)
  const deleteOpen = ref(false)
  const deleting = ref(false)
  let saveTimer: ReturnType<typeof setTimeout> | undefined
  let deleteTimer: ReturnType<typeof setTimeout> | undefined

  const onSubmit = () => {
    saving.value = true
    clearTimeout(saveTimer)
    saveTimer = setTimeout(() => {
      saving.value = false
    }, 900)
  }

  const confirmDelete = () => {
    if (deleting.value) return
    deleting.value = true
    deleteTimer = setTimeout(() => {
      deleting.value = false
      deleteOpen.value = false
    }, 900)
  }

  onBeforeUnmount(() => {
    clearTimeout(saveTimer)
    clearTimeout(deleteTimer)
  })
</script>

<template>
  <EditResource
    :resource="sampleProject"
    :loading="saving"
    @submit="onSubmit"
  >
    <template #sections>
      <SettingsGroup
        :label="copy.dangerZoneLabel"
        :hint="copy.dangerZoneHint"
        anchor="danger-zone"
      >
        <Card :padded="false">
          <template #default>
            <Item.List>
              <SettingsRow
                :title="copy.deleteRowTitle(noun)"
                :description="copy.deleteRowDescription(noun)"
                variant="compact"
                stackable
              >
                <Button
                  type="button"
                  :label="copy.deleteAction(noun)"
                  variant="danger"
                  size="medium"
                  icon="az az-trash"
                  data-testid="danger-zone-delete"
                  @click="deleteOpen = true"
                />
              </SettingsRow>
            </Item.List>
          </template>
        </Card>
      </SettingsGroup>

      <ConfirmDialog
        v-model:open="deleteOpen"
        :title="copy.deleteAction(noun)"
        :confirm-label="copy.deleteAction(sampleProject.name)"
        :confirmation-phrase="sampleProject.name"
        :loading="deleting"
        @confirm="confirmDelete"
      >
        <div class="flex flex-col gap-(--spacing-md)">
          <Alert
            severity="warning"
            :label="copy.deleteWarning"
          />
          <p class="m-0 text-body-sm text-(--text-muted)">
            {{ copy.deleteConsequence(noun) }}
            {{ docsBefore
            }}<Link
              href="https://example.com/docs/projects/delete"
              inline
              >{{ copy.helpCenter }}</Link
            >{{ docsAfter }}
          </p>
        </div>
      </ConfirmDialog>
    </template>
  </EditResource>
</template>
