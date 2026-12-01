<script setup lang="ts">
  import DocPageHeader from '@aziontech/ui/doc-page-header'
  import { useHead } from '@unhead/vue'
  import names from 'virtual:docs-names'
  import { computed } from 'vue'

  import EnglishOnly from '../components/english-only.vue'
  import { pageMessages, pageTitle } from '../lib/i18n'

  const t = pageMessages(() => true)
  useHead({
    title: computed(() => pageTitle(t.value.productNames)),
    meta: [{ name: 'description', content: computed(() => t.value.productNamesLead) }]
  })

  const lists = computed(() => [
    { id: 'products', label: t.value.products, groups: names.products },
    { id: 'solutions', label: t.value.solutions, groups: names.solutions }
  ])
</script>

<template>
  <EnglishOnly>
    <div
      class="flex w-full flex-col gap-(--spacing-xl) px-(--spacing-md) py-(--spacing-lg) lg:px-(--spacing-xl)"
    >
      <DocPageHeader
        :title="t.productNames"
        :description="t.productNamesLead"
        :breadcrumbs="[{ label: t.areaContent, href: '/content' }, { label: t.productNames }]"
      />
      <section
        v-for="list in lists"
        :key="list.id"
        class="flex flex-col gap-(--spacing-md)"
        :aria-labelledby="`names-${list.id}`"
      >
        <h2
          :id="`names-${list.id}`"
          class="text-heading-md"
        >
          {{ list.label }}
        </h2>
        <div class="grid grid-cols-1 gap-(--spacing-lg) md:grid-cols-2 xl:grid-cols-4">
          <section
            v-for="group in list.groups"
            :key="group.group"
            class="flex flex-col gap-(--spacing-xs)"
            :aria-label="group.group"
          >
            <h3 class="text-heading-xs text-(--text-muted)">{{ group.group }}</h3>
            <ul class="flex flex-col gap-(--spacing-xs)">
              <li
                v-for="item in group.items"
                :key="item.name"
                class="flex items-baseline gap-(--spacing-xs) text-body-sm"
              >
                <i
                  v-if="item.icon"
                  :class="item.icon"
                  class="text-(--text-muted)"
                  aria-hidden="true"
                />
                <span class="flex flex-col">
                  <span>{{ item.name }}</span>
                  <span
                    v-if="'short' in item && item.short && item.short !== item.name"
                    class="text-body-xs text-(--text-muted)"
                    >{{ t.shortName }}: {{ item.short }}</span
                  >
                </span>
              </li>
            </ul>
          </section>
        </div>
      </section>
    </div>
  </EnglishOnly>
</template>
