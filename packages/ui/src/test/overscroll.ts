/** Puts a scroller where iOS holds it mid-stretch: a `scrollLeft` outside its range, then a scroll event. */
export const overscroll = (el: HTMLElement, scrollLeft: number): void => {
  Object.defineProperty(el, 'scrollLeft', { configurable: true, writable: true, value: scrollLeft })
  el.dispatchEvent(new Event('scroll'))
}
