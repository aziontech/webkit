import eslintConfig from '../../eslint.config.js'

export default [
  ...eslintConfig,
  {
    ignores: [
      'test-results/**',
      'test-results-engines/**',
      'playwright-report/**',
      'playwright-report-engines/**',
      'baselines/**',
      'baseline-review/**'
    ]
  }
]
