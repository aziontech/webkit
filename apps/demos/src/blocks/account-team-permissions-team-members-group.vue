<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Combobox from '@aziontech/ui/combobox'
  import FieldError from '@aziontech/ui/field-error'
  import IconButton from '@aziontech/ui/icon-button'
  import Item from '@aziontech/ui/item'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import { computed, ref } from 'vue'

  import { focusById } from './account-team-permissions.team-form'
  import { TEAM_PERMISSIONS_COPY, type TeamPermissionsCopy } from './account-team-permissions.team-permissions-copy'
  import type { EditTeamUser } from './account-team-permissions-edit-team-page.vue'

  export interface TeamMembersGroupProps {
    /** The users of the account the Add member picker lists. */
    users: EditTeamUser[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<TeamPermissionsCopy>
  }

  const props = withDefaults(defineProps<TeamMembersGroupProps>(), { labels: () => ({}) })

  const members = defineModel<string[]>({ required: true })
  const error = defineModel<string>('error', { default: '' })

  const copy = computed<TeamPermissionsCopy>(() => ({ ...TEAM_PERMISSIONS_COPY, ...props.labels }))
  const userByEmail = (email: string) => props.users.find((user) => user.email === email)
  const nameOf = (email: string) => userByEmail(email)?.name ?? email
  const initials = (name: string): string =>
    name
      .split(' ')
      .map((part) => part[0])
      .join('')

  const candidate = ref('')
  const candidateOptions = computed(() =>
    props.users
      .filter((user) => !members.value.includes(user.email))
      .map((user) => ({ value: user.email, label: user.name, description: user.email }))
  )

  const addMember = () => {
    const user = userByEmail(candidate.value)
    if (!user) {
      error.value = candidate.value.trim() ? copy.value.memberNotFound : copy.value.memberRequired
      focusById('team-add-member')
      return
    }
    members.value = [...members.value, user.email]
    candidate.value = ''
    error.value = ''
  }

  const removeMember = (email: string) => {
    const index = members.value.indexOf(email)
    const remaining = members.value.filter((item) => item !== email)
    members.value = remaining
    const next = remaining[Math.min(index, remaining.length - 1)]
    focusById(next ? `team-member-remove-${next}` : 'team-add-member')
  }
</script>

<template>
  <SettingsGroup
    :label="copy.members"
    :hint="copy.membersHint(members.length)"
  >
    <Card :padded="false">
      <template #default>
        <Item.List :aria-label="copy.members">
          <SettingsRow
            :title="copy.addMember"
            :description="copy.memberHint"
            variant="stacked"
          >
            <div class="flex w-full flex-col gap-(--spacing-xs)">
              <div class="flex flex-wrap items-start gap-(--spacing-xs)">
                <div class="min-w-0 grow basis-(--container-3xs)">
                  <Combobox
                    id="team-add-member"
                    v-model="candidate"
                    :aria-label="copy.addMember"
                    :options="candidateOptions"
                    :allow-custom="false"
                    :invalid="!!error"
                    :aria-describedby="error ? 'team-add-member-error' : undefined"
                    :placeholder="copy.memberPlaceholder"
                    :empty-title="copy.memberEmpty"
                    @update:model-value="error = ''"
                  />
                </div>
                <Button
                  type="button"
                  :label="copy.add"
                  variant="outline"
                  size="medium"
                  icon="az az-plus"
                  @click="addMember"
                />
              </div>
              <FieldError
                v-if="error"
                id="team-add-member-error"
                >{{ error }}</FieldError
              >
            </div>
          </SettingsRow>
          <template v-if="members.length">
            <Item
              v-for="email in members"
              :key="email"
              size="small"
            >
              <Item.Media>
                <Avatar
                  :src="userByEmail(email)?.avatar"
                  :alt="nameOf(email)"
                  :label="initials(nameOf(email))"
                  size="small"
                  variant="square"
                />
              </Item.Media>
              <Item.Content>
                <Item.Title>
                  <span data-member-name>{{ nameOf(email) }}</span>
                </Item.Title>
                <Item.Description>{{ email }}</Item.Description>
              </Item.Content>
              <Item.Actions>
                <IconButton
                  :id="`team-member-remove-${email}`"
                  icon="az az-x"
                  variant="ghost"
                  size="small"
                  :aria-label="copy.removeMember(nameOf(email))"
                  @click="removeMember(email)"
                />
              </Item.Actions>
            </Item>
          </template>
          <Item
            v-else
            size="small"
          >
            <Item.Content>
              <Item.Description>{{ copy.noMembers }}</Item.Description>
            </Item.Content>
          </Item>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
