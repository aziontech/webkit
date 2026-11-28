<script setup>
  import Button from '@aziontech/ui/button'
  import ConfigProvider from '@aziontech/ui/config-provider'
  import DropdownMenuGroup from '@aziontech/ui/dropdown-menu-group'
  import DropdownMenuItem from '@aziontech/ui/dropdown-menu-item'
  import DropdownMenuRoot from '@aziontech/ui/dropdown-menu-root'
  import DropdownMenuTrigger from '@aziontech/ui/dropdown-menu-trigger'
  import Field from '@aziontech/ui/field'
  import IconButton from '@aziontech/ui/icon-button'
  import Kbd from '@aziontech/ui/kbd'
  import SaveBar from '@aziontech/ui/save-bar'
  import SearchTrigger from '@aziontech/ui/search-trigger'
  import Switch from '@aziontech/ui/switch'
  import { ref } from 'vue'

  const shortcuts = ref(true)
  const lastAction = ref('Nothing yet.')

  const onSelect = (_event, value) => {
    lastAction.value = value === 'duplicate' ? 'Duplicated.' : 'Archived.'
  }
</script>

<template>
  <div class="flex flex-col gap-(--spacing-md)">
    <Field orientation="horizontal">
      <Switch v-model="shortcuts" />
      <Field.Content>
        <Field.Label>Keyboard shortcuts</Field.Label>
        <Field.Description>
          Off, the keys below do nothing and their hints disappear.
        </Field.Description>
      </Field.Content>
    </Field>

    <ConfigProvider :keyboard-shortcuts="shortcuts">
      <div class="flex flex-col gap-(--spacing-md)">
        <div class="flex flex-wrap items-center gap-(--spacing-sm)">
          <SearchTrigger @open="lastAction = 'Search opened.'" />
          <DropdownMenuRoot @select="onSelect">
            <DropdownMenuTrigger>
              <IconButton
                variant="outline"
                icon="az az-ellipsis"
                aria-label="Domain actions"
              />
            </DropdownMenuTrigger>
            <DropdownMenuGroup>
              <DropdownMenuItem
                value="duplicate"
                label="Duplicate"
                command="mod+D"
              />
              <DropdownMenuItem
                value="archive"
                label="Archive"
                command="mod+E"
              />
            </DropdownMenuGroup>
          </DropdownMenuRoot>
        </div>
        <p
          role="status"
          class="text-body-sm text-(--text-muted)"
        >
          {{ lastAction }}
        </p>
        <SaveBar
          variant="plain"
          @save="lastAction = 'Saved.'"
        >
          You have unsaved changes
          <template #actions>
            <Button
              variant="primary"
              size="medium"
              :aria-keyshortcuts="shortcuts ? 'Meta+S Control+S' : undefined"
              @click="lastAction = 'Saved.'"
            >
              Save
              <Kbd
                meta
                size="small"
                aria-hidden="true"
                >S</Kbd
              >
            </Button>
          </template>
        </SaveBar>
      </div>
    </ConfigProvider>
  </div>
</template>
