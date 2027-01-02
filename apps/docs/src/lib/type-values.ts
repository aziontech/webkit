import { plainText } from './html-tables.ts'

const QUOTED = /^'[^']+'$/
const ONLY_CODE = /^<code\b[^>]*>([^<]*)<\/code>$/

export function typeMembers(type: string): string[] {
  return type
    .split(' | ')
    .map((member, position, all) => (position < all.length - 1 ? `${member} |` : member))
}

export function unionValues(type: string): string[] {
  const members = type.split(' | ').map((member) => member.trim())
  return members.length > 1 && members.every((member) => QUOTED.test(member))
    ? members.map((member) => member.slice(1, -1))
    : []
}

const ATOM_LENGTH = 20

export const isAtom = (member: string) =>
  member.split(' ').length <= 2 && member.length <= ATOM_LENGTH

export const isCodeCell = (html: string) => ONLY_CODE.test(html.trim())

export function unionCell(html: string): string[] {
  const code = ONLY_CODE.exec(html.trim())
  return code ? unionValues(plainText(code[1])) : []
}

const PLAIN_HEADER =
  /^(?:type|payload|scope|props|value|hex|description|why|what (?:it|goes|the page)\b.*|notes)$/i

const EVENT_LEAD = /^(?:prop \/ )?event$/i

export const isPlainHeader = (header: string, lead = '') =>
  PLAIN_HEADER.test(header.trim()) ||
  (header.trim().toLowerCase() === 'when' && EVENT_LEAD.test(lead.trim()))
