<script setup>
  import Button from '@aziontech/ui/button'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import ListState from '@aziontech/ui/list-state'
  import { computed, ref } from 'vue'

  const regions = ['North America', 'South America', 'Europe']
  const query = ref('sao')
  const term = computed(() => query.value.trim().toLowerCase())
  const matches = computed(() =>
    regions.filter((region) => region.toLowerCase().includes(term.value))
  )
</script>

<template>
  <div class="flex w-full max-w-(--container-xs) flex-col gap-(--layout-group-gap)">
    <Field>
      <Field.Label>Search regions</Field.Label>
      <Input
        v-model="query"
        size="small"
      />
    </Field>
    <div
      class="flex flex-col rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface-raised) p-(--spacing-2xs) shadow-(--shadow-xs)"
    >
      <ul
        v-if="matches.length"
        class="m-0 flex list-none flex-col p-0"
      >
        <li
          v-for="region in matches"
          :key="region"
          class="flex min-h-(--height-row-md) items-center px-(--spacing-xs) text-body-sm text-(--text-default)"
        >
          {{ region }}
        </li>
      </ul>
      <ListState
        size="small"
        :filtered="term !== ''"
        :count="matches.length"
        :no-match="`No regions match “${query}”`"
      />
    </div>
    <div class="flex flex-col rounded-(--shape-card) border border-(--border-default)">
      <ul
        v-if="matches.length"
        class="m-0 flex list-none flex-col p-0"
      >
        <li
          v-for="region in matches"
          :key="region"
          class="flex min-h-(--height-row-lg) items-center px-(--spacing-md) text-body-sm text-(--text-default) not-last:border-b not-last:border-(--border-default)"
        >
          {{ region }}
        </li>
      </ul>
      <ListState
        :filtered="term !== ''"
        :count="matches.length"
        :no-match="`No regions match “${query}”`"
        no-match-description="Check the spelling or clear the search to see every region."
      >
        <template #no-match-actions>
          <Button
            label="Clear search"
            variant="secondary"
            size="small"
            @click="query = ''"
          />
        </template>
      </ListState>
    </div>
  </div>
</template>
