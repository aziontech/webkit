import { describe, it } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'

import AiChat from '../../blocks/ai/ai-chat/ai-chat.vue'
import { sampleLongThread } from '../../blocks/ai/ai-chat/sample'
import ChatMessageRoot from '../components/ai/chat-message/chat-message.vue'
import Conversation from '../components/ai/conversation/conversation.vue'
import ConversationHistory from '../components/ai/conversation-history/conversation-history.vue'
import StreamingResponse from '../components/ai/streaming-response/streaming-response.vue'
import CodeBlock from '../components/code/code-block/code-block.vue'
import LogViewer from '../components/code/log-viewer/log-viewer.vue'
import LogViewerContent from '../components/code/log-viewer/log-viewer-content.vue'
import LogViewerHeader from '../components/code/log-viewer/log-viewer-header.vue'
import Item from '../components/content/item/item.vue'
import ItemContent from '../components/content/item/item-content.vue'
import ItemList from '../components/content/item/item-list.vue'
import ItemTitle from '../components/content/item/item-title.vue'
import KeyValueList from '../components/content/key-value-list/key-value-list.vue'
import KeyValueListItem from '../components/content/key-value-list/key-value-list-item/key-value-list-item.vue'
import Timestamp from '../components/content/timestamp/timestamp.vue'
import DocLayout from '../components/docs/doc-layout/doc-layout.vue'
import DocMarkdown from '../components/docs/doc-markdown/doc-markdown.vue'
import ConfigProvider from '../components/layout/config-provider/config-provider.vue'
import type { AiChatMessage } from '../utils/ai-chat'
import { calibrateBudgets, type Case, check, measure } from './performance-harness'

calibrateBudgets()

function logViewerCase(): Case {
  const kinds = [
    { type: 'text' },
    { type: 'success' },
    { type: 'text', level: 'warn' },
    { type: 'text' }
  ] as const
  const lines = Array.from({ length: 10_000 }, (_, i) => ({
    id: String(i),
    time: '13:47:33',
    ...kinds[i % kinds.length],
    message: `Line ${i}: request handled in ${i % 97} ms`
  }))
  const search = ref('')
  return {
    mount: () => ({
      render: () =>
        h(
          LogViewer,
          {
            lines,
            search: search.value,
            'onUpdate:search': (v: string) => (search.value = v),
            style: 'height:640px'
          },
          { default: () => [h(LogViewerHeader), h(LogViewerContent)] }
        )
    }),
    update: () => {
      search.value = 'Line 99'
    }
  }
}

function logViewerTailCase(): Case {
  const make = (i: number) => ({
    id: String(i),
    time: '13:47:33',
    type: 'text' as const,
    message: `Line ${i}: request handled in ${i % 97} ms`
  })
  const lines = ref(Array.from({ length: 10_000 }, (_, i) => make(i)))
  const search = ref('handled')
  return {
    mount: () => ({
      render: () =>
        h(
          LogViewer,
          {
            lines: lines.value,
            search: search.value,
            'onUpdate:search': (v: string) => (search.value = v),
            style: 'height:640px'
          },
          { default: () => [h(LogViewerHeader), h(LogViewerContent)] }
        )
    }),
    update: async () => {
      for (let i = 0; i < 20; i++) {
        lines.value = [...lines.value, make(lines.value.length)]
        await nextTick()
      }
    }
  }
}

function codeBlockCase(): Case {
  const code = Array.from(
    { length: 5000 },
    (_, i) => `export const value${i} = await fetch('/api/${i}').then((r) => r.json()) // ${i}`
  ).join('\n')
  const active = ref('js')
  const tabs = [
    { label: 'JavaScript', value: 'js', language: 'javascript', code },
    {
      label: 'TypeScript',
      value: 'ts',
      language: 'typescript',
      code: code.replace(/const/g, 'let')
    }
  ]
  return {
    mount: () => ({
      render: () =>
        h(CodeBlock, {
          tabs,
          modelValue: active.value,
          'onUpdate:modelValue': (v: string | undefined) => (active.value = v ?? ''),
          showLineNumbers: true
        })
    }),
    update: () => {
      active.value = 'ts'
    }
  }
}

function codeBlockDiffCase(): Case {
  const before = Array.from(
    { length: 5000 },
    (_, i) => `export const value${i} = await fetch('/api/${i}').then((r) => r.json()) // ${i}`
  )
  const after = before.map((line, i) => (i % 25 === 0 ? line.replace('fetch', 'retry') : line))
  const view = ref<'split' | 'unified'>('split')
  const tabs = [
    {
      label: 'Release',
      value: 'release',
      language: 'javascript',
      code: after.join('\n'),
      original: before.join('\n')
    }
  ]
  return {
    mount: () => ({
      render: () => h(CodeBlock, { tabs, diffView: view.value, showLineNumbers: true })
    }),
    update: () => {
      view.value = 'unified'
    }
  }
}

