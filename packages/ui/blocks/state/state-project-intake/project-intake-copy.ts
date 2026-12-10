export const PROJECT_INTAKE_COPY = {
  title: 'Drop or choose your project to deploy it',
  description: 'A project folder, or the files inside one. We detect what it is built with.',
  chooseFolder: 'Choose a folder',
  chooseFiles: 'Choose files',
  filesReceived: (count: number) => `${count} files received.`,

  initializing: 'Initializing',
  settingUp: 'Setting up your deployment.',
  uploadPaused: 'Upload paused',
  pausedTitle: (uploaded: number, total: number, failed: number) =>
    `Paused: ${uploaded} of ${total} uploaded, ${failed} failed`,
  failedFiles: (count: number) =>
    count === 1
      ? '1 file could not be uploaded. Retry it, or remove it from the folder and drop the project again.'
      : `${count} files could not be uploaded. Retry them, or remove them from the folder and drop the project again.`,
  retry: 'Retry',
  filesSummary: (count: number, size: string) => `${count} files, ${size}`
}

export type ProjectIntakeCopy = typeof PROJECT_INTAKE_COPY
