<script setup lang="ts">
  import Accordion from '@aziontech/ui/accordion'
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import EmptyState from '@aziontech/ui/empty-state'
  import PageHeader from '@aziontech/ui/page-header'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import ScrollArea from '@aziontech/ui/scroll-area'
  import Skeleton from '@aziontech/ui/skeleton'
  import { toast } from '@aziontech/ui/toast'
  import {
    type FilteringProperty,
    matchesQuery,
    type PropertyFilterQuery
  } from '@aziontech/ui/use-collection'
  import { computed, reactive, ref, watch } from 'vue'

  import {
    ALL_PHASES,
    pageDescription,
    phaseCount,
    ruleColumns,
    type RuleListDraft
  } from './view-rule-list.rule-list'
  import { sampleApplicationRules, sampleFirewallRules } from './view-rule-list.sample'
  import { useNarrowViewport } from './view-rule-list.use-narrow-viewport'
  import { useRuleListAnnouncement } from './view-rule-list.use-rule-list-announcement'
  import { useRuleListDraft } from './view-rule-list.use-rule-list-draft'
  import { useRuleListPosition } from './view-rule-list.use-rule-list-position'
  import { useRuleListReorder } from './view-rule-list.use-rule-list-reorder'
  import RuleListLeaveDialog from './view-rule-list-rule-list-leave-dialog.vue'
  import RuleListSaveBar from './view-rule-list-rule-list-save-bar.vue'
  import RulePhaseTable from './view-rule-list-rule-phase-table.vue'
  import RuleReviewDialog from './view-rule-list-rule-review-dialog.vue'

  /** What runs the rules: an application has Request and Response phases, a firewall only Request. */
  export type RuleListSubject = 'application' | 'firewall'
  /** The phase a rule runs in. */
  export type RuleListPhase = 'request' | 'response'

  /** One rule, in the order it runs within its phase. */
  export interface RuleListRule {
    /** Stable key. */
    id: string
    /** Display name; it opens the rule. */
    name: string
    /** What the rule does, in one line. */
    description: string
    /** The phase it runs in. */
    phase: RuleListPhase
    /** Who changed it last. */
    author: string
    /** When it changed last: a Date or an ISO 8601 string. */
    modified: Date | string
    /** Whether it runs; an inactive rule keeps its place. */
    active: boolean
    /** Pinned first in its phase: it cannot move or turn off. */
    locked: boolean
  }

  /** An unsaved change the list opens with. */
  export interface RuleListEdit {
    /** The rule's phase. */
    phase: RuleListPhase
    /** The rule's id. */
    id: string
    /** The zero-based position it moves to. */
    to?: number
    /** The status it switches to. */
    active?: boolean
  }

  export interface RuleListProps {
    /** What runs the rules; it sets the phases and the copy. */
    subject?: RuleListSubject
    /** The saved rules of every phase, each phase in run order. Pass an empty list for none. Left out, the sample renders. */
    rules?: RuleListRule[]
    /** The rules are loading: each phase shows skeleton rows and the search and Add rule disable. */
    loading?: boolean
    /** Why the rules could not load; a danger alert with Retry takes the phases' place. */
    error?: string
    /** Unsaved moves and switches the list opens with, so the save bar shows. */
    defaultEdits?: RuleListEdit[]
    /** The search the list opens with. */
    defaultSearch?: string
    /** Opens the Review changes dialog when the block opens. */
    defaultReviewOpen?: boolean
    /** The save is in flight: the dialog locks and Save spins. When it turns off with no saveError, the order is saved. */
    saving?: boolean
    /** Why the save failed, shown at the top of the review dialog; Save reads Save again. */
    saveError?: string
    /** The rules can be read, not changed: no Add rule, no order controls or switches, names in plain text, and the description says so. */
    readonly?: boolean
    /** The list sits in a tab or a panel of fixed height: it scrolls in a `ScrollArea` that fills it. */
    scrollable?: boolean
  }

  const props = withDefaults(defineProps<RuleListProps>(), {
    subject: 'application',
    rules: undefined,
    loading: false,
    error: '',
    defaultEdits: () => [],
    defaultSearch: '',
    defaultReviewOpen: false,
    saving: false,
    saveError: '',
    readonly: false,
    scrollable: false
  })

  const emit = defineEmits<{
    edit: [event: MouseEvent, rule: RuleListRule]
    create: [event: MouseEvent, phase?: RuleListPhase]
    retry: [event: MouseEvent]
    save: [event: MouseEvent, rules: RuleListRule[]]
  }>()

  const SUBJECT = computed(() => props.subject)
  const PAGE_DESCRIPTION = computed(() => pageDescription(props.subject, props.readonly))
  const PHASES = computed(() =>
    props.subject === 'firewall' ? ALL_PHASES.slice(0, 1) : ALL_PHASES
  )

  const source = computed<RuleListRule[]>(
    () =>
      props.rules ??
      (props.loading || props.error
        ? []
        : props.subject === 'firewall'
          ? sampleFirewallRules
          : sampleApplicationRules)
  )
  const loadFailed = computed(() => props.error !== '')

  const draft = reactive<RuleListDraft>({ request: [], response: [] })
  const {
    dirty,
    changes,
    changeCount,
    markSaved,
    discard: discardDraft,
    leave
  } = useRuleListDraft(
    draft,
    source,
    PHASES,
    () => props.defaultEdits,
    () => !props.readonly && !props.saving
  )

  const loading = computed(() => props.loading)
  const saving = computed(() => props.saving)
  const emptyFilter = (text = ''): PropertyFilterQuery => ({
    tokens: text.trim() ? [{ operator: ':', value: text.trim() }] : [],
    operation: 'and'
  })
  const query = ref<PropertyFilterQuery>(emptyFilter(props.defaultSearch))
  const clearFilters = () => {
    query.value = emptyFilter()
  }
  const filterProperties = computed<FilteringProperty[]>(() => [
    { key: 'name', label: 'Name' },
    { key: 'description', label: 'Description' },
    {
      key: 'author',
      label: 'Author',
      options: [...new Set(source.value.map((rule) => rule.author))]
        .sort((a, b) => a.localeCompare(b))
        .map((value) => ({ value, label: value }))
    },
    {
      key: 'status',
      label: 'Status',
      options: [
        { value: 'Active', label: 'Active' },
        { value: 'Inactive', label: 'Inactive' }
      ]
    }
  ])
  const searching = computed(
    () =>
      query.value.tokens.length > 0 ||
      (query.value.groups ?? []).some((group) => group.tokens.length)
  )
  const matches = (item: RuleListRule) =>
    matchesQuery(
      { ...item, status: item.active ? 'Active' : 'Inactive' },
      query.value,
      filterProperties.value,
      ['name', 'description', 'author']
    )

  const openPhases = ref<string[]>(PHASES.value.map((item) => item.value))
  watch(
    query,
    () => {
      if (!searching.value) return
      const hits = PHASES.value
        .filter(({ value }) => draft[value].some(matches))
        .map(({ value }) => value)
      openPhases.value = [...new Set([...openPhases.value, ...hits])]
    },
    { deep: true }
  )
  watch(source, (next, previous) => {
    if (!previous?.length) return
    const known = new Set(previous.map((item) => item.id))
    const added = next.filter((item) => !known.has(item.id)).map((item) => item.phase)
    if (added.length) openPhases.value = [...new Set([...openPhases.value, ...added])]
  })

  const groups = computed(() =>
    PHASES.value.map((phase) => {
      const list = draft[phase.value]
      return {
        ...phase,
        total: list.length,
        items: list.filter(matches)
      }
    })
  )
  const noRules = computed(
    () => !loading.value && !loadFailed.value && groups.value.every((group) => group.total === 0)
  )

  const listEl = ref<HTMLElement | null>(null)
  const { announcement, announce } = useRuleListAnnouncement()
  const reorder = useRuleListReorder(
    draft,
    { searching, saving, readonly: computed(() => props.readonly) },
    listEl,
    announce
  )
  const positioning = useRuleListPosition(draft, reorder)

  const narrow = useNarrowViewport('(width < 48rem)')
  const columns = computed(() => ruleColumns(narrow.value, props.readonly))

  const setActive = (item: RuleListRule, value: boolean) => {
    item.active = value
  }

  const discard = () => {
    discardDraft()
    announce('Changes discarded. The rules are back in their saved order.')
  }

  const reviewOpen = ref(props.defaultReviewOpen)
  const saveFailed = ref(props.saveError !== '')
  const openReview = () => {
    saveFailed.value = false
    reviewOpen.value = true
  }
  const onSaveShortcut = () => {
    if (props.readonly || !dirty.value || saving.value || reviewOpen.value) return
    openReview()
  }
  const save = (event: MouseEvent) => {
    if (saving.value) return
    saveFailed.value = false
    emit(
      'save',
      event,
      PHASES.value.flatMap(({ value }) => draft[value].map((item) => ({ ...item })))
    )
  }

  watch(
    () => props.saveError,
    (next) => {
      saveFailed.value = next !== ''
    }
  )

  watch(
    () => props.saving,
    (now, before) => {
      if (!before || now) return
      if (props.saveError) {
        saveFailed.value = true
        return
      }
      markSaved()
      reviewOpen.value = false
      setTimeout(() => listEl.value?.focus(), 0)
      toast.success('Rule order saved.', {
        description: `The ${SUBJECT.value} runs its rules in the new order.`
      })
    }
  )
