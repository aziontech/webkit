<script setup lang="ts">
  import IconButton from '../../../action/icon-button/icon-button.vue'
  import Avatar from '../../../content/avatar/avatar.vue'
  import DropdownMenu from '../../../navigation/dropdown-menu/dropdown-menu.vue'
  import DropdownMenuTrigger from '../../../navigation/dropdown-menu/dropdown-menu-trigger/dropdown-menu-trigger.vue'
  import type { DropdownMenuItemValue } from '../../../navigation/dropdown-menu/injection-key'
  import Tooltip from '../../../overlay/tooltip/tooltip.vue'
  import AppHeaderAccount from '../../app-header/app-header-account.vue'

  defineOptions({ name: 'ConsoleLayoutAccountRow' })

  interface Props {
    /** Display name of the signed-in account. */
    name: string
    /** Avatar image URL. */
    src?: string
    /** Whether the sidebar is collapsed to its icon rail. */
    rail: boolean
    /** Whether the account has a menu to open. */
    menu: boolean
    /** Accessible name and tooltip of the menu trigger beside the name. */
    menuLabel: string
    /** Accessible name of the avatar that opens the menu in the icon rail. */
    railMenuLabel: string
  }

  withDefaults(defineProps<Props>(), { src: '' })

  const emit = defineEmits<{
    /** An option of the account menu was chosen, by pointer or keyboard. */
    select: [event: globalThis.MouseEvent | globalThis.KeyboardEvent, value: DropdownMenuItemValue]
  }>()

  defineSlots<{
    /** The groups of the account menu. */
    default(): unknown
  }>()
</script>

<template>
  <div
    :data-rail="rail ? '' : undefined"
    class="flex min-w-0 items-center gap-(--spacing-xs) data-[rail]:justify-center"
  >
    <template v-if="!rail">
      <Avatar
        :src="src"
        :label="name"
        :alt="name"
        size="small"
        variant="square"
        aria-hidden="true"
      />
      <span class="min-w-0 flex-1 truncate text-label-sm text-(--text-default)"
        ><bdi>{{ name }}</bdi></span
      >
    </template>
    <DropdownMenu
      v-if="menu"
      :side="rail ? 'end' : 'top'"
      align="end"
      @select="(event, value) => emit('select', event, value)"
    >
      <DropdownMenuTrigger>
        <Tooltip
          v-if="rail"
          key="rail"
          :content="name"
          side="end"
        >
          <AppHeaderAccount
            :src="src"
            :name="name"
            :aria-label="railMenuLabel"
          />
        </Tooltip>
        <Tooltip
          v-else
          key="full"
          :content="menuLabel"
        >
          <IconButton
            icon="az az-ellipsis-vertical"
            :aria-label="menuLabel"
            variant="outline"
            size="small"
          />
        </Tooltip>
      </DropdownMenuTrigger>
      <slot />
    </DropdownMenu>
    <Avatar
      v-else-if="rail"
      :src="src"
      :label="name"
      :alt="name"
      size="medium"
      variant="square"
    />
  </div>
</template>
