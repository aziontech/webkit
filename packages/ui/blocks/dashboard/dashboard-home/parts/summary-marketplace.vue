<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import IconButton from '@aziontech/ui/icon-button'
  import Link from '@aziontech/ui/link'
  import Tooltip from '@aziontech/ui/tooltip'
  import { useAnnouncer } from '@aziontech/ui/use-announcer'
  import { computed, onMounted, ref } from 'vue'

  import { HOME_COPY, type HomeCopy } from '../home-copy'
  import type { SummaryTemplate } from '../summary-types'

  export interface SummaryMarketplaceProps {
    /** The featured templates, paged one at a time; the first shows first. */
    templates: [SummaryTemplate, ...SummaryTemplate[]]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<HomeCopy>
  }

  const props = withDefaults(defineProps<SummaryMarketplaceProps>(), {
    labels: () => ({})
  })

  const copy = computed<HomeCopy>(() => ({ ...HOME_COPY, ...props.labels }))

  const { announce, prepare } = useAnnouncer()
  onMounted(prepare)

  const templateIndex = ref(0)
  const featured = computed(() => props.templates[templateIndex.value] ?? props.templates[0])

  const stepTemplate = (delta: number) => {
    const total = props.templates.length
    templateIndex.value = (templateIndex.value + delta + total) % total
    announce(copy.value.templatePosition(templateIndex.value + 1, total, featured.value.name))
  }
</script>

<template>
  <Card :title="copy.marketplaceTrends">
    <template #default>
      <article
        :key="featured.id"
        :aria-label="copy.templateAriaLabel(featured.name, templateIndex + 1, templates.length)"
        class="flex min-w-0 flex-col gap-(--spacing-sm)"
      >
        <div class="flex min-w-0 items-center gap-(--spacing-sm)">
          <span
            class="flex size-6 shrink-0 items-center justify-center rounded-(--shape-control) bg-(--bg-surface-raised) text-(--primary)"
          >
            <i
              :class="featured.icon"
              class="text-body-sm"
              aria-hidden="true"
            />
          </span>
          <Link
            :label="featured.name"
            size="medium"
            :href="`/marketplace/${featured.id}`"
          />
        </div>
        <p class="text-body-xs text-pretty text-(--text-muted)">
          {{ featured.description }}
        </p>
        <p class="flex items-center gap-(--spacing-md) text-body-2xs text-(--text-muted)">
          <span>
            {{ copy.templateVendor }}
            <span class="text-(--text-default)">{{ featured.vendor }}</span>
          </span>
          <span>
            {{ copy.templateVersion }}
            <span class="tabular-nums text-(--text-default)"
              ><bdi>{{ featured.version }}</bdi></span
            >
          </span>
        </p>
      </article>
    </template>
    <template #footer>
      <div class="flex items-center gap-(--spacing-sm)">
        <Tooltip :content="copy.previousTemplate">
          <IconButton
            icon="az az-chevron-left"
            variant="ghost"
            size="small"
            :aria-label="copy.previousTemplate"
            @click="stepTemplate(-1)"
          />
        </Tooltip>
        <div
          class="flex items-center gap-(--spacing-xs)"
          aria-hidden="true"
        >
          <span
            v-for="(template, index) in templates"
            :key="template.id"
            :data-active="index === templateIndex || null"
            class="size-2 rounded-full bg-(--border-default) transition-colors duration-fast-02 ease-productive-entrance data-active:bg-(--text-default) motion-reduce:transition-none"
          />
        </div>
        <Tooltip :content="copy.nextTemplate">
          <IconButton
            icon="az az-chevron-right"
            variant="ghost"
            size="small"
            :aria-label="copy.nextTemplate"
            @click="stepTemplate(1)"
          />
        </Tooltip>
      </div>
    </template>
  </Card>
</template>