</script>

<template>
  <component
    :is="scrollable ? ScrollArea : 'div'"
    v-bind="scrollable ? { ariaLabel: 'Rules', fade: true } : {}"
    class="layout-boundary flex flex-1 flex-col"
    :class="scrollable && 'h-full min-h-0'"
  >
    <div class="layout-column flex min-h-full flex-1 flex-col">
      <PageHeader
        title="Rules"
        :description="PAGE_DESCRIPTION"
        size="small"
      >
        <template #actions>
          <Button
            label="Documentation"
            aria-label="Documentation (opens in a new tab)"
            icon="az az-book"
            variant="outline"
            size="medium"
            href="https://example.com/docs/rules"
            target="_blank"
          />
          <Button
            v-if="!readonly"
            label="Add rule"
            icon="az az-plus"
            variant="outline"
            size="medium"
            :disabled="loading || loadFailed"
            @click="(event: MouseEvent) => emit('create', event)"
          />
        </template>
      </PageHeader>

      <section
        ref="listEl"
        tabindex="-1"
        class="layout-section-start flex min-w-0 flex-1 flex-col gap-(--layout-group-gap) pb-(--layout-boundary-end) outline-none"
        aria-label="Rules by phase"
      >
        <div class="flex min-w-0 items-start gap-(--layout-group-gap)">
          <div class="flex min-w-0 grow">
            <PropertyFilter
              v-model:query="query"
              :properties="filterProperties"
              :show-clear="false"
              :disabled="loading || loadFailed"
              placeholder="Filter rules"
              aria-label="Filter rules"
              class="w-full"
            />
          </div>
        </div>

        <Alert
          v-if="loadFailed"
          key="load-error"
          severity="danger"
          :label="error"
          action-label="Retry"
          @action="(event: MouseEvent) => emit('retry', event)"
        />
        <Alert
          v-else-if="searching"
          key="searching"
          severity="info"
          label="Reordering is off while a filter narrows the list. Clear the filters to change the order rules run in."
        />

        <section
          v-if="!loadFailed"
          :data-empty="noRules || undefined"
          class="flex min-h-0 flex-col data-[empty]:flex-1"
        >
          <Card
            :padded="false"
            class="flex-1"
          >
            <template #default>
              <Accordion
                v-model="openPhases"
                type="multiple"
                size="large"
                icon-position="leading"
                class="flex-1"
              >
                <Accordion.Item
                  v-for="group in groups"
                  :key="group.value"
                  :value="group.value"
                  class="flex-1"
                >
                  <Accordion.Trigger :heading-level="2">
                    <span class="flex min-w-0 items-center gap-(--spacing-sm)">
                      <span class="truncate">{{ group.label }} phase</span>
                      <span
                        class="flex shrink-0 items-center text-body-xs tabular-nums text-(--text-muted)"
                        :data-loading="loading || null"
                        :data-testid="`rule-list__count-${group.value}`"
                      >
                        <Skeleton
                          v-if="loading"
                          width="var(--size-12)"
                          height="var(--size-3)"
                        />
                        <span class="in-data-[loading]:sr-only">{{
                          loading
                            ? 'Loading'
                            : phaseCount(group.items.length, group.total, searching)
                        }}</span>
                      </span>
                    </span>
                  </Accordion.Trigger>
                  <Accordion.Content
                    key="phase-table"
                    v-if="loading || group.total"
                    :padded="false"
                  >
                    <div>
                      <RulePhaseTable
                        :group="group"
                        :columns="columns"
                        :loading="loading"
                        :saving="saving"
                        :readonly="readonly"
                        :narrow="narrow"
                        :filtered="searching"
                        :reorder="reorder"
                        :positioning="positioning"
                        @edit="(event, rule) => emit('edit', event, rule)"
                        @set-active="setActive"
                        @clear-filters="clearFilters"
                      />
                    </div>
                  </Accordion.Content>
                  <Accordion.Content
                    key="phase-empty"
                    v-else
                    :padded="false"
                    class="flex-1"
                  >
                    <div class="flex h-full flex-col justify-center">
                      <EmptyState
                        :heading-level="3"
                        size="small"
                        :title="`No ${group.label.toLowerCase()} rules yet`"
                        :description="
                          readonly
                            ? `This ${SUBJECT} runs no rule in the ${group.label} phase.`
                            : `Add a rule to act on every ${group.label.toLowerCase()} this ${SUBJECT} handles.`
                        "
                      >
                        <template
                          v-if="!readonly"
                          #actions
                        >
                          <Button
                            label="Add rule"
                            icon="az az-plus"
                            variant="outline"
                            size="medium"
                            @click="(event: MouseEvent) => emit('create', event, group.value)"
                          />
                        </template>
                      </EmptyState>
                    </div>
                  </Accordion.Content>
                </Accordion.Item>
              </Accordion>
            </template>
          </Card>
        </section>

        <p
          role="status"
          aria-live="polite"
          class="sr-only"
          data-testid="rule-list__announcer"
        >
          {{ announcement }}
        </p>
      </section>

      <Transition
        enter-active-class="transition-[translate,opacity] duration-moderate-02 ease-productive-entrance motion-reduce:transition-none"
        enter-from-class="translate-y-2 opacity-0"
        leave-active-class="transition-[translate,opacity] duration-fast-02 ease-productive-exit motion-reduce:transition-none"
        leave-to-class="translate-y-2 opacity-0"
      >
        <RuleListSaveBar
          v-if="(dirty || saving) && !readonly"
          :change-count="changeCount"
          :saving="saving"
          @discard="discard"
          @review="openReview"
          @shortcut="onSaveShortcut"
        />
      </Transition>
    </div>

    <RuleListLeaveDialog :guard="leave" />
    <RuleReviewDialog
      v-model:open="reviewOpen"
      :changes="changes"
      :subject="SUBJECT"
      :saving="saving"
      :save-failed="saveFailed"
      :save-error="saveError"
      @save="save"
    />
  </component>
</template>