function timestampCase(): Case {
  const start = Date.UTC(2026, 10, 14, 12)
  const values = Array.from({ length: 1000 }, (_, i) => (start - i * 61_000) * 1000)
  const zone = ref('UTC')
  return {
    mount: () => ({
      render: () =>
        h(ConfigProvider, { now: start, timeZone: zone.value }, () =>
          h(
            'ul',
            values.map((value, i) =>
              h('li', { key: i }, [h(Timestamp, { value, format: i % 2 ? 'relative' : 'local' })])
            )
          )
        )
    }),
    update: () => {
      zone.value = 'America/New_York'
    }
  }
}

function aiChatLongThreadCase(): Case {
  const messages = ref<AiChatMessage[]>([...sampleLongThread])
  const Host = defineComponent({
    setup: () => () =>
      h('div', { style: 'height:844px;width:390px;display:flex;flex-direction:column' }, [
        h(AiChat, { messages: messages.value })
      ])
  })
  return {
    mount: () => Host,
    update: () => {
      messages.value = [
        ...messages.value,
        {
          id: 'q-next',
          role: 'user',
          parts: [{ type: 'text', content: 'And the cache hit ratio?' }]
        },
        {
          id: 'a-next',
          role: 'assistant',
          parts: [{ type: 'text', content: 'It held at **92%** for the whole week.' }]
        }
      ]
    }
  }
}

function conversationHistoryCase(): Case {
  const base = Date.parse('2026-11-11T14:00:00')
  const items = Array.from({ length: 5000 }, (_, i) => ({
    id: `c${i}`,
    title: `Conversation ${i}`,
    updatedAt: base - i * 3_600_000
  }))
  const selected = ref<string | null>(null)
  return {
    mount: () =>
      defineComponent({
        setup: () => () =>
          h(ConversationHistory, {
            items,
            now: '2026-11-11T15:00:00',
            modelValue: selected.value,
            'onUpdate:modelValue': (value: string | null) => (selected.value = value)
          })
      }),
    update: () => {
      selected.value = 'c2500'
    }
  }
}

function conversationCase(): Case {
  const n = 500
  const last = ref('Streaming')
  const messages = Array.from({ length: n - 1 }, (_, i) => ({
    from: i % 2 ? 'assistant' : 'user',
    text: `Message ${i}: purge the cache of ${i} URLs and check the edge logs for errors.`
  }))
  const Host = defineComponent({
    setup: () => () =>
      h('div', { style: 'height:640px;display:flex;flex-direction:column' }, [
        h(Conversation, null, () => [
          ...messages.map((m, i) =>
            h(ChatMessageRoot, { key: i, from: m.from as 'user' | 'assistant' }, () =>
              m.from === 'user' ? m.text : h(StreamingResponse, { content: m.text })
            )
          ),
          h(ChatMessageRoot, { key: 'last' }, () =>
            h(StreamingResponse, { content: last.value, streaming: true })
          )
        ])
      ])
  })
  return {
    mount: () => Host,
    update: async () => {
      for (let i = 0; i < 20; i++) {
        last.value += ' token'
        await nextTick()
      }
    }
  }
}

function streamingResponseCase(): Case {
  const lines = Array.from({ length: 2000 }, (_, i) =>
    i % 50 === 0
      ? `\n### Section ${i / 50}\n`
      : i % 50 === 25
        ? '```js\nconst value = ' + i + '\n```'
        : `Line ${i} explains **cache keys** and \`ttl\` for the edge.`
  )
  const content = ref(lines.join('\n'))
  return {
    mount: () =>
      defineComponent({
        setup: () => () => h(StreamingResponse, { content: content.value, streaming: true })
      }),
    update: async () => {
      for (let i = 0; i < 20; i++) {
        content.value += ' more'
        await nextTick()
      }
    }
  }
}

function streamingFencesCase(): Case {
  const fence = (lang: string, n: number, name: string) =>
    [
      '```' + lang,
      ...Array.from(
        { length: n },
        (_, i) => `export const ${name}${i} = await fetch('https://api.example.com/${name}/${i}')`
      ),
      '```'
    ].join('\n')
  const prose = (n: number) =>
    Array.from(
      { length: n },
      (_, i) => `Step ${i} sets the **cache key** and the \`ttl\` of the edge route.`
    ).join('\n')
  const content = ref(
    [
      '### Configure the origin',
      prose(20),
      fence('ts', 400, 'origin'),
      prose(20),
      fence('js', 300, 'route'),
      prose(20),
      fence('ts', 500, 'rule'),
      'The rule above'
    ].join('\n\n')
  )
  return {
    mount: () =>
      defineComponent({
        setup: () => () => h(StreamingResponse, { content: content.value, streaming: true })
      }),
    update: async () => {
      for (let i = 0; i < 20; i++) {
        content.value += ' token'
        await nextTick()
      }
    }
  }
}

