const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`

export const SCHEMA_COPY = {
  tableColumnHeader: 'Column',
  tableTypeHeader: 'Type',
  tableConstraintsHeader: 'Constraints',
  tableColumnsOf: (table: string) => `Columns of ${table}`,
  tableRowCount: (count: number) => plural(count, 'Row', 'Rows'),
  tableActions: 'Table actions',
  noTables: 'No tables yet',
  noTablesDescription: 'Create a table to define its columns and insert rows.',
  addColumn: 'Add column',
  insertRow: 'Insert row',
  createTable: 'Create table',
  truncateTable: 'Truncate table',
  changeType: 'Change type',
  createSubmit: 'Create',
  addSubmit: 'Add',
  insertSubmit: 'Insert',
  noConstraints: 'None',

  tableCreatedToast: (name: string) => `Table ${name} created.`,
  rowsImported: (count: number) => `${plural(count, 'row', 'rows')} imported from CSV.`,
  foreignKeysAdded: (count: number) => `${count} foreign ${count === 1 ? 'key' : 'keys'} added.`,
  columnAddedToast: (column: string, table: string) => `Column ${column} added to ${table}.`,
  rowInsertedToast: (table: string) => `Row inserted into ${table}.`,
  insertAnother: 'Insert another',
  typeChangedToast: (column: string, type: string) => `${column} is now ${type}.`,
  changeAgain: 'Change again',
  truncatedToast: (table: string, removed: number) =>
    `${table} truncated. ${plural(removed, 'row', 'rows')} removed.`,
  columnFailed: "The column wasn't added.",
  rowFailed: "The row wasn't inserted.",
  typeFailed: "The type wasn't changed.",
  truncateFailed: "The table wasn't truncated.",
  retry: 'Try again',

  cancel: 'Cancel',
  fieldRequired: 'This field is required.',
  nameLabel: 'Name',
  typeLabel: 'Type',
  columnNamePlaceholder: 'column_name',
  nullPlaceholder: 'NULL',

  searchTypes: 'Search types',
  dataTypes: 'Data types',
  typeInt2: 'Signed two-byte integer',
  typeInt4: 'Signed four-byte integer',
  typeInt8: 'Signed eight-byte integer',
  typeFloat4: 'Single precision floating-point number',
  typeFloat8: 'Double precision floating-point number',
  typeNumeric: 'Exact number of selectable precision',
  typeJson: 'Textual JSON data',
  typeJsonb: 'Binary JSON data, decomposed',
  typeText: 'Variable-length character string',
  typeVarchar: 'Variable-length string with a limit',
  typeUuid: 'Universally unique identifier',
  typeBool: 'Logical boolean, true or false',
  typeDate: 'Calendar date: year, month, day',
  typeTimestamp: 'Date and time',
  typeTimestamptz: 'Date and time, with time zone',
  onDeleteNoAction: 'No action',
  onDeleteCascade: 'Cascade',
  onDeleteSetNull: 'Set null',

  addColumnDescription: (table: string) => `The column is added at the end of ${table}.`,
  columnGroup: 'Column',
  columnGroupHint: 'Its name, type and the value rows get when they leave it empty.',
  columnNameTaken: (table: string, name: string) => `${table} already has a column named ${name}.`,
  defaultValueLabel: 'Default value',
  defaultValueDescription:
    'Applies to rows that do not supply a value. Leave it empty for NULL, or use an expression such as now().',
  constraintsGroup: 'Constraints',
  constraintsGroupHint:
    'A primary key is always NOT NULL, so turning it on also turns on Not null.',
  primaryKey: 'Primary key',
  primaryKeyDescription: "Use this column as the table's primary key.",
  notNull: 'Not null',
  notNullAlwaysOn: 'Always on for a primary key.',
  notNullDescription: 'Require a value in every row.',

  createTableDescription: (database: string) =>
    `Define the table name and its columns${database ? ` in ${database}` : ''}, or start from a CSV file. Drag a column's grip, or focus it and use the arrow keys, to reorder.`,
  generalGroup: 'General',
  generalGroupHint: 'Names the table inside this database.',
  createFailed: (error: string) =>
    `The table wasn't created. ${error} Your columns are kept; pick another name and create it again.`,
  tableNameDescription:
    'For example, users. Every query addresses it, so it cannot be changed later without rewriting them.',
  tableNameInvalid: 'Start with a letter or an underscore; use letters, numbers and underscores.',
  duplicateColumn: (name: string) => `Another column is also named ${name}.`,
  noNamedColumns: 'Add at least one named column.',

  columnsGroup: 'Columns',
  columnsGroupHint: "The table's schema, created in this order. A primary key is NOT NULL.",
  aboutDataTypes: 'About data types',
  aboutDataTypesNewTab: 'About data types (opens in a new tab)',
  removeColumn: 'Remove column',
  columnsLabel: 'Columns',
  columnNameHeader: 'Name',
  columnTypeHeader: 'Type',
  columnDefaultHeader: 'Default',
  columnPrimaryHeader: 'Primary',

  foreignKeysGroup: 'Foreign keys',
  foreignKeysGroupHint:
    'Optional. Tie a column to a row in another table, so a value that does not exist there is refused.',
  addForeignKey: 'Add foreign key',
  removeForeignKey: 'Remove foreign key',
  noForeignKeys: 'No foreign keys.',
  foreignKeysLabel: 'Foreign keys',
  relationColumnHeader: 'Column',
  relationTableHeader: 'References table',
  relationReferencesHeader: 'References column',
  relationOnDeleteHeader: 'On delete',
  columnPlaceholder: 'Column',
  tablePlaceholder: 'Table',
  relationIncomplete: 'Choose the column, the table and the column it references.',

  csvGroup: 'Import data from CSV',
  csvGroupHint:
    'Optional. The first line names the columns; the types are guessed from the values and can be changed below. Every row is inserted after the table is created.',
  csvDropDescription: 'One .csv file, comma-separated, up to 10 MB.',
  browseFiles: 'Browse files',
  csvRead: (columns: number, rows: number, shown: number) =>
    `${columns} columns and ${plural(rows, 'row', 'rows')} read. The first ${shown} below; the columns were filled from the header.`,
  csvPreview: 'CSV preview',
  csvNoHeader: 'The first line must name every column.',
  csvWrongType: 'Choose a .csv file.',

  insertRowDescription: (table: string) =>
    `One field per column of ${table}, in the table's own order.`,
  cannotBeNull: (column: string) => `${column} cannot be NULL. Enter a value.`,
  generatedHint: 'Generated by the database.',
  usesDefaultHint: (value: string) => `Empty uses the default, ${value}.`,
  storesNullHint: 'Empty stores NULL.',
  generatedPlaceholder: 'Automatically generated',

  changeTypeTitle: (column: string) => `Change the type of ${column}`,
  changeTypeDescription: (column: string, table: string) =>
    `Pick the type ${column} stores; ${table} is rebuilt with it.`,
  changeTypeWarning:
    "Changing a type rebuilds the table and copies every row. It can't be undone, and values that don't fit the new type make it fail.",
  newType: 'New type',
  currentType: (type: string) => `Currently ${type}. Review the statements that will run.`,
  statementsLabel: 'Statements that will run',

  truncateTitle: (table: string) => `Truncate ${table}`,
  truncateWarning: "Once confirmed, this action can't be reversed.",
  truncateDescription: (table: string, rows: number) =>
    `Every row of ${table} is removed (${rows} now). The columns, their types and constraints stay as they are.`,
  statementLabel: 'Statement that will run'
}

export type SchemaCopy = typeof SCHEMA_COPY
