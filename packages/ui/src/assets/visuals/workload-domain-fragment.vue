<script setup lang="ts">
  import { computed } from 'vue'

  import {
    SAMPLE_ISSUER,
    TLS_VERSION
  } from '../../components/content/console-mockup/lib/sample-values'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupElevator from '../../components/content/console-mockup/parts/mockup-elevator.vue'
  import MockupFragment from '../../components/content/console-mockup/parts/mockup-fragment.vue'
  import Item from '../../components/content/item/index'
  import Tag from '../../components/content/tag/tag.vue'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'WorkloadDomainFragment' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; the elevator runs only while it is. */
    hovered?: boolean
  }

  withDefaults(defineProps<Props>(), { active: true, hover: false })

  const ROWS = computed(() => [
    { domain: 'storefront.azion.app', certificate: t('consoleMockup.azionCertificate') },
    { domain: 'shop.example.com', certificate: SAMPLE_ISSUER },
    { domain: 'staging.shop.example.com', certificate: SAMPLE_ISSUER },
    { domain: 'api.example.com', certificate: SAMPLE_ISSUER },
    { domain: 'cdn.example.com', certificate: SAMPLE_ISSUER },
    { domain: 'checkout.example.com', certificate: SAMPLE_ISSUER },
    { domain: 'docs.example.com', certificate: SAMPLE_ISSUER },
    { domain: 'status.example.com', certificate: SAMPLE_ISSUER }
  ])
</script>

<template>
  <MockupFragment
    fade="none"
    :active="active"
    :width="480"
    :mobile-width="360"
  >
    <div class="flex h-full flex-col p-(--spacing-xs)">
      <ConsoleMockupShellItem
        :order="0"
        class="min-h-0 flex-1"
      >
        <MockupElevator
          :count="ROWS.length"
          :active="hovered"
        >
          <template #default="{ index }">
            <Item
              variant="outline"
              size="small"
            >
              <Item.Media>
                <i
                  class="az az-domains text-body-md leading-none text-(--text-muted)"
                  aria-hidden="true"
                />
              </Item.Media>
              <Item.Content>
                <Item.Title>
                  <span class="truncate">{{ ROWS[index].domain }}</span>
                </Item.Title>
              </Item.Content>
              <Item.Actions>
                <Tag
                  :label="ROWS[index].certificate"
                  severity="success"
                  size="small"
                />
                <Tag
                  :label="TLS_VERSION"
                  severity="neutral"
                  size="small"
                />
              </Item.Actions>
            </Item>
          </template>
        </MockupElevator>
      </ConsoleMockupShellItem>
    </div>
  </MockupFragment>
</template>
