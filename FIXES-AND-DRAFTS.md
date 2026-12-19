# Kloptic Media — offline repair copy
December 19, 2026

## Safety and scope
This is a separate editable Next.js source archive, NOT a deployment. No database, hosting account, AdSense account, publication status, newsletter, or Git remote was changed. The input archive included build caches and private environment files; these were not copied into the output. Preserve your own current private .env.local, .dev.vars (if used), deployment settings and existing public assets. Rotate credentials if the uploaded environment files have ever been exposed to someone who should not have them.

## Source repairs
- Added /editorial-policy, linked from collective bylines, information navigation, and sitemap; no invented authors, qualifications or personal experience. Confirm the proposed standards describe your actual editorial workflow before deploying.
- Search page footer now points to /about and /contact instead of old Orvexa email; terms and editorial links included. Header About points to the actual About page. Category pages now have information footer links.
- Existing dedicated /category/[slug] routes and visible/structured breadcrumbs preserved. Legacy homepage category filter URLs now redirect to category pages. Homepage page numbers use their own canonical URLs; invalid or out-of-range pages give not-found rather than a misleading duplicate. Policy pages have canonical URLs.
- Reused the existing gated Advertisement component in place of empty ad placeholders; it returns nothing unless live ads, consent readiness, settings and valid slots are configured. No advertising enabled, publisher ID unchanged.
- Recovered 132 existing brand and editorial cover assets from the build archive into public. Public rendering remaps the specific old Orvexa Vercel asset URLs only if the file exists in the supplied asset manifest. Other URLs remain intact. No database URLs rewritten and no new images invented. Local assets are also used for article metadata.
- Draft shortcut now paginates 24 records per page, rather than limiting the user to the latest 100.
- Excluded old build output, backups, secrets and dependencies from the clean deliverable. Preserve .git and any files newer than the submitted archive when merging.
- Existing private storage keys, database identifiers, token namespaces and auth logic intentionally unchanged; renaming those could break existing sessions or data.

## Editorial content
New: six completed, independently written drafts (one per category), approximately 407–437 words each, in content/editorial-library/batches/003.json. All have distinct substantive prose, practical examples, headings, source links, excerpts, SEO metadata, draft status, no schedule or publication date. The batch number avoids collision with the previously delivered batch 002. No article cover is falsely claimed or generated; new drafts have null cover_image. Review factual claims, sources, editorial standards and add suitable images before publication.

Existing content preserved: content/articles.json (30 existing records) and library batch 001 (12 previously written drafts). Batch 001's cover files were absent from the provided ZIP, so the copy uses null for missing cover paths to make offline validation possible. If your current source has those images, retain your original batch 001 and public/editorial-covers-library directory. Previously delivered batch 002 is not in this backup; keep it from your working project if present. Do not reimport existing articles. The 3,000-item editorial plan is a planning queue, NOT finished content. This delivery does not fulfill the requested 500 new articles: 494 remain unwritten.

## Tests
- Dependencies installed with npm ci --legacy-peer-deps --ignore-scripts.
- Next route type generation succeeded.
- TypeScript check and final Next.js production build passed with dummy localhost Supabase configuration and SEO indexing off. The production database was never used.
- Editorial validator preview succeeded: 18 total completed library drafts, 6 selected new drafts in batch 003, no duplicate titles/slugs/bodies, draft-only metadata, safe HTML, minimum 350 words and source links.
- Attempted an isolated local runtime smoke test but the execution environment's network-interface restriction caused Next start to fail. Therefore end-to-end browser tests, mobile Lighthouse, genuine DB reads, account verification, Search Console and ad consent configuration remain unverified.

## Integrate carefully (Windows PowerShell)
1. Back up the working local project. Extract this ZIP to a NEW folder. Compare and merge changed source and new public files into your current working project; retain private config, any newer code, existing covers, and existing batches (especially 002). Do not replace the whole project blindly. The ZIP intentionally excludes .next, .open-next, node_modules, .git, .netlify and environment credentials.
2. Keep your original Netlify environment variables including SITE_URL and SEO_INDEXING_ENABLED. Install dependencies if needed:
   npm ci --legacy-peer-deps
3. Run:
   npm run build
   npm run dev
   Inspect the homepage, page 2, a category, an article, editorial policy, contact, search and draft pagination. Check console/mobile and public asset URLs. Do not push until you are satisfied.
4. Offline preview of the new articles:
   node scripts/kloptic-editorial-library.mjs --preview --batch=003
5. Only if you explicitly decide to insert the six drafts into your connected database, use your local private credentials:
   node --env-file=.env.local scripts/kloptic-editorial-library.mjs --apply --batch=003 --site-url=https://klopticmedia.netlify.app
   This existing importer checks categories and duplicate slugs/titles and inserts unscheduled drafts only. It NEVER imports unwritten briefs. Do not use --apply until ready; preview is sufficient to inspect content.
6. Review drafts under Admin > Drafts or All Articles > Draft. Do not bulk publish unreviewed articles. Google AdSense approval is not guaranteed by these repairs.
