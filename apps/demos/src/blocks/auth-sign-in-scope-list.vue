<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'

  import { fillCopy, type SignInCopy } from './auth-sign-in.sign-in-copy'

  /** One permission the app asks for. */
  export interface AuthScope {
    /** The scope id. */
    id: string
    /** What the scope allows. */
    title: string
    /** The detail of what the scope allows. */
    description: string
  }

  export interface ScopeListProps {
    /** The card copy in the app's language. */
    copy: SignInCopy
    /** The id of the list heading. */
    headingId: string
    /** The name of the app that asks. */
    client: string
    /** The permissions the app asks for. */
    scopes: AuthScope[]
  }

  defineProps<ScopeListProps>()
</script>

<template>
  <div class="flex flex-col gap-(--spacing-xs)">
    <h2
      :id="headingId"
      class="text-label-md text-(--text-default)"
    >
      {{ fillCopy(copy.willBeAbleTo, { client }) }}
    </h2>
    <Card :padded="false">
      <Item.List :aria-labelledby="headingId">
        <Item
          v-for="scope in scopes"
          :key="scope.id"
          size="small"
          role="listitem"
        >
          <Item.Media>
            <i
              class="az az-circle-check text-body-sm text-(--success-mark)"
              aria-hidden="true"
            />
          </Item.Media>
          <Item.Content>
            <Item.Title>{{ scope.title }}</Item.Title>
            <Item.Description>{{ scope.description }}</Item.Description>
          </Item.Content>
        </Item>
      </Item.List>
    </Card>
  </div>
</template>
