<script setup lang="ts">
  import { computed } from 'vue'

  import { isAtom, typeMembers, unionValues } from '../lib/type-values'
  import UnionValues from './union-values.vue'

  const props = defineProps<{ type: string }>()

  const values = computed(() => unionValues(props.type))
  const members = computed(() => typeMembers(props.type))
</script>

<template>
  <span
    dir="ltr"
    :data-union="values.length > 0 || null"
    class="min-w-0 text-body-code-sm wrap-anywhere text-(--text-default) @max-lg/table:text-(--text-muted) @max-lg/table:data-union:sr-only"
    ><template
      v-for="(member, position) in members"
      :key="position"
      >{{ position ? ' ' : ''
      }}<span
        :data-atom="isAtom(member) || null"
        class="[overflow-wrap:anywhere] data-atom:whitespace-nowrap"
        >{{ member }}</span
      ></template
    ></span
  >
  <UnionValues
    v-if="values.length"
    :values="values"
  />
</template>
