<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Input from '@aziontech/ui/input'
  import Kbd from '@aziontech/ui/kbd'
  import PageHeader from '@aziontech/ui/page-header'
  import SaveBar from '@aziontech/ui/save-bar'
  import Tag from '@aziontech/ui/tag'
  import { toast } from '@aziontech/ui/toast'
  import { useMediaQuery } from '@aziontech/ui/use-media-query'
  import { useShortcuts, useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
  import { computed, reactive, ref, watch } from 'vue'

  import {
    matchesSearch,
    pageDescription,
    phasesFor,
    ruleColumns,
    type RuleListDraft,
    subjectNameOf
  } from './view-rule-list.rule-list'
  import { RULE_LIST_COPY, type RuleListCopy } from './view-rule-list.rule-list-copy'
  import { sampleApplicationRules, sampleFirewallRules } from './view-rule-list.sample'
  import { useRuleListAnnouncement } from './view-rule-list.use-rule-list-announcement'
  import { useRuleListDraft } from './view-rule-list.use-rule-list-draft'
  import { useRuleListPosition } from './view-rule-list.use-rule-list-position'
  import { useRuleListReorder } from './view-rule-list.use-rule-list-reorder'
  import RulePhasesCard from './view-rule-list-rule-phases-card.vue'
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

  /** Copy that replaces the English defaults, key by key. */
  export type RuleListLabels = Partial<RuleListCopy>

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
    /** The rules belong to a version that cannot change: a Read-only tag and notice, no reorder, switch, edit or Add rule. */
    readonly?: boolean
    /** Why the rules cannot change, shown in the read-only notice. Empty uses a generic line. */
    readonlyReason?: string
    /** Whether the rules carry a status the user can switch; off drops the Status column, for an API with no active field. */
    showStatus?: boolean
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
    showStatus: true,
    labels: () => ({})
  })

  const emit = defineEmits<{
    edit: [event: MouseEvent, rule: RuleListRule]
    create: [event: MouseEvent, phase?: RuleListPhase]
    retry: [event: MouseEvent]
    save: [event: MouseEvent, rules: RuleListRule[]]
  }>()

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const copy = computed<RuleListCopy>(() => ({ ...RULE_LIST_COPY, ...props.labels }))
  const subjectName = computed(() => subjectNameOf(props.subject, copy.value))
  const PHASES = computed(() => phasesFor(props.subject, copy.value))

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
    discard: discardDraft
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
    copy
  )

  const loading = computed(() => props.loading)
  const saving = computed(() => props.saving)
  const search = ref(props.defaultSearch)
  const searchEl = ref<InstanceType<typeof Input> | null>(null)
  useShortcuts({
    keys: '/',
    label: () => copy.value.searchShortcut,
    element: () => (searchEl.value?.$el as HTMLElement | null | undefined) ?? null,
    when: () => !props.loading && !loadFailed.value,
    handler: () => searchEl.value?.focus()
  })
  const searching = computed(() => search.value.trim().length > 0)
  const matches = (item: RuleListRule) => matchesSearch(item, search.value)

  const openPhases = ref<string[]>(PHASES.value.map((item) => item.value))
  watch(search, () => {
    if (!searching.value) return
    const hits = PHASES.value
      .filter(({ value }) => draft[value].some(matches))
      .map(({ value }) => value)
    openPhases.value = [...new Set([...openPhases.value, ...hits])]
  })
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

  const listEl = ref<HTMLElement | null>(null)
  const { announce } = useRuleListAnnouncement()
  const reorder = useRuleListReorder(draft, searching, saving, listEl, announce, copy)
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
    if (!dirty.value || saving.value || reviewOpen.value) return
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
    class="layout-boundary"
  >
    <div class="layout-column flex min-h-full flex-col">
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
          <Button
            v-if="!readonly"
            :label="copy.addRule"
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
        :aria-label="copy.listAriaLabel"
      >
        <div class="flex min-w-0 flex-wrap items-center gap-(--spacing-sm)">
          <div class="min-w-36 grow basis-(--container-2xs)">
            <Input
              ref="searchEl"
              v-model="search"
              size="medium"
              :placeholder="copy.searchPlaceholder"
              :aria-keyshortcuts="shortcutsEnabled ? '/' : undefined"
              :aria-label="copy.searchAriaLabel"
              class="w-full"
              :disabled="loading || loadFailed"
            >
              <template #leading>
                <i
                  class="az az-search"
                  aria-hidden="true"
                />
              </template>
            </Input>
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
          :search="search"
          :searching="searching"
          :readonly="readonly"
          :reorder="reorder"
          :positioning="positioning"
          :labels="labels"
          @edit="(event, rule) => emit('edit', event, rule)"
          @create="(event, phase) => emit('create', event, phase)"
          @set-active="setActive"
          @clear-search="search = ''"
        />
      </section>

      <SaveBar
        v-if="dirty"
        shortcut="meta+s"
        @save="onSaveShortcut"
      >
        {{ copy.unsavedChanges(changeCount) }}
        <template #actions>
          <Button
            type="button"
            :label="copy.discard"
            variant="outline"
            size="medium"
            :disabled="saving"
            @click="discard"
          />
          <Button
            type="button"
            variant="primary"
            size="medium"
            :disabled="saving"
            @click="openReview"
            :aria-keyshortcuts="shortcutsEnabled ? 'Meta+S Control+S' : undefined"
          >
            {{ copy.reviewChanges }}
            <span
              v-if="shortcutsEnabled"
              class="pointer-coarse:hidden"
              aria-hidden="true"
              data-testid="shortcut-hint"
            >
              <Kbd
                meta
                size="small"
                >S</Kbd
              >
            </span>
          </Button>
        </template>
      </SaveBar>
    </div>

    <RuleReviewDialog
      v-model:open="reviewOpen"
      :changes="changes"
      :subject="subject"
      :saving="saving"
      :save-failed="saveFailed"
      :save-error="saveError"
      :labels="labels"
      @save="save"
    />
  </div>
</template>
