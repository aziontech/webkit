<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import Item from '@aziontech/ui/item'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  export interface EnvironmentDangerZoneProps {
    /** The environment name, the typed confirmation phrase. */
    name: string
    /** The domains that stop resolving when it goes. */
    domainNames?: string[]
    /** Why the environment cannot be deleted; empty when it can. */
    disabledReason?: string
    /** The delete request is in flight. */
    deleting?: boolean
    /** Why the delete was refused. */
    error?: string
  }

  const props = withDefaults(defineProps<EnvironmentDangerZoneProps>(), {
    domainNames: () => [],
    disabledReason: '',
    deleting: false,
    error: ''
  })

  const emit = defineEmits<{
    confirm: [event: Event]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  const { formatList } = useLocale()
  const consequence = computed(() =>
    props.domainNames.length
      ? `Deployments to ${props.name} stop, and ${formatList(props.domainNames)} stop resolving.`
      : `Deployments to ${props.name} stop, and its version history goes with it.`
  )
</script>

<template>
  <SettingsGroup label="Danger zone">
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            title="Delete environment"
            :description="`Removes ${name} from its service. Domains that route to it stop resolving.`"
            variant="compact"
          >
            <Button
              label="Delete environment"
              variant="danger"
              size="medium"
              :disabled="Boolean(disabledReason)"
              :disabled-reason="disabledReason"
              @click="open = true"
            />
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
  <ConfirmDialog
    v-model:open="open"
    data-block="detail/detail-environment"
    size="medium"
    title="Delete environment"
    confirm-label="Delete environment"
    :loading="deleting"
    :confirmation-phrase="name"
    @confirm="(event: Event) => emit('confirm', event)"
  >
    <div class="flex flex-col gap-(--spacing-md)">
      <Alert
        v-if="error"
        key="delete-error"
        severity="danger"
        :label="error"
      />
      <Alert
        v-else
        key="delete-warning"
        severity="warning"
        label="Once confirmed, this action can't be reversed."
      />
      <p class="m-0 text-body-sm text-(--text-muted)">{{ consequence }}</p>
    </div>
  </ConfirmDialog>
</template>
