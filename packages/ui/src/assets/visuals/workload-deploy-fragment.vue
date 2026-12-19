<script setup lang="ts">
  import { computed } from 'vue'

  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupElevator from '../../components/content/console-mockup/parts/mockup-elevator.vue'
  import MockupFragment from '../../components/content/console-mockup/parts/mockup-fragment.vue'
  import Item from '../../components/content/item/index'
  import Spinner from '../../components/feedback/spinner/spinner.vue'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'WorkloadDeployFragment' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; the elevator runs only while it is. */
    hovered?: boolean
  }

  withDefaults(defineProps<Props>(), { active: true, hover: false })

  const EVENTS = computed(() => [
    {
      icon: 'az az-settings',
      label: t('consoleMockup.buildStarted'),
      note: t('consoleMockup.presetName', { preset: 'vue' })
    },
    { icon: 'az az-box', label: t('consoleMockup.bundleProduced'), note: '1.4 MB' },
    {
      icon: 'az az-cloud-upload',
      label: t('consoleMockup.assetsUploaded'),
      note: t('consoleMockup.objectCount', { count: 214 })
    },
    {
      icon: 'az az-functions',
      label: t('consoleMockup.functionsBundled'),
      note: t('consoleMockup.functionCount', { count: 2 })
    },
    {
      icon: 'az az-globe',
      label: t('consoleMockup.propagating'),
      note: t('consoleMockup.locationCount', { count: 100 })
    },
    { icon: 'az az-lock', label: t('consoleMockup.certificatesVerified'), note: 'TLS 1.3' },
    { icon: 'az az-bolt', label: t('consoleMockup.cacheWarmed'), note: 'storefront-prod' },
    {
      icon: 'az az-circle-check',
      label: t('consoleMockup.liveEverywhere'),
      note: t('consoleMockup.durationTotal', { duration: '18s' })
    }
  ])
</script>

<template>
  <MockupFragment
    fade="none"
    :active="active"
    :width="480"
    :mobile-width="360"
  >
    <div class="flex h-full flex-col gap-(--spacing-sm) p-(--spacing-xs)">
      <ConsoleMockupShellItem :order="0">
        <Item
          variant="outline"
          size="small"
        >
          <Item.Media>
            <i
              class="az az-cloud-upload text-body-md leading-none text-(--text-muted)"
              aria-hidden="true"
            />
          </Item.Media>
          <Item.Content>
            <Item.Title>
              <span class="truncate">{{
                t('consoleMockup.deployingVersion', { version: 'v42' })
              }}</span>
            </Item.Title>
            <Item.Description class="truncate">storefront-prod</Item.Description>
          </Item.Content>
          <Item.Actions>
            <Spinner class="size-6 text-(--text-default)" />
          </Item.Actions>
        </Item>
      </ConsoleMockupShellItem>

      <ConsoleMockupShellItem
        :order="1"
        class="min-h-0 flex-1"
      >
        <MockupElevator
          :count="EVENTS.length"
          :active="hovered"
        >
          <template #default="{ index }">
            <Item
              variant="outline"
              size="small"
            >
              <Item.Media>
                <i
                  :class="EVENTS[index].icon"
                  class="text-body-sm leading-none text-(--text-muted)"
                  aria-hidden="true"
                />
              </Item.Media>
              <Item.Content>
                <Item.Title>
                  <span class="truncate">{{ EVENTS[index].label }}</span>
                </Item.Title>
              </Item.Content>
              <Item.Actions class="text-label-sm text-(--text-muted)">
                {{ EVENTS[index].note }}
              </Item.Actions>
            </Item>
          </template>
        </MockupElevator>
      </ConsoleMockupShellItem>
    </div>
  </MockupFragment>
</template>
