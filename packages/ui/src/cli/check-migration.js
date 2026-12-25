import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { rewriteImports } from './blocks/imports.js'
import { readManifest } from './blocks/manifest.js'
import { migrateSource, REVIEW_WARNING } from './migrate.js'
import { PACKAGE_NAME } from './source.js'

export const MIGRATION_MAJOR = 6

function migrationWarnings(source, migration) {
  return migrateSource(source, migration, { declaredMajor: MIGRATION_MAJOR }).warnings
}

export function migrationFindings(rel, source, migration, canonical, typed = false) {
  const { changes, warnings: all } = migrateSource(source, migration, {
    declaredMajor: MIGRATION_MAJOR
  })
  const reviewed = new Set(
    canonical == null
      ? []
      : migrationWarnings(canonical, migration).filter((w) => REVIEW_WARNING.test(w))
  )
  const warnings = all.filter((w) => !reviewed.has(w))
  return [
    ...(changes.length
      ? [
          {
            source: 'migration',
            severity: 'error',
            file: rel,
            message: `v5 names: ${changes.join('; ')} — run \`npx ${PACKAGE_NAME} migrate v6\`.`
          }
        ]
      : []),
    ...warnings
      .filter((w) => !/is not an export of v\d/.test(w))
      .filter((w) => !(typed && REVIEW_WARNING.test(w)))
      .map((w) => ({
        source: 'migration',
        severity:
          /^(PrimeIcons class|Azion icon)/.test(w) || REVIEW_WARNING.test(w) ? 'warn' : 'error',
        file: rel,
        message: `${REVIEW_WARNING.test(w) ? 'v5 value to review' : 'v5 API to replace by hand'}: ${w} (MIGRATION_V6.md).`
      }))
  ]
}

export function canonicalCopies(projectDir, ui) {
  const copies = new Map()
  let manifest
  try {
    manifest = readManifest(projectDir)
  } catch {
    return copies
  }
  for (const entry of Object.values(manifest.blocks)) {
    for (const file of entry.files || []) {
      const path = join(ui.root, file.source)
      if (existsSync(path)) {
        copies.set(file.path, rewriteImports(readFileSync(path, 'utf8'), file.imports))
      }
    }
  }
  return copies
}
