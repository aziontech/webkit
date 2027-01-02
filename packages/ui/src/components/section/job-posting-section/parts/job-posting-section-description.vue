<script setup lang="ts">
  import ModuleHeader from '../../../layout/module-header/module-header.vue'
  import type { JobPostingSectionSection } from '../job-posting-section.vue'

  defineOptions({ name: 'JobPostingSectionDescription', inheritAttrs: false })

  defineProps<{
    testId: string
    sections: JobPostingSectionSection[]
  }>()
</script>

<template>
  <div class="min-w-0 lg:col-start-1 lg:row-start-1">
    <div
      v-for="(section, index) in sections"
      :key="`${section.title}-${index}`"
      :data-ruled="index > 0 || null"
      :data-testid="`${testId}__section`"
      class="border-(--border-default) data-[ruled]:border-t"
    >
      <div
        class="flex max-w-(--layout-measure-content) flex-col gap-(--spacing-lg) px-(--spacing-xl) py-(--spacing-2xl)"
      >
        <ModuleHeader
          :framed="false"
          align="start"
          size="small"
          :title="section.title"
        />

        <template
          v-for="(block, blockIndex) in section.blocks"
          :key="blockIndex"
        >
          <p
            v-if="block.type === 'text'"
            class="m-0 text-pretty text-body-md text-(--text-muted)"
          >
            {{ block.text }}
          </p>
          <ul
            v-else
            class="m-0 flex list-disc flex-col gap-(--spacing-sm) ps-(--spacing-lg)"
          >
            <li
              v-for="(item, itemIndex) in block.items"
              :key="itemIndex"
              class="text-pretty text-body-md text-(--text-muted)"
            >
              {{ item }}
            </li>
          </ul>
        </template>
      </div>
    </div>
  </div>
</template>
