<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import EmptyState from '@aziontech/ui/empty-state'
  import Kbd from '@aziontech/ui/kbd'
  import PageTabs from '@aziontech/ui/page-tabs'
  import SaveBar from '@aziontech/ui/save-bar'
  import Skeleton from '@aziontech/ui/skeleton'
  import Tabs from '@aziontech/ui/tabs'
  import type { ThemePickerValue } from '@aziontech/ui/theme-picker'
  import { useEnterFrom } from '@aziontech/ui/use-enter-from'
  import { useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
  import {
    type ResourceErrorInput,
    resourceErrorKind,
    resourceErrorMessage
  } from '@aziontech/ui/utils/resource-error'
  import { computed, ref, watch } from 'vue'

  import { useProfileFocus } from './account-user-profile.use-profile-focus'
  import { useProfileForm } from './account-user-profile.use-profile-form'
  import { USER_PROFILE_COPY, type UserProfileCopy } from './account-user-profile.user-profile-copy'
  import type {
    UserProfileData,
    UserProfileNotificationSettings,
    UserProfilePasswordChange,
    UserProfilePreferences,
    UserProfileSavePayload,
    UserProfileSecurityForm,
    UserProfileSecurityPolicy,
    UserProfileTab,
    UserProfileYearActivity
  } from './account-user-profile.user-profile-model'
  import {
    blankProfile,
    initialNotifications,
    initialPreferences,
    initialSecurityPolicy,
    profileFieldErrors,
    USER_PROFILE_TABS
  } from './account-user-profile.user-profile-model'
  import ProfileAbout from './account-user-profile-profile-about.vue'
  import ProfileBioTab from './account-user-profile-profile-bio-tab.vue'
  import ProfileHeader from './account-user-profile-profile-header.vue'
  import ProfileNotificationsTab from './account-user-profile-profile-notifications-tab.vue'
  import ProfileOverview from './account-user-profile-profile-overview.vue'
  import ProfilePreferencesTab from './account-user-profile-profile-preferences-tab.vue'
  import ProfileSecurityTab from './account-user-profile-profile-security-tab.vue'

  /** The profile page's own copy; any key replaces the English default. */
  export type UserProfileLabels = Partial<UserProfileCopy>

  export interface UserProfileProps {
    /** Identity, contact and visibility data. Left out with no load and no error, the page shows its not-found state. */
    profile?: UserProfileData
    /** Every year of activity, newest first. Left out, the overview has no year. */
    years?: UserProfileYearActivity[]
    /** Security state and the organization's SSO, SCIM and multi-factor policy. Left out, a password account with multi-factor off. */
    securityPolicy?: UserProfileSecurityPolicy
    /** Notification routing, digests and alerts. Left out, every channel is off. */
    notifications?: UserProfileNotificationSettings
    /** Motion and keyboard shortcut preferences. Left out, shortcuts are on and motion is not reduced. */
    preferences?: UserProfilePreferences
    /** The profile is loading. */
    loading?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: UserProfileLabels
    /** Why the profile could not load, as a message or a `ResourceError`: 403 shows the permission state, 404 not found, others a danger Alert with Try again. */
    error?: ResourceErrorInput
    /** The request that turns multi-factor off is in flight: the dialog stays open and Turn off spins; when it ends with no `disableMfaError`, the dialog closes. */
    disablingMfa?: boolean
    /** Why turning multi-factor off was refused, shown in the dialog, which stays open for another try. */
    disableMfaError?: string
  }

  const props = withDefaults(defineProps<UserProfileProps>(), {
    profile: undefined,
    years: () => [],
    securityPolicy: () => initialSecurityPolicy,
    notifications: () => initialNotifications,
    preferences: () => initialPreferences,
    loading: false,
    error: '',
    disablingMfa: false,
    disableMfaError: '',
    labels: () => ({})
  })
  const user = computed(() => props.profile ?? blankProfile)
  const blocked = computed(
    () => !props.loading && (Boolean(props.error) || props.profile === undefined)
  )
  const errorKind = computed(() => (props.error ? resourceErrorKind(props.error) : 'not-found'))
  const errorMessage = computed(() => resourceErrorMessage(props.error))
  const errorState = computed(() =>
    errorKind.value === 'permission'
      ? {
          icon: 'az az-lock',
          title: copy.value.permissionTitle,
          description: copy.value.permissionDescription
        }
      : {
          icon: 'az az-search',
          title: copy.value.notFoundTitle,
          description: copy.value.notFoundDescription
        }
  )

  const emit = defineEmits<{
    save: [payload: UserProfileSavePayload]
    retry: [event: MouseEvent]
    'upload-avatar': [event: MouseEvent]
    'remove-avatar': [event: MouseEvent]
    'manage-tokens': [event: MouseEvent]
    'change-password': [event: MouseEvent, change: UserProfilePasswordChange]
    'mfa-change': [enabled: boolean]
    'view-watched': [event: MouseEvent]
  }>()

  const activeTab = defineModel<UserProfileTab>('activeTab', { default: 'overview' })
  const selectedYear = defineModel<number>('selectedYear')
  /** The console theme of this browser; applied on change, outside Save. */
  const theme = defineModel<ThemePickerValue>('theme', { default: 'system' })

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const { enterFrom } = useEnterFrom(USER_PROFILE_TABS, activeTab)

  const copy = computed<UserProfileCopy>(() => ({ ...USER_PROFILE_COPY, ...props.labels }))

  const securityForm = ref<UserProfileSecurityForm>({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  const saveTried = ref(false)
  const profileForm = ref<UserProfileData>({ ...user.value })
  const notificationForm = ref<UserProfileNotificationSettings>({ ...props.notifications })
  const preferencesForm = ref<UserProfilePreferences>({ ...props.preferences })
  const { dirty, snapshot, discard, guard } = useProfileForm(
    { profile: profileForm, notifications: notificationForm, preferences: preferencesForm },
    () => ({
      profile: user.value,
      notifications: props.notifications,
      preferences: props.preferences
    }),
    () => {
      saveTried.value = false
    }
  )
  const leaveDialog = guard.dialogProps
  const leaveLabels = guard.labels

  watch(
    () => props.years,
    (list) => {
      const newest = list[0]
      if (newest && !list.some((entry) => entry.year === selectedYear.value)) {
        selectedYear.value = newest.year
      }
    },
    { immediate: true }
  )

  const rootEl = ref<HTMLElement | null>(null)
  const fieldErrors = computed(() =>
    saveTried.value ? profileFieldErrors(profileForm.value, copy.value) : {}
  )

  const { panelLabel, onFocusin, onPanelEnter, focusInvalid } = useProfileFocus(
    rootEl,
    () => [activeTab.value, props.loading, props.error],
    dirty
  )

  async function save() {
    if (Object.keys(profileFieldErrors(profileForm.value, copy.value)).length) {
      saveTried.value = true
      activeTab.value = 'profile'
      await focusInvalid()
      return
    }
    saveTried.value = false
    emit('save', snapshot())
  }
</script>

<template>
  <div
    data-block="account/account-user-profile"
    ref="rootEl"
    class="flex min-h-0 min-w-0 flex-1 flex-col"
    @focusin="onFocusin"
  >
    <div
      v-if="blocked"
      class="layout-column layout-boundary flex min-w-0 flex-col"
    >
      <Alert
        v-if="errorKind === 'generic'"
        severity="danger"
        :title="copy.loadErrorTitle"
        :label="errorMessage"
        :action-label="copy.retry"
        @action="emit('retry', $event)"
      />
      <Card
        key="blocked"
        v-else
        :padded="false"
        data-testid="account-user-profile__blocked"
        :data-type="errorKind"
      >
        <EmptyState
          size="medium"
          :icon="errorState.icon"
          :title="errorState.title"
          :description="errorState.description"
        />
      </Card>
    </div>
    <template v-else>
      <div
        class="layout-column layout-boundary min-w-0 pt-(--layout-section-gap) pb-(--spacing-md)"
      >
        <ProfileHeader
          :labels="labels"
          :profile="user"
          :loading="loading"
        />
      </div>
      <div class="sticky top-0 z-10 bg-(--bg-canvas)">
        <PageTabs
          v-model="activeTab"
          column="data"
        >
          <Tabs.Trigger
            value="overview"
            :label="copy.tabOverview"
          />
          <Tabs.Trigger
            value="profile"
            :label="copy.tabProfile"
          />
          <Tabs.Trigger
            value="security"
            :label="copy.tabSecurity"
          />
          <Tabs.Trigger
            value="notifications"
            :label="copy.tabNotifications"
          />
          <Tabs.Trigger
            value="preferences"
            :label="copy.tabPreferences"
          />
        </PageTabs>
      </div>
      <Transition
        mode="out-in"
        enter-active-class="
          data-[enter-from=end]:animate-content-enter-from-end
          data-[enter-from=start]:animate-content-enter-from-start
          not-data-[enter-from]:animate-content-enter motion-reduce:animate-none
        "
        @enter="onPanelEnter"
      >
        <div
          :key="activeTab"
          :data-enter-from="enterFrom ?? undefined"
          class="layout-column layout-boundary @container/profile min-w-0 flex-1 py-(--layout-section-gap)"
        >
          <div
            class="grid min-w-0 grid-cols-1 gap-(--layout-section-gap) @3xl/profile:grid-cols-[minmax(0,1fr)_var(--container-2xs)]"
          >
            <div
              role="tabpanel"
              :aria-labelledby="panelLabel"
              class="flex min-w-0 flex-col"
            >
              <Skeleton
                v-if="loading && activeTab !== 'overview'"
                width="100%"
                height="20rem"
              />
              <ProfileOverview
                :labels="labels"
                v-else-if="activeTab === 'overview'"
                v-model:selected-year="selectedYear"
                :years="years"
                :loading="loading"
              />
              <ProfileBioTab
                :labels="labels"
                v-else-if="activeTab === 'profile'"
                v-model:form="profileForm"
                :errors="fieldErrors"
                @upload-avatar="emit('upload-avatar', $event)"
                @remove-avatar="emit('remove-avatar', $event)"
              />
              <ProfileSecurityTab
                :labels="labels"
                v-else-if="activeTab === 'security'"
                v-model:form="securityForm"
                :policy="securityPolicy"
                :disabling-mfa="disablingMfa"
                :disable-mfa-error="disableMfaError"
                @manage-tokens="emit('manage-tokens', $event)"
                @change-password="(event, change) => emit('change-password', event, change)"
                @mfa-change="emit('mfa-change', $event)"
              />
              <ProfileNotificationsTab
                :labels="labels"
                v-else-if="activeTab === 'notifications'"
                v-model:form="notificationForm"
                :emails="user.alternateEmails"
                @view-watched="emit('view-watched', $event)"
              />
              <ProfilePreferencesTab
                :labels="labels"
                v-else
                v-model:form="preferencesForm"
                v-model:theme="theme"
              />
            </div>
            <aside
              :aria-label="copy.summaryLabel"
              class="min-w-0 @3xl/profile:sticky @3xl/profile:top-[calc(3.5rem+var(--spacing-md))] @3xl/profile:self-start"
            >
              <ProfileAbout
                :labels="labels"
                :profile="user"
                :policy="securityPolicy"
                :active-tab="activeTab"
                :loading="loading"
                @open-tab="(_event, tab) => (activeTab = tab)"
              />
            </aside>
          </div>
        </div>
      </Transition>
    </template>
    <Transition
      enter-active-class="transition duration-moderate-02 ease-productive-entrance motion-reduce:transition-none"
      enter-from-class="translate-y-2 opacity-0"
      leave-active-class="transition duration-fast-02 ease-productive-exit motion-reduce:transition-none"
      leave-to-class="translate-y-2 opacity-0"
    >
      <SaveBar
        v-if="dirty"
        :shortcut="preferencesForm.keyboardShortcuts ? 'meta+s' : ''"
        @save="save"
      >
        {{ copy.unsavedChanges }}
        <template #actions>
          <Button
            type="button"
            :label="copy.discard"
            variant="outline"
            size="medium"
            @click="discard"
          />
          <Button
            type="button"
            variant="primary"
            size="medium"
            :aria-keyshortcuts="
              preferencesForm.keyboardShortcuts && shortcutsEnabled ? 'Meta+S Control+S' : undefined
            "
            @click="save"
          >
            {{ copy.save }}
            <span
              v-if="preferencesForm.keyboardShortcuts && shortcutsEnabled"
              class="inline-flex pointer-coarse:hidden"
            >
              <Kbd
                meta
                size="small"
                aria-hidden="true"
                >S</Kbd
              >
            </span>
          </Button>
        </template>
      </SaveBar>
    </Transition>
    <ConfirmDialog v-bind="leaveDialog">
      <template #actions>
        <Button
          :label="leaveLabels.keepEditing"
          variant="ghost"
          size="medium"
          data-autofocus
          @click="guard.keepEditing"
        />
        <Button
          :label="leaveLabels.discard"
          variant="danger"
          size="medium"
          @click="guard.discardAndLeave"
        />
      </template>
    </ConfirmDialog>
  </div>
</template>
