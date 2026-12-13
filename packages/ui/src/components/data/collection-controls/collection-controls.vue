<script setup lang="ts">
  import { computed, normalizeClass, useAttrs, useId } from 'vue'

  import type {
    CollectionPreferencesProps,
    CollectionPropertyFilterProps
  } from '../../../composables/use-collection/lib/types'
  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import { cn } from '../../../utils/cn'
  import IconButton from '../../action/icon-button/icon-button.vue'
  import { LazyTooltip } from '../../overlay/tooltip/lib/lazy-tooltip'
  import CollectionPreferences from '../collection-preferences/collection-preferences.vue'
  import PropertyFilter from '../property-filter/property-filter.vue'

  defineOptions({ name: 'CollectionControls', inheritAttrs: false })

  /** What Download writes: every item that matches the filters, only the loaded page, or nothing. */
  export type CollectionControlsDownloadScope = 'filtered' | 'page' | 'none'

  export interface CollectionControlsProps {
    /** The `propertyFilterProps` of `useCollection`, bound to the filter; its `totalCount` of zero disables Download. */
    propertyFilterProps: CollectionPropertyFilterProps
    /** The `preferencesProps` of `useCollection`, bound to the preferences dialog. */
    preferencesProps: CollectionPreferencesProps
    /** Placeholder and accessible name of the filter. Empty uses the filter's own locale text. */
    label?: string
    /** A request is in flight: Refresh spins and cannot fire again. */
    loading?: boolean
    /** The list cannot be filtered yet (first load, failed load): disables the filter, Download and the preferences; Refresh stays enabled. */
    disabled?: boolean
    /** What Download writes: every item that matches the filters, only the loaded page (server mode without `exportAll`), or nothing (the server cannot export). */
    downloadScope?: CollectionControlsDownloadScope
    /** Property keys the data source can filter (server mode). The other properties leave the suggestions and are named in a note; the query is never edited. Unset, every property filters. */
    filterableKeys?: string[]
    /** Keeps Clear filters and the match count beside the tokens when nothing matches; false when the page draws its own no-match state with Clear filters. */
    showClear?: boolean
    /** Shows Download. False for a list that has no export at all; a list whose server cannot export keeps it with `downloadScope` `none`. */
    showDownload?: boolean
  }

  const props = withDefaults(defineProps<CollectionControlsProps>(), {
    label: '',
    loading: false,
    disabled: false,
    downloadScope: 'filtered',
    filterableKeys: undefined,
    showClear: true,
    showDownload: true
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    download: [event: MouseEvent]
  }>()

  defineSlots<{
    /** A control that leads the row, before the filter; it sizes itself and takes its own line when the row is narrow. */
    leading(): unknown
  }>()

  const attrs = useAttrs()
  const { t, locale } = useTranslate({
    collectionControls: en.collectionControls,
    tableRefreshButton: en.tableRefreshButton
  })

  const testId = computed(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'collection-controls'
  })

  const noteId = `${useId()}-note`

  const filterable = (key: string): boolean =>
    !props.filterableKeys || props.filterableKeys.includes(key)

  const filterBinding = computed<CollectionPropertyFilterProps>(() =>
    props.filterableKeys
      ? {
          ...props.propertyFilterProps,
          properties: props.propertyFilterProps.properties.filter((p) => filterable(p.key))
        }
      : props.propertyFilterProps
  )

  const unavailable = computed<string>(() => {
    const labels = props.propertyFilterProps.properties
      .filter((p) => !filterable(p.key))
      .map((p) => p.label)
    if (!labels.length) return ''
    return t('collectionControls.filterUnavailable', {
      properties: new Intl.ListFormat(locale.value, { type: 'conjunction' }).format(labels)
    })
  })

  const downloadLabel = computed<string>(() =>
    t(
      props.downloadScope === 'page'
        ? 'collectionControls.downloadPage'
        : 'collectionControls.download'
    )
  )

  const downloadReason = computed<string>(() => {
    if (props.downloadScope === 'none') return t('collectionControls.downloadUnavailable')
    if (props.disabled) return t('collectionControls.downloadDisabled')
    if (props.propertyFilterProps.totalCount === 0) return t('collectionControls.downloadEmpty')
    return ''
  })

  const clearShown = computed<boolean>(
    () => props.showClear || props.loading || props.propertyFilterProps.totalCount > 0
  )

  const onRefresh = (event: MouseEvent): void => emit('refresh', event)

  const onDownload = (event: MouseEvent): void => {
    if (!downloadReason.value) emit('download', event)
  }
</script>

<template>
  <div
    data-slot="collection-controls"
    v-bind="$attrs"
    :data-testid="testId"
    :data-disabled="disabled || null"
    :data-loading="loading || null"
    :data-download-scope="downloadScope"
    :class="cn('flex min-w-0 flex-col gap-(--spacing-2xs)', normalizeClass(attrs.class))"
  >
    <div class="flex min-w-0 flex-wrap items-start gap-(--spacing-xs)">
      <slot name="leading" />
      <div class="flex min-w-0 flex-1 basis-(--container-3xs) items-start gap-(--layout-group-gap)">
        <div class="flex min-w-0 grow">
          <PropertyFilter
            v-bind="filterBinding"
            :data-testid="`${testId}__filter`"
            :show-clear="clearShown"
            :placeholder="label"
            :aria-label="label"
            :aria-describedby="unavailable ? noteId : undefined"
            :disabled="disabled"
          />
        </div>
        <div class="flex shrink-0 items-center gap-(--spacing-xs)">
          <LazyTooltip :content="t('tableRefreshButton.label')">
            <IconButton
              :data-testid="`${testId}__refresh`"
              icon="az az-refresh"
              variant="outline"
              size="medium"
              :loading="loading"
              :aria-label="t('tableRefreshButton.label')"
              @click="onRefresh"
            />
          </LazyTooltip>
          <LazyTooltip
            v-if="showDownload"
            :content="downloadReason || downloadLabel"
          >
            <IconButton
              :data-testid="`${testId}__download`"
              icon="az az-download"
              variant="outline"
              size="medium"
              :disabled="downloadReason !== ''"
              :disabled-reason="downloadReason"
              :aria-label="downloadLabel"
              @click="onDownload"
            />
          </LazyTooltip>
          <CollectionPreferences
            v-bind="preferencesProps"
            :data-testid="`${testId}__preferences`"
            :disabled="disabled"
          />
        </div>
      </div>
    </div>
    <p
      v-if="unavailable"
      :id="noteId"
      :data-testid="`${testId}__note`"
      class="text-start text-body-sm text-(--text-muted)"
    >
      {{ unavailable }}
    </p>
  </div>
</template>
