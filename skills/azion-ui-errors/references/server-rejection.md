# A server rejection on a form

Part of [Errors](../SKILL.md), which says where every error goes. This page is row 2 of its table.

Start from the block **`state/state-form-validation`** (states SectionRejected, SectionReloading,
SectionReloaded): it is the standard.

The case most apps get wrong. Two people work the same module: User 1 fills in a form and links a
resource; User 2 deletes that resource through the API before User 1 saves. User 1's browser is never
told: its copy of the list is simply stale. The create request is the moment the drift surfaces, and
the API rejects it naming the field.

This is neither field validation (nothing the user typed is malformed) nor a plain request failure
(it _is_ tied to a field). It is a third case, and it decides the surface:

```js create-page.vue
try {
  await createApplication(payload)
} catch (error) {
  if (error?.code === 'object_not_found' && error?.field === 'connectorId') {
    // Field-scoped rejection → the section that owns the field…
    originError.value =
      `Connector "${connectorLabel(payload.connectorId)}" no longer exists. ` +
      `Another user deleted it while you were filling in this form, so the ` +
      `Application wasn't created. Nothing else was lost: reload the connector ` +
      `list and select another one.`
    // …plus the field's own red `invalid` state.
    errors.connectorId = 'This connector no longer exists.'
  } else {
    // Unscoped → row 3.
    toast.error('Could not create the application.', {
      description: error?.message ?? 'Check your connection and try again.',
      action: { label: 'Try again', onClick: () => submit() }
    })
  }
} finally {
  submitting.value = false // release the lock on success AND failure
}
```

- **A toast is wrong here**: it dismisses itself and points nowhere, while the only place the user can
  recover is one `Select`, possibly six sections down.
- **The `Alert` renders inside that section's own heading region**, so the section that needs
  attention carries the notice itself. Animate the region's height so nothing below it jumps.
- **It stays until the user recovers**: no auto-dismiss on something that names a required action.
- **The field takes its own state too.** The `Alert` says what happened; the red `invalid` field
  says _which control_ to touch. Neither alone is enough on a long form.
- **Nothing is lost.** The form keeps every value: the request was rejected, not partially applied.
  Say so in the copy: that sentence is what stops the user from starting over.

## On a long form, add a positional scroll anchor

If the erroring section can be below the fold, telling the user is not enough: you have to _take_
them there. Smooth-scroll the scroll container to the section's own offset, parked just under the top
edge, then land focus on the field to fix:

```js create-page.vue
if (originError.value) {
  await nextTick()
  scrollToOriginAnchor() // primary: the section becomes the scroll anchor
  focusConnector() // and the caret lands on the field, un-trapped
}
```

Four details that decide whether this works:

- **Move the user only after the lock is released.** The scope is `:disabled` while submitting, and a
  disabled control cannot take focus.
- **Compute the target container-relative** (`container.scrollTop + section.top - container.top -
  offset`), so it is correct wherever the section sits and however far the container is already
  scrolled.
- **Re-assert once the message region has finished expanding.** At the first scroll the region is
  still collapsed, so the container is shorter than it will be: near the end of a long form that is
  enough for the browser to clamp the target and leave the section short of the anchor. A second call
  after the expand is a no-op when the first one landed.
- **Honour `prefers-reduced-motion`**: `behavior: 'auto'` instead of `'smooth'`.

Focus is moved, not trapped: the rest of the form stays reachable by keyboard the whole time.
