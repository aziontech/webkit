<script setup lang="ts">
  import { useId } from 'vue'

  import Tag from '../../../content/tag/tag.vue'
  import DropdownMenuGroup from '../../../navigation/dropdown-menu/dropdown-menu-group/dropdown-menu-group.vue'
  import DropdownMenuItem from '../../../navigation/dropdown-menu/dropdown-menu-item/dropdown-menu-item.vue'
  import DropdownMenuSub from '../../../navigation/dropdown-menu/dropdown-menu-sub/dropdown-menu-sub.vue'
  import DropdownMenuSubContent from '../../../navigation/dropdown-menu/dropdown-menu-sub-content/dropdown-menu-sub-content.vue'
  import DropdownMenuSubTrigger from '../../../navigation/dropdown-menu/dropdown-menu-sub-trigger/dropdown-menu-sub-trigger.vue'
  import type { PromptInputMenuOption } from '../prompt-input.vue'

  defineOptions({ name: 'PromptInputModeMenu' })

  defineProps<{
    /** Test id of the picker; the part takes it as its prefix. */
    testId: string
    /** The modes of the chosen model. */
    modes: PromptInputMenuOption[]
    /** The chosen mode. */
    mode: string
    /** Heading of the mode sub-menu. */
    modeTitle: string
    /** Name of the chosen mode, shown beside the heading. */
    modeName: string
    /** A sentence at the top of the sub-menu. */
    modeDescription: string
    /** On/off settings under the modes. */
    toggles: PromptInputMenuOption[]
    /** Values of the toggles that are on. */
    toggleKeys: string[]
    /** Prefix of a mode item value. */
    modePrefix: string
    /** Prefix of a toggle item value. */
    togglePrefix: string
  }>()

  const modeDescriptionId = `${useId()}-mode-description`
</script>

<template>
  <DropdownMenuSub>
    <DropdownMenuSubTrigger :data-testid="`${testId}__mode`">
      <span class="flex items-center justify-between gap-(--spacing-sm)">
        <span class="truncate">{{ modeTitle }}</span>
        <span class="shrink-0 text-(--text-muted)">{{ ` ${modeName}` }}</span>
      </span>
    </DropdownMenuSubTrigger>
    <DropdownMenuSubContent>
      <DropdownMenuGroup
        :label="modeDescription ? '' : modeTitle"
        :aria-label="modeDescription ? modeTitle : undefined"
        :aria-describedby="modeDescription ? modeDescriptionId : undefined"
      >
        <template
          v-if="modeDescription"
          #header
        >
          <p
            :id="modeDescriptionId"
            :data-testid="`${testId}__mode-description`"
            class="w-64 max-w-full text-body-xs text-(--text-muted)"
          >
            {{ modeDescription }}
          </p>
        </template>
        <DropdownMenuItem
          v-for="option in modes"
          :key="option.value"
          :value="`${modePrefix}${option.value}`"
          :selected="option.value === mode"
        >
          <span class="inline-flex min-w-0 items-center gap-(--spacing-xs)">
            <span class="truncate">{{ option.label }}</span>
            <Tag
              v-if="option.description"
              :label="option.description"
              :severity="option.severity ?? 'neutral'"
              :icon="option.icon ?? ''"
              size="small"
              class="shrink-0"
            />
          </span>
        </DropdownMenuItem>
      </DropdownMenuGroup>
      <DropdownMenuGroup v-if="toggles.length">
        <DropdownMenuItem
          v-for="option in toggles"
          :key="option.value"
          :value="`${togglePrefix}${option.value}`"
          :label="option.label"
          :description="option.description ?? ''"
          :selected="toggleKeys.includes(option.value)"
          type="switch"
        />
      </DropdownMenuGroup>
    </DropdownMenuSubContent>
  </DropdownMenuSub>
</template>
