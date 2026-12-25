import { useLeaveGuard, type UseLeaveGuardReturn } from '@aziontech/ui/use-leave-guard'
import { computed, type ComputedRef, type Ref, watch } from 'vue'

import type {
  UserProfileData,
  UserProfileNotificationSettings,
  UserProfilePreferences,
  UserProfileSavePayload
} from './account-user-profile.user-profile-model'

/** The editable copies the page binds its fields to. */
export interface ProfileForms {
  /** The edited name, contact and bio fields. */
  profile: Ref<UserProfileData>
  /** The edited notification settings. */
  notifications: Ref<UserProfileNotificationSettings>
  /** The edited preferences. */
  preferences: Ref<UserProfilePreferences>
}

export interface UseProfileFormReturn {
  /** Any form differs from what is saved. */
  dirty: ComputedRef<boolean>
  /** What Save sends. */
  snapshot: () => UserProfileSavePayload
  /** Puts the saved values back. */
  discard: () => void
  /** The leave guard of the unsaved edits. */
  guard: UseLeaveGuardReturn<UserProfileSavePayload>
}

const same = (edited: object, saved: object) => JSON.stringify(edited) === JSON.stringify(saved)

const withoutAvatar = (profile: UserProfileData): UserProfileData => ({ ...profile, avatar: '' })

export function useProfileForm(
  forms: ProfileForms,
  saved: () => UserProfileSavePayload,
  onDiscard: () => void
): UseProfileFormReturn {
  const snapshot = () => ({
    profile: { ...forms.profile.value },
    notifications: { ...forms.notifications.value },
    preferences: { ...forms.preferences.value }
  })
  const dirty = computed(() => !same(snapshot(), saved()))

  const discard = () => {
    onDiscard()
    forms.profile.value = { ...saved().profile }
    forms.notifications.value = { ...saved().notifications }
    forms.preferences.value = { ...saved().preferences }
  }

  const guard = useLeaveGuard(
    () => ({ ...snapshot(), profile: withoutAvatar(forms.profile.value) }),
    { onDiscard: discard }
  )

  watch(
    () => saved().profile,
    (next, before) => {
      if (next.avatar !== before.avatar && same(withoutAvatar(next), withoutAvatar(before))) {
        forms.profile.value = { ...forms.profile.value, avatar: next.avatar }
        return
      }
      forms.profile.value = { ...next }
      guard.commit()
    }
  )
  watch(
    () => saved().notifications,
    (next) => {
      forms.notifications.value = { ...next }
      guard.commit()
    }
  )
  watch(
    () => saved().preferences,
    (next) => {
      forms.preferences.value = { ...next }
      guard.commit()
    }
  )

  return { dirty, snapshot, discard, guard }
}
