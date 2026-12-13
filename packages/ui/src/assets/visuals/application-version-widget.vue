<script setup lang="ts">
  import { computed } from 'vue'

  import Button from '../../components/action/button/button.vue'
  import IconButton from '../../components/action/icon-button/icon-button.vue'
  import {
    APPLICATION_VERSION_CREATED_AT,
    APPLICATION_VERSION_EDITOR,
    applicationVersionModules,
    type ApplicationVersionRow,
    applicationVersionTables,
    applicationVersionTabs
  } from '../../components/content/console-mockup/lib/application-version-data'
  import { formatSampleDate } from '../../components/content/console-mockup/lib/sample-time'
  import ConsoleMockupShell, {
    type ConsoleMockupShellFade
  } from '../../components/content/console-mockup/parts/console-mockup-shell.vue'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupSwitchField from '../../components/content/console-mockup/parts/mockup-switch-field.vue'
  import Tag from '../../components/content/tag/tag.vue'
  import type { TextureVariant } from '../../components/content/texture/texture.vue'
  import DataTable from '../../components/data/data-table/data-table.vue'
  import DataTablePagination from '../../components/data/data-table/data-table-pagination/data-table-pagination.vue'
  import TableCellCategory from '../../components/data/table/table-cell-category/table-cell-category.vue'
  import FieldDescription from '../../components/input/field/field-description/field-description.vue'
  import FieldLabel from '../../components/input/field/field-label/field-label.vue'
  import Input from '../../components/input/input/input.vue'
  import Breadcrumb from '../../components/navigation/breadcrumb/breadcrumb.vue'
  import Tabs from '../../components/navigation/tabs/index'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'ApplicationVersionWidget' })

  const { t, locale } = useTranslate({ consoleMockup })

  export type ConsoleMockupApplicationVersionTab =
    | 'main-settings'
    | 'cache-settings'
    | 'device-groups'
    | 'functions'
    | 'rules-engine'

  interface Props {
    /** Tab of the version editor on show. */
    tab?: ConsoleMockupApplicationVersionTab
    /** Edge the mockup fades out along. */
    fade?: ConsoleMockupShellFade
    /** Texture the frame is grounded with. */
    texture?: TextureVariant
    /** Whether this widget is the one showing. */
    active?: boolean
  }

  const props = withDefaults(defineProps<Props>(), {
    tab: 'main-settings',
    fade: 'none',
    texture: 'none',
    active: true
  })

  const BREADCRUMB = computed(() => [
    { label: t('consoleMockup.applications'), href: '#' },
    { label: 'qa-p-app', href: '#' },
    { label: 'A7TEE0XR' }
  ])

  const tabs = computed(() => applicationVersionTabs(t))
  const modules = computed(() => applicationVersionModules(t))
  const table = computed(() => applicationVersionTables(t, locale.value)[props.tab])
  const createdLabel = computed(() =>
    t('consoleMockup.createdOnBy', {
      date: formatSampleDate(locale.value, APPLICATION_VERSION_CREATED_AT, 'date'),
      name: APPLICATION_VERSION_EDITOR
    })
  )

  const columns = computed(() =>
    (table.value?.columns ?? []).map((column) => ({
      accessorKey: column.key,
      header: column.label,
      width: column.width.endsWith('px') ? Number.parseInt(column.width, 10) : undefined,
      resizable: false
    }))
  )

  interface VersionRecord extends Record<string, unknown> {
    id: string
    children?: VersionRecord[]
  }

  const recordOf = (row: ApplicationVersionRow): VersionRecord => ({ id: row.key, ...row.cells })

  const rows = computed(() =>
    (table.value?.rows ?? []).reduce<VersionRecord[]>((list, row) => {
      const group = list.at(-1)
      if (row.group) list.push({ ...recordOf(row), children: [] })
      else if (group?.children) group.children.push(recordOf(row))
      else list.push(recordOf(row))
      return list
    }, [])
  )

  const subRowsOf = (row: VersionRecord) => row.children

  const openKeys = computed(() => rows.value.filter((row) => row.children).map((row) => row.id))
</script>

