const HTML_TAG = /<html\b[^>]*>/i
const LANG_ATTRIBUTE = /\slang\s*=\s*(["'])(.*?)\1/i

export function patchHtmlLang(src) {
  const tag = src.match(HTML_TAG)?.[0]
  if (!tag) return src
  const lang = tag.match(LANG_ATTRIBUTE)
  if (lang?.[2]?.trim()) return src
  const next = lang
    ? tag.replace(LANG_ATTRIBUTE, ' lang="en"')
    : tag.replace(/^<html\b/i, (name) => `${name} lang="en"`)
  return src.replace(tag, next)
}
