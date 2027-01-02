<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import LanguageSelect from '@aziontech/ui/language-select'
  import PhoneInput from '@aziontech/ui/phone-input'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import Textarea from '@aziontech/ui/textarea'
  import { computed, useId } from 'vue'

  import { USER_PROFILE_COPY, type UserProfileCopy } from './account-user-profile.user-profile-copy'
  import {
    timezoneOptions,
    type UserProfileData,
    type UserProfileFieldErrors
  } from './account-user-profile.user-profile-model'
  import ProfileSelect from './account-user-profile-profile-select.vue'

  export interface ProfileBioTabProps {
    /** The error under each field that blocks a save. */
    errors: UserProfileFieldErrors
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<UserProfileCopy>
  }

  const props = withDefaults(defineProps<ProfileBioTabProps>(), { labels: () => ({}) })

  const form = defineModel<UserProfileData>('form', { required: true })

  const errorIds = {
    firstName: useId(),
    lastName: useId(),
    handle: useId(),
    email: useId()
  }

  const emit = defineEmits<{
    'upload-avatar': [event: MouseEvent]
    'remove-avatar': [event: MouseEvent]
  }>()

  const copy = computed<UserProfileCopy>(() => ({ ...USER_PROFILE_COPY, ...props.labels }))

  const initials = computed(() =>
    `${form.value.firstName.charAt(0)}${form.value.lastName.charAt(0)}`.toUpperCase()
  )
</script>

<template>
  <div class="flex flex-col">
    <SettingsGroup
      :label="copy.personalInformation"
      :hint="copy.personalInformationHint"
      anchor="personal-information"
    >
      <Card :padded="false">
        <Item.List>
          <SettingsRow
            :title="copy.profilePicture"
            :description="copy.profilePictureDescription"
            variant="compact"
            stackable
          >
            <div class="flex items-center gap-(--spacing-xs)">
              <Avatar
                :src="form.avatar"
                :label="initials"
                :alt="`${form.firstName} ${form.lastName}`"
              />
              <Button
                type="button"
                :label="copy.upload"
                variant="outline"
                size="small"
                @click="emit('upload-avatar', $event)"
              />
              <Button
                type="button"
                :label="copy.remove"
                variant="ghost"
                size="small"
                :disabled="!form.avatar"
                :disabled-reason="form.avatar ? '' : copy.removeUnavailable"
                @click="emit('remove-avatar', $event)"
              />
            </div>
          </SettingsRow>
          <SettingsRow :title="copy.firstName">
            <div class="flex w-full flex-col gap-(--spacing-2xs)">
              <Input
                v-model="form.firstName"
                :invalid="Boolean(errors.firstName)"
                :aria-describedby="errors.firstName ? errorIds.firstName : undefined"
                size="large"
                class="w-full"
                :aria-label="copy.firstName"
                autocomplete="off"
              />
              <FieldError
                v-if="errors.firstName"
                :id="errorIds.firstName"
                >{{ errors.firstName }}</FieldError
              >
            </div>
          </SettingsRow>
          <SettingsRow :title="copy.lastName">
            <div class="flex w-full flex-col gap-(--spacing-2xs)">
              <Input
                v-model="form.lastName"
                :invalid="Boolean(errors.lastName)"
                :aria-describedby="errors.lastName ? errorIds.lastName : undefined"
                size="large"
                class="w-full"
                :aria-label="copy.lastName"
                autocomplete="off"
              />
              <FieldError
                v-if="errors.lastName"
                :id="errorIds.lastName"
                >{{ errors.lastName }}</FieldError
              >
            </div>
          </SettingsRow>
          <SettingsRow
            :title="copy.handle"
            :description="copy.handleDescription"
          >
            <div class="flex w-full flex-col gap-(--spacing-2xs)">
              <Input
                v-model="form.handle"
                :invalid="Boolean(errors.handle)"
                :aria-describedby="errors.handle ? errorIds.handle : undefined"
                size="large"
                class="w-full"
                :aria-label="copy.handle"
              />
              <FieldError
                v-if="errors.handle"
                :id="errorIds.handle"
                >{{ errors.handle }}</FieldError
              >
            </div>
          </SettingsRow>
          <SettingsRow
            :title="copy.bio"
            :description="copy.bioDescription"
            variant="stacked"
          >
            <Textarea
              v-model="form.bio"
              class="w-full"
              :aria-label="copy.bio"
            />
          </SettingsRow>
          <SettingsRow
            :title="copy.timeZone"
            :description="copy.timeZoneDescription"
          >
            <ProfileSelect
              v-model="form.timezone"
              :options="timezoneOptions(copy)"
              :aria-label="copy.timeZone"
            />
          </SettingsRow>
          <SettingsRow
            :title="copy.showLocalTime"
            :description="copy.showLocalTimeDescription"
            variant="compact"
          >
            <Switch
              v-model="form.displayLocalTime"
              :aria-label="copy.showLocalTime"
            />
          </SettingsRow>
          <SettingsRow
            :title="copy.language"
            :description="copy.languageDescription"
          >
            <LanguageSelect
              v-model="form.language"
              size="large"
              class="w-full"
              :aria-label="copy.language"
            />
          </SettingsRow>
        </Item.List>
      </Card>
    </SettingsGroup>

    <SettingsGroup
      :label="copy.contact"
      :hint="copy.contactHint"
      anchor="contact"
    >
      <Card :padded="false">
        <Item.List>
          <SettingsRow
            :title="copy.email"
            :description="copy.emailDescription"
          >
            <div class="flex w-full flex-col gap-(--spacing-2xs)">
              <Input
                v-model="form.email"
                type="email"
                :invalid="Boolean(errors.email)"
                :aria-describedby="errors.email ? errorIds.email : undefined"
                size="large"
                class="w-full"
                :aria-label="copy.email"
                autocomplete="off"
              />
              <FieldError
                v-if="errors.email"
                :id="errorIds.email"
                >{{ errors.email }}</FieldError
              >
            </div>
          </SettingsRow>
          <SettingsRow
            :title="copy.phone"
            :description="copy.phoneDescription"
          >
            <PhoneInput
              v-model="form.phoneDigits"
              v-model:country="form.phoneCountry"
              size="large"
              :aria-label="copy.phone"
            />
          </SettingsRow>
          <SettingsRow
            :title="copy.websiteOrGithub"
            :description="copy.websiteOrGithubDescription"
          >
            <Input
              v-model="form.websiteUrl"
              inputmode="url"
              autocomplete="off"
              size="large"
              class="w-full"
              :aria-label="copy.websiteOrGithub"
            />
          </SettingsRow>
        </Item.List>
      </Card>
    </SettingsGroup>

    <SettingsGroup
      :label="copy.visibility"
      :hint="copy.visibilityHint"
      anchor="visibility"
    >
      <Card :padded="false">
        <Item.List>
          <SettingsRow
            :title="copy.privateProfile"
            :description="copy.privateProfileDescription"
            variant="compact"
          >
            <Switch
              v-model="form.privateProfile"
              :aria-label="copy.privateProfile"
            />
          </SettingsRow>
          <SettingsRow
            :title="copy.privateContributions"
            :description="copy.privateContributionsDescription"
            variant="compact"
          >
            <Switch
              v-model="form.includePrivateContributions"
              :aria-label="copy.privateContributions"
            />
          </SettingsRow>
        </Item.List>
      </Card>
    </SettingsGroup>
  </div>
</template>
