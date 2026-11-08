# i18n

English and French for the demo site, with `svelte-i18n`. It lives in `src/demo`, so the library never ships it and library code never imports it.

```ts
import { t, href } from '$demo/i18n';
```

```svelte
<Heading level={1}>{t('landing.aSvelte5Component')}</Heading>
<Button href={href('/demo/form')}>{t('landing.browseTheComponents')}</Button>
```

## Messages

| Where                     | Holds                                                                                            |
| ------------------------- | ------------------------------------------------------------------------------------------------ |
| `messages/en/<area>.json` | the English of every key: `{ "docs.import": "Import {name}" }`. Nothing in the markup repeats it |
| `messages/fr/<area>.json` | the same keys in French. `i18n.test.ts` fails when the two sets differ                           |
| `messages/fr/dyn.json`    | French for text that **comes from data** and has no English file (see below)                     |

A key is `area.camelName`. The area is the part of the site that owns it (`landing`, `docs`, `shell`, `helpers`, `tokens`, `pages`, `seo`, `components`); text used by more than one area goes under `common`. Placeholders are ICU: `t('docs.import', { name })` fills `{name}`, and plurals are written `{count, plural, one {# prop} other {# props}}`. Messages that carry values must not contain a straight apostrophe.

### Text that comes from data

Registry descriptions, `DemoSection` titles and descriptions, token labels and the gallery entries are English strings in their own data files; the build walker even requires a `DemoSection` title to be a string literal. `t(text)` accepts such a text: it is not shaped like a key, so it is looked up under `dyn.<slug>.<hash>` (`keys.ts`: the first four words in camelCase, then an FNV-1a hash of the text). English shows the text itself, French shows `messages/fr/dyn.json`. Change an English sentence in the data and its French entry has to be re-keyed, which `i18n.test.ts` catches for the registry.

## How a page picks its language

The language is the URL: `/fr/...` is French, everything else English. Nothing global switches it.

- `src/hooks.ts` `reroute` serves `/fr/x` from the route of `/x`; `src/hooks.server.ts` writes `<html lang>`.
- `routes/+layout.ts` calls `loadCatalog(lang)`, which only fetches the messages. It must stay free of side effects on shared state: SvelteKit runs it when a link is hovered.
- `t()` reads the language from `page.url`, so it is reactive and needs no store. Outside a page it answers in English. A `load` function that builds text passes the language explicitly (`componentMeta(…, localeFromPath(url.pathname))`) after `await parent()`, which is what fetches the messages.
- `href(path)` returns the path in the reader's language; `localizedPath`, `stripLocale` and `alternates` (in `locales.ts`) are the pure versions the sitemap and `<Seo>` use.

## What is translated

Only the docs. The example apps under `/demo/pages/<slug>` are fictional English interfaces: one URL, no `hreflang`, plain links allowed (`isLocalized` in `locales.ts` is the rule). Code samples, prop names, component names and the JSDoc summaries read from component source stay in English.

## Imports

Inside `src/demo`, import this folder relatively (`'../../i18n'`) like every other folder. Routes use `$demo/i18n`. The hooks import `locales` directly, not the barrel, because the barrel pulls in `svelte-i18n` and `$app/state` and the hooks must stay light.

## Adding a language

Add it to `LOCALES` and `PREFIX` in `locales.ts`, add `messages/<code>/` with the same keys, and give `SITE.locales` its Open Graph code. The sitemap, `hreflang` and `LanguageSwitch` follow from `LOCALES`.
