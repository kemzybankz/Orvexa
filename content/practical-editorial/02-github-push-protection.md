# GitHub GH013: How to fix a push blocked because it contains an API key

**New draft** (check existing articles for overlap before publishing).
**Suggested slug:** github-gh013-remove-secret-from-commit
**Category:** Technology
**Description:** Resolve GitHub push protection in PowerShell without bypassing scanning or losing changes.

Your build succeeds, but GitHub refuses the push with GH013 and reports a secret in a commit. The problem is not your Next.js code compiling: GitHub has detected sensitive credentials in the history you are trying to upload. A common mistake is accidentally adding copied environment files or generated deployment output.

## First, protect the account

Revoke or rotate the exposed credential from its provider. A rejected push does not establish that nobody has seen the key: it may exist in local backups, logs or an earlier remote. Replace the private deployment variable with the new credential in the provider's dashboard. Never paste the key into a GitHub issue, screenshot or article.

Do not use GitHub's unblock link for a real credential.

## Identify the affected commit

In your project directory run:

```powershell
git status --short
git log -5 --oneline
git fetch origin
git log origin/main..HEAD --oneline
```

Confirm the flagged commit is the latest unpushed commit and the branch is main before using the example below. If the fetch fails, resolve connectivity first; do not assume the local remote-tracking branch is current.

## Remove the file from the commit, not just the working directory

Suppose the error identifies a copied development environment file and a generated deployment folder. Add exact patterns to your existing .gitignore, for example:

```gitignore
.env*
!.env.example
.dev.vars
*.vars
.open-next/
.open-next - Copy/
```

Make sure any example environment file contains placeholders only. The following example removes tracked copies from Git's index but leaves them on disk:

```powershell
git rm --cached -- "example-private.vars"
git rm -r --cached -- ".open-next - Copy"
git add .gitignore
git diff --cached --stat
```

Replace the sample paths with the exact files GitHub identifies. If you edited a real source file to remove a secret, stage that file too. Inspect the staged file list and make sure no genuine credentials remain.

For the latest unpushed commit only:

```powershell
git commit --amend --no-edit
git push origin main
```

A separate deletion commit will not solve this case because the original commit still contains the key. Amending replaces the latest commit with a new one. If GitHub identifies several commits or a commit before HEAD, stop here: follow GitHub's procedure for removing the secret from every affected commit. Do not blindly force push; coordinate history changes with collaborators.

## Confirm the repair

```powershell
git status --short
git ls-files -ci --exclude-standard
```

The second command lists tracked files now matching ignore rules. Review every result; some projects intentionally track exceptions. Verify the remote push succeeded and the deployment uses the rotated credentials. Do not display secret values to check them.

Reference: [GitHub's official command-line push protection guidance](https://docs.github.com/en/code-security/how-tos/secure-your-secrets/work-with-leak-prevention/push-protection-on-the-command-line).

**Before publishing:** use a separate demonstration repository with dummy filenames, not a realistic-looking key. Capture the safe staged file list; redact repository identifiers if necessary.
