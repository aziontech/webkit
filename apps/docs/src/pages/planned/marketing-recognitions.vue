<script setup lang="ts">
  import { RECOGNITIONS } from '@aziontech/ui/assets/recognition-registry'
  import Link from '@aziontech/ui/link'

  import { usePageMessages } from '../../lib/i18n'

  const KIND_LABEL = { analyst: 'Analyst firm', review: 'Review site' } as const
  const TEXT_ONLY = 'Shown as text.'
  const FILE = 'file'

  const items = RECOGNITIONS.map((item) => ({
    ...item,
    light: item.logoLight || item.logo,
    kindLabel: KIND_LABEL[item.kind]
  }))

  const t = usePageMessages()
</script>

<template>
  <section
    class="flex flex-col gap-(--spacing-lg)"
    data-docs-recognitions
  >
    <p class="max-w-3xl text-body-md text-(--text-default)">
      {{ t.planned.templatesRecognitions.lead }}
    </p>
    <p class="text-body-sm text-(--text-muted)">{{ items.length }} recognitions</p>
    <ul class="grid grid-cols-1 gap-(--spacing-sm) sm:grid-cols-2 xl:grid-cols-3">
      <li
        v-for="item in items"
        :key="item.name"
        :data-recognition="item.name"
        class="flex flex-col overflow-hidden rounded-(--shape-control) border border-(--border-default)"
      >
        <div
          v-if="item.logo"
          class="grid grid-cols-2"
        >
          <div class="recognition-tile recognition-tile--light">
            <img
              :src="item.light"
              :alt="`${item.label} logo on a light surface`"
              loading="lazy"
            />
          </div>
          <div class="recognition-tile recognition-tile--dark">
            <img
              :src="item.logo"
              :alt="`${item.label} logo on a dark surface`"
              loading="lazy"
            />
          </div>
        </div>
        <p
          v-else
          class="recognition-tile text-body-sm text-(--text-muted)"
        >
          {{ TEXT_ONLY }}
        </p>
        <div class="flex flex-col gap-(--spacing-2xs) p-(--spacing-xs)">
          <span class="text-body-sm text-(--text-default)">{{ item.label }}</span>
          <span class="flex flex-wrap gap-x-(--spacing-xs) text-body-xs text-(--text-muted)">
            {{ item.kindLabel }} · <code>{{ item.name }}</code>
            <Link
              v-if="item.logo"
              inline
              :href="item.logo"
              >{{ FILE }}</Link
            >
          </span>
        </div>
      </li>
    </ul>
  </section>
</template>

<style scoped>
  .recognition-tile {
    display: flex;
    align-items: center;
    justify-content: center;
    block-size: 6rem;
    padding: 1rem;
  }

  .recognition-tile--light {
    /* stylelint-disable-next-line color-no-hex -- a fixed review ground, the same in both themes */
    background: #f5f5f5;
  }

  .recognition-tile--dark {
    /* stylelint-disable-next-line color-no-hex -- a fixed review ground, the same in both themes */
    background: #000;
  }

  .recognition-tile img {
    max-block-size: 100%;
    max-inline-size: 100%;
    object-fit: contain;
  }
</style>
