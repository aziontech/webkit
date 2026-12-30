const rows = (count: number) => (count === 1 ? 'row' : 'rows')

export const QUERY_EDITOR_COPY = {
  pageActions: 'Database actions',
  viewInEvents: 'View in Events',
  fallbackName: 'Database',
  tabTables: 'Tables',
  tabEditor: 'Editor',
  showTables: 'Tables',
  tableViewAriaLabel: 'Table view',
  viewData: 'Data',
  viewDefinition: 'Definition',
  sqlEditorAriaLabel: 'SQL editor',
  runningQuery: 'Running the query.',
  rowsReturned: (count: number) => `${count} ${rows(count)} returned.`,
  shortcutPageGroup: 'Page',
  shortcutDrawerGroup: 'Drawer',

  deleteRowsTitle: (count: number) => (count === 1 ? 'Delete row' : `Delete ${count} rows`),
  deleteRowsDescription: (count: number, table = 'the table') =>
    `${count === 1 ? 'The row is' : `${count} rows are`} deleted from ${table}. This can't be undone.`,
  deleteRowsConfirm: (count: number) => `Delete ${rows(count)}`,
  deleteTable: 'Delete table',
  deleteTableDescription: (table?: { name: string; rows: unknown[] } | null) => {
    const count = table?.rows.length ?? 0
    return `${table?.name ?? 'The table'} and its ${count} ${rows(count)} are deleted. This can't be undone.`
  },

  history: 'History',
  runQuery: 'Run query',
  prettify: 'Prettify',
  prettified: 'Query formatted.',
  templates: 'Templates',

  historyAriaLabel: 'Query history',
  historyCollapseAriaLabel: 'Hide the query history',
  historyExpandAriaLabel: 'Show the query history',
  historyResizeAriaLabel: 'Resize the query history panel',
  historyTitle: 'Query history',
  searchQueriesPlaceholder: 'Search queries',
  searchQueriesAriaLabel: 'Search queries',
  noQueries: 'No queries yet',
  noQueriesMatch: (search: string) => `No queries match “${search}”`,
  actionsFor: (name: string) => `Actions for ${name}`,
  deleteQuery: 'Delete query',
  deleteQueryDescription: "The query leaves the history. This can't be undone.",

  noTablesTitle: 'No tables yet',
  noTablesDescription: 'Create your first table to store your data.',
  tablesUnavailableTitle: 'Tables not available',
  openEditor: 'Open editor',
  createTable: 'Create table',

  results: 'Results',
  searchResultsPlaceholder: 'Search',
  searchResultsAriaLabel: 'Search results',
  resultViewTable: 'Table',
  resultViewJson: 'JSON',
  resultViewAriaLabel: 'Result view',
  refreshResults: 'Refresh results',
  downloadResults: 'Download results',
  toggleColumns: 'Toggle columns',
  showColumns: 'Show columns',
  copyResultsJson: 'Copy the results as JSON',
  readyTitle: 'Ready to execute',
  readyDescription: 'Execute a query to see the results here.',
  noRowsTitle: 'No rows returned',
  noRowsDescription: 'The query ran and found no rows.',

  columnsHeading: 'Columns',
  addColumn: 'Add column',
  schemaColumn: 'Column',
  schemaType: 'Type',
  schemaConstraints: 'Constraints',

  templatesTitle: 'SQL quick templates',
  templatesDescription: 'Pick a snippet to load it into the editor.',
  searchTemplatesPlaceholder: 'Search templates',
  searchTemplatesAriaLabel: 'Search templates',
  noTemplatesYet: 'No templates yet',
  noTemplatesYetDescription: 'Snippets added for this database show here.',
  noTemplatesMatch: (query: string) => `No templates match “${query}”`,
  noTemplatesDescription: 'Try another name or statement.',
  clearSearch: 'Clear search',

  focusSearch: 'Focus search',
  filterBy: (names: string) => `Filter by ${names}`,
  filterRowsPlaceholder: 'Filter rows',
  filterRowsAriaLabel: 'Filter rows',
  sort: 'Sort',
  sortBy: 'Sort by',
  sortDirection: 'Direction',
  sortAscending: 'Ascending',
  sortDescending: 'Descending',
  clearSort: 'Clear sort',
  refresh: 'Refresh',
  insert: 'Insert',
  rowActionsAriaLabel: 'Row actions',
  deleteSelectedRows: (count: number) => `Delete ${count} ${rows(count)}`,
  retry: 'Try again',
  rowsOf: (table: string) => `Rows of ${table}`,
  primaryKey: 'Primary key',
  deleteRow: (id: string) => `Delete row ${id}`,
  emptyTableTitle: 'This table is empty',
  emptyTableDescription: 'Insert a row, import a CSV file or drop one here.',
  insertRow: 'Insert row',
  importCsv: 'Import data from CSV',
  noRowsMatch: (filter: string) => `No rows match “${filter}”`,
  noRowsMatchDescription: 'Change the filter to see the rows.',
  clearFilter: 'Clear filter',

  tablesAriaLabel: 'Tables',
  tablesCollapseAriaLabel: 'Hide the tables panel',
  tablesExpandAriaLabel: 'Show the tables panel',
  tablesResizeAriaLabel: 'Resize the tables panel',
  tablesTitle: 'Tables',
  refreshTables: 'Refresh tables',
  searchTablesPlaceholder: 'Search tables',
  searchTablesAriaLabel: 'Search tables',
  loadingTables: 'Loading tables',
  noTablesCreated: 'No tables created yet',
  noTablesMatch: (search: string) => `No tables match “${search}”`,

  consoleAriaLabel: 'Console',
  backToDatabases: 'Back to databases',
  homeAriaLabel: 'Azion home',
  accountAriaLabel: 'Account settings',
  databases: 'Databases',
  createDatabase: 'Create database',
  createDatabaseDescription:
    'A SQL database that applications, functions and APIs can query at the edge.',
  general: 'General',
  generalHint: 'The only field this endpoint requires.',
  name: 'Name',
  nameDescription:
    'Identifies the database wherever it is queried from. It cannot be changed later. Between 6 and 50 characters: letters, numbers and hyphens.',
  namePlaceholder: 'my-new-database',
  nameRequired: 'This field is required.',
  nameInvalid: 'Use 6 to 50 characters: letters, numbers and hyphens only.',
  advanced: 'Advanced',
  active: 'Active',
  activeDescription: 'An inactive database keeps its data and refuses connections.',
  unsavedChanges: 'Unsaved changes',
  cancel: 'Cancel',

  chooseCsv: 'Choose a .csv file.',
  chooseCsvToImport: 'Choose a CSV file to import.',
  skip: 'Skip',
  mappingDuplicate: (targets: string) =>
    `Two CSV columns go to ${targets}. Map each table column once.`,
  mappingMissing: (columns: string, count: number) =>
    `Map a CSV column to ${columns}: ${count === 1 ? 'it cannot' : 'they cannot'} be empty.`,
  mappingNone: 'Map at least one CSV column to the table.',
  insertRows: 'Insert rows',
  insertRowsCount: (count: number) => (count ? `Insert ${count} ${rows(count)}` : 'Insert rows'),
  importIntoAriaLabel: (table = 'the table') => `Import data into ${table}`,
  importIntoTitle: (table: string) => `Import data into ${table}`,
  importDescription:
    'Read a CSV file, choose the table column each CSV column fills, check the rows, then insert them. Rows with errors are skipped.',
  file: 'File',
  fileHint: 'One .csv file whose first line names its columns.',
  fileDropDescription: 'One .csv file, comma-separated, up to 10 MB.',
  browseFiles: 'Browse files',
  mapColumns: 'Map columns',
  mapColumnsHint: (table: string) =>
    `Choose the column of ${table} each CSV column fills, or Skip it. Columns left out take NULL or their default.`,
  columnMappingAriaLabel: 'Column mapping',
  example: (value: string) => `e.g. ${value}`,
  emptyValue: 'empty',
  tableColumnFor: (header: string) => `Table column for ${header}`,
  columnsOf: (table: string) => `Columns of ${table}`,
  requiredSuffix: ', required',

  checkRows: 'Check rows',
  checkRowsHint:
    "Each value is checked against its column's type, and required columns against empty values.",
  readyToInsert: (valid: number, total: number) =>
    `${valid} of ${total} ${total === 1 ? 'row is' : 'rows are'} ready to insert.`,
  rowsSkipped: (count: number) =>
    `${count} ${count === 1 ? 'row has' : 'rows have'} errors and will be skipped.`,
  everyRowFails:
    'Every row has an error, so there is nothing to insert. Fix the file or the mapping.',
  rowsWithErrorsAriaLabel: 'Rows with errors',
  lineLabel: (line: number) => `Line ${line}:`,
  andMore: (count: number) => `And ${count} more.`,
  firstRows: (count: number) => `The first ${count} rows as they will be inserted.`,
  importPreviewAriaLabel: 'Import preview',

  csvHeaderMissing: 'The first line must name every column.',
  csvNoRows: 'The file has a header but no rows.',
  valueEmpty: (column: string) => `${column} is empty and cannot be.`,
  valueWrongType: (column: string, value: string, expected: string, type: string) =>
    `${column} “${value}” is not ${expected} (${type}).`,
  expectWholeNumber: 'a whole number',
  expectNumber: 'a number',
  expectBoolean: 'true or false',
  expectDate: 'a date as YYYY-MM-DD'
}

export type QueryEditorCopy = typeof QUERY_EDITOR_COPY

export const databaseMenu = (copy: QueryEditorCopy, eventsHref = '') =>
  eventsHref
    ? [
        {
          value: 'events',
          label: copy.viewInEvents,
          icon: 'az az-real-time-events',
          href: eventsHref
        }
      ]
    : []
