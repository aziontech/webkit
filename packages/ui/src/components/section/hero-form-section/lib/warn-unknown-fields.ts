import { watchEffect } from 'vue'

import type { HeroFormSectionField } from '../hero-form-section.vue'

const FIELD_TYPES: string[] = ['text', 'email', 'select', 'phone', 'textarea']

export function warnUnknownFields(fields: () => HeroFormSectionField[]) {
  const dev = (import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV === true
  if (!dev) return
  watchEffect(() => {
    const unknown = fields().filter((field) => !FIELD_TYPES.includes(field.type))
    if (unknown.length === 0) return
    console.warn(
      `[azion-ui] <HeroFormSection>: ${unknown.map((field) => field.name).join(', ')} ` +
        `${unknown.length > 1 ? 'have' : 'has'} no known type and render${unknown.length > 1 ? '' : 's'} ` +
        `as a text field; set type to ${FIELD_TYPES.join(', ')} (not variant).`
    )
  })
}
