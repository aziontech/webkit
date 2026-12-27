# Object names, built-in strings and the edge prefix

Part of [Interface text](../SKILL.md), which holds the rules every string follows.

## Labels built from data

A label built from data (a generic list, create or delete screen for many resources) keeps this
rule by storing each noun in every form the copy needs (`network list` for an item, in a sentence
or an action, `Network Lists` for the page) and picking the form by position. Code never changes the case of a noun: no `.toLowerCase()`, `.toUpperCase()` or
title-casing of a key (`Create waf`, `Create crl`, `Tls`). A label is never a humanized API key.

## The `edge` prefix

`Edge` is not part of any object's name, and it is not a fact about an object worth telling the
reader. It survives in exactly two places, and nowhere else.

**Never as a prefix on a product or entity name.** The object is an `Application`, a `Function`, a
`Firewall`, a `Connector`. The prefix is the older name for the same thing, so a screen carrying it
gives one object two names, which is the bug the terminology rule exists for.

✅ `Application`, `Function`, `your applications`. ❌ The word Edge in front of any of them.

**Never as a location in a description.** `served at the edge`, `runs on the edge`,
`stops serving traffic at the edge`: in every one of these the phrase can be deleted and the sentence
says the same thing, because the reader has no other place to serve from. Say what the object does,
not where the network does it.

```
❌ An application is the code and configuration served at the edge.
✅ An application is the code Azion runs, and the configuration it runs with.

❌ When disabled, the application is created but stops serving traffic at the edge.
✅ When disabled, the application is created but does not serve traffic.

❌ Build ultra-low latency functions that run on the edge.
✅ Build ultra-low latency functions that run on Azion.
```

**The two places it stays.** Both are cases where deleting the word loses information:

| Keep | Because |
| --- | --- |
| A product whose registered name has it (`Edge DNS`) | It is the name, capitalized like every product name. It changes here only when the product itself is renamed |
| A layer the reader is choosing between (`Edge cache` beside `Browser cache`) | The word is the distinction. Two caches with one name is worse than the prefix |

Everywhere else, deleting `edge` shortens the sentence and costs the reader nothing.

## Strings the components ship

Built-in strings (the ones Azion UI components ship: Close, Previous page, No results found., Step 2
of 4) are not yours to write. They live in the message catalogs,
`@aziontech/ui/src/locales/en/` (one module per component) and `pt-BR.ts` (plus `es.ts`), and follow these rules in
both languages: sentence case in English and in Portuguese, the same verb for the same action (Fechar,
Remover, Copiar), `{name}` placeholders kept as they are. Mount `ConfigProvider` with the user's
locale (and the `pt-BR` or `es` catalog from `@aziontech/ui/locales/<tag>` in `catalogs`) instead of passing translated labels to each component; override a catalog string with its
`messages` prop only when the product glossary says so. Pass a label prop only to say something more
specific than the catalog (`aria-label="Close deployment logs"`).
