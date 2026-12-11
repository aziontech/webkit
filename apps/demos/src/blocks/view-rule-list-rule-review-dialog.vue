<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import DialogContent from '@aziontech/ui/dialog-content'
  import DialogDescription from '@aziontech/ui/dialog-description'
  import Dialog from '@aziontech/ui/dialog-root'
  import DialogTitle from '@aziontech/ui/dialog-title'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import { computed } from 'vue'

  import type { RuleListPhaseChanges } from './view-rule-list.rule-list'
  import { RULE_LIST_COPY, type RuleListCopy } from './view-rule-list.rule-list-copy'
  import type { RuleListSubject } from './view-rule-list.vue'

  export interface RuleReviewDialogProps {
    /** The changes per phase. */
    changes: RuleListPhaseChanges[]
    /** What runs the rules. */
    subject: RuleListSubject
    /** The save is in flight. */
    saving: boolean
    /** The last save failed. */
    saveFailed: boolean
    /** Why the save failed. */
    saveError: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<RuleListCopy>
  }

  const props = withDefaults(defineProps<RuleReviewDialogProps>(), { labels: () => ({}) })

  const emit = defineEmits<{
    save: [event: MouseEvent]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  const copy = computed<RuleListCopy>(() => ({ ...RULE_LIST_COPY, ...props.labels }))
</script>

<template>
  <Dialog
    v-model:open="open"
    :dismissible="!saving"
    :closable="!saving"
    size="medium"
  >
    <DialogContent>
      <PanelHeader class="w-full">
        <DialogTitle>{{ copy.reviewTitle }}</DialogTitle>
      </PanelHeader>
      <PanelBody>
        <div class="flex min-w-0 flex-col gap-(--spacing-lg)">
          <Alert
            v-if="saveFailed"
            severity="danger"
            :label="saveError"
          />
          <DialogDescription>
            {{
              subject === 'firewall'
                ? copy.reviewDescriptionFirewall
                : copy.reviewDescriptionApplication
            }}
          </DialogDescription>
          <section
            v-for="phase in changes"
            :key="phase.value"
            class="flex min-w-0 flex-col gap-(--spacing-xs)"
            :aria-labelledby="`rules-review-${phase.value}`"
          >
            <h3
              :id="`rules-review-${phase.value}`"
              class="m-0 text-label-sm text-(--text-muted)"
            >
              {{ copy.phaseTitle(phase.label) }}
            </h3>
            <ul class="m-0 flex list-none flex-col gap-(--spacing-2xs) p-0">
              <li
                v-for="line in phase.items"
                :key="line.key"
                class="text-body-sm text-(--text-muted)"
              >
                <span class="font-medium text-(--text-default)">{{ line.name }}</span>
                {{ line.text }}.
              </li>
            </ul>
          </section>
        </div>
      </PanelBody>
      <PanelFooter>
        <div class="flex w-full flex-col gap-(--spacing-sm) md:flex-row md:justify-end">
          <div class="w-full md:w-fit">
            <Button
              class="w-full"
              type="button"
              :label="copy.cancel"
              variant="outline"
              :disabled="saving"
              @click="open = false"
            />
          </div>
          <div class="w-full md:w-fit">
            <Button
              class="w-full"
              type="button"
              :label="saveFailed ? copy.saveAgain : copy.save"
              variant="primary"
              :loading="saving"
              @click="(event: MouseEvent) => emit('save', event)"
            />
          </div>
        </div>
      </PanelFooter>
    </DialogContent>
  </Dialog>
</template>
