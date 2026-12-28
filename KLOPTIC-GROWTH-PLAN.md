# Kloptic: a reader-first editorial and growth plan

The December Search Console screenshot showed 9 clicks, 202 impressions, 4.5% CTR and average position 26.6 over 28 days. Those numbers are a baseline, not an AdSense verdict. The query "what information does my browser reveal" had 26 impressions, plus seven for a similar query. Prioritise this topic rather than starting hundreds of unrelated articles.

## First release

This update adds a hub and ten interactive tools with individually written instructions, limitations and examples. Four substantial article drafts are supplied separately. Existing articles and their URLs are not deleted, overwritten, or imported into Supabase. Three drafts are revisions of existing content; one is a proposed new article. Check each in the admin panel first, preserve existing URLs, review facts, complete the real tests and add original screenshots. Do not publish multiple versions of one article.

The ten tools cover browser privacy, password patterns, photo re-encoding, file hashes, JSON, mobile data, classification metrics, stock reorder levels, invoice totals and study time. They make the site useful without requiring readers to sign in.

## Editorial queue: 20 focused assignments (four drafts supplied; other 16 are planning briefs, not finished articles)

| # | Reader problem and assignment | Approach / useful evidence |
|---|---|---|
| 1 | What information does a browser reveal? | Revise existing page; compare normal/private windows using our checker; original comparison screenshot. |
| 2 | GitHub GH013 blocks a push | Draft supplied; demonstrate dummy tracked file cleanup in a test repo. |
| 3 | Remove photo location metadata before sharing | Revise existing article; inspect an original and locally exported copy. |
| 4 | Precision vs recall is confusing | Revise existing guide; two synthetic confusion matrices and calculator screenshots. |
| 5 | Disconnecting a connected account: does it delete data? | Clarify which product the query means first; use its official current data policy; distinguish revoking access vs deleting stored data. |
| 6 | Why a site is crawled but not indexed | Walk through Search Console URL inspection, canonical, robots and usefulness; redact your own site details if needed. |
| 7 | Mobile data disappears too quickly | Measure one ordinary session on your phone, enter results into calculator; distinguish estimates from measured usage. |
| 8 | Check a downloaded file's SHA-256 | Revise existing checksum page; compare two harmless text files with a published digest. |
| 9 | JSON parse errors in JavaScript | Use small deliberately broken examples and explain fixes; link validator. |
| 10 | Is my password pattern predictable? | Demonstrate fictional examples only; direct readers to password managers and MFA. |
| 11 | Netlify site loads but article URL is 404 | Reproduce in a small test project; distinguish App Router dynamic routes and deployment configuration. |
| 12 | GitHub cannot resolve host | Use real diagnostic commands and safe checks; do not disclose network credentials. |
| 13 | Why a deployed sitemap is empty or returns an error | Inspect HTTP response, server logs and published records with a safe test environment; do not expose DB keys. |
| 14 | Build succeeds locally but fails on deploy | Compare Node version, lockfile, environment variable names and logs; use a harmless reproduction. |
| 15 | How to know when a shop should reorder | Use a synthetic stock sheet, include delivery delay and committed stock; link reorder calculator. |
| 16 | An invoice discount changes the expected total | Show subtotal, discount and charge order, simple arithmetic; link invoice calculator; avoid tax claims. |
| 17 | Organise study notes when time is limited | Revise existing study-notes article; demonstrate retrieval practice worksheet and study planner. |
| 18 | Smartphone file sharing reveals more than expected | Compare a harmless original with redacted sharing copy; cover visible and embedded information; link photo article. |
| 19 | Distinguish browser permissions from account permissions | Compare local website settings and an official account revocation workflow; no private screenshots. |
| 20 | How to prevent committing private environment files | Extend GH013 article if overlapping; show dummy .gitignore and tracked-file inspection in a test repo. |

## Sequence

Week 1: Deploy tools; test on mobile and desktop. Complete and update browser privacy, metadata and GH013 guides.
Week 2: Complete classification guide and query-driven account/indexing assignments. Use Search Console's Queries and Pages reports to identify missing intent.
Week 3: Improve actual troubleshooting guides and link each from relevant pages. Complete only articles you can verify.
Week 4: Improve the existing most-impressed pages, look for duplicate or weak content, and consolidate selectively. Request indexing for updated canonical URLs where appropriate. Review AdSense Site status and ads.txt separately.

No requirement to publish a set number a day. Do not bulk-publish these briefs. Improve a few pages well; retain useful pages, update thin ones, and consolidate demonstrable duplicates after reviewing referrals and search visibility. Do not delete an indexed page just because it has few clicks.

## Pre-publication quality gate

- Answer an identifiable reader question in the opening.
- Provide correct, usable steps, concrete inputs/results and limitations.
- Verify steps yourself, and label illustrative data as illustrative.
- Link primary documentation when a factual claim needs it.
- Add a genuinely relevant original screenshot, diagram or sample file (never a fabricated test or an irrelevant stock photo). Use descriptive alt text, and redact personal details.
- Check that the topic is not a duplicate of an existing article.
- Attribute the real author/reviewer, accurately represent experience, and use AI assistance only with an editorial check.
- Check mobile presentation, published URL, internal links, title and canonical.

## AdSense and measurement

No numeric traffic target or paid domain guarantees approval. A generic rejection does not establish the cause. Review the precise account or site status in the official dashboard. Confirm ads.txt and publisher ID, public accessibility and original helpful content. Google's Search documentation on helpful, reliable, people-first content and AI-generated content:
- https://developers.google.com/search/docs/fundamentals/creating-helpful-content
- https://developers.google.com/search/docs/fundamentals/using-gen-ai-content

Use Search Console's 28-day window to compare impressions, clicks and the leading queries/pages; do not assume a result after one day. Use real visitors and legitimate promotion, never buy artificial traffic. Approval is Google's decision.
