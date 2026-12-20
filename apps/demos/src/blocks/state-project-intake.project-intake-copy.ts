export const PROJECT_INTAKE_COPY = {
  title: 'Drop or choose your project to deploy it',
  description: 'A project folder, or the files inside one. We detect what it is built with.',
  chooseFolder: 'Choose a folder',
  chooseFiles: 'Choose files',
  filesReceived: (count: number, shown = String(count)) =>
    count === 1 ? '1 file received.' : `${shown} files received.`,

  initializing: 'Initializing',
  settingUp: 'Setting up your deployment.',
  uploadPaused: 'Upload paused',
  pausedTitle: (uploaded: string, total: string, failed: string) =>
    `Paused: ${uploaded} of ${total} uploaded, ${failed} failed`,
  failedFiles: (count: number, shown = String(count)) =>
    count === 1
      ? '1 file could not be uploaded. Try it again, or remove it from the folder and drop the project again.'
      : `${shown} files could not be uploaded. Try them again, or remove them from the folder and drop the project again.`,
  retry: 'Try again',
  filesSummary: (count: number, size: string, shown = String(count)) =>
    count === 1 ? `1 file, ${size}` : `${shown} files, ${size}`
}

export type ProjectIntakeCopy = typeof PROJECT_INTAKE_COPY
