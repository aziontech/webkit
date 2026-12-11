<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Button from '@aziontech/ui/button'
  import Field from '@aziontech/ui/field'
  import IconButton from '@aziontech/ui/icon-button'
  import Link from '@aziontech/ui/link'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import Tag from '@aziontech/ui/tag'
  import Textarea from '@aziontech/ui/textarea'
  import Timeline from '@aziontech/ui/timeline'
  import { ref } from 'vue'

  import { tagFor } from './detail-version.detail-version-states'
  import { isEditableState } from './detail-version.version-actions'
  import type { VersionDetailVersion } from './detail-version.vue'

  export interface VersionHistoryProps {
    /** Resource name. */
    resourceName: string
    /** Link of the resource page; a version link is its `/versions/<id>`. */
    resourceHref: string
    /** Id of the version the page is on. */
    viewedId: string
    /** The current version the history starts on. */
    version: VersionDetailVersion
    /** The built versions older than the current one, newest first. */
    earlier: VersionDetailVersion[]
    /** The current version description. */
    description: string
  }

  defineProps<VersionHistoryProps>()

  const emit = defineEmits<{
    save: [event: MouseEvent]
    open: [event: MouseEvent, versionId: string]
  }>()

  const historyExpanded = defineModel<boolean>('open', { required: true })
  const editing = defineModel<boolean>('editing', { required: true })
  const draftText = defineModel<string>('draftText', { required: true })

  const shown = ref(5)
</script>

<template>
  <aside
    :inert="!historyExpanded"
    aria-labelledby="version-history-title"
    class="flex min-h-0 min-w-0 flex-1 flex-col bg-(--bg-surface)"
    data-testid="version-detail-history"
  >
    <header
      class="flex min-h-14 shrink-0 items-center justify-between gap-(--spacing-xs) border-b border-(--border-default) py-(--spacing-xs) ps-(--spacing-lg) pe-(--spacing-sm)"
    >
      <h2
        id="version-history-title"
        class="truncate text-label-lg text-(--text-default)"
      >
        Version history
      </h2>
      <IconButton
        icon="az az-x"
        variant="ghost"
        size="small"
        aria-label="Close version history"
        @click="historyExpanded = false"
      />
    </header>
    <div class="min-h-0 flex-1 overflow-y-auto overscroll-contain p-(--spacing-lg)">
      <Timeline
        size="small"
        time-format="relative"
        aria-label="Versions"
      >
        <Timeline.Item
          :title="version.name"
          :actor="version.author"
          :time="version.createdAt"
          :description="editing ? '' : description || 'No description'"
        >
          <template #marker>
            <Avatar
              :src="version.authorAvatar"
              :alt="version.author"
              :label="version.author"
              size="small"
            />
          </template>
          <div class="flex flex-col gap-(--spacing-sm) pt-(--spacing-2xs)">
            <div class="flex min-w-0 flex-wrap items-center gap-(--spacing-xs)">
              <StatusIndicator
                :label="tagFor(version).label"
                :severity="tagFor(version).severity"
                :loading="tagFor(version).loading"
              />
              <Tag
                label="Current version"
                severity="neutral"
                size="small"
              />
              <span
                v-if="isEditableState(version.state) && !editing"
                class="ms-auto shrink-0"
              >
                <IconButton
                  icon="az az-pencil"
                  variant="ghost"
                  size="small"
                  aria-label="Edit version info"
                  @click="
                    () => {
                      draftText = description
                      editing = true
                    }
                  "
                />
              </span>
            </div>
            <div
              v-if="isEditableState(version.state) && editing"
              class="flex flex-col gap-(--spacing-sm)"
            >
              <Field>
                <Field.Label>Description</Field.Label>
                <Textarea
                  v-model="draftText"
                  placeholder="What changed in this version?"
                />
                <Field.Description
                  >Shows in the version list and on the deployment.</Field.Description
                >
              </Field>
              <div class="flex justify-end gap-(--spacing-xs)">
                <Button
                  label="Cancel"
                  variant="outline"
                  size="small"
                  @click="editing = false"
                />
                <Button
                  label="Save"
                  variant="primary"
                  size="small"
                  @click="(event: MouseEvent) => emit('save', event)"
                />
              </div>
            </div>
          </div>
        </Timeline.Item>

        <Timeline.Item
          v-if="isEditableState(version.state)"
          title="No changes yet"
          description="Each change you save shows up here."
        />

        <Timeline.Item
          v-for="entry in earlier.slice(0, shown)"
          :key="entry.id"
          :title="entry.name"
          :actor="entry.author"
          :time="entry.createdAt"
          :description="entry.comment"
        >
          <template #marker>
            <Avatar
              :src="entry.authorAvatar"
              :alt="entry.author"
              :label="entry.author"
              size="small"
            />
          </template>
          <template #title>
            <Link
              :href="`${resourceHref}/versions/${entry.id}`"
              :label="entry.name"
              :aria-current="entry.id === viewedId ? 'page' : undefined"
              inline
              @click="(event: MouseEvent) => emit('open', event, entry.id)"
            />
          </template>
          <div class="flex min-w-0 flex-wrap items-center gap-(--spacing-xs) pt-(--spacing-2xs)">
            <StatusIndicator
              :label="tagFor(entry).label"
              :severity="tagFor(entry).severity"
              :loading="tagFor(entry).loading"
            />
            <Tag
              v-if="entry.id === viewedId"
              label="Viewing"
              severity="info"
              size="small"
            />
          </div>
        </Timeline.Item>
      </Timeline>

      <div
        v-if="earlier.length > shown"
        class="pt-(--spacing-sm)"
      >
        <Button
          label="Show older"
          variant="ghost"
          size="small"
          @click="shown += 5"
        />
      </div>
    </div>
  </aside>
</template>
