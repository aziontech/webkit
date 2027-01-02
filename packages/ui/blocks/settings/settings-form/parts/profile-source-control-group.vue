<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import Tag from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import { FORM_COPY, type FormCopy } from '../form-copy'
  import type { ProfileSourceControl } from '../lib/profile-account'
  import { defaultSourceControls } from '../lib/source-controls-copy'

  const props = withDefaults(
    defineProps<{
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<FormCopy>
      /** The providers to list; left out, GitHub, GitLab and Bitbucket, none connected. */
      sourceControls?: ProfileSourceControl[]
    }>(),
    { labels: () => ({}), sourceControls: () => defaultSourceControls }
  )

  const copy = computed<FormCopy>(() => ({ ...FORM_COPY, ...props.labels }))

  const MEDIA_TILE_CLASS =
    'flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-(--shape-control) border-(length:--border-width-default) border-(--border-default) bg-(--bg-surface-raised)'
</script>

<template>
  <SettingsGroup
    :label="copy.sourceControl"
    :hint="copy.sourceControlHint"
    anchor="source-control"
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <Item
            v-for="provider in sourceControls"
            :key="provider.key"
            size="small"
          >
            <Item.Media>
              <span :class="MEDIA_TILE_CLASS">
                <i
                  :class="[provider.icon, 'text-body-lg text-(--text-default)']"
                  aria-hidden="true"
                />
              </span>
            </Item.Media>
            <Item.Content>
              <Item.Title>
                {{ provider.name }}
                <Tag
                  v-if="provider.tag"
                  :label="provider.tag"
                  severity="success"
                  size="small"
                />
              </Item.Title>
              <Item.Description>{{ provider.description }}</Item.Description>
            </Item.Content>
            <Item.Actions>
              <Button
                :label="provider.action"
                :aria-label="
                  provider.href.startsWith('http')
                    ? copy.providerActionNewTab(provider.action, provider.name)
                    : copy.providerAction(provider.action, provider.name)
                "
                variant="outline"
                size="medium"
                :icon="provider.href.startsWith('http') ? 'az az-external-link' : undefined"
                :href="provider.href"
                :target="provider.href.startsWith('http') ? '_blank' : undefined"
              />
            </Item.Actions>
          </Item>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
