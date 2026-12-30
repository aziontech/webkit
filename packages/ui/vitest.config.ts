import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { playwright } from '@vitest/browser-playwright'
import { configDefaults, defineConfig } from 'vitest/config'

import { ariaSnapshot } from './src/test/aria-snapshot'
import { keepConsoleLog } from './src/test/console-noise'
import { DurationSequencer } from './src/test/duration-sequencer'
import { emulateMedia } from './src/test/emulate-media'
import { emulateTouch, touchPoint } from './src/test/emulate-touch'
import { freePort } from './src/test/free-port'
import { holdRequests, releaseRequests } from './src/test/hold-requests'
import { LOAD_SENSITIVE_SUITES } from './src/test/load-sensitive'
import { renderOnServer } from './src/test/server-render'
import { StallWatchdog } from './src/test/stall-watchdog'
import { styleTraceStart, styleTraceStop } from './src/test/style-metrics'

const EXPORTS: Record<string, string | { default: string }> = JSON.parse(
  readFileSync(new URL('./package.json', import.meta.url), 'utf8')
).exports
const selfExports = {
  name: 'azion-ui-self-exports',
  enforce: 'pre' as const,
  resolveId(id: string) {
    if (!id.startsWith('@aziontech/ui/')) return null
    const entry = EXPORTS[`./${id.slice('@aziontech/ui/'.length)}`]
    const target = typeof entry === 'string' ? entry : entry?.default
    return target ? fileURLToPath(new URL(target, import.meta.url)) : null
  }
}

const MCP_VIEW = '@aziontech/ui-mcp/dist/generative-view.html?raw'
const mcpViewWithoutBuild = {
  name: 'azion-ui-mcp-view-without-build',
  enforce: 'pre' as const,
  resolveId(id: string) {
    const built = new URL('../ui-mcp/dist/generative-view.html', import.meta.url)
    return id === MCP_VIEW && !existsSync(built)
      ? fileURLToPath(new URL('./src/test/mcp-view-without-build.ts', import.meta.url))
      : null
  }
}

const browserPort = Number(process.env.VITEST_BROWSER_PORT) || (await freePort())

export default defineConfig({
  plugins: [
    selfExports,
    mcpViewWithoutBuild,
    vue({ template: { transformAssetUrls: { includeAbsolute: false } } }),
    tailwindcss()
  ],
  define: {
    'process.env.NODE_ENV': JSON.stringify('test')
  },
  server: { forwardConsole: false },
  optimizeDeps: {
    include: ['monaco-editor', 'monaco-editor/editor/standalone/common/themes.js', 'katex']
  },
  test: {
    include: ['src/**/*.test.{ts,js}', 'test/demos/**/*.test.ts'],
    exclude: process.env.VITEST_SKIP_LOAD_SENSITIVE
      ? [...configDefaults.exclude, ...LOAD_SENSITIVE_SUITES]
      : configDefaults.exclude,
    setupFiles: ['./src/test/setup.ts'],
    onConsoleLog: keepConsoleLog,
    retry: process.env.CI ? 2 : Number(process.env.VITEST_RETRY ?? 0),
    reporters: [
      'default',
      ...(process.env.GITHUB_ACTIONS === 'true' ? ['github-actions'] : []),
      new StallWatchdog({ minutes: Number(process.env.VITEST_STALL_MINUTES) || 5 })
    ],
    sequence: { sequencer: DurationSequencer },
    provide: {
      perfOnCi: Boolean(process.env.CI),
      phoneOnly: Boolean(process.env.CI) && !process.env.BROWSER
    },
    api: { host: '127.0.0.1', port: browserPort },
    browser: {
      enabled: true,
      provider: playwright({ contextOptions: { locale: 'en-US', timezoneId: 'UTC' } }),
      headless: true,
      instances: [{ browser: 'chromium' }],
      commands: {
        ariaSnapshot,
        emulateMedia,
        emulateTouch,
        holdRequests,
        releaseRequests,
        renderOnServer,
        styleTraceStart,
        styleTraceStop,
        touchPoint
      }
    },
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      reportsDirectory: './coverage',
      include: ['src/components/**/*.{vue,ts}'],
      exclude: [
        '**/*.test.{ts,js}',
        '**/*.figma.ts',
        '**/index.ts',
        '**/injection-key.ts',
        '**/presets/**',
        'src/test/**'
      ]
    }
  }
})
