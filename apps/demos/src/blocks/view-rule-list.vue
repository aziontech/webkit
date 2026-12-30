<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import PageHeader from '@aziontech/ui/page-header'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import ScrollArea from '@aziontech/ui/scroll-area'
  import Tag from '@aziontech/ui/tag'
  import { toast } from '@aziontech/ui/toast'
  import Tooltip from '@aziontech/ui/tooltip'
  import { useMediaQuery } from '@aziontech/ui/use-media-query'
  import { computed, reactive, ref, watch } from 'vue'

  import {
    pageDescription,
    phasesFor,
    ruleColumns,
    type RuleListDraft,
    subjectNameOf
  } from './view-rule-list.rule-list'
  import { FIREWALL_RULE_LIST_COPY, RULE_LIST_COPY, type RuleListCopy } from './view-rule-list.rule-list-copy'
  import { useRuleListAnnouncement } from './view-rule-list.use-rule-list-announcement'
  import { useRuleListDraft } from './view-rule-list.use-rule-list-draft'
  import { emptyRuleFilter, useRuleListFilter } from './view-rule-list.use-rule-list-filter'
  import { useRuleListPosition } from './view-rule-list.use-rule-list-position'
  import { useRuleListReorder } from './view-rule-list.use-rule-list-reorder'
  import RuleListLeaveDialog from './view-rule-list-rule-list-leave-dialog.vue'
  import RuleListSaveBar from './view-rule-list-rule-list-save-bar.vue'
  import RulePhasesCard from './view-rule-list-rule-phases-card.vue'
  import RuleReviewDialog from './view-rule-list-rule-review-dialog.vue'

  /** What runs the rules: an application has Request and Response phases, a firewall one list with no phase. */
  export type RuleListSubject = 'application' | 'firewall'
  /** The phase a rule runs in; a firewall rule is always `request`. */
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

  /** Copy that replaces the English defaults, key by key. */
  export type RuleListLabels = Partial<RuleListCopy>

  export interface RuleListProps {
    /** What runs the rules; it sets the phases and the copy. */
    subject?: RuleListSubject
    /** The saved rules of every phase, each phase in run order. Left out or empty, each phase says it has no rules. */
    rules?: RuleListRule[]
    /** The rules are loading: each phase shows skeleton rows and the search and Add rule disable. */
    loading?: boolean
    /** Why the rules could not load; a danger alert with Try again takes the phases' place. */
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
    /** The rules belong to a version that cannot change: a Read-only tag and notice, no reorder, switch, edit or Add rule. */
    readonly?: boolean
    /** Why the rules cannot change, shown in the read-only notice. Empty uses a generic line. */
    readonlyReason?: string
    /** Whether the rules carry a status the user can switch; off drops the Status column, for an API with no active field. */
    showStatus?: boolean
    /** The list sits in a tab or a panel of fixed height: it scrolls in a `ScrollArea` that fills it. */
    scrollable?: boolean
    /** Address of the Events page filtered to what runs the rules; left out, View in Events is hidden. */
    eventsHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: RuleListLabels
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
    readonlyReason: '',
    eventsHref: undefined,
    showStatus: true,
    scrollable: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    edit: [event: MouseEvent, rule: RuleListRule]
    create: [event: MouseEvent, phase?: RuleListPhase]
    retry: [event: MouseEvent]
    save: [event: MouseEvent, rules: RuleListRule[]]
  }>()

  const subjectLabels = computed<RuleListLabels>(() =>
    props.subject === 'firewall' ? { ...FIREWALL_RULE_LIST_COPY, ...props.labels } : props.labels
  )
  const copy = computed<RuleListCopy>(() => ({ ...RULE_LIST_COPY, ...subjectLabels.value }))

  const headingMenu = computed(() => [
    {
      value: 'events',
      label: copy.value.viewInEvents,
      icon: 'az az-real-time-events',
      href: props.eventsHref
    }
  ])
  const subjectName = computed(() => subjectNameOf(props.subject, copy.value))
  const PHASES = computed(() => phasesFor(props.subject, copy.value))

  const source = computed<RuleListRule[]>(() => props.rules ?? [])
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
    () =>
      props.readonly
        ? []
        : props.defaultEdits.map((edit) =>
            props.showStatus ? edit : { ...edit, active: undefined }
          ),
    copy,
    () => !props.readonly && !props.saving
  )

  const loading = computed(() => props.loading)
  const saving = computed(() => props.saving)
  const query = ref(emptyRuleFilter(props.defaultSearch))
  const { filterProperties, searching, clearFilters, matches } = useRuleListFilter(
    query,
    source,
    copy,
    () => props.showStatus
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
  const { announce } = useRuleListAnnouncement()
  const reorder = useRuleListReorder(
    draft,
    { searching, saving, readonly: computed(() => props.readonly) },
    listEl,
    announce,
    copy
  )
  const positioning = useRuleListPosition(draft, reorder)

  const narrow = useMediaQuery('(width < 48rem)')
  const columns = computed(() =>
    ruleColumns(narrow.value, copy.value, props.readonly, props.showStatus)
  )

  const setActive = (item: RuleListRule, value: boolean) => {
    if (!props.readonly && props.showStatus) item.active = value
  }

  const discard = () => {
    discardDraft()
    announce(copy.value.changesDiscarded)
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
      toast.success(copy.value.savedToast, {
        description: copy.value.savedToastDescription(subjectName.value)
      })
    }
  )
