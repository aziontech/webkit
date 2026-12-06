<script setup lang="ts">
  import ToggleGroup from '../../components/action/toggle-group/toggle-group.vue'
  import CodeBlock from '../../components/code/code-block/code-block.vue'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupFragment from '../../components/content/console-mockup/parts/mockup-fragment.vue'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'AiInferenceFunctionFragment' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; this fragment holds still either way. */
    hovered?: boolean
  }

  withDefaults(defineProps<Props>(), { active: true, hover: false })

  const CODE = `export default {
  async fetch(request) {
    const { prompt } = await request.json();

    const response = await Azion.AI.run(
      'Qwen/Qwen3-30B-A3B-Instruct-2507-FP8',
      { messages: [{ role: 'user', content: prompt }] }
    );

    return Response.json(response);
  }
};`

  const MODEL_LINE = 6

  const DOCUMENTS = [
    { label: 'Code', value: 'code' },
    { label: 'Arguments', value: 'arguments' }
  ]

  const FILES = [
    {
      label: 'Code',
      value: 'code',
      language: 'javascript',
      code: CODE,
      highlightedLine: MODEL_LINE
    }
  ]
</script>

<template>
  <MockupFragment
    class="[--console-mockup-fade-start:80%]"
    :active="active"
    :width="500"
    :mobile-width="480"
  >
    <div class="py-(--spacing-xs)">
      <div
        class="flex flex-col overflow-hidden rounded-(--shape-card) border border-(--border-default) bg-(--bg-surface)"
      >
        <ConsoleMockupShellItem :order="0">
          <div
            class="flex items-center gap-(--spacing-xs) border-b border-(--border-default) px-(--spacing-sm) py-(--spacing-xs)"
          >
            <ToggleGroup
              model-value="code"
              :options="DOCUMENTS"
              :aria-label="t('consoleMockup.editorDocument')"
            />
            <p class="min-w-0 truncate text-body-xs text-(--text-muted)">
              JavaScript, running on request
            </p>
          </div>
        </ConsoleMockupShellItem>

        <ConsoleMockupShellItem :order="1">
          <CodeBlock
            :tabs="FILES"
            :bordered="false"
            show-line-numbers
            :copy-aria-label="t('consoleMockup.copyFunctionCode')"
          />
        </ConsoleMockupShellItem>
      </div>
    </div>
  </MockupFragment>
</template>
