<script setup lang="ts">
  import { computed, inject, nextTick, onMounted, ref, useId } from 'vue'

  import { useSelectSearch } from '../../../../composables/use-select-search'
  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import { cityName, defaultTimezones, localTimezone } from '../../date-picker/format'
  import { DatePickerInjectionKey } from '../../date-picker/injection-key'
  import Input from '../../input/input.vue'
  import Select from '../../select/select.vue'
  import SelectContent from '../../select/select-content/select-content.vue'
  import SelectItem from '../../select/select-item/select-item.vue'
  import SelectTrigger from '../../select/select-trigger/select-trigger.vue'
  import { sortByOffset, type TimeZoneEntry, timeZoneEntry } from '../lib/time-zone-label'

  defineOptions({ name: 'DateRangeTimeZone', inheritAttrs: false })

  const { t, locale } = useTranslate({
    datePicker: en.datePicker,
    dateRangePicker: en.dateRangePicker
  })

  const ctx = inject(DatePickerInjectionKey, null)
  const testId = ctx?.testId ?? 'date-range-picker'
  const size = computed(() => ctx?.size.value ?? 'medium')
  const disabled = computed(() => ctx?.disabled.value ?? false)

  const mounted = ref(false)
  onMounted(() => {
    mounted.value = true
  })

  const localZone = computed(() => (mounted.value ? localTimezone() : ''))
  const value = computed<string>(() => ctx?.timezone.value || localZone.value)

  const entries = computed<TimeZoneEntry[]>(() => {
    if (!mounted.value) {
      return value.value ? [timeZoneEntry(value.value, locale.value, new Date())] : []
    }
    const reference = new Date()
    const entry = (zone: string) => timeZoneEntry(zone, locale.value, reference)
    const provided = ctx?.timezones.value ?? []
    if (provided.length > 0) return provided.map(entry)
    const [local, ...rest] = defaultTimezones()
    const others = [...new Set([...rest, 'UTC', value.value])].filter(
      (zone) => zone && zone !== local
    )
    return [entry(local), ...sortByOffset(others.map(entry), locale.value)]
  })

  const labelOf = (zone: string): string =>
    entries.value.find((entry) => entry.zone === zone)?.label ?? (zone ? cityName(zone) : '')

  const uid = useId()
  const labelId = `${uid}-label`
  const triggerId = `${uid}-trigger`

  const onPick = (zone: string) => {
    if (zone && zone !== value.value && entries.value.some((entry) => entry.zone === zone)) {
      ctx?.setTimezone(zone)
    }
  }

  const {
    open,
    query,
    filtered,
    activeKey,
    activeIndex,
    searchId,
    optionId,
    setOpen,
    setQuery,
    setActive,
    onTriggerKeydown,
    onContentKeydown,
    onSearchKeydown
  } = useSelectSearch({
    items: () =>
      entries.value.map((entry) => ({
        key: entry.zone,
        text: entry.label,
        keywords: entry.keywords
      })),
    selectedKeys: () => (value.value ? [value.value] : []),
    idPrefix: uid,
    triggerId,
    locked: () => disabled.value,
    onPick
  })

  const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve))

  const revealActive = async (): Promise<void> => {
    for (let attempt = 0; attempt < 6; attempt++) {
      await nextTick()
      await nextFrame()
      const key = activeKey.value
      if (!key) return
      const option = document.getElementById(optionId(key))
      if (option) {
        option.scrollIntoView({ block: 'nearest' })
        return
      }
      const list = document.getElementById(searchId)?.closest('[role="presentation"]')
      const listbox = list?.querySelector<HTMLElement>('[role="listbox"]')
      if (!listbox) return
      const share = activeIndex.value / Math.max(1, filtered.value.length - 1)
      listbox.scrollTop = share * (listbox.scrollHeight - listbox.clientHeight)
    }
  }

  const onSearch = (event: KeyboardEvent) => {
    onSearchKeydown(event)
    revealActive()
  }

  const visible = computed<TimeZoneEntry[]>(() => {
    const keys = new Set(filtered.value.map((item) => item.key))
    return entries.value.filter((entry) => keys.has(entry.zone))
  })
</script>

<template>
  <div
    class="flex w-0 min-w-full flex-col gap-(--spacing-2xs)"
    :data-testid="`${testId}__timezone`"
  >
    <span
      :id="labelId"
      class="text-label-sm text-(--text-muted)"
    >
      {{ t('datePicker.timezone') }}
    </span>
    <Select
      :open="open"
      :model-value="value"
      :size="size"
      :disabled="disabled"
      :aria-labelledby="labelId"
      :display-value="() => labelOf(value)"
      :data-testid="`${testId}__timezone-field`"
      @update:open="setOpen"
      @update:model-value="onPick"
    >
      <SelectTrigger
        :id="triggerId"
        :data-testid="`${testId}__timezone-trigger`"
        class="pointer-coarse:h-11"
        @keydown="onTriggerKeydown"
      >
        <template #leading>
          <i
            class="az az-globe shrink-0 text-[length:inherit] leading-none text-(--text-muted)"
            aria-hidden="true"
          />
        </template>
      </SelectTrigger>
      <SelectContent
        :no-match="t('dateRangePicker.timeZoneNoMatch')"
        :empty-title="t('dateRangePicker.timeZoneNoMatch')"
        :data-testid="`${testId}__timezone-list`"
        @keydown="onContentKeydown"
      >
        <template #search>
          <Input
            :id="searchId"
            :model-value="query"
            :placeholder="t('dateRangePicker.timeZoneSearch')"
            :aria-label="t('dateRangePicker.timeZoneSearch')"
            :aria-activedescendant="activeKey ? optionId(activeKey) : undefined"
            :size="size"
            autocomplete="off"
            :data-testid="`${testId}__timezone-search`"
            @update:model-value="setQuery"
            @keydown="onSearch"
          >
            <template #leading>
              <i
                class="az az-search"
                aria-hidden="true"
              />
            </template>
          </Input>
        </template>
        <SelectItem
          v-for="(entry, index) in visible"
          :id="optionId(entry.zone)"
          :key="entry.zone"
          :value="entry.zone"
          :data-active="index === activeIndex || null"
          :data-testid="`${testId}__timezone-option`"
          class="pointer-coarse:min-h-11 data-[active]:bg-(--bg-hover)"
          @mousemove="setActive(index)"
        >
          <span class="whitespace-nowrap tabular-nums">{{ entry.label }}</span>
          <template
            v-if="entry.zone === localZone"
            #tag
          >
            <span class="text-label-sm whitespace-nowrap text-(--text-muted)">{{
              t('datePicker.localTimezone')
            }}</span>
          </template>
        </SelectItem>
      </SelectContent>
    </Select>
  </div>
</template>
