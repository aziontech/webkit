<script setup lang="ts">
  import { h } from 'vue'

  const props = withDefaults(defineProps<{ html: string; tag?: string }>(), { tag: 'div' })

  const RawElement = () =>
    props.tag === 'span'
      ? h('span', { class: 'docs-html' }, [h('bdi', { innerHTML: props.html })])
      : h(props.tag, { class: 'docs-html', innerHTML: props.html })
</script>

<template>
  <RawElement />
</template>
