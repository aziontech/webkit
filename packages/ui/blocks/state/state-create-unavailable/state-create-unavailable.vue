<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import EmptyState from '@aziontech/ui/empty-state'
  import PageHeader from '@aziontech/ui/page-header'
  import { computed } from 'vue'

  import { CREATE_UNAVAILABLE_COPY, type CreateUnavailableCopy } from './create-unavailable-copy'
  import CreateUnavailableCli from './parts/create-unavailable-cli.vue'

  /** Copy that replaces the English defaults, key by key. */
  export type CreateUnavailableLabels = Partial<CreateUnavailableCopy>

  export interface CreateUnavailableProps {
    /** The page heading, the create route's own name; empty reads the catalog. */
    title?: string
    /** What cannot be done here, in the empty state's heading; empty reads the catalog. */
    emptyTitle?: string
    /** Why, and what the person can still do, in one or two sentences; empty reads the catalog. */
    emptyDescription?: string
    /** A command that creates the resource from a terminal; empty hides the CLI row. */
    command?: string
    /** Where the list of this resource lives. */
    backHref?: string
    /** The label of the way back to the list; empty reads the catalog. */
    backLabel?: string
    /** Where Documentation goes; it opens in a new tab. */
    docsHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: CreateUnavailableLabels
  }

  const props = withDefaults(defineProps<CreateUnavailableProps>(), {
    title: '',
    emptyTitle: '',
    emptyDescription: '',
    command: 'azion deploy',
    backHref: '/resources',
    backLabel: '',
    docsHref: 'https://example.com/docs/resources',
    labels: () => ({})
  })

  const emit = defineEmits<{
    back: [event: MouseEvent]
  }>()

  const copy = computed<CreateUnavailableCopy>(() => ({
    ...CREATE_UNAVAILABLE_COPY,
    ...props.labels
  }))
</script>

<template>
  <div
    data-block="state/state-create-unavailable"
    class="layout-boundary flex flex-1 flex-col"
  >
    <div class="layout-column flex min-h-full flex-1 flex-col">
      <PageHeader :title="title || copy.title" />
      <section class="layout-section-start flex flex-1 flex-col">
        <Card
          :padded="false"
          class="flex-1"
        >
          <template #default>
            <EmptyState
              class="flex-1"
              icon="az az-circle-off"
              :title="emptyTitle || copy.emptyTitle"
              :description="emptyDescription || copy.emptyDescription"
            >
              <template #actions>
                <div class="flex w-full flex-col gap-(--spacing-xs) md:w-fit md:flex-row">
                  <div class="w-full md:w-fit">
                    <Button
                      :label="backLabel || copy.backLabel"
                      icon="az az-arrow-left"
                      variant="secondary"
                      size="medium"
                      :href="backHref"
                      class="w-full"
                      @click="(event: MouseEvent) => emit('back', event)"
                    />
                  </div>
                  <div class="w-full md:w-fit">
                    <Button
                      :label="copy.documentation"
                      :aria-label="copy.documentationNewTab"
                      icon="az az-book"
                      variant="outline"
                      size="medium"
                      :href="docsHref"
                      target="_blank"
                      class="w-full"
                    />
                  </div>
                </div>
              </template>
            </EmptyState>
            <CreateUnavailableCli
              v-if="command"
              :command="command"
              :labels="labels"
            />
          </template>
        </Card>
      </section>
    </div>
  </div>
</template>
