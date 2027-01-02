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

A reader who opened another page in the middle of a tutorial: the panel shows the step's instructions and Take me to this step, with Previous and Next. The app opens the page that holds the step from `open-step`, and watches `v-model:step` so a move and its page change together.

File: `examples/tutorial-panel/step-elsewhere.vue`

### Completed

The completion screen people see after the last step, with Restart and Back to tutorials; use the `completion` slot for a feedback link.

File: `examples/tutorial-panel/completed.vue`
