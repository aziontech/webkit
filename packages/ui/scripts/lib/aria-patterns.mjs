const APG = 'https://www.w3.org/WAI/ARIA/apg/patterns'

export const ARIA_PATTERNS = {
  accordion: { check: 'describeAccordionPattern', apg: `${APG}/accordion/` },
  alertdialog: { check: 'describeDialogPattern', apg: `${APG}/alertdialog/` },
  carousel: { check: 'describeCarouselPattern', apg: `${APG}/carousel/` },
  checkbox: { check: 'describeCheckboxPattern', apg: `${APG}/checkbox/` },
  combobox: { check: 'describeComboboxPattern', apg: `${APG}/combobox/` },
  dialog: { check: 'describeDialogPattern', apg: `${APG}/dialog-modal/` },
  disclosure: { check: 'describeDisclosurePattern', apg: `${APG}/disclosure/` },
  grid: { check: 'describeGridPattern', apg: `${APG}/grid/` },
  'hover-card': {
    check: 'describeHoverCardPattern',
    apg: 'https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html'
  },
  listbox: { check: 'describeListboxPattern', apg: `${APG}/listbox/` },
  'menu-button': { check: 'describeMenuPattern', apg: `${APG}/menu-button/` },
  menubar: { check: 'describeMenubarPattern', apg: `${APG}/menubar/` },
  pagination: {
    check: 'describePaginationPattern',
    apg: `${APG}/landmarks/examples/navigation.html`
  },
  popover: { check: 'describePopoverPattern', apg: `${APG}/dialog-modal/` },
  'radio-group': { check: 'describeRadioGroupPattern', apg: `${APG}/radio/` },
  slider: { check: 'describeSliderPattern', apg: `${APG}/slider/` },
  spinbutton: { check: 'describeSpinbuttonPattern', apg: `${APG}/spinbutton/` },
  switch: { check: 'describeSwitchPattern', apg: `${APG}/switch/` },
  tabs: { check: 'describeTabsPattern', apg: `${APG}/tabs/` },
  toolbar: { check: 'describeToolbarPattern', apg: `${APG}/toolbar/` },
  tooltip: { check: 'describeTooltipPattern', apg: `${APG}/tooltip/` },
  tree: { check: 'describeTreePattern', apg: `${APG}/treeview/` },
  treegrid: { check: 'describeTreegridPattern', apg: `${APG}/treegrid/` }
}

const LINE = /^-\s+WAI-ARIA patterns?:\s*(.+)$/m

export function specAriaPatterns(body) {
  const match = LINE.exec(body ?? '')
  if (!match) return []
  return [...match[1].matchAll(/`([a-z-]+)`/g)].map((m) => m[1])
}
