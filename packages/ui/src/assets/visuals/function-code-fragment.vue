<script setup lang="ts">
  import { computed, ref } from 'vue'

  import CodeBlock from '../../components/code/code-block/code-block.vue'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupFragment from '../../components/content/console-mockup/parts/mockup-fragment.vue'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'FunctionCodeFragment' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
  }

  withDefaults(defineProps<Props>(), { active: true })

  const CODE = `async function handleRequest(request, args) {
  const { pathname } = new URL(request.url)
  if (args.allow.includes(pathname)) {
    return fetch(request)
  }

  const token = request.headers.get(args.header)
  if (!token) {
    return new Response(args.message, {
      status: args.status
    })
  }
  return fetch(request)
}

addEventListener("fetch", (event) =>
  event.respondWith(
    handleRequest(event.request, event.args)
  )
)`

  const ARGS = `{
  "header": "authorization",
  "status": 401,
  "message": "Unauthorized",
  "allow": [
    "/",
    "/health",
    "/status",
    "/robots.txt",
    "/sitemap.xml",
    "/favicon.ico",
    "/assets/logo.svg",
    "/assets/app.css"
  ]
}`

  const FILES = computed(() => [
    {
      label: t('consoleMockup.code'),
      value: 'code',
      language: 'javascript',
      code: CODE,
      highlightedLine: 7
    },
    { label: t('consoleMockup.args'), value: 'args', language: 'javascript', code: ARGS }
  ])

  const tab = ref('code')

  const CODE_FRAME_CLASS =
    'overflow-hidden rounded-(--shape-control) [border:var(--illustration-rim-width,var(--border-width-2))_solid_transparent] ' +
    '[background-image:var(--illustration-rim-layers,linear-gradient(var(--illustration-fill,var(--bg-surface)),var(--illustration-fill,var(--bg-surface))),var(--illustration-rim,linear-gradient(135deg,var(--border-default)_0%,var(--border-default)_18%,transparent_45%,transparent_55%,var(--border-default)_82%,var(--border-default)_100%)),linear-gradient(var(--illustration-fill,var(--bg-surface)),var(--illustration-fill,var(--bg-surface))))] ' +
    '[background-origin:var(--illustration-rim-boxes,padding-box,border-box,border-box)] [background-clip:var(--illustration-rim-boxes,padding-box,border-box,border-box)]'
</script>

<template>
  <MockupFragment
    :active="active"
    interactive
    :width="500"
    :mobile-width="480"
  >
    <div class="h-full py-(--spacing-xs)">
      <ConsoleMockupShellItem :order="0">
        <div :class="CODE_FRAME_CLASS">
          <CodeBlock
            v-model="tab"
            :tabs="FILES"
            :bordered="false"
            show-line-numbers
            :copy-aria-label="t('consoleMockup.copyFunctionCode')"
          />
        </div>
      </ConsoleMockupShellItem>
    </div>
  </MockupFragment>
</template>
