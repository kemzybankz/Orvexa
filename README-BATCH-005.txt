KLOPTIC MEDIA — EDITORIAL BATCH 005
Six fully written drafts (1,196–1,214 words each), one per category.
Six independently generated, illustrative WebP covers at 1200 x 675.
Each article includes reference links, original written explanations and
practical examples. Example numbers and scenarios are hypothetical.
The existing site derives cover alt text from the article title and renders
breadcrumbs. Custom alt text and inline internal links are not separately
stored in the existing importer schema. No website code was changed.

This package is an installment of six, not 200. The offline importer passed
against the local plan and the available prior batches. This is not a web-wide
plagiarism check, nor a duplicate check against all of your live articles.
Review the drafts, citations and illustrations before publishing.

IMPORT
1. Back up your project. Extract this ZIP, then merge its content and public
   folders into your existing project root. Do not replace entire directories.
   If there is an already-existing 005.json with different contents, stop.
2. Run the offline check from your existing Kloptic project:
   node scripts/kloptic-editorial-library.mjs --preview --batch=005
   This should show six complete drafts with covers.
3. Deploy the new cover images to Netlify through your usual process.
   For a Git-connected deployment:
   git add public/editorial-covers-library content/editorial-library/batches/005.json
   git commit -m "Add Kloptic editorial batch 005"
   git push
   Wait for the Netlify deployment to complete.
4. Import after deployment succeeds:
   node --env-file=.env.local scripts/kloptic-editorial-library.mjs --apply --batch=005 --site-url=https://klopticmedia.netlify.app
   The importer requires your privately configured environment variables.
   Never commit or share your .env.local or Supabase secret key.
5. Review All Articles > Drafts. Existing matching titles/slugs are skipped.
   Nothing publishes automatically. No changes to the live database or site
   have been made by the assistant.
