export const FILE_BROWSER_COPY = {
  pageActions: 'Bucket actions',
  viewInEvents: 'View in Events',
  columnName: 'Name',
  columnSize: 'Size',
  columnModified: 'Last modified',

  addToFiles: 'Add to files',
  uploadFile: 'Upload file',
  uploadFolder: 'Upload folder',
  addFolder: 'New folder',
  folderPath: 'Folder path',
  retry: 'Try again',
  filterAriaLabel: 'Filter files',
  parentFolder: 'Parent folder',
  filesTable: 'Files',
  fileActions: 'File actions',
  filterType: 'Type',
  kindFolder: 'Folder',
  kindFile: 'File',

  selectedCount: (count: number) => `${count} selected`,
  clearSelection: 'Clear selection',
  move: 'Move',
  moveFoldersOnly: "Folders can't be moved. Select one or more files.",

  open: 'Open',
  download: 'Download',
  delete: 'Delete',

  noMatchTitle: 'No matching files',
  noMatchDescription: 'Nothing in this folder matches these filters.',
  clearFilters: 'Clear filters',
  emptyTitle: 'This folder is empty',
  emptyDescription: 'Upload files or create a folder to get started.',

  deleteFolder: 'Delete folder',
  deleteFile: 'Delete file',
  deleteWarning: "Once confirmed, this action can't be reversed.",
  deleteFolderConsequence: 'The selected folder will be deleted, along with all its files.',
  deleteFileConsequence: 'The selected file will be deleted.',

  dropTitle: (folder: string) => `Drop files to upload them to ${folder}`,
  uploadLimit: 'Up to 300 MB per file.',
  tooLargeToast: (name: string) => `${name} is larger than 300 MB.`,
  tooLargeToastDescription: 'Files over the limit per file were left out of the upload.',

  uploadFilesTitle: 'Upload files',
  uploadFolderTitle: 'Upload folder',
  uploadFilesDescription: (folder: string) =>
    `Files go to ${folder}. A file with the same path is replaced.`,
  uploadFolderDescription: (folder: string) =>
    `The folder and its subfolders go to ${folder}. A file with the same path is replaced.`,
  dropFolder: 'Drop a folder to upload',
  browseFolder: 'Browse folder',
  browseFiles: 'Browse files',
  filesToUpload: 'Files to upload',
  fileTooLarge: 'Larger than 300 MB, the limit per file',
  fileEmpty: 'This file is empty',
  uploadCount: (count: number) => (count > 1 ? `Upload ${count} files` : 'Upload file'),
  cancel: 'Cancel',

  moveTitleOne: (name: string) => `Move ${name}`,
  moveTitleMany: (count: number) => `Move ${count} files`,
  moveLabel: (count: number) => (count === 1 ? 'Move file' : `Move ${count} files`),
  moveDescription: (count: number, size: string, folder: string) =>
    `${count === 1 ? '1 file' : `${count} files`}, ${size}, from ${folder}. Pick a folder or type a new path; leave it empty for the storage root.`,
  filesToMove: 'Files to move',
  destinationFolder: 'Destination folder',
  destinationPlaceholder: '/ (storage root)',
  destinationDescription: 'A folder that does not exist yet is created with the move.',
  storageRoot: 'Storage root',
  destinationInvalidCharacters: 'Use letters, numbers, dots, hyphens and slashes only.',
  destinationGoesUp: 'A destination cannot go up with "..". Type the full path.',
  destinationSameFolder: 'The files are already in this folder. Pick another one.',
  drawerShortcutGroup: 'Drawer',

  openFolder: 'Open folder',

  newFolderTitle: 'New folder',
  newFolderDescription: (folder: string) => `Created in ${folder}.`,
  folderName: 'Folder name',
  folderNamePlaceholder: 'images',
  folderNameMissing: 'Enter a folder name.',
  folderNameSlash: "A folder name can't contain a slash.",
  createFolder: 'Create folder'
}

export type FileBrowserCopy = typeof FILE_BROWSER_COPY
