# Orvexa — editorial starter collection

30 original editorial drafts (18,189 words total, approximately 574–694 words each, excluding source lists), six existing categories, and 30 original abstract vector-style WebP cover graphics (1200 × 675). The JSON uses the exact fields submitted by the existing article editor. No public-facing components, rendering settings, authentication, newsletter or advertising code have been altered.

## Recommended: merge the editorial update into the existing project

Use the smaller `Orvexa-Editorial-Update.zip` archive if you already have the working project locally. Extract it into a temporary folder and copy its `content`, `scripts`, `public/editorial-covers` and `EDITORIAL-IMPORT.md` into `C:\Users\HomePC\Desktop\orvexa`. Merge folders; do not replace your whole project. Keep your existing `.git`, `.gitignore` and `.env.local`. The full clean source archive is supplied separately for reference; it intentionally does not contain dependencies, secrets, Git history, generated files or accidental duplicate source files inside `public/app` and `public/lib`.

Check that the existing `.gitignore` contains `node_modules/`, `.next/`, `.env`, `.env.*`, `*.bak`, `*.tsbuildinfo`, and `build-error.txt`. Do not commit credentials or build logs. The uploaded archive contains `public/node_modules`, `public/app` and `public/lib` by mistake; do not copy those folders back. If they are still in your active project, review them and remove only confirmed accidental duplicate files (never the real root `app` or `lib` folders).

## 1. Offline preview (no credentials required)

Open PowerShell at the project root:

```powershell
node scripts/import-articles.mjs --preview
```

The script lists all 30 articles, checks their schema, uniqueness, status and cover file existence. It does not connect to the database.

## 2. Deploy cover assets and content files

Use your existing repository. Check the changes before committing:

```powershell
 git status --short
 git add content/articles.json content/article-manifest.json scripts/import-articles.mjs public/editorial-covers EDITORIAL-IMPORT.md
 git diff --cached --stat
 npm run build
```

Only if the build succeeds:

```powershell
 git commit -m "Add Orvexa editorial starter collection"
 git push origin main
```

Wait for the deployment to succeed in Vercel, then verify one of the cover URLs, e.g. `https://orvexa-umber.vercel.app/editorial-covers/hidden-digital-footprint-how-to-reduce-it.webp`. The importer stores absolute cover URLs because the existing admin editor validates cover URLs as HTTP(S). When moving to a custom domain, migrate these URLs or keep the Vercel domain serving the same assets.

## 3. Import all 30 articles into Supabase as drafts

Requires Node.js 20.6+ (prefer Node 22 or newer), installed project dependencies (`npm ci` if necessary), and your existing `.env.local` with `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SECRET_KEY`. Confirm the URL belongs to the intended project. Take a database backup/export if your plan allows it. Never share these credentials or run this command on a public server.

```powershell
node --env-file=.env.local scripts/import-articles.mjs --apply --site-url=https://orvexa-umber.vercel.app
```

The importer verifies the six active category names in Supabase, checks existing slugs, and inserts only missing articles using conflict-ignore semantics. All articles are drafts with `published_at = null`. This requires a unique constraint/index on `articles.slug`; if the database lacks it, the import should fail without overwriting anything. The tool does not alter the schema or create categories. If a category is missing or inactive, activate the corresponding category in your existing admin dashboard before retrying. Existing articles with matching slugs remain untouched. Running it again is safe with a unique slug constraint. If a network error occurs, check the dashboard before retrying.

## 4. Review and publish

Open the live admin dashboard at `/admin/drafts` or `/admin/articles`. Verify the content, cover, links, category and metadata of each draft before publishing. Three articles are marked featured for editorial consideration. They are not public while their status is draft. Publish in batches as you review them. Do not enable live ads, indexing, or bulk email merely because the content import succeeded.

The collection is a starter editorial library, not a guarantee of SEO ranking or ad approval. The articles contain topic-specific explanations and examples; they are not individually commissioned investigative reports. Every article includes at least one source or further-reading link, but these are not exhaustive citations for every sentence. All articles should receive editorial fact-checking before publication. Source links included in other pieces were selected from authoritative organisations and should be checked again at publication. The covers are original programmatic abstract line-art designs, not photographic illustrations. No live Supabase access was used to test the importer, and no database changes have been made.
