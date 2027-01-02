import type { DeploymentLogTuple } from './deployment-steps'

export const CREATE_TEMPLATE_APP_NAME = 'hello-world'
export const CREATE_TEMPLATE_DOMAIN = 'h3llo9wq2x.map.azionedge.net'

export const DEPLOYMENT_LOGS = {
  token: {
    logs: [
      ['13:47:33', '[TASK] - #. Deploy started successfully!'],
      ['13:47:33', '[TASK] - #. Creating Azion token!'],
      ['13:47:35', '[TASK] - #. Add to Azion CLI!'],
      ['13:47:36', '[TASK] - #. Token added successfully!']
    ],
    failLogs: [
      ['13:47:33', '[TASK] - #. Deploy started successfully!'],
      ['13:47:34', '[TASK] - #. Creating Azion token!'],
      ['13:47:35', '[ERROR] - # Could not create an Azion token'],
      ['13:47:35', '401 Unauthorized: the personal token has expired'],
      ['13:47:36', '[ERROR] - # Deployment aborted.']
    ]
  },
  clone: {
    logs: [
      ['13:47:37', '[TASK] - # Current directory: vue/vue3-vite-static/'],
      ['13:47:38', '[TASK] - #. Cloning template!'],
      ['13:47:39', 'Receiving objects: 100% (312/312), 1.14 MiB'],
      ['13:47:40', '[TASK] - #. Template cloned successfully!']
    ],
    failLogs: [
      ['13:47:37', '[TASK] - # Current directory: vue/vue3-vite-static/'],
      ['13:47:38', '[TASK] - #. Cloning template!'],
      ['13:47:39', '[ERROR] - # Could not clone the template repository'],
      ['13:47:39', '403 Forbidden: the GitHub App is not installed on this scope'],
      ['13:47:40', '[ERROR] - # Deployment aborted.']
    ]
  },
  install: {
    logs: [
      ['13:47:41', '[TASK] - # npm install'],
      ['13:47:45', 'npm warn deprecated inflight@1.0.6: this module is not supported'],
      ['13:47:48', 'added 478 packages, and audited 479 packages in 9s'],
      ['13:47:48', '24 vulnerabilities (5 low, 7 moderate, 10 high, 2 critical)'],
      ['13:47:49', '[TASK] - # Dependencies installed successfully!']
    ],
    failLogs: [
      ['13:47:41', '[TASK] - # npm install'],
      ['13:47:47', '[ERROR] - # npm install exited with code 1'],
      ['13:47:48', 'ERESOLVE could not resolve peer dependency vue@^3.5.0'],
      ['13:47:49', '[ERROR] - # Deployment aborted.']
    ]
  },
  build: {
    logs: [
      ['13:47:50', '[TASK] - # Build template'],
      ['13:47:52', 'vite v6.0.7 building for production...'],
      ['13:47:56', '214 modules transformed · dist/assets 1.2 MB'],
      ['13:47:57', '[TASK] - # Build completed successfully!']
    ],
    failLogs: [
      ['13:47:50', '[TASK] - # Build template'],
      ['13:47:52', 'vite v6.0.7 building for production...'],
      ['13:47:56', '[ERROR] - # Build failed with exit code 1'],
      ['13:47:56', "src/main.js: Cannot find module '@azion/config'"],
      ['13:47:57', '[ERROR] - # Deployment aborted.']
    ]
  },
  upload: {
    logs: [
      ['13:47:58', '[TASK] - # Uploading static assets to Object Storage'],
      ['13:47:59', 'create mode 100644 src/main.js'],
      ['13:47:59', 'create mode 100644 src/router/index.js'],
      ['13:48:01', '[TASK] - # 24 files uploaded (1.2 MB)'],
      ['13:48:02', '[TASK] - # Upload completed successfully!']
    ],
    failLogs: [
      ['13:47:58', '[TASK] - # Uploading static assets to Object Storage'],
      ['13:48:00', '[ERROR] - # Object Storage returned 503 Service Unavailable'],
      ['13:48:02', '[ERROR] - # Upload interrupted at 14/24 files.']
    ]
  },
  application: {
    logs: [
      ['13:48:03', '[TASK] - # Creating Application'],
      ['13:48:05', '[TASK] - # Cache Setting __DEFAULT__ created'],
      ['13:48:07', '[TASK] - # Application created successfully!']
    ],
    failLogs: [
      ['13:48:03', '[TASK] - # Creating Application'],
      ['13:48:05', '[ERROR] - # Application could not be created'],
      ['13:48:06', '403 Forbidden: the account has reached its application limit'],
      ['13:48:07', '[ERROR] - # Deployment aborted.']
    ]
  },
  rules: {
    logs: [
      ['13:48:08', '[TASK] - # Configuring Rules Engine and cache policies'],
      ['13:48:09', "[TASK] - # Rule 'Deliver Static Assets' created"],
      ['13:48:11', '[TASK] - # Rules Engine configured successfully!']
    ],
    failLogs: [
      ['13:48:08', '[TASK] - # Configuring Rules Engine and cache policies'],
      ['13:48:09', '[ERROR] - # Rules Engine rejected the configuration'],
      ['13:48:10', "409 Conflict: rule 'default-cache' already bound to this domain"],
      ['13:48:11', '[ERROR] - # Deploy finalized with errors. Nothing was published.']
    ]
  },
  deploy: {
    logs: [
      ['13:48:12', "branch 'main' set up to track 'origin/main'."],
      ['13:48:13', '[TASK] - #. Set Azion Personal Token in the repository.'],
      ['13:48:15', '[TASK] - #. Deploy finalized successfully!']
    ],
    failLogs: [
      ['13:48:12', "branch 'main' set up to track 'origin/main'."],
      ['13:48:13', '[ERROR] - # Could not set the Azion Personal Token in the repository'],
      ['13:48:14', '403 Forbidden: the GitHub App cannot write repository secrets'],
      ['13:48:15', '[ERROR] - # Deploy finalized with errors. Nothing was published.']
    ]
  }
} satisfies Record<string, { logs: DeploymentLogTuple[]; failLogs: DeploymentLogTuple[] }>

export const CREATE_TEMPLATE_LOGS = {
  clone: [
    ['10:02:11', '[TASK] - #. Cloning template javascript-starter'],
    ['10:02:12', 'Receiving objects: 100% (14/14), 6.2 KiB'],
    ['10:02:13', '[TASK] - #. Template cloned successfully!', 'success']
  ],
  build: [
    ['10:02:14', '[TASK] - # Building with preset javascript'],
    ['10:02:16', 'Bundled main.js into .edge/worker.js (3.1 KB)'],
    ['10:02:17', '[TASK] - # Build completed successfully', 'success']
  ],
  upload: [
    ['10:02:18', '[TASK] - # Uploading source files'],
    ['10:02:20', '[TASK] - # Upload completed successfully!', 'success']
  ],
  deploy: [
    ['10:02:21', `[TASK] - # Workload ${CREATE_TEMPLATE_APP_NAME} created`],
    ['10:02:23', `Domain: https://${CREATE_TEMPLATE_DOMAIN}`],
    ['10:02:24', '[TASK] - #. Your Application was deployed successfully', 'success']
  ]
} satisfies Record<string, DeploymentLogTuple[]>
