import { createHash, createHmac } from 'node:crypto'

const STORAGE_ENDPOINT = 'https://s3.us-east-005.azionstorage.net'
const REGION = 'us-east'
const ATTEMPTS = 8
const REQUEST_TIMEOUT = 60_000

const sha256 = (data) => createHash('sha256').update(data).digest('hex')
const hmac = (key, data) => createHmac('sha256', key).update(data).digest()
const encode = (text) =>
  encodeURIComponent(text).replace(
    /[!'()*]/g,
    (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`
  )
const encodePath = (path) => path.split('/').map(encode).join('/')
const wait = (ms) => new Promise((done) => setTimeout(done, ms))
const unescapeXml = (text) =>
  text
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&')

function signedHeaders({ method, url, headers, hash, accessKey, secretKey, now }) {
  const stamp = now.toISOString().replace(/[-:]|\.\d{3}/g, '')
  const day = stamp.slice(0, 8)
  const all = { ...headers, host: url.host, 'x-amz-content-sha256': hash, 'x-amz-date': stamp }
  const names = Object.keys(all).sort()
  const query = [...url.searchParams]
    .map(([key, value]) => `${encode(key)}=${encode(value)}`)
    .sort()
    .join('&')
  const request = [
    method,
    url.pathname,
    query,
    ...names.map((name) => `${name}:${String(all[name]).trim()}`),
    '',
    names.join(';'),
    hash
  ].join('\n')
  const scope = `${day}/${REGION}/s3/aws4_request`
  const key = [day, REGION, 's3', 'aws4_request'].reduce(hmac, `AWS4${secretKey}`)
  const signature = hmac(key, ['AWS4-HMAC-SHA256', stamp, scope, sha256(request)].join('\n'))
  const { host: _host, ...sent } = all
  return {
    ...sent,
    authorization: `AWS4-HMAC-SHA256 Credential=${accessKey}/${scope}, SignedHeaders=${names.join(';')}, Signature=${signature.toString('hex')}`
  }
}

function textsOf(xml, tag) {
  return [...xml.matchAll(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`, 'g'))].map((match) =>
    unescapeXml(match[1])
  )
}

export function createStorage({
  bucket,
  accessKey,
  secretKey,
  endpoint = STORAGE_ENDPOINT,
  retryDelay = 500
}) {
  async function send(method, key, { query = {}, headers = {}, body = '', missing = false } = {}) {
    const url = new URL(`${endpoint}/${encodePath(bucket)}${key ? `/${encodePath(key)}` : ''}`)
    for (const [name, value] of Object.entries(query)) url.searchParams.set(name, value)
    const hash = sha256(body)
    for (let attempt = 1; ; attempt += 1) {
      let problem
      let pause = 0
      try {
        const response = await fetch(url, {
          method,
          headers: signedHeaders({
            method,
            url,
            headers,
            hash,
            accessKey,
            secretKey,
            now: new Date()
          }),
          body: method === 'PUT' ? body : undefined,
          signal: AbortSignal.timeout(REQUEST_TIMEOUT)
        })
        const data = Buffer.from(await response.arrayBuffer())
        if (missing && response.status === 404) return null
        const failedCopy = headers['x-amz-copy-source'] && data.includes('<Error>')
        if (response.ok && !failedCopy) return data
        problem = `${response.status} ${textsOf(data.toString(), 'Code')[0] ?? ''}`.trim()
        pause = Number(response.headers.get('retry-after')) * 1000 || 0
        if (response.status < 500 && response.status !== 429 && response.status !== 408)
          attempt = ATTEMPTS
      } catch (error) {
        problem = error.cause?.code ?? error.name
      }
      if (attempt >= ATTEMPTS) throw new Error(`${method} ${key || bucket}: ${problem}`)
      await wait(Math.max(pause, retryDelay * 2 ** (attempt - 1) * (0.5 + Math.random())))
    }
  }

  async function listAll(query, tag, next) {
    const found = []
    let page = {}
    do {
      const xml = (await send('GET', '', { query: { ...query, ...page } })).toString()
      for (const item of textsOf(xml, tag))
        found.push({ key: textsOf(item, 'Key')[0], versionId: textsOf(item, 'VersionId')[0] })
      page = textsOf(xml, 'IsTruncated')[0] === 'true' ? next(xml) : null
    } while (page)
    return found
  }

  return {
    get: (key) => send('GET', key, { missing: true }),
    put: (key, body, type) => send('PUT', key, { body, headers: { 'content-type': type } }),
    copy: (from, to, type) =>
      send('PUT', to, {
        headers: {
          'content-type': type,
          'x-amz-copy-source': `/${encodePath(bucket)}/${encodePath(from)}`,
          'x-amz-metadata-directive': 'REPLACE'
        }
      }),
    remove: ({ key, versionId }) =>
      send('DELETE', key, { query: versionId ? { versionId } : {}, missing: true }),
    list: (prefix) =>
      listAll({ 'list-type': '2', prefix }, 'Contents', (xml) => ({
        'continuation-token': textsOf(xml, 'NextContinuationToken')[0]
      })),
    async listVersions(prefix) {
      const next = (xml) => ({
        'key-marker': textsOf(xml, 'NextKeyMarker')[0],
        'version-id-marker': textsOf(xml, 'NextVersionIdMarker')[0]
      })
      const query = { versions: '', prefix }
      return [
        ...(await listAll(query, 'Version', next)),
        ...(await listAll(query, 'DeleteMarker', next))
      ]
    }
  }
}

export async function inParallel(items, limit, run) {
  const queue = items.values()
  const worker = async () => {
    for (const item of queue) await run(item)
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker))
}
