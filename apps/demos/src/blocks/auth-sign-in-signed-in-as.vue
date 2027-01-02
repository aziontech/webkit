<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Button from '@aziontech/ui/button'
  import Item from '@aziontech/ui/item'

  import type { SignInCopy } from './auth-sign-in.sign-in-copy'

  /** The account that is signed in. */
  export interface AuthAccount {
    /** The person's name. */
    name: string
    /** The initials the avatar shows. */
    initials: string
    /** The account's email address. */
    email: string
    /** The person's photo URL; empty shows the initials. */
    avatar?: string
  }

  export interface SignedInAsProps {
    /** The card copy in the app's language. */
    copy: SignInCopy
    /** The account that is signed in. */
    account: AuthAccount
    /** Switch account is not available, while an answer is in flight or after it. */
    disabled?: boolean
  }

  withDefaults(defineProps<SignedInAsProps>(), { disabled: false })
</script>

<template>
  <div class="@container/signed-in-as flex flex-col gap-(--spacing-xs)">
    <h2 class="text-label-md text-(--text-default)">{{ copy.signedInAs }}</h2>
    <Item
      variant="outline"
      size="small"
    >
      <Item.Media>
        <Avatar
          :src="account.avatar"
          :alt="account.name"
          :label="account.initials"
          size="medium"
        />
      </Item.Media>
      <Item.Content>
        <Item.Title class="max-w-full">
          <span
            class="min-w-0 truncate"
            :title="account.name"
            >{{ account.name }}</span
          >
        </Item.Title>
        <Item.Description>
          <span
            class="inline-block max-w-full truncate align-top"
            dir="ltr"
            :title="account.email"
            >{{ account.email }}</span
          >
        </Item.Description>
      </Item.Content>
      <div class="@max-sm/signed-in-as:basis-full">
        <Item.Actions>
          <Button
            :label="copy.switchAccount"
            variant="outline"
            size="small"
            href="/login?prompt=select_account"
            :disabled="disabled"
          />
        </Item.Actions>
      </div>
    </Item>
  </div>
</template>
