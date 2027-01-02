import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { expect, type Page } from '@playwright/test'

import { findOffScaleHeights } from './box-heights'
import { findDoubledLines } from './doubled-lines'
import { findShortEmptyStates } from './empty-fill'
import { findStrayEdges } from './left-edges'
import { findTightRegions } from './region-gaps'
import { findMixedRowOutlines } from './row-outlines'
import { findIdleScrollArrows } from './scroll-arrows'
import { findLowercaseTags } from './tag-case'
import { findTextOnLines } from './text-on-line'
import { findGraphicsOnTexture } from './texture-backdrop'
import { findMixedToolbarHeights } from './toolbar-heights'

type Assert = typeof expect

export async function expectOneHairline(page: Page, assert: Assert = expect) {
  await assert
    .poll(
      async () =>
        (await page.evaluate(findDoubledLines)).map(
          (line) =>
            `${line.orientation} at ${line.at}px (${line.overlap}px long, gap ${line.gap}px): ${line.first} | ${line.second}`
        ),
      {
        message:
          'two visible borders sit flush or 1px apart: the container draws the frame, the parts only the dividers',
        timeout: 10_000
      }
    )
    .toEqual([])
}

export async function expectRegionGap(page: Page, assert: Assert = expect) {
  const regions = await page.evaluate(findTightRegions)
  assert(
    regions.map(
      (region) =>
        `gap ${region.gap}px (min ${region.min}px) at ${region.at}px: ${region.above} | ${region.below}`
    ),
    'two page regions sit closer than the group gap: put them in a stack that carries --layout-section-gap or --layout-group-gap'
  ).toEqual([])
}

export async function expectAlignedStarts(page: Page, assert: Assert = expect) {
  await assert
    .poll(
      async () =>
        (await page.evaluate(findStrayEdges)).map(
          (stray) =>
            `${stray.box} starts at ${stray.edge}px, the content at ${stray.content}px (${stray.aligned})`
        ),
      {
        message:
          'a box starts a few pixels off the line the page content starts on: every visible box of a page column starts on the same line (contributing/rules/styling-page.md, One start line per page)',
        timeout: 10_000
      }
    )
    .toEqual([])
}

export async function expectTextOffLines(page: Page, assert: Assert = expect) {
  const findings = await page.evaluate(findTextOnLines)
  assert(
    findings.map(
      (finding) =>
        `gap ${finding.gap}px (min ${finding.min}px) at ${finding.at}px: ${finding.text} sits on the line ${finding.side} it, ${finding.line}`
    ),
    'text sits on a border or divider: give the text block padding on that side (at least --spacing-2xs, a card region uses --spacing-md)'
  ).toEqual([])
}

export async function expectHeightScale(page: Page, assert: Assert = expect) {
  await assert
    .poll(
      async () =>
        (await page.evaluate(findOffScaleHeights)).map(
          ({ type, box, height }) => `${type} ${box}: ${height}px`
        ),
      {
        message:
          'a control or a bar is off the height scale: a control is --height-control-* (28, 32 or 40px), a bar is bar-sm, bar-md, bar-lg or bar-xl (40, 48, 56 or 72px), its border included',
        timeout: 10_000
      }
    )
    .toEqual([])
}

export async function expectTagCase(page: Page, assert: Assert = expect) {
  await assert
    .poll(() => page.evaluate(findLowercaseTags), {
      message:
        'a tag label starts every word with a capital letter (Read-only, Last Used, Shared by 3 Services); a raw value belongs in code, not in a tag',
      timeout: 10_000
    })
    .toEqual([])
}

export async function expectOneHeight(page: Page, assert: Assert = expect) {
  await assert
    .poll(
      async () =>
        (await page.evaluate(findMixedToolbarHeights)).map(
          (pair) =>
            `${pair.toolbar}: ${pair.first} ${pair.firstHeight}px | ${pair.second} ${pair.secondHeight}px`
        ),
      {
        message:
          'controls side by side in one toolbar row have different heights: every control in a row takes the same size, its border included',
        timeout: 10_000
      }
    )
    .toEqual([])
}

