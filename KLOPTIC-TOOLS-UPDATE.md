# Kloptic practical tools update — offline merge instructions

## Included
- Ten browser-based interactive tools and individual short guides.
- New /tools hub, homepage cards near the top, navigation tab, sitemap entries and relevant article links.
- Privacy disclosure for client-side processing.
- Four editable Markdown article drafts, plus a 20-topic quality-first editorial roadmap.
- Small pure calculation test suite.

No database changes, no secret values, no generated build folders, no existing public assets, no automatic publishing. This is a patch against the provided components.zip, not a complete replacement project. The existing website design, articles, admin dashboard and AdSense setup are preserved. The main navigation's Featured item is replaced by Free tools; Featured remains on the homepage.

## Merge safely
1. Back up C:\Users\HomePC\Desktop\orvexa separately outside the repository.
2. Extract this ZIP into a temporary directory. Copy its contents into the orvexa project root, accepting replacement for the named source files. Merge folders, do not replace entire folders. Retain existing app, public, node_modules, .env.local and .gitignore files not included here.
3. In PowerShell inside your project:

```powershell
node scripts/test-kloptic-tools.mjs
npm run build
npm run dev
```

4. Visit http://localhost:3000/tools. Test all ten utilities, the home cards, mobile view, dark/light theme, and navigation. Use example inputs, never real passwords or confidential files.
5. Open a genuine article linked from a relevant tool. Verify that the link works in your actual published data. Check /sitemap.xml lists the new tool URLs. Verify /robots.txt and /ads.txt are unchanged and correct.

### Sample test cases
- Browser: run check, resize viewport, run again.
- Password: use fictional short/repeated and long/random-pattern strings.
- Photo: use a non-sensitive JPEG; download the PNG, open and inspect with a local metadata viewer.
- Mobile data: 60 min at 500 MB/hr and 60 min at 100 MB/hr for 30 days = 18 GB.
- SHA-256: create a harmless file containing abc with no newline; compare its digest to ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad.
- JSON: validate {"a":1}, then test {"a":1,} to see an error.
- Metrics: TP=80 FP=20 FN=40 TN=860 gives 80% precision, 66.67% recall and 94% accuracy.
- Inventory: 8 units/day, 5 days lead time, 12 buffer = 52 units.
- Invoice: quantity 3, unit 2,000, 10% discount, 5% additional charge = 5,670.
- Study: 125 min, 25 focus, 5 break = 4 focus blocks, 15 min breaks, 10 left.

## Commit only the intended files

```powershell
git status --short
git --literal-pathspecs add -- app/tools components/tools lib/tool-catalog.ts lib/tool-math.ts app/globals.css app/page.tsx app/sitemap.ts "app/articles/[slug]/page.tsx" app/privacy/page.tsx components/public/SiteHeader.tsx scripts/test-kloptic-tools.mjs content/practical-editorial KLOPTIC-GROWTH-PLAN.md KLOPTIC-TOOLS-UPDATE.md
git diff --cached --stat
git ls-files -ci --exclude-standard
git commit -m "Add practical reader tools and editorial plan"
git push origin main
```

Check any staged files before committing; do not include credentials, copied environment files, cache databases, node_modules or generated deployment artifacts. Do not bypass GitHub push protection. Rotate previously exposed credentials if you have not already.

## After Netlify deploys successfully
Check https://klopticmedia.netlify.app/tools and each linked page. Confirm production sitemap and canonical use the correct site address. Resubmit the sitemap in Search Console if needed. Review each of the four Markdown drafts manually in your own editor/admin panel. They are not imported or published by the update. Complete the tests and add genuine screenshots before publication; follow the roadmap rather than adding another huge generic batch.

## Testing and limitations
The calculation test script checks 10 unique catalog entries and 13 calculation/validation assertions. TypeScript type checking was also run. The complete production build was blocked in this environment by the existing Google Fonts resolver; the user's real dependencies and network are required to verify the full build. No live database or deployment was used, and actual browser interactions with files have not been verified. Browser tools have no input-upload API and are designed to run locally. The existing analytics component excludes tool routes; keep this privacy-oriented behaviour for now and use Search Console for organic impressions/clicks. Approval is not guaranteed.
