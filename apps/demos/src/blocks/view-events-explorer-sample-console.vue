<script setup lang="ts">
  import AppLayout from '@aziontech/ui/app-layout'
  import Card from '@aziontech/ui/card'
  import DropdownMenu, { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import PageHeader from '@aziontech/ui/page-header'
  import Tooltip from '@aziontech/ui/tooltip'

  import { sampleConsole } from './view-events-explorer.sample'

  const emit = defineEmits<{
    /** View in Events was picked. */
    events: [event: Event]
  }>()

  const onSelect = (event: Event, value: DropdownMenuItemValue) => {
    if (value === 'events') emit('events', event)
  }

  defineSlots<{
    /** The docked panels of the console. */
    default(): unknown
  }>()
</script>

<template>
  <div
    data-block="view/view-events-explorer"
    class="h-dvh"
  >
    <AppLayout :compact-below="1024">
      <main class="layout-boundary">
        <div class="layout-column flex min-w-0 flex-col gap-(--layout-group-gap)">
          <PageHeader
            :title="sampleConsole.title"
            :description="sampleConsole.description"
          >
            <template #actions>
              <DropdownMenu
                side="bottom"
                align="end"
                :items="sampleConsole.actions"
                @select="onSelect"
              >
                <DropdownMenu.Trigger>
                  <Tooltip :content="sampleConsole.actionsLabel">
                    <IconButton
                      icon="az az-ellipsis"
                      variant="outline"
                      size="medium"
                      :aria-label="sampleConsole.actionsLabel"
                    />
                  </Tooltip>
                </DropdownMenu.Trigger>
              </DropdownMenu>
            </template>
          </PageHeader>
          <Card>
            <KeyValueList
              :columns="2"
              :aria-label="sampleConsole.detailsLabel"
            >
              <KeyValueList.Item
                v-for="fact in sampleConsole.facts"
                :key="fact.label"
                :label="fact.label"
                >{{ fact.value }}</KeyValueList.Item
              >
            </KeyValueList>
          </Card>
        </div>
      </main>
      <template #docked-panels>
        <slot />
      </template>
    </AppLayout>
  </div>
</template>
