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
    /** The page heading, the create route's own name. */
    title?: string
    /** What cannot be done here, in the empty state's heading. */
    emptyTitle?: string
    /** Why, and what the person can still do, in one or two sentences. */
    emptyDescription?: string
    /** A command that creates the resource from a terminal; empty hides the CLI row. */
    command?: string
    /** Where the list of this resource lives. */
    backHref?: string
    /** The label of the way back to the list. */
    backLabel?: string
    /** Where Documentation goes; it opens in a new tab. */
    docsHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: CreateUnavailableLabels
  }

  const props = withDefaults(defineProps<CreateUnavailableProps>(), {
    title: 'Create resource',
    emptyTitle: "Resources can't be created here yet",
    emptyDescription:
      'This console has no form for resources yet. Create one with the Azion CLI, and it shows up in your list to view and manage here.',
    command: 'azion deploy',
    backHref: '/resources',
    backLabel: 'Back to Resources',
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
    class="layout-boundary"
  >
    <div class="layout-column flex flex-col">
      <PageHeader :title="title" />
      <section class="layout-section-start">
        <Card :padded="false">
          <template #default>
            <EmptyState
              icon="az az-circle-off"
              :title="emptyTitle"
              :description="emptyDescription"
            >
              <template #actions>
                <div class="flex w-full flex-col gap-(--spacing-xs) md:w-fit md:flex-row">
                  <Button
                    :label="backLabel"
                    icon="az az-arrow-left"
                    variant="secondary"
                    size="medium"
                    :href="backHref"
                    class="w-full"
                    @click="(event: MouseEvent) => emit('back', event)"
                  />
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
