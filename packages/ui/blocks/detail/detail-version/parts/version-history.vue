<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Button from '@aziontech/ui/button'
  import Field from '@aziontech/ui/field'
  import IconButton from '@aziontech/ui/icon-button'
  import Item from '@aziontech/ui/item-root'
  import Kbd from '@aziontech/ui/kbd'
  import Tag from '@aziontech/ui/tag'
  import Textarea from '@aziontech/ui/textarea'
  import { useLocale } from '@aziontech/ui/use-locale'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, ref, useId } from 'vue'

  import type { VersionDetailVersion } from '../detail-version.vue'
  import { tagFor } from '../detail-version-states'
  import { VERSION_COPY, type VersionCopy } from '../version-copy'

  export interface VersionHistoryProps {
    /** Resource name, used in the version links. */
    resourceName: string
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

  const relativeTime = useLocale().formatRelativeTime
  const ago = (value: Date | string) => (value ? relativeTime(new Date(value)) : '')

  const emit = defineEmits<{
    save: [event: MouseEvent | KeyboardEvent]
  }>()

  const historyExpanded = defineModel<boolean>('open', { required: true })
  const editing = defineModel<boolean>('editing', { required: true })
  const draftText = defineModel<string>('draftText', { required: true })

  const shown = ref(5)

  const copy = computed<VersionCopy>(() => ({ ...VERSION_COPY, ...props.labels }))
  const titleId = useId()

  const editorEl = ref<HTMLElement | null>(null)
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const canSave = computed(() => editing.value && props.version.state === 'draft')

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

  const VERSION_LINK_CLASS = 'flex w-full min-w-0 gap-(--spacing-sm) text-start'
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
      <ol class="flex flex-col">
        <li class="relative flex gap-(--spacing-sm) pb-(--spacing-lg)">
          <span
            class="absolute bottom-0 start-3.5 top-7 w-px -translate-x-1/2 rtl:translate-x-1/2 bg-(--border-default)"
            aria-hidden="true"
          />
          <span
            class="relative flex size-7 shrink-0 items-center justify-center rounded-full bg-(--accent) text-(--accent-foreground)"
            aria-hidden="true"
          >
            <i
              :class="version.state === 'draft' ? 'az az-file-pen' : 'az az-code'"
              class="text-body-xs"
            />
          </span>
          <div class="flex min-w-0 flex-1 flex-col gap-(--spacing-2xs) pt-0.5">
            <div class="flex min-w-0 items-center gap-(--spacing-xs)">
              <span class="truncate text-label-md text-(--text-default)">
                {{ version.name }}
              </span>
              <span class="flex shrink-0">
                <Tag
                  :label="tagFor(version, copy).label"
                  :variant="tagFor(version, copy).variant"
                  :severity="tagFor(version, copy).severity"
                  size="small"
                />
              </span>
              <span
                v-if="version.state === 'draft' && !editing"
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
            <p class="text-label-sm text-(--text-muted)">
              {{ version.state === 'ready' ? copy.selectedVersion : copy.currentVersion }}
            </p>

            <div
              v-if="version.state === 'draft' && editing"
              ref="editorEl"
              class="flex flex-col gap-(--spacing-sm) pt-(--spacing-xs)"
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
            <template v-else>
              <p
                :data-empty="!description || null"
                class="text-body-sm text-(--text-default) data-empty:text-(--text-muted)"
              >
                {{ description || copy.noDescription }}
              </p>
              <span
                class="flex min-w-0 items-center gap-(--spacing-xs) text-body-xs text-(--text-muted)"
              >
                <span class="flex shrink-0">
                  <Avatar
                    :alt="version.author"
                    :label="version.author"
                    size="small"
                    variant="square"
                  />
                </span>
                <span class="truncate">{{ version.author }} · {{ ago(version.createdAt) }}</span>
              </span>
            </template>
          </div>
        </li>

        <li
          v-if="version.state === 'draft'"
          class="relative flex flex-col pb-(--spacing-lg)"
        >
          <span
            class="absolute bottom-0 start-3.5 top-7 w-px -translate-x-1/2 rtl:translate-x-1/2 bg-(--border-default)"
            aria-hidden="true"
          />
          <p class="flex gap-(--spacing-sm)">
            <span
              class="relative flex size-7 shrink-0 items-center justify-center"
              aria-hidden="true"
            >
              <span class="size-2 rounded-full border border-(--border-strong) bg-(--bg-surface)" />
            </span>
            <span class="pt-(--spacing-2xs) text-body-sm text-(--text-muted)">
              {{ copy.noChangesYet }}
            </span>
          </p>
        </li>

        <li
          v-for="(entry, index) in earlier.slice(0, shown)"
          :key="entry.id"
          class="relative flex pb-(--spacing-lg) last:pb-0"
        >
          <span
            v-if="index < earlier.slice(0, shown).length - 1"
            class="absolute bottom-0 start-3.5 top-7 w-px -translate-x-1/2 rtl:translate-x-1/2 bg-(--border-default)"
            aria-hidden="true"
          />
          <Item
            :href="`/resources/${resourceName}/versions/${entry.name}`"
            :aria-current="entry.id === viewedId ? 'page' : undefined"
            variant="inline"
          >
            <span :class="VERSION_LINK_CLASS">
              <span
                class="relative flex size-7 shrink-0 items-center justify-center rounded-full border border-(--border-default) bg-(--bg-surface) text-(--text-default)"
                aria-hidden="true"
              >
                <i class="az az-code text-body-xs" />
              </span>
              <span class="flex min-w-0 flex-1 flex-col gap-(--spacing-2xs) pt-0.5">
                <span class="flex min-w-0 items-center gap-(--spacing-xs)">
                  <span
                    class="truncate text-label-md text-(--text-default) group-hover/item:underline"
                  >
                    {{ entry.name }}
                  </span>
                  <span class="flex shrink-0">
                    <Tag
                      :label="tagFor(entry, copy).label"
                      :variant="tagFor(entry, copy).variant"
                      :severity="tagFor(entry, copy).severity"
                      size="small"
                    />
                  </span>
                  <span
                    v-if="entry.id === viewedId"
                    class="flex shrink-0"
                  >
                    <Tag
                      :label="copy.viewing"
                      severity="info"
                      size="small"
                    />
                  </span>
                </span>
                <span class="line-clamp-2 text-body-sm text-(--text-muted)">
                  {{ entry.comment }}
                </span>
                <span
                  class="flex min-w-0 items-center gap-(--spacing-xs) text-body-xs text-(--text-muted)"
                >
                  <span class="flex shrink-0">
                    <Avatar
                      :alt="entry.author"
                      :label="entry.author"
                      size="small"
                      variant="square"
                    />
                  </span>
                  <span class="truncate">{{ entry.author }} · {{ ago(entry.createdAt) }}</span>
                </span>
              </span>
            </span>
          </Item>
        </li>
      </ol>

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
