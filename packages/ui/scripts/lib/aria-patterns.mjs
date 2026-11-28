const APG = 'https://www.w3.org/WAI/ARIA/apg/patterns'

export const ARIA_PATTERNS = {
  accordion: { check: 'describeAccordionPattern', apg: `${APG}/accordion/` },
  alertdialog: { check: 'describeDialogPattern', apg: `${APG}/alertdialog/` },
  checkbox: { check: 'describeCheckboxPattern', apg: `${APG}/checkbox/` },
  combobox: { check: 'describeComboboxPattern', apg: `${APG}/combobox/` },
  dialog: { check: 'describeDialogPattern', apg: `${APG}/dialog-modal/` },
  disclosure: { check: 'describeDisclosurePattern', apg: `${APG}/disclosure/` },
  grid: { check: 'describeGridPattern', apg: `${APG}/grid/` },
  listbox: { check: 'describeListboxPattern', apg: `${APG}/listbox/` },
  'menu-button': { check: 'describeMenuPattern', apg: `${APG}/menu-button/` },
  'radio-group': { check: 'describeRadioGroupPattern', apg: `${APG}/radio/` },
  slider: { check: 'describeSliderPattern', apg: `${APG}/slider/` },
  spinbutton: { check: 'describeSpinbuttonPattern', apg: `${APG}/spinbutton/` },
  switch: { check: 'describeSwitchPattern', apg: `${APG}/switch/` },
  tabs: { check: 'describeTabsPattern', apg: `${APG}/tabs/` },
  toolbar: { check: 'describeToolbarPattern', apg: `${APG}/toolbar/` },
  tooltip: { check: 'describeTooltipPattern', apg: `${APG}/tooltip/` },
  tree: { check: 'describeTreePattern', apg: `${APG}/treeview/` }
}

const LINE = /^-\s+WAI-ARIA patterns?:\s*(.+)$/m

export function specAriaPatterns(body) {
  const match = LINE.exec(body ?? '')
  if (!match) return []
  return [...match[1].matchAll(/`([a-z-]+)`/g)].map((m) => m[1])
}

export function patternLine(ids) {
  const list = ids.map((id) => `\`${id}\``).join(', ')
  return `- WAI-ARIA patterns: ${list}. Each is checked by its shared pattern check (\`src/test/patterns\`) from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.`
}
