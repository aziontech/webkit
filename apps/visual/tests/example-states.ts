export type Interaction = 'hover' | 'focus' | 'open'

export type StateShot = {
  dir: string
  target: string
  states: Interaction[]
  example?: string
  nth?: number
  opens?: 'click' | 'right-click' | 'hover'
}

const BOTH: Interaction[] = ['hover', 'focus']
const ALL: Interaction[] = ['hover', 'focus', 'open']

const id = (testid: string) => `[data-testid="${testid}"]`

export const STATE_SHOTS: StateShot[] = [
  ...['default', 'secondary', 'outline', 'ghost', 'danger', 'link'].map((example) => ({
    dir: 'button',
    example,
    target: id('button'),
    states: BOTH
  })),
  ...['default', 'secondary', 'outline', 'ghost', 'danger'].map((example) => ({
    dir: 'icon-button',
    example,
    target: id('icon-button'),
    states: BOTH
  })),
  { dir: 'button-group', target: id('button-group__item'), nth: 1, states: BOTH },
  { dir: 'copy-button', target: id('icon-button'), states: BOTH },
  { dir: 'copy-prompt-button', target: id('copy-prompt-button'), states: BOTH },
  { dir: 'highlight-button', target: id('highlight-button'), states: BOTH },
  { dir: 'resource-actions', target: id('resource-actions__trigger'), states: ALL },
  { dir: 'search-trigger', target: id('search-trigger'), states: BOTH },
  { dir: 'split-button', target: id('split-button__more'), states: ALL },
  { dir: 'toggle-group', target: id('toggle-group__option'), nth: 1, states: BOTH },

  { dir: 'attribute-editor', target: id('attribute-editor__remove'), states: BOTH },
  { dir: 'checkbox', target: id('checkbox__input'), states: BOTH },
  { dir: 'chip', example: 'clickable', target: 'button', states: BOTH },
  { dir: 'chip', example: 'removable', target: 'button', states: BOTH },
  { dir: 'color-swatch-picker', target: id('color-swatch-picker__control'), nth: 1, states: BOTH },
  { dir: 'combobox', target: id('combobox__input'), states: ALL },
  { dir: 'date-picker', target: id('date-picker__trigger'), states: ALL },
  { dir: 'date-range-picker', target: id('date-range-picker__trigger'), states: ALL },
  { dir: 'file-dropzone', target: id('button'), states: BOTH },
  { dir: 'file-token-group', target: id('file-token-group__remove'), states: BOTH },
  { dir: 'hint', target: id('hint__trigger'), states: ALL },
  { dir: 'input', target: id('input'), states: BOTH },
  { dir: 'input-group', target: id('input-group-input'), states: BOTH },
  { dir: 'language-select', target: id('language-select__trigger'), states: ALL },
  { dir: 'markdown-editor', target: id('markdown-editor__field'), states: BOTH },
  { dir: 'multi-select', target: id('multi-select-trigger'), states: ALL },
  { dir: 'number-input', target: id('number-input'), states: BOTH },
  { dir: 'otp-input', target: id('otp-input__input'), states: ['focus'] },
  { dir: 'password-input', target: id('password-input'), states: BOTH },
  { dir: 'phone-input', target: id('select-trigger'), states: ALL },
  { dir: 'radio-group', target: id('radio-group-item__control'), nth: 1, states: BOTH },
  { dir: 'rating', target: id('rating__control'), nth: 2, states: BOTH },
  { dir: 'select', target: id('select-trigger'), states: ALL },
  { dir: 'slider', target: id('slider__input'), states: BOTH },
  { dir: 'switch', target: id('switch'), states: BOTH },
  { dir: 'tag-editor', target: id('tag-editor__key__input'), states: BOTH },
  { dir: 'textarea', target: id('textarea'), states: BOTH },
  { dir: 'theme-picker', target: id('theme-picker__control'), nth: 1, states: BOTH },
  { dir: 'theme-switcher', target: id('dropdown-menu-trigger'), states: ALL },

  { dir: 'breadcrumb', target: id('breadcrumb__item-0'), states: BOTH },
  { dir: 'context-menu', target: 'li', states: ['open'], opens: 'right-click' },
  { dir: 'dropdown-menu', target: id('icon-button'), states: ALL },
  { dir: 'link', target: id('link'), states: BOTH },
  { dir: 'navigation-menu', target: id('navigation-menu-trigger'), states: ALL, opens: 'hover' },
  { dir: 'page-tabs', target: id('tabs-trigger'), nth: 1, states: BOTH },
  { dir: 'sidebar-menu', target: id('sidebar-menu-item__link'), nth: 1, states: BOTH },
  { dir: 'skip-link', target: 'a[href^="#"]', states: ['focus'] },
  { dir: 'stepper', target: 'button', states: BOTH },
  { dir: 'tabs', target: id('tabs-trigger'), nth: 1, states: BOTH },
  { dir: 'wizard', target: 'button', states: BOTH },

  { dir: 'command', target: id('search-trigger'), states: ['open'] },
  { dir: 'confirm-dialog', target: id('button'), states: ['open'] },
  { dir: 'dialog', target: id('button'), states: ['open'] },
  { dir: 'drawer', target: id('button'), states: ['open'] },
  { dir: 'hover-card', target: id('link'), states: ['open'], opens: 'hover' },
  { dir: 'popover', target: id('button'), states: ['open'] },
  { dir: 'shortcuts-dialog', target: id('button'), states: ['open'] },
  { dir: 'tooltip', target: id('icon-button'), states: ['open'], opens: 'hover' },

  { dir: 'accordion', target: id('accordion-trigger'), nth: 1, states: ALL },
  { dir: 'agent-activity', target: id('agent-activity__toggle'), states: ALL },
  { dir: 'avatar-group', target: id('avatar-group__overflow'), states: ALL },
  { dir: 'citation', target: id('citation__chip'), states: ALL, opens: 'hover' },
  {
    dir: 'collection-preferences',
    target: id('collection-preferences__trigger'),
    states: ['open']
  },
  { dir: 'conversation-history', target: id('conversation-history__create'), states: BOTH },
  { dir: 'data-grid', target: '[role="gridcell"]', nth: 1, states: BOTH },
  { dir: 'data-table', target: id('table-sort-button'), states: BOTH },
  { dir: 'doc-card', target: id('doc-card'), states: BOTH },
  { dir: 'doc-pager', target: id('doc-pager__next'), states: BOTH },
  { dir: 'filter-menu', target: id('button'), states: ['open'] },
  { dir: 'flow-diagram', target: id('flow-diagram__select'), states: BOTH },
  { dir: 'image-gallery', target: id('image-gallery__item'), states: ALL },
  { dir: 'overflow-count', target: id('overflow-count__trigger'), states: ALL },
  { dir: 'pagination', target: id('pagination-button'), nth: 2, states: BOTH },
  { dir: 'prompt-input', target: id('prompt-input__textarea'), states: ['focus'] },
  { dir: 'property-filter', target: id('property-filter__input'), states: ['focus', 'open'] },
  { dir: 'reasoning', target: id('reasoning__trigger'), states: ALL },
  { dir: 'sources', target: id('sources__trigger'), states: ALL },
  { dir: 'suggestion-group', target: id('suggestion-group__item'), states: BOTH },
  { dir: 'transfer-list', target: id('transfer-list-source__option'), nth: 1, states: BOTH },
  { dir: 'tree', target: id('tree__item'), nth: 2, states: BOTH }
]

export const WITHOUT_STATE_SHOTS: Record<string, string> = {
  'breadcrumb-item': 'covered by breadcrumb',
  field: 'draws the states of the control inside it',
  panel: 'its controls are Button and IconButton',
  'password-requirements': 'its field is PasswordInput',
  'payment-card-form': 'its fields are Input',
  'schema-form': 'its fields are Input and Select'
}
