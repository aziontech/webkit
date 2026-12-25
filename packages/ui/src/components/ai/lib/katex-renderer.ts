import '../../../styles/katex.js'

import katex from 'katex'

export function renderMath(tex: string, element: HTMLElement, display: boolean): void {
  katex.render(tex, element, {
    displayMode: display,
    output: 'htmlAndMathml',
    throwOnError: false,
    errorColor: 'var(--text-danger)',
    trust: false,
    strict: 'ignore',
    maxExpand: 1000,
    maxSize: 50
  })
}
