<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Input from '@aziontech/ui/input'
  import Popover from '@aziontech/ui/popover'
  import Spinner from '@aziontech/ui/spinner'
  import { useAnnouncer } from '@aziontech/ui/use-announcer'
  import { computed, nextTick, onMounted, onScopeDispose, reactive, ref, watch } from 'vue'

  import { HOME_COPY, type HomeCopy } from './dashboard-home.home-copy'
  import type { HomeDashboardDomainAvailability } from './dashboard-home.vue'

  export interface HomeDomainCheckProps {
    /** Answer to the last check-domain event; shown once its name matches the field. */
    domainAvailability?: HomeDashboardDomainAvailability
    /** The check is in flight; the popover keeps Checking even when an older answer matches. */
    checking?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<HomeCopy>
  }

  const props = withDefaults(defineProps<HomeDomainCheckProps>(), {
    domainAvailability: undefined,
    checking: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    'check-domain': [event: Event, name: string]
    'register-domain': [event: MouseEvent, name: string]
  }>()

  const copy = computed<HomeCopy>(() => ({ ...HOME_COPY, ...props.labels }))

  const DOMAIN_SHAPE = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9-]+)*\.[a-z]{2,}$/i
  const CHECK_DEBOUNCE_MS = 900

  const domain = ref('')
  const check = reactive({ open: false, pending: false, name: '' })
  const verdict = computed(() => {
    const answer = props.domainAvailability
    return !check.pending && !props.checking && answer?.name === check.name ? answer : null
  })
  const verdictText = computed(() => {
    const answer = verdict.value
    if (!answer) return ''
    if (answer.error) return answer.error
    return answer.registered
      ? copy.value.domainTaken(check.name)
      : copy.value.domainAvailable(check.name)
  })
  const { announce, prepare } = useAnnouncer()
  const formEl = ref<HTMLFormElement | null>(null)
  const fieldWidth = ref(0)
  let checkTimer: ReturnType<typeof globalThis.setTimeout> | undefined

  let lastInput: Event = new Event('input')

  const measureField = (event: Event) => {
    lastInput = event
    const form = (event.target as Element | null)?.closest?.('form')
    if (form) fieldWidth.value = Math.round(form.offsetWidth)
  }

  const runCheck = () => {
    globalThis.clearTimeout(checkTimer)
    check.pending = false
    announce(copy.value.domainChecking(check.name))
    emit('check-domain', lastInput, check.name)
  }

  watch(domain, (value) => {
    globalThis.clearTimeout(checkTimer)
    const next = value.trim().toLowerCase()
    if (!DOMAIN_SHAPE.test(next)) {
      check.open = false
      check.pending = false
      return
    }
    check.open = true
    check.pending = true
    check.name = next
    checkTimer = globalThis.setTimeout(runCheck, CHECK_DEBOUNCE_MS)
  })

  watch(verdictText, announce)
  onMounted(prepare)

  onScopeDispose(() => globalThis.clearTimeout(checkTimer))

  const onCheckOpen = (value: boolean) => {
    if (!value) check.open = false
  }

  const reopen = () => {
    if (check.open || !check.name || domain.value.trim().toLowerCase() !== check.name) return false
    check.open = true
    announce(verdictText.value)
    return true
  }

  const focusField = () => formEl.value?.querySelector('input')?.focus({ preventScroll: true })

  const onFieldClick = async () => {
    if (!reopen()) return
    await nextTick()
    await nextTick()
    focusField()
  }

  const onSubmit = () => {
    reopen()
    if (check.open && (check.pending || verdict.value?.error)) runCheck()
  }

  const onRetry = () => {
    focusField()
    runCheck()
  }
</script>

<template>
  <Popover
    :open="check.open"
    side="bottom"
    align="start"
    :side-offset="8"
    class="w-full"
    @update:open="onCheckOpen"
  >
    <Popover.Trigger class="w-full">
      <form
        ref="formEl"
        class="w-full"
        @submit.prevent="onSubmit"
      >
        <Input
          v-model="domain"
          :placeholder="copy.domainPlaceholder"
          size="medium"
          :aria-label="copy.domainAriaLabel"
          @input="measureField"
          @click.stop="onFieldClick"
        />
      </form>
    </Popover.Trigger>

    <Popover.Content>
      <div
        class="overflow-hidden transition-all duration-moderate-01 ease-productive-entrance motion-reduce:transition-none"
        :style="fieldWidth ? { width: fieldWidth + 'px' } : {}"
      >
        <Transition
          mode="out-in"
          enter-active-class="animate-fade-in motion-reduce:animate-none"
          leave-active-class="animate-fade-out motion-reduce:animate-none"
        >
          <div
            v-if="!verdict"
            key="checking"
            class="flex items-center justify-center gap-(--spacing-xs) p-(--spacing-sm) text-center text-body-sm text-(--text-muted)"
          >
            <span class="flex size-4 shrink-0 text-(--text-muted)">
              <Spinner class="w-full" />
            </span>
            {{ copy.domainChecking(check.name) }}
          </div>

          <div
            v-else
            key="verdict"
            class="flex flex-col gap-(--spacing-sm) p-(--spacing-sm)"
          >
            <p class="text-body-sm text-(--text-default)">
              {{ verdictText }}
            </p>
            <Button
              v-if="verdict.error"
              key="retry"
              :label="copy.retry"
              variant="secondary"
              size="medium"
              class="w-full"
              @click="onRetry"
            />
            <Button
              v-else-if="!verdict.registered"
              key="register"
              :label="copy.register"
              variant="secondary"
              size="medium"
              class="w-full"
              @click="(event) => emit('register-domain', event, check.name)"
            />
          </div>
        </Transition>
      </div>
    </Popover.Content>
  </Popover>
</template>
