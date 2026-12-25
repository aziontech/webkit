<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import { initials } from '../../../utils/initials'
  import Avatar from '../../content/avatar/avatar.vue'

  defineOptions({
    name: 'AppHeaderAccount',
    inheritAttrs: false
  })

  export interface AppHeaderAccountProps {
    /** Name of the signed-in account; the avatar draws the first letters of its first and last words as initials. */
    name?: string
    /** Photo URL of the account; replaces the initials. */
    src?: string
    /**
     * Accessible name of the account control. Empty uses the locale catalog (`Account menu`).
     * While the avatar draws initials, the name starts with them and the account name (`JD, Jane Doe, Account menu`).
     */
    ariaLabel?: string
  }

  const props = withDefaults(defineProps<AppHeaderAccountProps>(), {
    name: '',
    src: '',
    ariaLabel: ''
  })

  const emit = defineEmits<{
    click: [event: MouseEvent]
  }>()

  const attrs = useAttrs()
  const { t } = useTranslate({ appHeader: en.appHeader })

  const testId = computed(
    () => (attrs['data-testid'] as string | undefined) ?? 'app-header-account'
  )

  const accountLabel = computed(() => {
    const label = props.ariaLabel || t('appHeader.account')
    const name = props.name.trim()
    const short = initials(name)
    return props.src || !short ? label : [short, name, label].join(', ')
  })

  const ROOT_CLASS =
    'relative inline-flex rounded-(--shape-button) transition-opacity duration-fast-02 ease-productive-entrance ' +
    'hover:opacity-80 focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-(--bg-surface) ' +
    'motion-reduce:transition-none'
</script>

<template>
  <button
    data-slot="app-header-account"
    v-bind="$attrs"
    type="button"
    :aria-label="accountLabel"
    :data-testid="testId"
    :class="ROOT_CLASS"
    @click="(event: MouseEvent) => emit('click', event)"
  >
    <Avatar
      :src="src"
      :label="name"
      size="medium"
      variant="square"
    />
    <span
      aria-hidden="true"
      data-slot="touch-target"
      class="absolute hidden inset-[min(0rem,calc(50%-22px))] pointer-coarse:block"
    />
  </button>
</template>
