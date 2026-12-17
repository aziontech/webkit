import type { HeroFormSectionField, HeroFormSectionMessages } from '../hero-form-section.vue'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function fieldMessage(
  field: HeroFormSectionField,
  value: string,
  messages: HeroFormSectionMessages
): string {
  if (field.required && !value) return messages.missing
  if (field.type === 'email' && value && !EMAIL_PATTERN.test(value)) return messages.invalidEmail
  return ''
}
