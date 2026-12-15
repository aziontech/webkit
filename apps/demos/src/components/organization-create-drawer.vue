<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import DrawerDescription from '@aziontech/ui/drawer-description'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import Kbd from '@aziontech/ui/kbd'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import { toast } from '@aziontech/ui/toast'
  import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { nextTick, reactive, ref, useId, watch } from 'vue'

  import { createOrganization, organizationCreateOpen, organizations } from '../lib/workspaces'

  const nameId = `${useId()}-name`
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  const formEl = ref<HTMLFormElement | null>(null)
  const form = reactive({ name: '' })
  const error = ref('')
  const saving = ref(false)

  const leaveGuard = useLeaveGuard(() => form, {
    enabled: () => organizationCreateOpen.value && !saving.value,
    onDiscard: (baseline) => Object.assign(form, baseline)
  })

  const requestOpen = async (next: boolean) => {
    if (next) organizationCreateOpen.value = true
    else if (await leaveGuard.confirmLeave()) organizationCreateOpen.value = false
  }

  watch(
    organizationCreateOpen,
    (open) => {
      if (!open) return
      form.name = ''
      error.value = ''
      saving.value = false
      leaveGuard.commit()
      nextTick(() => document.getElementById(nameId)?.focus())
    },
    { immediate: true }
  )

  const validate = () => {
    const name = form.name.trim()
    const taken = organizations.value.some(
      (entry) => entry.name.toLowerCase() === name.toLowerCase()
    )
    error.value = !name
      ? 'Enter a name for the organization.'
      : taken
        ? 'An organization with this name already exists.'
        : ''
    return !error.value
  }

  const submit = () => {
    if (saving.value) return
    if (!validate()) {
      nextTick(() => document.getElementById(nameId)?.focus())
      return
    }
    saving.value = true
    setTimeout(() => {
      const organization = createOrganization({ name: form.name.trim() })
      toast.success(`${organization.name} created.`, {
        description: 'Add a group to it, then the workspaces inside.',
        closable: true
      })
      leaveGuard.commit()
      organizationCreateOpen.value = false
      saving.value = false
    }, 700)
  }

  useShortcuts({
    keys: 'meta+enter',
    label: 'Create organization',
    group: 'Drawer',
    element: formEl,
    when: () => organizationCreateOpen.value,
    handler: () => formEl.value?.requestSubmit()
  })
</script>

<template>
  <Drawer
    :open="organizationCreateOpen"
    side="end"
    size="large"
    @update:open="requestOpen"
  >
    <DrawerContent>
      <form
        ref="formEl"
        class="flex min-h-0 flex-1 flex-col"
        aria-label="Create organization"
        novalidate
        @submit.prevent="submit"
      >
        <PanelHeader class="w-full">
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
            <DrawerTitle>Create organization</DrawerTitle>
            <DrawerDescription>
              An organization is the top of the hierarchy and is billed for everything inside it.
              Groups and workspaces live under it.
            </DrawerDescription>
          </div>
        </PanelHeader>
        <PanelBody>
          <fieldset
            class="m-0 flex min-w-0 flex-col border-0 p-0"
            :disabled="saving"
          >
            <legend class="sr-only">Create organization</legend>
            <SettingsGroup
              label="General"
              hint="What the organization is called across the console and on invoices."
            >
              <Field
                required
                :invalid="!!error"
              >
                <Field.Label :for="nameId">Name</Field.Label>
                <Input
                  :id="nameId"
                  v-model="form.name"
                  size="large"
                  autocomplete="off"
                  @update:model-value="error = ''"
                />
                <Field.Error v-if="error">{{ error }}</Field.Error>
                <Field.Description v-else
                  >Shown in the organization menu and in Manage resources.</Field.Description
                >
              </Field>
            </SettingsGroup>
          </fieldset>
        </PanelBody>
        <PanelFooter>
          <div class="flex w-full justify-end gap-(--spacing-xs)">
            <Button
              type="button"
              label="Cancel"
              variant="outline"
              :disabled="saving"
              @click="requestOpen(false)"
            />
            <Button
              type="submit"
              variant="primary"
              :loading="saving"
              :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
            >
              Create organization
              <Kbd
                meta
                key-name="enter"
                size="small"
                aria-hidden="true"
              />
            </Button>
          </div>
        </PanelFooter>
      </form>
    </DrawerContent>
  </Drawer>
</template>
