<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import Skeleton from '@aziontech/ui/skeleton'
  import { computed } from 'vue'

  import { FIRST_USE_COPY, type FirstUseCopy } from '../first-use-copy'
  import type { FirstUseMethod, FirstUsePromo } from '../state-first-use.vue'

  export interface FirstUseLoadingProps {
    /** One placeholder row per method. */
    methods: FirstUseMethod[]
    /** One placeholder card per promotion. */
    promos: FirstUsePromo[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<FirstUseCopy>
  }

  const props = withDefaults(defineProps<FirstUseLoadingProps>(), {
    labels: () => ({})
  })

  const copy = computed<FirstUseCopy>(() => ({ ...FIRST_USE_COPY, ...props.labels }))
</script>

<template>
  <div
    class="flex flex-col items-start gap-(--spacing-lg)"
    role="status"
    :aria-label="copy.loading"
    aria-busy="true"
  >
    <Card
      :padded="false"
      class="w-full"
    >
      <template #default>
        <div
          class="flex flex-col items-center gap-(--spacing-sm) px-(--spacing-md) py-(--spacing-xl)"
        >
          <Skeleton
            width="2.5rem"
            height="2.5rem"
          />
          <Skeleton
            width="14rem"
            height="1.25rem"
          />
          <Skeleton
            width="20rem"
            height="0.875rem"
          />
        </div>

        <div
          v-if="methods.length"
          class="border-t border-(--border-muted)"
        >
          <Item.List>
            <Item
              v-for="method in methods"
              :key="method"
            >
              <Item.Media>
                <Skeleton
                  width="2rem"
                  height="2rem"
                />
              </Item.Media>
              <Item.Content>
                <div class="flex flex-col gap-(--spacing-2xs)">
                  <Skeleton
                    width="8rem"
                    height="0.875rem"
                  />
                  <Skeleton
                    width="16rem"
                    height="0.75rem"
                  />
                </div>
              </Item.Content>
              <Item.Actions>
                <Skeleton
                  width="5rem"
                  height="2rem"
                />
              </Item.Actions>
            </Item>
          </Item.List>
        </div>
      </template>
    </Card>

    <div
      v-if="promos.length"
      class="grid w-full gap-(--spacing-lg) md:data-[columns=2]:grid-cols-2"
      :data-columns="promos.length"
    >
      <Card
        v-for="promo in promos"
        :key="promo"
        class="w-full"
      >
        <template #default>
          <div class="flex flex-col gap-(--spacing-md)">
            <Skeleton
              width="7rem"
              height="2rem"
            />
            <div class="flex flex-col gap-(--spacing-2xs)">
              <Skeleton
                width="12rem"
                height="1rem"
              />
              <Skeleton height="0.875rem" />
            </div>
          </div>
        </template>
      </Card>
    </div>
  </div>
</template>
