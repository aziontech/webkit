# StateProjectIntake (`state/state-project-intake`)

> The surfaces a project passes through when it is dropped on the page: the drop target (`FileDropzone` with `directories`, its title saying what dropping does and Choose a folder and Choose files `Button`s as the keyboard way in, only Choose files on a phone), then the full-screen Initializing overlay: an `UploadProgress` card in the flow listing the received files with their status in words (Done, the percentage while uploading, Waiting), Cancel and Retry, over the upload summary. A large drop lists only the files still moving (at most 50 rows) while the heading keeps the counts. UploadError shows a file that failed: its row carries the reason and Retry, and a danger `Alert` above sums it up with Retry. A home page, its empty state, a creation hub and a project detail page render the drop target (the project page swaps the copy for “We build a new version of web-app, then you choose where it goes live.”); the home page, its empty state and the creation hub render Initializing over themselves. DropZone is a page body inside the default slot of ConsoleLayout; Initializing covers the whole screen.

- Surface: app
- Source: `blocks/state/state-project-intake/state-project-intake.vue` in `@aziontech/ui`
- MCP: `get_block("state/state-project-intake")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [FileDropzone](../../components/file-dropzone.md), [UploadProgress](../../components/upload-progress.md), `use-announcer`, `use-file-picker`, `use-focus-trap`, `use-locale`
- Skills: `azion-ui-states`, `azion-ui-motion-polish`

## Asked as

drop zone; drag and drop upload; upload project; folder upload; initializing project; file drop; arrastar e soltar; enviar projeto; upload de arquivos

The surfaces a project passes through when the user drops it on the page. The user's job is to deploy a folder they already have without filling in a form: a drop target fills the page body and says what will happen, with Choose a folder and Choose files buttons for anyone not dragging (a phone, which has no folder picker, shows only Choose files); once it is dropped, a full-screen Initializing overlay lists the received files with their status until the upload is done and the deploy takes over.

DropZone is a page-body overlay inside the default slot of `ConsoleLayout` (`shell/shell-console`); Initializing covers the whole screen.

## When to use

- Pages where dropping a project is a shortcut to deploying it: Home, its empty state, a creation hub, and a project detail page.
- Showing upload progress per file, when the files are few enough to list.

## When not to use

- Choosing a single file as a form value: use a file upload field inside the form (`skills/azion-ui-form`).
- Browsing or managing stored files: use `view/view-file-browser`.
- The build and deploy that follow the upload: use `state/state-async-submit` and `detail/detail-deployment-logs`.
- Importing from a repository: use the From GitHub method in `state/state-first-use` or `create/create-deploy-template` (ImportFromGit).

## Building blocks

The primary SFC is the drop target and, once `uploads` is set, the overlay that follows.

### A. Drop target — `FileDropzone` (required)

The inline `FileDropzone` with `directories`, filling the page body: its title says what dropping does and its description what is accepted. Its `drop` event carries the accepted files with their relative paths.

### B. Keyboard way in — `Button` (required)

Two outlined `Button`s in the dropzone's default slot: Choose a folder opens the system folder picker (`useFilePicker` with `directory`) and Choose files the file picker (`multiple`, no `directory`). On a coarse pointer Choose a folder hides, because iOS Safari has no folder picker. Drag and drop is a shortcut, never the only way; keyboard and screen reader users take these buttons.

### C. Upload list — `UploadProgress` (Initializing, UploadError)

`UploadProgress` with `:floating="false"`, centred under the heading: one row per received file with its name, size and status in words (Done, the percentage and a progress bar while uploading, Waiting), Cancel on moving files and Retry on a failed one. It announces the summary through its own status region; the page adds no second live region. A drop of more than 50 files lists only the files still moving, so a repository with `node_modules` never renders thousands of rows; the heading keeps the full count.

### D. Failure summary — `Alert` (UploadError)

A danger `Alert` above the list says how many files failed and what to do, with Retry, which retries every failed file.

## Data

The block fetches and uploads nothing: it hands the chosen files to the page and renders the upload the page reports back. `ProjectIntakeUpload` and `ProjectIntakeProps` are exported from `state-project-intake.vue`, and `sample.ts` holds the two sample uploads the Initializing and UploadError variants pass.

| Prop          | Type                    | What it does                                                                                                  |
| ------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------- |
| `uploads`     | `ProjectIntakeUpload[]` | The files of the upload, in order, with their status and progress. Set, the overlay replaces the drop target. |
| `title`       | `string`                | The drop target's heading (`Drop or choose your project to deploy it`).                                       |
| `description` | `string`                | What the drop target accepts.                                                                                 |

| Event    | Payload          | When                                                                                                                                  |
| -------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `select` | `(event, files)` | Files were dropped, or chosen with Choose a folder or Choose files.                                                                   |
| `retry`  | `(event, id)`    | Retry on one failed file (its `id`), or Retry in the `Alert` (`undefined`, every failed file). The row shows uploading again at once. |
| `cancel` | `(event, id)`    | Cancel on one moving file, or Cancel all (`undefined`). The row shows canceled at once.                                               |

To go live, start the upload on `select` and pass its progress back:

```vue
<script setup lang="ts">
  import StateProjectIntake from './state-project-intake.vue'

  const { uploads, start, retry, cancel } = useProjectUpload()
