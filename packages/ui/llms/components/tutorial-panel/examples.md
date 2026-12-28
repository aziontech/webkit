# Tutorial Panel examples

> Every example of [Tutorial Panel](../tutorial-panel.md).

Each example ships in `@aziontech/ui`: open its file for the code.

## Default

Use it to teach a page by walking people through its real controls: a services page with the tutorial panel in its side region. Start a tutorial and hotspots appear beside the real controls; the current step opens in a popover with Previous, Next and Finish, and the panel follows the reader's place in the tasks.

File: `examples/tutorial-panel/default.vue`

## States

### Loading

`loading` while the tutorials load: skeleton lines stand in for the whole panel, heading included, and the panel reports itself busy.

File: `examples/tutorial-panel/loading.vue`

### Step elsewhere

A step whose control is on another page: the panel shows the instructions with Previous and Next, or Finish on the last step. The app watches `v-model:step` and opens the page that holds the step, so the move and the page change together.

File: `examples/tutorial-panel/step-elsewhere.vue`

### Completed

The completion screen people see after the last step, with Restart and Back to tutorials; use the `completion` slot for a feedback link.

File: `examples/tutorial-panel/completed.vue`
