<script setup lang="ts">
  import { computed, inject, onBeforeUnmount, onScopeDispose, useAttrs, useId, watch } from 'vue'

  import { useAnnouncer } from '../../../composables/use-announcer'
  import { type MessageKey } from '../../../composables/use-locale'
  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import { FieldInjectionKey } from '../field/injection-key'
  import { DEFAULT_PASSWORD_REQUIREMENTS, type PasswordRequirementsRule } from './rules'

  defineOptions({
    name: 'PasswordRequirements',
    inheritAttrs: false
  })

  export interface PasswordRequirementsProps {
    /** Rules rendered as chips, one per entry. Defaults to the built-in rule set; an empty array renders only the caption. */
    requirements?: PasswordRequirementsRule[]
    /** Caption that opens the row and names the group for assistive tech. Empty uses the locale catalog (`Must contain:`). */
    title?: string
    /** Password every rule is evaluated against; pass the PasswordInput value. */
    value?: string
  }

  const props = withDefaults(defineProps<PasswordRequirementsProps>(), {
    requirements: () => DEFAULT_PASSWORD_REQUIREMENTS,
    title: '',
    value: ''
  })

  const attrs = useAttrs()
  const { t } = useTranslate({ passwordRequirements: en.passwordRequirements })
  const { announce } = useAnnouncer()
  const titleId = `password-requirements-${useId()}`
  const rulesId = `${titleId}-rules`
  const field = inject(FieldInjectionKey, null)
  if (field) onBeforeUnmount(field.register('description', rulesId))

  const testId = computed(
    () => (attrs['data-testid'] as string | undefined) ?? 'password-requirements'
  )

  const builtInRules: readonly PasswordRequirementsRule[] = DEFAULT_PASSWORD_REQUIREMENTS

  const evaluated = computed(() =>
    props.requirements.map((requirement: PasswordRequirementsRule) => {
      const met =
        typeof requirement.test === 'function'
          ? requirement.test(props.value)
          : (requirement.test.global
              ? new RegExp(requirement.test.source, requirement.test.flags.replace('g', ''))
              : requirement.test
            ).test(props.value)

      const builtIn = builtInRules.includes(requirement) && requirement.key
      const label = builtIn
        ? t(`passwordRequirements.${requirement.key}` as MessageKey)
        : requirement.label
      return { key: requirement.key || requirement.label, label, met }
    })
  )

  let progressTimer: ReturnType<typeof setTimeout> | undefined
  watch(
    () => props.value,
    () => {
      clearTimeout(progressTimer)
      progressTimer = setTimeout(() => {
        const met = evaluated.value.filter((requirement) => requirement.met).length
        announce(t('passwordRequirements.progress', { met, total: evaluated.value.length }))
      }, 1000)
    }
  )
  onScopeDispose(() => clearTimeout(progressTimer))

  const CHIP_CLASS =
    'inline-flex shrink-0 items-center justify-center min-h-5 p-(--spacing-2xs) rounded-(--shape-control) leading-none text-label-sm transition-colors duration-fast-02 ' +
    'ease-productive-entrance motion-reduce:transition-none bg-(--bg-surface-raised) text-(--text-muted) ring-1 ring-inset ring-(--border-default) ' +
    'data-[validated]:bg-(--success) data-[validated]:text-(--success-foreground) data-[validated]:ring-0'

  const CHIP_CHECK_TRACK_CLASS =
    'grid grid-cols-[0fr] transition-[grid-template-columns] duration-fast-02 ease-productive-entrance motion-reduce:transition-none ' +
    'data-[validated]:grid-cols-[1fr]'

  const CHIP_CHECK_CLASS =
    'az az-check flex h-3.5 w-3.5 shrink-0 -translate-x-1 rtl:translate-x-1 ' +
    'items-center justify-center opacity-0 transition-[translate,opacity] duration-fast-02 ease-productive-entrance ' +
    'motion-reduce:transition-none data-[validated]:translate-x-0 rtl:data-[validated]:translate-x-0 ' +
    'data-[validated]:opacity-100'
</script>

<template>
  <div
    data-slot="password-requirements"
    v-bind="$attrs"
    role="group"
    :aria-labelledby="titleId"
    :data-testid="testId"
    class="w-full"
  >
    <div
      :id="rulesId"
      class="flex w-full flex-wrap content-center items-center gap-(--spacing-xs)"
    >
      <span
        :id="titleId"
        :data-testid="`${testId}__title`"
        class="shrink-0 leading-none text-label-sm text-(--text-default)"
      >
        {{ title || t('passwordRequirements.title') }}
      </span>
      <span
        v-for="requirement in evaluated"
        :key="requirement.key"
        :data-validated="requirement.met || null"
        :data-testid="`${testId}__chip`"
        :class="CHIP_CLASS"
      >
        <span
          :data-validated="requirement.met || null"
          :class="CHIP_CHECK_TRACK_CLASS"
          aria-hidden="true"
        >
          <span class="min-w-0 overflow-hidden">
            <span class="flex pe-(--spacing-2xs)">
              <i
                :data-validated="requirement.met || null"
                :class="CHIP_CHECK_CLASS"
              />
            </span>
          </span>
        </span>
        {{ requirement.label
        }}<span
          class="sr-only"
          :data-testid="`${testId}__chip-state`"
          >,
          {{
            requirement.met ? t('passwordRequirements.met') : t('passwordRequirements.unmet')
          }}</span
        >
      </span>
    </div>
  </div>
</template>
