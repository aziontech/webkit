import { parseUrls } from '../navigation-check.js'

const KNOWN_FLAGS = new Set([
  '--dry-run',
  '--strict',
  '--recommended',
  '--yes',
  '-y',
  '--no-icons',
  '--no-entry',
  '--no-ci',
  '--check',
  '--force',
  '--json',
  '--with-guidelines',
  '--no-lint',
  '--claude',
  '--rehash',
  '-h',
  '--help'
])
const VALUE_FLAGS = new Set([
  '--format',
  '--fail-on',
  '--from',
  '--dest',
  '--variant',
  '--example',
  '--max-warnings',
  '--url',
  '--width',
  '--timeout',
  '--allow-host',
  '--template',
  '--surface',
  '--page'
])

const NEGATIVE_NUMBER = /^-\d/

const isValue = (arg) => arg !== undefined && (!arg.startsWith('-') || NEGATIVE_NUMBER.test(arg))

function splitValues(args) {
  const values = {}
  const missingValues = []
  const rest = []
  for (let i = 0; i < args.length; i++) {
    const a = args[i]
    if (!VALUE_FLAGS.has(a)) {
      rest.push(a)
    } else if (isValue(args[i + 1])) {
      values[a] = args[i + 1]
      i += 1
    } else {
      missingValues.push(a)
    }
  }
  return { values, missingValues, rest }
}

export function parseArgs(argv) {
  const { values, missingValues, rest } = splitValues(argv.slice(2))

  const flagList = rest.filter((a) => a.startsWith('-'))
  const unknown = flagList.filter((f) => !KNOWN_FLAGS.has(f))
  const flags = new Set(flagList)
  const [command = null, ...positionals] = rest.filter((a) => !a.startsWith('-'))

  return {
    command,
    unknown,
    missingValues,
    dryRun: flags.has('--dry-run'),
    recommended: flags.has('--recommended') && !flags.has('--strict'),
    yes: flags.has('--yes') || flags.has('-y'),
    noIcons: flags.has('--no-icons'),
    noEntry: flags.has('--no-entry'),
    noCi: flags.has('--no-ci'),
    help: flags.has('-h') || flags.has('--help'),
    format: values['--format'],
    failOn: values['--fail-on'],
    from: values['--from'],
    args: positionals,
    check: flags.has('--check'),
    force: flags.has('--force'),
    json: flags.has('--json'),
    withGuidelines: flags.has('--with-guidelines'),
    noLint: flags.has('--no-lint'),
    claude: flags.has('--claude'),
    rehash: flags.has('--rehash'),
    dest: values['--dest'],
    variant: values['--variant'],
    example: values['--example'],
    maxWarnings: values['--max-warnings'],
    urls: parseUrls(values['--url']),
    width: values['--width'],
    timeout: values['--timeout'],
    allowHost: values['--allow-host'],
    template: values['--template'],
    surface: values['--surface'],
    pages: values['--page'],
    strict: flags.has('--strict')
  }
}
