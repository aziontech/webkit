<script setup lang="ts">
  import { computed, normalizeClass, useAttrs, useId } from 'vue'

  import type {
    CollectionColumnPreference,
    CollectionPreferencesValue
  } from '../../../composables/use-collection/lib/preferences'
  import type {
    CollectionPreferencesProps,
    CollectionPropertyFilterProps
  } from '../../../composables/use-collection/lib/types'
  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import { cn } from '../../../utils/cn'
  import IconButton from '../../action/icon-button/icon-button.vue'
  import { LazyTooltip } from '../../overlay/tooltip/lib/lazy-tooltip'
  import PropertyFilter from '../property-filter/property-filter.vue'
  import { LazyCollectionPreferences, LazyColumnsMenu, LazyViewSettings } from './lib/lazy-parts'

  defineOptions({ name: 'CollectionControls', inheritAttrs: false })

  /** What Download writes: every item that matches the filters, only the loaded page, or nothing. */
  export type CollectionControlsDownloadScope = 'filtered' | 'page' | 'none'

  /** How the preferences show: one Preferences dialog, or a Columns menu and a View settings popover that apply at once. */
  export type CollectionControlsPreferencesType = 'dialog' | 'menus'

  /** One heading of the Columns menu and the column ids it owns. */
  export interface CollectionControlsColumnGroup {
    /** Stable key of the group. */
    id: string
    /** The heading the menu shows above the group's columns. */
    label: string
    /** The column ids the group owns; a column no group names joins the last group. */
    columns?: string[]
  }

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
    /** Shows Refresh. False for a list the page never reloads on demand. */
    showRefresh?: boolean
    /** How the preferences show: `dialog` (one Preferences dialog with a page size and a column order) or `menus` (a Columns menu and a View settings popover that apply each change at once). */
    preferencesType?: CollectionControlsPreferencesType
    /** With `menus`, shows the View section (List or Cards) in View settings; Appearance and Columns then show only in the list view. */
    showView?: boolean
    /**
     * With `menus`, the headings the Columns menu lists its columns under, in order; a column no group names goes to the last
     * group. Empty, or one group with columns, lists them under Toggle columns.
     */
    columnGroups?: CollectionControlsColumnGroup[]
  }

  const props = withDefaults(defineProps<CollectionControlsProps>(), {
    label: '',
    loading: false,
    disabled: false,
    downloadScope: 'filtered',
    filterableKeys: undefined,
    showClear: true,
    showDownload: true,
    showRefresh: true,
    preferencesType: 'dialog',
    showView: false,
    columnGroups: () => []
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    download: [event: MouseEvent]
  }>()

  defineSlots<{
    /** A control that leads the row, before the filter; it sizes itself and takes its own line when the row is narrow. */
    leading(): unknown
    /** Controls after Refresh and Download and before the preferences, such as a bulk action on the selected items. */
    trailing(): unknown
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

  const setPreferences = (value: CollectionPreferencesValue): void =>
    props.preferencesProps['onUpdate:preferences'](value)

  const resetColumns = (): void => setPreferences({ columns: undefined, columnWidths: undefined })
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
          <LazyTooltip
            v-if="showRefresh"
            key="refresh"
            :content="t('tableRefreshButton.label')"
          >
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
            key="download"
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
          <slot name="trailing" />
          <template v-if="preferencesType === 'menus'">
            <LazyColumnsMenu
              :data-testid="`${testId}__columns`"
              :columns="preferencesProps.columns"
              :groups="columnGroups"
              :model-value="preferencesProps.preferences.columns"
              :disabled="disabled"
              @update:model-value="
                (columns: CollectionColumnPreference[]) => setPreferences({ columns })
              "
            />
            <LazyViewSettings
              :data-testid="`${testId}__view-settings`"
              :preferences="preferencesProps.preferences"
              :show-view="showView"
              :disabled="disabled"
              @update:preferences="setPreferences"
              @reset="resetColumns"
            />
          </template>
          <LazyCollectionPreferences
            v-else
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
