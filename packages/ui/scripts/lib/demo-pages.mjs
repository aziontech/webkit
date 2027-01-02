const SITE = 'https://design.azion.run'
const INDEX_PAGE = 'product-ui/demos.md'
const GROUPS = [
  ['app', 'Console'],
  ['site', 'Website'],
  ['docs', 'Docs']
]

const list = (items) => items.map((item) => `- ${item}`).join('\n')
const section = (heading, items) => (items.length ? [heading, list(items)] : [])
const code = (text) => `\`${text}\``
const firstSentence = (text) => /^.*?[.!?](?=\s|$)/s.exec(text)?.[0] ?? text
const installOf = (flow) => `npx @aziontech/ui add flow/${flow.name}`

const addressOf = (index, url) => `${index.base}${url}`

function demoSteps(index, flow) {
  return flow.guide.steps.flatMap((step) => {
    const route = index.routes.find((entry) => entry.path === step.path)
    if (!route) return []
    return [
      {
        ...step,
        title:
          flow.items.find((item) => item.url === route.url)?.label ?? route.title.split(' - ')[0],
        url: route.url,
        page: route.files.at(-1),
        blocks: route.blocks.map((block) => block.id)
      }
    ]
  })
}

function demoPage(index, flow, blocks) {
  const { guide } = flow
  const blockLink = (id) => `[${code(id)}](../../blocks/${id}.md)`
  const steps = demoSteps(index, flow).map(
    (step, at) =>
      `${at + 1}. **${step.title}**, ${code(step.path)}. ${step.text} Page: ${code(step.page)}.${step.blocks.length ? ` Blocks: ${step.blocks.map(blockLink).join(', ')}.` : ''}`
  )
  const url = `${index.page}/${flow.name}`
  const open = addressOf(index, flow.items[0].url)
  const front = {
    title: flow.title,
    description: firstSentence(guide.purpose),
    install: installOf(flow),
    url,
    md_url: `${url}.md`,
    demo_url: open
  }
  return [
    `---\n${Object.entries(front)
      .map(([key, value]) => `${key}: ${JSON.stringify(value)}`)
      .join('\n')}\n---`,
    `# ${flow.title}`,
    `> ${guide.purpose}`,
    list([
      `Install: ${code(installOf(flow))} (${flow.fileCount} files)`,
      `Open: ${open}`,
      `MCP: ${code(`search_demos("${flow.title.toLowerCase()}")`)}`
    ]),
    '## When to use',
    list(guide.whenToUse),
    '## When not to use',
    list(guide.whenNotToUse),
    '## Steps',
    steps.join('\n'),
    ...section(
      '## States',
      guide.states.map(
        (state) => `[${state.name}](${addressOf(index, state.address)}): ${state.text}`
      )
    ),
    '## Adapt it',
    list(guide.adapt),
    ...section(
      '## Blocks',
      flow.blocks.map((id) => `${blockLink(id)}: ${firstSentence(blocks[id]?.summary ?? id)}`)
    ),
    '## Files',
    `The command writes ${flow.fileCount} files: the pages and shared files below, the copies of ${flow.installBlocks.length} blocks and their parts, and two files of routes (the flow's own, and the one that joins every flow in the app).`,
    '### Pages',
    list(flow.pages.map(code)),
    ...section('### Shared files', flow.shared.map(code)),
    ''
  ].join('\n\n')
}

function indexEntry(index, flow) {
  const name = flow.guide
    ? `[${flow.title}](demos/${flow.name}.md)`
    : `[${flow.title}](${addressOf(index, flow.items[0]?.url ?? '')})`
  return `${name}: ${flow.description} ${flow.routes.length} ${flow.routes.length === 1 ? 'step' : 'steps'}. Install: ${code(installOf(flow))}.`
}

export function demoPages(index, blocks) {
  const surfaceOf = (flow) => index.routes.find((route) => route.flow === flow.name)?.surface
  const groups = GROUPS.flatMap(([surface, title]) => {
    const flows = index.flows.filter((flow) => surfaceOf(flow) === surface)
    return flows.length ? [`## ${title}`, list(flows.map((flow) => indexEntry(index, flow)))] : []
  })
  const files = Object.fromEntries(
    index.flows
      .filter((flow) => flow.guide)
      .map((flow) => [`product-ui/demos/${flow.name}.md`, demoPage(index, flow, blocks)])
  )
  files[INDEX_PAGE] = [
    '# Azion UI demos',
    '> Every demo flow: real pages built from Azion UI blocks, on sample data. Install one with `npx @aziontech/ui add flow/<name>`, which writes its pages, the block copies they import and their sample data.',
    ...groups,
    ''
  ].join('\n\n')
  return files
}

export function demosIndexLine(index) {
  return `- [Every demo flow, with what it shows](${INDEX_PAGE}): ${index.flows.length} flows of working pages built from blocks, at ${SITE}/demos. Install one with \`npx @aziontech/ui add flow/<name>\`.`
}
