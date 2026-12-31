# Deltanova

Three entry points for an operations team deciding whether to try a paid workflow pilot. The Spanish and English versions share the same example and review tool.

| Entry point | Spanish | English | What we are testing |
| --- | --- | --- | --- |
| Purchase approval | [Home](https://deltanova.io/) | [Home](https://deltanova.io/en) | Does a decision at an exact threshold get a buyer to try their own example? |
| Frontier Insiders | [Comparar](https://deltanova.io/cambios) | [Compare](https://deltanova.io/en/changes) | Do people verify changes and take away a report? |
| Pilot | [Piloto](https://deltanova.io/piloto) | [Pilot](https://deltanova.io/en/pilot) | Does quantifying review hours lead to a scoped conversation? |

Each page stands alone. These are distinct destinations, with no randomized allocation. No customer examples, testimonials or projected savings. The 15-minute calendar and email links are direct. The previous application API is kept for existing integrations, with its existing managed credentials. The new pages do not depend on it.

## Local checks

Use Node 22.23.4 and npm. No credentials or database are required for the public site and tests. Fonts are fetched at build time and served from the site.

```sh
npm ci
npm run lint
node --experimental-strip-types --test tests/*.test.mjs
npm run build
npm run start
```

For development use `npm run dev`. The Check workflow repeats the isolated checks on pull requests and pushes to main.

Try 4,999,999, 5,000,000 and 5,000,001 pesos. Only the middle order changes hands. In the comparison, verify three example changes, paste a fictional pair, check a row and download the review. Check that the old and new lines in the download match their originals. Try the pilot with 18 reviews at 20 minutes each and expect 6 hours. Verify the calendar has open slots without booking one. Check narrow and wide screens and both languages.

## Data and interpretation

The browser matches plain text lines, then highlights changed tokens. Exact, unique moves can be recognized. A line pairing is a suggestion. Empty lines and differences in line endings are ignored. Longer paragraphs use approximate highlighting and retain the full source. Limits are 40,000 characters and 500 lines per input. Nothing is sent to a model. The optional instruction can be copied separately. A person checks the source and decides what it means.

The browser posts only a fixed event, page, language and source category to `/api/signal`. No document contents, amounts, IDs or free text belong in that payload. The endpoint validates fields and writes a single structured [journey] entry in existing Vercel runtime logs. The site does not persist pasted content. Use `?utm_source=qa` for test visits. Other recognized tags are `linkedin`, `x` and `frontier`. Attribution applies to the tagged page only.

Read the project's Vercel logs for `[journey]` within the available retention window and exclude `qa`. Count actions by entry point and source. Compare, review, export, calendar and email are events, not distinct people. Reconcile with confirmed bookings, replies and payments separately. Never publish personal records in this repository.

## Release and rollback

Build from a clean copy of the reviewed commit. Use the existing Vercel project `deltanova-next`, verify its owner and project ID with `vercel project inspect --non-interactive` and note the current production URL. A repository checkout must exclude local design archives and private environment files.

```sh
vercel deploy --prod --skip-domain --yes
vercel curl /cambios --deployment "$CANDIDATE"
vercel promote "$CANDIDATE"
```

Set CANDIDATE to the staged deployment URL printed by deploy. Promote after GitHub checks pass and the staged pages and share images respond. Verify all public routes, /privacy and /sitemap.xml at deltanova.io. Use a synthetic comparison and verify a 204 response for a QA signal. Never submit a test lead or reserve a real calendar slot.

For rollback, promote the last verified production URL with `vercel rollback "$PREVIOUS"`, verify the public alias and revert the corresponding code change through a pull request. No database migration is required for these pages.
