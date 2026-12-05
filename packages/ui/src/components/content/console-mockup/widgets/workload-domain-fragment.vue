<script setup lang="ts">
  import Item from '../../item/index'
  import Tag from '../../tag/tag.vue'
  import { TLS_VERSION } from '../lib/sample-values'
  import ConsoleMockupShellItem from '../parts/console-mockup-shell-item.vue'
  import MockupElevator from '../parts/mockup-elevator.vue'
  import MockupFragment from '../parts/mockup-fragment.vue'

  defineOptions({ name: 'WorkloadDomainFragment' })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; the elevator runs only while it is. */
    hovered?: boolean
  }

  withDefaults(defineProps<Props>(), { active: true, hover: false })

  const ROWS = [
    { domain: 'storefront.azion.app', certificate: 'Azion certificate' },
    { domain: 'shop.example.com', certificate: 'Let’s Encrypt' },
    { domain: 'staging.shop.example.com', certificate: 'Let’s Encrypt' },
    { domain: 'api.example.com', certificate: 'Let’s Encrypt' },
    { domain: 'cdn.example.com', certificate: 'Let’s Encrypt' },
    { domain: 'checkout.example.com', certificate: 'Let’s Encrypt' },
    { domain: 'docs.example.com', certificate: 'Let’s Encrypt' },
    { domain: 'status.example.com', certificate: 'Let’s Encrypt' }
  ]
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
