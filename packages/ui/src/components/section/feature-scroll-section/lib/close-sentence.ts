const CLOSED = /[.!?…:。！？：؟۔।]["'”’»)\]]*$/

export function closeSentence(text: string): string {
  const lead = text.trim()
  return !lead || CLOSED.test(lead) ? lead : `${lead}.`
}
