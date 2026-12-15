<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Button from '@aziontech/ui/button'
  import Field from '@aziontech/ui/field'
  import IconButton from '@aziontech/ui/icon-button'
  import Kbd from '@aziontech/ui/kbd'
  import Link from '@aziontech/ui/link'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import Tag from '@aziontech/ui/tag'
  import Textarea from '@aziontech/ui/textarea'
  import Timeline from '@aziontech/ui/timeline'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, ref, useId } from 'vue'

  import type { VersionDetailVersion } from '../detail-version.vue'
  import { tagFor } from '../detail-version-states'
  import { isEditableState } from '../lib/version-actions'
  import { VERSION_COPY, type VersionCopy } from '../version-copy'

  export interface VersionHistoryProps {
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
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VersionCopy>
  }

  const props = withDefaults(defineProps<VersionHistoryProps>(), { labels: () => ({}) })

  const emit = defineEmits<{
    save: [event: MouseEvent | KeyboardEvent]
    open: [event: MouseEvent, versionId: string]
  }>()

  const historyExpanded = defineModel<boolean>('open', { required: true })
  const editing = defineModel<boolean>('editing', { required: true })
  const draftText = defineModel<string>('draftText', { required: true })

  const shown = ref(5)

  const copy = computed<VersionCopy>(() => ({ ...VERSION_COPY, ...props.labels }))
  const titleId = useId()

  const editorEl = ref<HTMLElement | null>(null)
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const canSave = computed(() => editing.value && isEditableState(props.version.state))

  useShortcuts({
    keys: 'meta+enter',
    label: () => copy.value.saveDescriptionShortcut,
    group: () => copy.value.historyShortcutGroup,
    element: editorEl,
    when: () =>
      canSave.value &&
      typeof document !== 'undefined' &&
      !!editorEl.value?.contains(document.activeElement),
    handler: (event) => emit('save', event)
  })
</script>

<template>
  <aside
    :inert="!historyExpanded"
    :aria-labelledby="titleId"
    class="flex min-h-0 min-w-0 flex-1 flex-col bg-(--bg-surface)"
    data-testid="version-detail-history"
  >
    <header
      class="flex min-h-14 shrink-0 items-center justify-between gap-(--spacing-xs) border-b border-(--border-default) py-(--spacing-xs) ps-(--spacing-lg) pe-(--spacing-sm)"
    >
      <h2
        :id="titleId"
        class="truncate text-label-lg text-(--text-default)"
      >
        {{ copy.historyTitle }}
      </h2>
      <IconButton
        icon="az az-x"
        variant="ghost"
        size="small"
        :aria-label="copy.closeHistory"
        @click="historyExpanded = false"
      />
    </header>
    <div class="min-h-0 flex-1 overflow-y-auto overscroll-contain p-(--spacing-lg)">
      <Timeline
        size="small"
        time-format="relative"
        :aria-label="copy.versionsGroup"
      >
        <Timeline.Item
          :title="version.name"
          :actor="version.author"
          :time="version.createdAt"
          :description="editing ? '' : description || copy.noDescription"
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
                :label="tagFor(version, copy).label"
                :severity="tagFor(version, copy).severity"
                :loading="tagFor(version, copy).loading"
              />
              <Tag
                :label="version.state === 'ready' ? copy.selectedVersion : copy.currentVersion"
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
                  :aria-label="copy.editVersionInfo"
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
              ref="editorEl"
              class="flex flex-col gap-(--spacing-sm)"
            >
              <Field>
                <Field.Label>{{ copy.descriptionLabel }}</Field.Label>
                <Textarea
                  v-model="draftText"
                  :placeholder="copy.descriptionPlaceholder"
                />
                <Field.Description>{{ copy.descriptionHint }}</Field.Description>
              </Field>
              <div class="flex justify-end gap-(--spacing-xs)">
                <Button
                  :label="copy.cancel"
                  variant="outline"
                  size="small"
                  @click="editing = false"
                />
                <Button
                  :label="copy.save"
                  variant="primary"
                  size="small"
                  :aria-keyshortcuts="
                    shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined
                  "
                  @click="(event: MouseEvent) => emit('save', event)"
                >
                  {{ copy.save }}
                  <Kbd
                    meta
                    key-name="enter"
                    size="small"
                    aria-hidden="true"
                  />
                </Button>
              </div>
            </div>
          </div>
        </Timeline.Item>

        <Timeline.Item
          v-if="isEditableState(version.state)"
          :title="copy.noChangesYetTitle"
          :description="copy.noChangesYetDescription"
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
              :label="tagFor(entry, copy).label"
              :severity="tagFor(entry, copy).severity"
              :loading="tagFor(entry, copy).loading"
            />
            <Tag
              v-if="entry.id === viewedId"
              :label="copy.viewing"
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
          :label="copy.showOlder"
          variant="ghost"
          size="small"
          @click="shown += 5"
        />
      </div>
    </div>
  </aside>
</template>
