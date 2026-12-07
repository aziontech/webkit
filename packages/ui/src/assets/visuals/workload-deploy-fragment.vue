<script setup lang="ts">
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupElevator from '../../components/content/console-mockup/parts/mockup-elevator.vue'
  import MockupFragment from '../../components/content/console-mockup/parts/mockup-fragment.vue'
  import Item from '../../components/content/item/index'
  import Spinner from '../../components/feedback/spinner/spinner.vue'

  defineOptions({ name: 'WorkloadDeployFragment' })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; the elevator runs only while it is. */
    hovered?: boolean
  }

  withDefaults(defineProps<Props>(), { active: true, hover: false })

  const EVENTS = [
    { icon: 'az az-settings', label: 'Build started', note: 'vue preset' },
    { icon: 'az az-box', label: 'Bundle produced', note: '1.4 MB' },
    { icon: 'az az-cloud-upload', label: 'Assets uploaded', note: '214 objects' },
    { icon: 'az az-functions', label: 'Functions bundled', note: '2 functions' },
    { icon: 'az az-globe', label: 'Propagating', note: '100+ locations' },
    { icon: 'az az-lock', label: 'Certificates verified', note: 'TLS 1.3' },
    { icon: 'az az-bolt', label: 'Cache warmed', note: 'storefront-prod' },
    { icon: 'az az-circle-check', label: 'Live everywhere', note: '18s total' }
  ]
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
              <span class="truncate">Deploying v42</span>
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
