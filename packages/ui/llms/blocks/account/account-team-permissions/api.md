# AccountTeamPermissions API (`account/account-team-permissions`)

> The sections of [AccountTeamPermissions](../account-team-permissions.md) this page holds in full: Building blocks.

## Building blocks

### A. Page heading — `PageHeader`, `Button` (required)

Title `Teams and permissions` and the sentence that states the model. Actions: Documentation and the primary `Create team` at `size="medium"`, which opens the CreateTeam page.

### B. Controls row — `CollectionControls` (required)

The view-table controls row (`view/view-table`): one `CollectionControls` bound with `:property-filter-props` and `:preferences-props`, its filter over name, description and status, then Refresh, Download CSV (every match through the table's `exportCsv`, disabled with its reason when nothing matches) and the Preferences cog for page size and visible columns. It passes `:show-clear="false"`, since the table's no-match state carries Clear filters. Hidden when there is no team.

### C. Team table — `Card`, `DataTable`, `DataTablePagination`, `ResourceActions`, `TableCellLink`, `TableCellStatus`, `TableCellTags`, `Avatar`, `useCollection` (required)

`DataTable` with `v-bind="tableProps"` in a flush `Card`. Name: a square `Avatar` with the initials, the name as `TableCellLink` to the team's page and its description under it. Permissions: `TableCellTags` shows as many as fit and the rest behind `+N`; a team with every permission shows one `All permissions` tag. Members as a number, Status as `TableCellStatus` (Active, Inactive).

### D. Row actions — `ResourceActions`, `ConfirmDialog` (required)

`ResourceActions` named after the team: Edit and Duplicate, then Delete in its own group. Edit and Duplicate emit `row-action` for the page to open the team or copy it. Delete asks in a `ConfirmDialog` that says how many members lose what the team grants, then emits `delete`. The row stays until your page takes it out of its data: the dialog stays open while `deleting` is set, closes when `deleting` ends with no `deleteError` or the row leaves the data, and shows `deleteError` in a danger `Alert` so the person can try again.

### E. No match and empty — `ListState`, `EmptyState` (required)

A medium `ListState`, `No matching teams` with Clear filters, in the table's `#empty` slot; `No teams yet` with Create team in a flush `Card` when the account has none.

### F. Load failure — `Alert` (conditional)

When the teams do not load, a danger `Alert` with Try again takes the table's place and the heading stays.

### G. Members — `Button`, `Avatar`, `IconButton` (EditTeam)

Variant EditTeam only; it adds `Combobox`, `Item`, `SettingsGroup`, `SettingsRow`, `Switch`, `Textarea`, `Checkbox`, `Alert` and `SaveBar`.

On the Edit team page, a Members section above the matrix: an Add member `Combobox` over the account's users (`allow-custom` off, each option the name with the email as its description) with an Add button, then the members as `Item` rows in the same flush `Card` (`parts/team-members-group.vue`), each with a square `Avatar` (the photo, or the initials), name, email and a Remove `IconButton` named `Remove <name>`. With no member, one row says the team grants nothing until someone joins. Members join from existing users only; inviting a new person belongs to `account/account-users`.

### H. Delete team and save — `ConfirmDialog`, `Button` (EditTeam)

A Delete team section at the end of the form opens a `ConfirmDialog` that says how many members lose what the team grants; the confirm button spins while the request runs, and a refusal shows in the dialog. On Edit team the floating `SaveBar` appears only once something differs from the saved team: it says `You have unsaved changes.` and offers Discard and Save. On both pages the form registers with the app-wide leave guard (`useLeaveGuard` from `@aziontech/ui/use-leave-guard`; the app installs it once with `installLeaveGuard(router)`): with unsaved changes, every route change (Cancel, Back to teams, the back button, the breadcrumb, a rail row) and a reload or tab close first open the `Unsaved changes` dialog (Keep editing or Discard changes); nothing typed is lost silently. The block intercepts no click and never sets `window.location`.

### I. Creation frame — `IconButton` (CreateTeam)

Variant CreateTeam only; it adds `AppHeader`, `Brand` and `Breadcrumb`.

Creating a team is a full page in the creation frame of `create/create-page`, not a page body in `ConsoleLayout`: a `AppHeader` with no rail, a small outlined `IconButton` named `Back to Teams and permissions` that returns to the list, the `Brand` linking home, a `Breadcrumb` (`Teams and permissions` › `Create team`) and nothing on the right: the frame is for one task, so it carries no account control that does nothing. The form scrolls in the `main` under it, and its `SaveBar variant="centered"` floats at the bottom of that scroll region. Edit team is not a flow but a resource page: it renders in the default slot of `ConsoleLayout` (rail and header from the layout, no `main` of its own), sets the trail `Teams and permissions` › the team name with `ConsoleLayout.Breadcrumb`, and saves like a settings page: a floating `SaveBar` (You have unsaved changes., Discard, Save with ⌘ S) slides in once the team differs from what was saved, and leaves after a save or a Discard.

### J. Permission matrix — `ListState` (CreateTeam, EditTeam)

The matrix is the `Table` compound composed by hand, `bordered`: `aria-label="Permissions granted by this team"` names it, `Table.Header` holds Resource, View and Edit as `Table.HeadCell`s, and each area is one `Table.Body` whose first `Table.Row` carries the area's group `Checkbox` and whose next rows are the resources, with a `Checkbox` per action in a centred `Table.Cell` (a dash for an action the resource does not have). When the filter matches nothing, a small `EmptyState` (`No matching permissions`) with Clear filter takes the table's place.

### Outcomes — through `toast`

The list emits Duplicate and Delete, and CreateTeam and EditTeam emit `submit` and `delete`; the page that runs the request ends it in a success toast, never the block (the CreateTeam and EditTeam variants simulate the request and its toast; the parts do not) (Team changes are not deploys, so the toast has no Edit or Redeploy). The page calls `toast` from `@aziontech/ui/toast`; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so the page never renders a `Toaster`.
