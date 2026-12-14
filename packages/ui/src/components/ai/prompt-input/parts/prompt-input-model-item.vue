<script setup lang="ts">
  import DropdownMenuItem from '../../../navigation/dropdown-menu/dropdown-menu-item/dropdown-menu-item.vue'

  defineOptions({ name: 'PromptInputModelItem' })

  defineProps<{
    /** Test id of the picker; the part takes it as its prefix. */
    testId: string
    /** Value the menu selects, with the model prefix. */
    value: string
    /** Name of the model. */
    label: string
    /** The model is the chosen one. */
    selected: boolean
    /** The model is a favorite. */
    favorite: boolean
    /** Spoken after the name of a favorite. */
    favoriteLabel: string
    /** Icon classes of the model, empty for none. */
    iconClass: string
    /** Shortcut or description shown at the end of the row. */
    hint: string
    /** The hint is a keyboard shortcut. */
    shortcut: boolean
    /** Title of the star button. */
    starTitle: string
  }>()

  const emit = defineEmits<{
    favorite: [event: MouseEvent]
  }>()

  const STAR_CLASS =
    'ms-(--spacing-2xs) flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-(--shape-control) text-body-sm text-(--text-muted) opacity-0 ' +
    'transition-opacity duration-fast-02 ease-productive-entrance motion-reduce:transition-none hover:text-(--text-default) pointer-coarse:size-11 pointer-coarse:opacity-100 ' +
    'data-[favorite]:opacity-100 ' +
    'in-[[data-slot=dropdown-menu-item]:is(:hover,:focus,[data-highlighted])]:opacity-100 forced-colors:opacity-100'

  const HINT_CLASS =
    'ms-(--spacing-sm) max-w-36 truncate text-body-xs text-(--text-muted) pointer-coarse:data-[shortcut]:hidden'
</script>

<template>
  <DropdownMenuItem
    :value="value"
    :selected="selected"
  >
    {{ label
    }}<span
      v-if="favorite"
      class="sr-only"
      >{{ `, ${favoriteLabel}` }}</span
    >
    <template #leading>
      <i
        v-if="iconClass"
        :class="iconClass"
        aria-hidden="true"
      />
    </template>
    <template #trailing>
      <span
        v-if="hint"
        :aria-hidden="shortcut || undefined"
        :data-shortcut="shortcut || null"
        :class="HINT_CLASS"
        >{{ ` ${hint}` }}</span
      >
      <span
        aria-hidden="true"
        :title="starTitle"
        :data-favorite="favorite || null"
        :data-testid="`${testId}__favorite`"
        :class="STAR_CLASS"
        @click.stop="emit('favorite', $event)"
      >
        <i :class="favorite ? 'az az-star-fill' : 'az az-star'" />
      </span>
    </template>
  </DropdownMenuItem>
</template>