<template>
  <ConsoleMockupShell
    shell="legacy"
    :fade="fade"
    :texture="texture"
    :active="active"
    :width="1440"
    :mobile-width="720"
  >
    <div class="flex h-full flex-col">
      <ConsoleMockupShellItem :order="0">
        <div
          class="flex min-h-16 items-center justify-between gap-(--spacing-md) px-(--spacing-xl) pt-(--spacing-md)"
        >
          <Breadcrumb
            :items="BREADCRUMB"
            :aria-label="t('consoleMockup.breadcrumb')"
            data-slot="application-version-breadcrumb"
            class="min-w-0 flex-1"
          />
          <div class="flex shrink-0 items-center gap-(--spacing-sm)">
            <span class="whitespace-nowrap text-body-xs text-(--text-muted)">
              {{ createdLabel }}
            </span>
            <Tag
              :label="t('consoleMockup.ready')"
              severity="success"
              size="small"
              icon="az az-circle-fill"
            />
          </div>
        </div>
      </ConsoleMockupShellItem>

      <ConsoleMockupShellItem :order="1">
        <div
          data-slot="application-version-tabs"
          class="px-(--spacing-xl) pt-(--spacing-md)"
        >
          <Tabs :model-value="tab">
            <Tabs.List>
              <Tabs.Trigger
                v-for="item in tabs"
                :key="item.value"
                :value="item.value"
                :label="item.label"
              />
            </Tabs.List>
          </Tabs>
        </div>
      </ConsoleMockupShellItem>

      <div class="relative min-h-0 flex-1 overflow-hidden px-(--spacing-xl) pt-(--spacing-md)">
        <Transition
          mode="out-in"
          enter-from-class="opacity-0"
          enter-active-class="transition-opacity duration-moderate-02 ease-in-out motion-reduce:transition-none"
        >
          <div
            :key="tab"
            class="flex flex-col gap-(--spacing-md)"
          >
            <template v-if="tab === 'main-settings'">
              <fieldset
                class="m-0 flex min-w-0 gap-16 rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface-raised) p-14"
              >
                <div class="flex w-107.5 shrink-0 flex-col gap-(--spacing-xs)">
                  <div class="text-heading-md font-medium text-(--text-default)">
                    {{ t('consoleMockup.appVersionGeneral') }}
                  </div>
                  <div class="text-body-sm text-(--text-muted)">
                    {{ t('consoleMockup.appVersionGeneralHint') }}
                  </div>
                </div>
                <div class="flex w-full max-w-lg flex-col gap-(--spacing-xs)">
                  <FieldLabel required>{{ t('consoleMockup.name') }}</FieldLabel>
                  <Input
                    model-value="qa-p-app"
                    size="medium"
                    :aria-label="t('consoleMockup.name')"
                    disabled
                  />
                  <FieldDescription>{{ t('consoleMockup.appVersionNameHint') }}</FieldDescription>
                </div>
              </fieldset>

              <fieldset
                class="m-0 flex min-w-0 gap-16 rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface-raised) p-14"
              >
                <div class="flex w-107.5 shrink-0 flex-col gap-(--spacing-xs)">
                  <div class="text-heading-md font-medium text-(--text-default)">
                    {{ t('consoleMockup.appVersionModules') }}
                  </div>
                  <div class="text-body-sm text-(--text-muted)">
                    {{ t('consoleMockup.appVersionModulesHint') }}
                  </div>
                </div>
                <div class="flex w-full max-w-3xl flex-col gap-(--spacing-sm)">
                  <span class="text-label-lg text-(--text-default)">{{
                    t('consoleMockup.appVersionDefaultModules')
                  }}</span>
                  <div
                    v-for="module in modules"
                    :key="module.key"
                    class="flex items-start gap-(--spacing-sm) rounded-(--shape-control) border border-[color-mix(in_srgb,var(--primary)_32%,transparent)] bg-(--bg-surface-raised) p-(--spacing-md)"
                  >
                    <MockupSwitchField
                      :title="module.label"
                      :description="module.description"
                      checked
                      disabled
                    >
                      <span
                        v-if="module.locked"
                        class="mt-1 flex"
                      >
                        <Tag
                          :label="module.locked"
                          icon="az az-lock"
                          severity="neutral"
                          size="small"
                        />
                      </span>
                    </MockupSwitchField>
                  </div>
                  <span class="mt-(--spacing-sm) text-label-lg text-(--text-default)">
                    {{ t('consoleMockup.appVersionSubscriptionModules') }}
                  </span>
                  <span class="inline-flex w-fit">
                    <Button
                      :label="t('consoleMockup.contactSales')"
                      variant="outline"
                      size="medium"
                      icon="az az-shopping-cart"
                    />
                  </span>
                </div>
              </fieldset>
            </template>

            <div
              v-else
              class="overflow-hidden rounded-(--shape-control) border border-(--border-default)"
            >
              <div
                class="flex items-center gap-(--spacing-xs) bg-(--bg-surface-raised) px-(--spacing-sm) py-(--spacing-sm)"
              >
                <div class="w-77">
                  <Input
                    model-value=""
                    size="medium"
                    :placeholder="t('consoleMockup.searchKeywordsPlaceholder')"
                    :aria-label="t('consoleMockup.searchKeywords')"
                  >
                    <template #leading>
                      <i
                        class="az az-search"
                        aria-hidden="true"
                      />
                    </template>
                  </Input>
                </div>
                <span class="ms-auto inline-flex gap-(--spacing-xs)">
                  <IconButton
                    icon="az az-refresh"
                    variant="outline"
                    size="medium"
                    :ariaLabel="t('consoleMockup.refresh')"
                  />
                  <IconButton
                    icon="az az-download"
                    variant="outline"
                    size="medium"
                    :ariaLabel="t('consoleMockup.export')"
                  />
                  <IconButton
                    icon="az az-columns-3"
                    variant="outline"
                    size="medium"
                    :ariaLabel="t('consoleMockup.columns')"
                  />
                </span>
              </div>

              <DataTable
                :data="rows"
                :columns="columns"
                :get-sub-rows="openKeys.length ? subRowsOf : undefined"
                :open-keys="openKeys"
              >
                <template #cell-status="{ value }">
                  <TableCellCategory :label="value ? String(value) : ''" />
                </template>
                <template #pagination>
                  <DataTablePagination
                    :page-size="50"
                    :page-size-options="[50]"
                  />
                </template>
              </DataTable>
            </div>
          </div>
        </Transition>
      </div>

      <ConsoleMockupShellItem :order="2">
        <div
          class="flex items-center gap-(--spacing-md) border-t border-(--border-default) bg-(--bg-surface-raised) px-(--spacing-xl) py-(--spacing-md)"
        >
          <span
            class="inline-flex size-9 shrink-0 items-center justify-center rounded-(--shape-control) bg-(--bg-canvas)"
          >
            <i
              class="az az-circle-check text-body-lg text-(--text-muted)"
              aria-hidden="true"
            />
          </span>
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
            <span
              class="flex items-center gap-(--spacing-xs) text-body-sm font-medium text-(--text-default)"
            >
              {{ t('consoleMockup.appVersionViewingReady') }}
              <Tag
                :label="t('consoleMockup.ready')"
                severity="success"
                size="small"
                icon="az az-circle-fill"
              />
              <Tag
                :label="t('consoleMockup.readOnly')"
                icon="az az-lock"
                severity="neutral"
                size="small"
              />
            </span>
            <span class="text-body-xs text-(--text-muted)">
              {{ t('consoleMockup.appVersionReadOnlyHint') }}
            </span>
          </div>
          <span class="ms-auto inline-flex shrink-0 items-center gap-(--spacing-sm)">
            <Button
              :label="t('consoleMockup.newVersion')"
              variant="outline"
              size="small"
              icon="az az-plus"
            />
            <Button
              :label="t('consoleMockup.deploy')"
              variant="primary"
              size="small"
              icon="az az-cloud-upload"
            />
          </span>
        </div>
      </ConsoleMockupShellItem>
    </div>
  </ConsoleMockupShell>
</template>
