<script setup lang="ts">
  import Item from '../../item/index'
  import Tag, { type TagSeverity } from '../../tag/tag.vue'
  import ConsoleMockupShellItem from './console-mockup-shell-item.vue'
  import MockupElevator from './mockup-elevator.vue'
  import MockupFragment from './mockup-fragment.vue'

  defineOptions({ name: 'ElevatorList' })

  export interface ConsoleMockupElevatorListRow {
    title: string
    description?: string
    tags: { label: string; severity: TagSeverity }[]
  }

  interface Props {
    /** The rows the elevator cycles through. */
    rows: ConsoleMockupElevatorListRow[]
    /** Azion icon class drawn in each row's media slot. */
    icon: string
    /** Whether the fragment is the one showing. */
    active?: boolean
    /** Whether the elevator runs through the rows. */
    running?: boolean
    /** Design width of the fragment below md. */
    mobileWidth?: number
  }

  withDefaults(defineProps<Props>(), { active: true, running: false, mobileWidth: 380 })
</script>

<template>
  <MockupFragment
    shell="legacy"
    fade="none"
    :active="active"
    :mobile-width="mobileWidth"
  >
    <div class="flex h-full flex-col py-(--spacing-xs)">
      <ConsoleMockupShellItem
        :order="0"
        class="min-h-0 flex-1"
      >
        <MockupElevator
          :count="rows.length"
          :active="running"
        >
          <template #default="{ index }">
            <Item
              variant="outline"
              size="small"
            >
              <Item.Media>
                <i
                  :class="['az text-body-md leading-none text-(--text-muted)', icon]"
                  aria-hidden="true"
                />
              </Item.Media>
              <Item.Content>
                <Item.Title>
                  <span class="truncate">{{ rows[index].title }}</span>
                </Item.Title>
                <Item.Description v-if="rows[index].description">
                  {{ rows[index].description }}
                </Item.Description>
              </Item.Content>
              <Item.Actions>
                <Tag
                  v-for="tag in rows[index].tags"
                  :key="tag.label"
                  :label="tag.label"
                  :severity="tag.severity"
                  size="small"
                />
              </Item.Actions>
            </Item>
          </template>
        </MockupElevator>
      </ConsoleMockupShellItem>
    </div>
  </MockupFragment>
</template>