</script>

<template>
  <StateProjectIntake
    :uploads="uploads"
    @select="(event, files) => start(files)"
    @retry="(event, id) => retry(id)"
    @cancel="(event, id) => cancel(id)"
  />
</template>
```

Keep `uploads` `undefined` until the first file arrives, so the drop target shows. Then delete `sample.ts` with the variants.

## Do

- Keep the drop target where a drop does something, with Choose a folder and Choose files beside the message.
- Say what dropping does, not how to drop: the user is already dragging.
- Render Initializing over the page the drop came from (Home, its empty state, the creation hub), so the user keeps their place.
- Advance the rows in order and keep finished rows visible while the list is short; past 50 files list only what is still moving.
- Keep the choose buttons in the drop target; drag and drop is a shortcut, never the only way.

## Don't

- Don't use a percentage bar alone for a handful of files; the per-file rows say more.
- Don't hide a failed file in the list; say it in the `Alert` and keep Retry on its row.
- Don't show the drop target on pages where a drop does nothing.
- Don't keep the overlay up after the upload ends; hand over to the deploy's own progress.

## Copy

- **Translate or reword through `labels`:** every string lives in `project-intake-copy.ts`; pass `labels` with any key (`{ chooseFiles: 'Escolher arquivos' }`) to replace it.
- **Drop heading:** what the drop does, one line: `Drop your project to deploy it`. On a project page: `We build a new version of web-app, then you choose where it goes live.`
- **Drop lead:** what is accepted, full sentences: `A project folder, or the files inside one. We detect what it is built with.`
- **Overlay heading:** one word for the phase: `Initializing`; `Upload paused` while a file has failed, with the danger `Alert` as the only summary of the failure. The `UploadProgress` header is the one place that counts the files; while paused it follows the heading: `Paused: 2 of 5 uploaded, 1 failed`.
- **Overlay progress:** what is happening and how far, with a period: `Setting up your deployment. 2 of 5 files.`
- **Summary:** count and total size, formatted with `formatFileSize` from `useLocale` like the rows: `5 files, 8.2 kB`.
- **Failure:** what failed and what to do: `1 file could not be uploaded. Retry it, or remove it from the folder and drop the project again.`

## Accessibility

- The drop target names itself through its title and description; the choose buttons are the keyboard and screen reader path, and the number of received files is announced once.
- `UploadProgress` announces the transfer summary in its own status region, without stealing focus; the overlay itself is not a live region, so rows changing are not re-announced.
- When the overlay replaces the drop target, focus moves to its heading and Tab stays inside the overlay, so no control of the covered page is reachable behind it. An overlay already showing when the page loads takes no focus.
- Counts read in the singular for one file (`1 file received.`, `1 file, 2 kB`) and are formatted with `formatNumber` from `useLocale`.
- Each row says its status in words; glyphs are decorative.
- Every fade and the row advance honour `prefers-reduced-motion`.

## States

- DropZone: `uploads` left out; the drop target fills the page body with the drop message, Choose a folder and Choose files.
- Initializing: `uploads` set; the overlay mid-upload, two files uploaded, the third uploading, two queued, each row with its status in words, path and size.
- UploadError: `uploads` holds a file with `status: 'error'`; one file failed, its row shows the reason and Retry, and a danger `Alert` above the list sums it up with Retry.

## Related

- `state/state-first-use` — an empty list page that can also render the drop target.
- `create/create-hub` — a creation hub that renders the drop target and Initializing.
- `dashboard/dashboard-home` — Home and its empty state, which render both surfaces.
- `state/state-async-submit` — how the deploy that follows reports back.

## Variants

- `DropZone` — primary (the files below)
- `Initializing` — The Initializing overlay mid-upload, held inside a layout-contained frame here so it does not cover the docs page: two files uploaded, the third uploading, two queued, in an `UploadProgress` card with each file's status in words, Cancel and the summary.
- `UploadError` — A file fails mid-upload: its `UploadProgress` row shows the reason and Retry, a danger `Alert` above the card says one file could not be uploaded with Retry, and the rest keep going.

Each variant is the same screen in another state: `get_block("state/state-project-intake", { variant })`, or the file under `blocks/state/state-project-intake/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add state/state-project-intake`.

- `blocks/state/state-project-intake/state-project-intake.vue` (`DropZone`)
- `blocks/state/state-project-intake/sample.ts`
- `blocks/state/state-project-intake/project-intake-copy.ts`
