<script setup lang="ts">
  import CodeBlock from '@aziontech/ui/code-block'
  import DocProse from '@aziontech/ui/doc-prose'

  import { bodyLang } from '../lib/areas'
  import { settings } from '../lib/settings'
  import type { DocPart } from '../lib/types'
  import DoDont from './do-dont.vue'
  import DocHtml from './doc-html.vue'

  defineOptions({ name: 'MarkdownParts' })

  defineProps<{ parts: DocPart[] }>()
</script>

<template>
  <div class="flex flex-col gap-(--layout-group-gap)">
    <template
      v-for="(part, at) in parts"
      :key="at"
    >
      <DoDont
        v-if="'pair' in part"
        :type="part.pair.type"
        :level="part.pair.level"
        :do-id="part.pair.doId"
        :dont-id="part.pair.dontId"
        :do-html="part.pair.do"
        :dont-html="part.pair.dont"
        :body-lang="bodyLang(settings.locale)"
      />
      <CodeBlock
        v-else-if="'code' in part"
        :code="part.code.code"
        :language="part.code.lang"
        :title="part.code.file ?? ''"
        show-label
        data-docs-code
      />
      <DocProse
        v-else
        :lang="bodyLang(settings.locale)"
        class="[&_:is(p,ul,ol,blockquote,h2,h3,h4)]:max-w-[68ch]"
      >
        <DocHtml :html="part.html" />
      </DocProse>
    </template>
  </div>
</template>
