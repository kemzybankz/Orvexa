# Kloptic editorial library — initial installment

This is an **additive patch**, not a replacement for your existing Next.js project. It contains 12 written drafts and 2,988 unwritten editorial briefs. All six categories have 500 planned entries, including two completed pieces each. Do not mistake the plan for finished articles. The plan is a preliminary editorial roadmap: approve, combine or revise overlapping angles before commissioning them. Each completed article includes original explanatory prose, a source link, metadata, and an original illustrated WebP cover. The examples are illustrative rather than reported firsthand experiences. Review and independently verify claims before publishing.

## 1. Copy the files

Extract this archive into a temporary folder. Merge its `content`, `public`, and `scripts` folders into `C:\Users\HomePC\Desktop\orvexa`. The archive adds new paths only; do not delete your old content, APIs, existing article records, environment files or Git history.

The uploaded project archive also contains `.dev.vars` and a copy of it. Keep credentials private. If either was publicly committed or shared, revoke and rotate exposed credentials. This patch does not include either file, any cached build, or any environment values.

## 2. Preview offline

In your ordinary PowerShell project terminal:

```powershell
cd C:\Users\HomePC\Desktop\orvexa
node scripts/kloptic-editorial-library.mjs --preview
```

You should see 3,000 planned entries, 12 completed articles and 2,988 unwritten briefs. Preview is offline, without database access. The CSV plan can be opened in Excel.

## 3. Deploy the 12 cover images

Check the branch Netlify deploys before pushing. Using selective staging avoids adding credentials, temporary archives or other unreviewed edits.

```powershell
git branch --show-current
git status --short
git add public/editorial-covers-library
git diff --cached --stat
npm run build
```

If the build succeeds and the staged list contains only intended files:

```powershell
git commit -m "Add Kloptic editorial library cover art"
git push
```

Wait for a successful deployment on the branch connected to the live site. The content and utility files can stay local; they do not need to be pushed to the website. If you choose to version them, stage their paths explicitly and never stage secret files.

## 4. Import the first batch

Use your existing Node installation (Node 22+ recommended), installed Supabase dependency, and real local `.env.local`. The script requires `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SECRET_KEY` from your existing project. Do not paste the values into a message or commit them.

```powershell
node --env-file=.env.local scripts/kloptic-editorial-library.mjs --apply --batch=001 --site-url=https://klopticmedia.netlify.app
```

If your production origin has changed, replace the URL with the actual live HTTPS site origin. The script verifies that active categories exist, checks existing titles/slugs, confirms the new cover URLs return images, and inserts only missing records in groups of 25. Your existing unique slug constraint is required. All new rows are drafts with neither a schedule nor publication date. Re-running the same batch is safe on that basis. If an error happens, inspect the admin dashboard before trying again. No live database or credentials were used during package testing.

## 5. Find and review your drafts

Open the admin sidebar, choose **All articles**, then select **Draft** as the status filter. The uploaded site's All articles page already paginates, whereas the Drafts shortcut displays a maximum of 100 recent records. The public article route already renders visible breadcrumbs, BreadcrumbList structured data, canonical URL, article structured data and related articles. Category pages already paginate. The existing sitemap includes published articles only. Those features apply automatically when reviewed drafts are eventually published; they are not separate database fields. This patch does not modify those routes.

Check content accuracy, excerpt, cover, SEO title and description, and any links before approving a draft. Do not bulk-publish for search ranking or AdSense. The quality of each article matters more than the total count.

## 6. Extend the library

`content/editorial-library/editorial-plan.csv` contains the complete planning queue; its JSON equivalent drives the validation tool. To obtain an editorial brief for six unwritten topics, run:

```powershell
node scripts/kloptic-editorial-library.mjs --prompt --count=6 | Set-Content -Encoding utf8 next-editorial-prompt.txt
```

Open the text file and give the prompt to your writer or research-capable drafting tool. Confirm its research and remove repetitive or conflicting pieces. Save the resulting valid JSON array as a new uniquely numbered file, such as `content/editorial-library/batches/002.json`. Each batch must contain 1–50 complete articles. Future drafts can omit cover art with `cover_image: null` until you create and deploy their covers. To add one, use the existing convention documented in batch 001.

```powershell
node scripts/kloptic-editorial-library.mjs --preview --batch=002
node --env-file=.env.local scripts/kloptic-editorial-library.mjs --apply --batch=002 --site-url=https://klopticmedia.netlify.app
```

The script counts written drafts based on validated batch files rather than the plan's original status column. The next prompt automatically skips written slugs. Use `--start=N` to select a different starting position in the remaining queue. The validator checks structure, word count, exact duplicate bodies/paragraphs, draft safety and cover paths; it cannot guarantee factual correctness, originality of meaning, editorial quality or search ranking. No paid API is included or required. This installment deliberately does not manufacture thousands of near-duplicate full articles.