</script>

<template>
  <div
    data-block="view/view-rule-list"
    class="relative flex flex-1 flex-col"
    :class="scrollable && 'h-full min-h-0'"
  >
    <component
      :is="scrollable ? ScrollArea : 'div'"
      v-bind="scrollable ? { ariaLabel: copy.title, fade: true } : {}"
      class="layout-boundary flex flex-1 flex-col"
      :class="scrollable && 'min-h-0'"
    >
      <div class="layout-column flex min-h-full flex-1 flex-col">
        <PageHeader
          :title="copy.title"
          :description="pageDescription(subject, copy, readonly || !showStatus)"
          size="small"
        >
          <template
            v-if="readonly"
            #meta
          >
            <Tag
              :label="copy.readonlyTag"
              icon="az az-lock"
              severity="neutral"
              size="small"
            />
          </template>
          <template #actions>
            <Button
              :label="copy.documentation"
              :aria-label="copy.documentationAriaLabel"
              icon="az az-book"
              variant="outline"
              size="medium"
              href="https://example.com/docs/rules"
              target="_blank"
            />
            <div
              v-if="!readonly || eventsHref"
              class="flex min-w-0 items-center gap-(--spacing-sm)"
            >
              <Button
                class="min-w-0 flex-1"
                key="button-2"
                v-if="!readonly"
                :label="copy.addRule"
                icon="az az-plus"
                variant="outline"
                size="medium"
                :disabled="loading || loadFailed"
                @click="(event: MouseEvent) => emit('create', event)"
              />
              <DropdownMenu
                v-if="eventsHref"
                :items="headingMenu"
                side="bottom"
                align="end"
              >
                <DropdownMenu.Trigger>
                  <Tooltip :content="copy.pageActions">
                    <IconButton
                      icon="az az-ellipsis"
                      variant="outline"
                      size="medium"
                      :aria-label="copy.pageActions"
                    />
                  </Tooltip>
                </DropdownMenu.Trigger>
              </DropdownMenu>
            </div>
          </template>
        </PageHeader>

        <section
          ref="listEl"
          tabindex="-1"
          class="layout-section-start flex min-w-0 flex-1 flex-col gap-(--layout-group-gap) pb-(--layout-boundary-end) outline-none"
          :aria-label="copy.listAriaLabel"
        >
          <div class="flex min-w-0 items-start gap-(--layout-group-gap)">
            <div class="flex min-w-0 grow">
              <PropertyFilter
                v-model:query="query"
                :properties="filterProperties"
                :show-clear="false"
                :disabled="loading || loadFailed"
                :placeholder="copy.filterPlaceholder"
                :aria-label="copy.filterAriaLabel"
                class="w-full"
              />
            </div>
          </div>

          <Alert
            v-if="loadFailed"
            key="load-error"
            severity="danger"
            :label="error"
            :action-label="copy.retry"
            @action="(event: MouseEvent) => emit('retry', event)"
          />
          <Alert
            v-else-if="readonly"
            key="readonly"
            severity="info"
            icon="az az-lock"
            :label="readonlyReason || copy.readonlyNotice"
          />
          <Alert
            v-else-if="searching"
            key="searching"
            severity="info"
            :label="copy.searchingNotice"
          />

          <RulePhasesCard
            v-if="!loadFailed"
            v-model:open="openPhases"
            :groups="groups"
            :subject="subject"
            :columns="columns"
            :loading="loading"
            :saving="saving"
            :narrow="narrow"
            :searching="searching"
            :empty="noRules"
            :readonly="readonly"
            :reorder="reorder"
            :positioning="positioning"
            :labels="subjectLabels"
            @edit="(event, rule) => emit('edit', event, rule)"
            @create="(event, phase) => emit('create', event, phase)"
            @set-active="setActive"
            @clear-filters="clearFilters"
          />
        </section>
      </div>
    </component>

    <Transition
      enter-active-class="transition duration-moderate-02 ease-productive-entrance motion-reduce:transition-none"
      enter-from-class="translate-y-2 opacity-0"
      leave-active-class="transition duration-fast-02 ease-productive-exit motion-reduce:transition-none"
      leave-to-class="translate-y-2 opacity-0"
    >
      <RuleListSaveBar
        v-if="(dirty || saving) && !readonly"
        :change-count="changeCount"
        :saving="saving"
        :labels="subjectLabels"
        @discard="discard"
        @review="openReview"
        @shortcut="onSaveShortcut"
      />
    </Transition>

    <RuleListLeaveDialog :guard="leave" />
    <RuleReviewDialog
      v-model:open="reviewOpen"
      :changes="changes"
      :subject="subject"
      :saving="saving"
      :save-failed="saveFailed"
      :save-error="saveError"
      :labels="subjectLabels"
      @save="save"
    />
  </div>
</template>
