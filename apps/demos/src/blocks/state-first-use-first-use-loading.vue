<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import Skeleton from '@aziontech/ui/skeleton'
  import { computed } from 'vue'

  import { FIRST_USE_COPY, type FirstUseCopy } from './state-first-use.first-use-copy'
  import type { FirstUseMethod, FirstUsePromo } from './state-first-use.vue'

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
        <div class="flex flex-col items-center gap-(--spacing-xl) p-(--spacing-xl)">
          <Skeleton
            width="var(--size-10)"
            height="var(--size-10)"
          />
          <div class="flex w-full max-w-(--container-xl) flex-col items-center gap-(--spacing-xs)">
            <div
              class="flex h-lh w-full items-center justify-center text-heading-sm in-data-[type-set=console]:text-title-md"
            >
              <Skeleton
                width="var(--size-56)"
                height="var(--size-5)"
              />
            </div>
            <div class="flex w-full flex-col items-center text-body-sm">
              <div class="flex h-lh w-full items-center justify-center">
                <Skeleton
                  width="min(100%, var(--size-80))"
                  height="var(--size-3)"
                />
              </div>
              <div class="flex h-lh w-full items-center justify-center sm:hidden">
                <Skeleton
                  width="min(70%, var(--size-56))"
                  height="var(--size-3)"
                />
              </div>
            </div>
          </div>
          <div class="flex h-(--height-control-lg) items-center">
            <Skeleton
              width="var(--size-28)"
              height="var(--size-4)"
            />
          </div>
        </div>

        <div
          v-if="methods.length"
          class="border-t border-(--border-muted)"
        >
          <Item.List>
            <Item
              v-for="method in methods"
              :key="method.id"
            >
              <Item.Media>
                <Skeleton
                  width="var(--size-8)"
                  height="var(--size-8)"
                />
              </Item.Media>
              <Item.Content>
                <div class="flex flex-col text-body-sm">
                  <div class="flex h-lh items-center">
                    <Skeleton
                      width="var(--size-32)"
                      height="var(--size-3)"
                    />
                  </div>
                  <div class="flex h-lh items-center">
                    <Skeleton
                      width="min(100%, var(--size-64))"
                      height="var(--size-3)"
                    />
                  </div>
                  <div class="flex h-lh items-center sm:hidden">
                    <Skeleton
                      width="min(60%, var(--size-40))"
                      height="var(--size-3)"
                    />
                  </div>
                </div>
              </Item.Content>
              <div
                v-if="method.command && !method.action"
                class="flex basis-full justify-end md:max-w-(--container-3xs) md:flex-1 md:basis-auto"
              >
                <Item.Actions class="w-full">
                  <Skeleton height="var(--size-8)" />
                </Item.Actions>
              </div>
              <Item.Actions v-else>
                <Skeleton
                  width="var(--size-20)"
                  height="var(--size-8)"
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
        :key="promo.id"
        :padded="false"
        class="w-full"
      >
        <template #default>
          <Item class="h-full">
            <div class="flex w-full flex-col items-start gap-(--spacing-md)">
              <Skeleton
                width="var(--size-24)"
                height="var(--size-8)"
              />
              <div class="flex w-full flex-col gap-(--spacing-2xs)">
                <div class="flex h-lh items-center text-heading-2xs">
                  <Skeleton
                    width="var(--size-48)"
                    height="var(--size-4)"
                  />
                </div>
                <div class="flex flex-col text-body-sm">
                  <div class="flex h-lh items-center">
                    <Skeleton
                      width="min(100%, var(--size-96))"
                      height="var(--size-3)"
                    />
                  </div>
                  <div class="flex h-lh items-center @lg/card:hidden">
                    <Skeleton
                      width="min(60%, var(--size-40))"
                      height="var(--size-3)"
                    />
                  </div>
                </div>
              </div>
            </div>
          </Item>
        </template>
      </Card>
    </div>
  </div>
</template>
