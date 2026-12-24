# Kloptic AdSense readiness update — 23 December 2026

This is a **merge-only source patch**, not a replacement for your project. It contains no credentials, dependency tree, environment file, build cache, or database migration. Nothing has been deployed or written to Supabase.

## 1. Install on Windows

1. Back up your local project and check `git status --short`.
2. Extract this ZIP directly into your existing `C:\Users\HomePC\Desktop\orvexa` folder, merging subfolders and accepting overwrites for the included source files only. **Keep your existing public assets, environment settings, article files, lockfiles, and admin setup.**
3. From PowerShell in the project root, append the security rules (do not overwrite your existing ignore rules):

```powershell
Get-Content KLOPTIC-SECURITY-GITIGNORE.txt | Add-Content .gitignore
git status --short
git ls-files -ci --exclude-standard
```

The last command lists ignored files that are already tracked. Inspect that list carefully. If a sensitive/generated path is still tracked, remove it from the Git index without deleting your local copy, using `git rm --cached -- "exact/file"` or `git rm -r --cached -- "exact/directory"`. Do not run a blanket cleanup or force push. Ignore rules do not erase old commits. If GitHub rejects a push for a secret in history, remove the offending secret from the unpushed commit(s) before retrying; do not bypass push protection. Rotate previously exposed Resend and Supabase secret keys and update your private local and Netlify environment variables. Do not share the old values.

## 2. Check configuration

- Netlify production environment: `SITE_URL=https://klopticmedia.netlify.app`, `SEO_INDEXING_ENABLED=true`. Keep production secrets only in protected environment settings. Do not enable indexing on preview deployments.
- `CONTACT_EMAIL`: confirm the address currently shown on the live Contact page is monitored.
- `ADSENSE_LIVE_ENABLED=false` and `ADSENSE_CONSENT_READY=false` during review unless you already have approved advertising and verified consent integration. Do not set consent-ready simply to try for approval. A certified CMP may be required for serving ads to visitors in applicable regions.
- Confirm admin settings use publisher ID `ca-pub-5538597986839023`. Verification now reads a shared public constant in `lib/adsense-account.ts`. The ads.txt route is prerendered and does not call Supabase; **do not add a second public/ads.txt file**, as that would conflict with the existing route. If changing accounts, update the constant and admin settings together. Ads themselves will not render using a mismatched account.
- Confirm your published founder information on About (Ekemini Ibanga, Nigerian developer, geology/data analysis background) is correct before deploying.

## 3. Build and publish yourself

```powershell
npm run build
git status --short
git add -- .gitignore app/ads.txt/route.ts app/layout.tsx app/about/page.tsx app/editorial-policy/page.tsx 'app/articles/[slug]/page.tsx' lib/adsense-account.ts components/public/Advertisement.tsx components/public/ArticleStructuredData.tsx components/public/ArticleResource.tsx components/admin/SettingsForm.tsx public/reader-resources scripts/check-adsense-readiness.mjs scripts/review-article-export.mjs KLOPTIC-SECURITY-GITIGNORE.txt KLOPTIC-ADSENSE-UPDATE.md
git diff --cached --stat
git commit -m "Improve Kloptic AdSense readiness and editorial resources"
git push origin main
```

PowerShell quoting protects the literal bracket path; if Git does not stage it, use `git add -- ':(literal)app/articles/[slug]/page.tsx'`. Review staged filenames before committing. Do not stage credentials. Netlify will deploy from its connected branch if configured to do so.

## 4. Verify after deployment

```powershell
node scripts/check-adsense-readiness.mjs https://klopticmedia.netlify.app
```

Open /ads.txt in a private browsing window. It should contain exactly:
`google.com, pub-5538597986839023, DIRECT, f08c47fec0942fa0`

Open /about and sample article pages, download the four CSV worksheets, and check mobile navigation and images. Check Search Console > Sitemaps and submit https://klopticmedia.netlify.app/sitemap.xml if necessary. Use URL Inspection for the homepage and several articles; the public checker cannot establish Google indexing, bot-specific accessibility, link licensing, mobile performance or AdSense policy eligibility.

## 5. Editorial review — do not bulk publish

Four existing article pages gain original blank CSV worksheets: DNS troubleshooting, file integrity lab, supplier evaluation and invoice numbering. These are practical examples, not claims of an experiment or business experience. The article body and URLs in your database remain unchanged.

The audit found 60 local drafts (18 without cover image assignments); the live site showed 85 published articles. The archive does not contain all live article content, so the local draft review is not a complete scan of the database. Review missing images and assign properly licensed and relevant covers; do not invent evidence or use unrelated images merely to fill space. The previous public scan found some similar DNS topics; preserve both if they serve a genuinely different intent, or consolidate after reviewing them and preserving working links. Do not delete published articles based on title similarity alone.

Export your articles as JSON (a flat array of title, slug, content, author, cover_image and status, excluding private data), then run locally:

```powershell
node scripts/review-article-export.mjs path-to-articles.json
```

The tool flags exact overlaps, missing images/author/source URLs and short articles for manual review. These flags are not Google decisions. Inspect facts, external references, topical overlap, provenance, image usage rights, and helpful unique information. Add actual test observations only when you have run those tests. No invented credentials, interviews, metrics or first-hand reports.

## 6. Account-level checks only you can complete

Your rejection email is generic. In AdSense, verify the exact site listed, any Needs Attention details, payment country and identity information. Nauru was shown as the account time zone previously; that alone does not confirm an incorrect payment country. Confirm the country matches your real residence and don't create a duplicate account. Google accepts subdomains on platforms listed in the Public Suffix List, including netlify.app. No custom-domain purchase is needed just to address eligibility.

Use the existing account and verification method (meta tag or ads.txt) and request another review after completing these checks. No guarantee of approval.

Official resources:
- https://support.google.com/adsense/answer/81904
- https://support.google.com/adsense/answer/7584263
- https://support.google.com/adsense/answer/12171244
- https://developers.google.com/search/docs/fundamentals/using-gen-ai-content
