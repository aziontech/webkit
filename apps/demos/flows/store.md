---
flow: store
---

The console's storage area. People keep files in Object Storage buckets, and read and query the tables of a SQL database.

## When to use

- Your app lets people browse folders, upload files and move or delete them.
- People need to look at rows and run SQL without leaving the console.
- Tables and columns are created from a form, not only from a statement.

## When not to use

- The page connects an application to a bucket or another origin: start from `flow/connectors`.
- The page is a list of resources with no files or rows inside: start from `flow/resources`.

## Steps

### /console/object-storage

Filter the buckets and open one. Create bucket adds one at once, and Delete asks for the bucket name first.

### /console/object-storage/:bucket

Open folders, upload files or create a folder from Add to files, and select files to move them. A card follows each upload and move.

### /console/sql-database

Pick a table to read its rows or its definition, and delete rows. On the Editor tab, write SQL or load a template, then select Run query.

### /console/sql-database/schema

Add a column, insert a row or change the type of a column. Table actions creates a table or truncates this one.

## States

- `/console/object-storage?state=loading`: Buckets loading. The table shows placeholder rows.
- `/console/object-storage?state=empty`: No buckets. The page offers Create bucket, which brings the list back with the new one.
- `/console/object-storage?state=error`: Buckets failed. An alert replaces the table. Try again brings it back.
- `/console/object-storage/unknown`: Bucket not found. A name that does not exist.
- `/console/sql-database?state=loading`: Tables loading. The side panel and the rows show placeholders.
- `/console/sql-database?state=empty`: No tables. Create table is off and says why. The Editor tab still works.
- `/console/sql-database?state=error`: Rows failed. The tables stay listed, and Try again brings the rows back.
- `/console/sql-database/schema?dialog=create`: Create table. The drawer opens with the page.

## Adapt it

- Replace `src/lib/object-storage.ts` with your API. It holds the buckets, folders and uploaded files in memory.
- Run the SQL from `run` in `src/pages/sql-database-page.vue` on your database. Today every SELECT returns the same sample rows, and other statements change nothing.
- Pass your `tables` to the Schema page. It keeps its own sample tables, apart from the ones in the editor.
- Set `loading` and `error` from your request, and fetch again on `retry`. Then remove `useDemoState` from `object-storage-page.vue` and `sql-database-page.vue`.
