export interface OptionSection<T> {
  group: string
  options: T[]
}

export function groupOptions<T extends { group?: string }>(
  options: readonly T[]
): OptionSection<T>[] {
  const sections: OptionSection<T>[] = []
  const byGroup = new Map<string, OptionSection<T>>()
  for (const option of options) {
    const group = option.group ?? ''
    const found = group ? byGroup.get(group) : undefined
    if (found) {
      found.options.push(option)
      continue
    }
    const section = { group, options: [option] }
    if (group) byGroup.set(group, section)
    sections.push(section)
  }
  return sections
}