function docMarkdownCase(): Case {
  const page = (suffix: string) =>
    [
      '---',
      'title: Reference',
      '---',
      ...Array.from({ length: 5000 }, (_, i) =>
        i % 40 === 0
          ? `\n## Heading ${i / 40}${suffix}\n`
          : `Line ${i} of the reference with \`code\` and a [link](/docs/${i}).`
      )
    ].join('\n')
  const source = ref(page(''))
  return {
    mount: () => defineComponent({ setup: () => () => h(DocMarkdown, { source: source.value }) }),
    update: () => {
      source.value = page(' updated')
    }
  }
}

function docLayoutCase(): Case {
  const navigation = Array.from({ length: 20 }, (_, g) => ({
    label: `Group ${g}`,
    items: Array.from({ length: 50 }, (_, i) => ({
      id: `g${g}-i${i}`,
      label: `Page ${g}.${i}`,
      href: `/docs/${g}/${i}`
    }))
  }))
  const searchOpen = ref(false)
  return {
    mount: () =>
      defineComponent({
        setup: () => () =>
          h(
            DocLayout,
            {
              navigation,
              activeKey: 'g0-i0',
              searchOpen: searchOpen.value,
              'onUpdate:searchOpen': (value: boolean) => (searchOpen.value = value)
            },
            () => h('p', 'Article')
          )
      }),
    update: () => {
      searchOpen.value = true
    }
  }
}

function itemListCase(): Case {
  const rows = ref(Array.from({ length: 1000 }, (_, i) => `Resource ${i}`))
  return {
    mount: () =>
      defineComponent({
        setup: () => () =>
          h(ItemList, null, () =>
            rows.value.map((label) =>
              h(Item, { key: label }, () =>
                h(ItemContent, null, () => h(ItemTitle, null, () => label))
              )
            )
          )
      }),
    update: () => {
      rows.value = [...rows.value].reverse()
    }
  }
}

function keyValueListCase(): Case {
  const rows = ref(
    Array.from({ length: 1000 }, (_, i) => ({ label: `Key ${i}`, value: `Value ${i}` }))
  )
  return {
    mount: () =>
      defineComponent({
        setup: () => () =>
          h(KeyValueList, { 'aria-label': 'Details' }, () =>
            rows.value.map((row) =>
              h(KeyValueListItem, { key: row.label, label: row.label }, () => row.value)
            )
          )
      }),
    update: () => {
      rows.value = rows.value.map((row) => ({ ...row, value: `${row.value}!` }))
    }
  }
}

describe('runtime budgets (perf-budgets.json)', { timeout: 60_000 }, () => {
  it('LogViewer with 10k lines: mount and search', async () => {
    check('log-viewer-10k', await measure(logViewerCase))
  })
  it('LogViewer with 10k lines and a search: tail 20 appended lines', async () => {
    check('log-viewer-10k-tail', await measure(logViewerTailCase))
  })
  it('Timestamp with 1k values: mount and change the time zone', async () => {
    check('timestamp-1k', await measure(timestampCase))
  })
  it('CodeBlock with a 5k-line file: mount and switch tab', async () => {
    check('code-block-5k-lines', await measure(codeBlockCase))
  })
  it('CodeBlock with a 5k-line computed diff: mount split and switch to unified', async () => {
    check('code-block-diff-5k-lines', await measure(codeBlockDiffCase))
  })
  it('ConversationHistory with 5k items: mount and select', async () => {
    check('conversation-history-5k', await measure(conversationHistoryCase))
  })
  it('AI chat long thread on a phone: mount and add a turn', async () => {
    check('ai-chat-long-thread', await measure(aiChatLongThreadCase))
  })
  it('Conversation with 500 messages: mount and stream into the last one', async () => {
    check('conversation-500', await measure(conversationCase))
  })
  it('StreamingResponse streaming a 2k-line answer', async () => {
    check('streaming-response-2k-lines', await measure(streamingResponseCase))
  })
  it('StreamingResponse streaming 20 tokens after 1.2k lines of closed code fences', async () => {
    check('streaming-response-code-fences', await measure(streamingFencesCase))
  })
  it('DocMarkdown with a 5k-line page: mount and replace', async () => {
    check('doc-markdown-5k-lines', await measure(docMarkdownCase))
  })
  it('DocLayout with 1k navigation rows: mount and open search', async () => {
    check('doc-layout-1k', await measure(docLayoutCase))
  })
  it('Item.List with 1k items: mount and reorder', async () => {
    check('item-list-1k', await measure(itemListCase))
  })
  it('KeyValueList with 1k pairs: mount and update values', async () => {
    check('key-value-list-1k', await measure(keyValueListCase))
  })
})
