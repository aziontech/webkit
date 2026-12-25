<script setup lang="ts">
  import { computed, useId } from 'vue'

  import type { VersionDetailRevertDiff } from '../detail-version.vue'
  import { VERSION_COPY, type VersionCopy } from '../version-copy'

  export interface RevertDiffProps {
    /** What the revert changes. */
    revertDiff: VersionDetailRevertDiff
    /** Name of the deployed version the diff is against. */
    deployedName: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VersionCopy>
  }

  const props = withDefaults(defineProps<RevertDiffProps>(), { labels: () => ({}) })

  const copy = computed<VersionCopy>(() => ({ ...VERSION_COPY, ...props.labels }))
  const settingsTitleId = useId()
</script>

<template>
  <div class="flex min-w-0 flex-col gap-(--spacing-md) pt-(--spacing-md)">
    <section
      :aria-labelledby="settingsTitleId"
      class="flex min-w-0 flex-col gap-(--spacing-xs)"
    >
      <h3
        :id="settingsTitleId"
        class="text-label-md text-(--text-default)"
      >
        {{ copy.revertChangesTitle(deployedName) }}
      </h3>
      <ul
        class="flex min-w-0 flex-col divide-y divide-(--border-muted) rounded-(--shape-control) border border-(--border-default)"
      >
        <li
          v-for="change in revertDiff.settings"
          :key="change.setting"
          class="flex min-w-0 items-center justify-between gap-(--spacing-sm) px-(--spacing-sm) py-(--spacing-xs)"
        >
          <span class="truncate text-body-sm text-(--text-default)">{{ change.setting }}</span>
          <span class="sr-only">{{ copy.revertChange(change.from, change.to) }}</span>
          <span
            class="flex shrink-0 items-center gap-(--spacing-xs) text-body-sm"
            aria-hidden="true"
          >
            <span class="text-(--text-muted) line-through">{{ change.from }}</span>
            <i class="az az-arrow-right text-body-xs text-(--text-muted) rtl:-scale-x-100" />
            <span class="text-(--text-default)">{{ change.to }}</span>
          </span>
        </li>
      </ul>
    </section>
    <p class="text-body-sm text-(--text-default)">
      {{ copy.revertRules(revertDiff.rulesAdded, revertDiff.rulesRemoved) }}
      {{ revertDiff.rulesNote }}
    </p>
  </div>
</template>