export async function expectOneOutline(page: Page, assert: Assert = expect) {
  await assert
    .poll(
      async () =>
        (await page.evaluate(findMixedRowOutlines)).map(
          (pair) =>
            `${pair.row}: ${pair.first} (${pair.firstBorder}) | ${pair.second} (${pair.secondBorder}), ${pair.height}px, gap ${pair.gap}px`
        ),
      {
        message:
          'side-by-side outlined controls in one row draw two border colours: every button, field, select and card takes --border-default, and --border-muted only rules dividers',
        timeout: 10_000
      }
    )
    .toEqual([])
}

export async function expectNoIdleArrow(page: Page, assert: Assert = expect) {
  await assert
    .poll(
      async () =>
        (await page.evaluate(findIdleScrollArrows)).map(
          (found) => `${found.arrow} beside ${found.scroller}`
        ),
      {
        message:
          'a disabled arrow sits beside a strip it cannot scroll: show a scroll arrow only while there is more on its side (contributing/rules/component-states.md)',
        timeout: 10_000
      }
    )
    .toEqual([])
}

const EXAMPLES = resolve(dirname(fileURLToPath(import.meta.url)), '../../../packages/ui/examples')

const TEXTURED = /Texture|Backdrop|Section|SitePage|Hero\b|MediaSplit|MediaTabs|MediaScroll|_id/

const source = (dir: string, file: string) => {
  const vue = readFileSync(join(EXAMPLES, dir, file), 'utf8')
  const json = [...vue.matchAll(/from '\.\/([\w-]+\.json)'/g)].map((match) =>
    readFileSync(join(EXAMPLES, dir, match[1]), 'utf8')
  )
  return [vue, ...json].join('\n')
}

export const composesTexture = (dir: string, file: string) => TEXTURED.test(source(dir, file))

export async function expectNoGraphicOnTexture(page: Page, assert: Assert = expect) {
  const found = await page.evaluate(findGraphicsOnTexture, undefined)
  assert(
    found.map((hit) => `${hit.graphic} on ${hit.texture} (${hit.area}px²)`),
    'a chart, diagram, map or stat lies on a texture: a texture is a backdrop for text only (contributing/rules/styling-page.md)'
  ).toEqual([])
}

const CENTRED_ON_PURPOSE: Record<string, string> = {
  'account/account-users/only-owner': 'the list has a row; the nudge below it keeps its height',
  'detail/detail-domains-card/empty': 'a card placed inside a detail page, not a page of its own',
  'detail/detail-domains-card/error': 'a card placed inside a detail page, not a page of its own',
  'detail/detail-production-checklist/empty':
    'a card placed inside a project page, not a page of its own',
  'detail/detail-version/not-found': 'a whole-page state, centred in the page',
  'view/view-query-editor/no-tables': 'centred in the editor pane on purpose',
  'view/view-query-editor/tables-unavailable':
    'the no-tables state of the editor pane, centred in it on purpose',
  'view/view-query-editor/templates': 'the results pane of the editor, behind the templates drawer',
  'view/view-rule-list/no-match':
    'two phases stack their no-match tables inside Accordion panels that do not grow'
}

export const fillsEmptyState = (blockId: string, slug: string) =>
  !blockId.startsWith('page/') && !CENTRED_ON_PURPOSE[`${blockId}/${slug}`]

export async function expectFilledEmptyStates(page: Page, assert: Assert = expect) {
  const states = await page.evaluate(findShortEmptyStates)
  assert(
    states.map(
      (state) => `${state.state}: ${state.height}px tall, ${state.gap}px short of the page bottom`
    ),
    'an empty, no-match or error state stops short of the page bottom: give every wrapper from the page root down to its card flex-1 (skills/azion-ui-lists, An empty table fills the page)'
  ).toEqual([])
}
