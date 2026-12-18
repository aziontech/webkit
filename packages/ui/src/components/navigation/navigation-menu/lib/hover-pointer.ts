export function isHoverPointer(event: PointerEvent): boolean {
  return event.pointerType !== 'touch' && event.pointerType !== 'pen'
}
