---
name: release-changes
description: Release the current local changes of wizard-chess - test, build, review, commit, bump version, update CHANGELOG, tag, push and verify the GitHub Pages deploy. Use when the user says "release changes", "release my changes" or "ship it".
---

# Release changes

Run from the project folder (the one with `package.json`). Do the steps in order and
stop at the first failure.

## Rules

- Never edit the user's source files. Only `CHANGELOG.md`, `package.json` and
  `package-lock.json` may change, and only in steps 6-7. `README.md` may change only as
  step 4 says.
- Stage files by name. Never `git add -A`.
- Stop and report if there is nothing to release (`git status` clean and no unpushed commits).
- Never skip hooks, never force-push, never rewrite pushed history.

## Steps

1. **Check state.** `git status -sb`, `git log --oneline -3`, `git config user.email`.
   - If the email is not a `@users.noreply.github.com` address, stop: GitHub rejects pushes
     that publish a private email (GH007). Ask the user to set the noreply address.
2. **Format, test and build.** `npm run format:check`, `npm test`, then `npm run build`. Stop
   if any fails and show the failure. For a format failure, tell the user to run
   `npm run format`; do not format their files yourself. CI also runs `npm run check`.
3. **Review.** Read `git diff HEAD` and every untracked file. Read the callers of anything
   changed. Report **real bugs only** (wrong behaviour, crashes, leaks), most severe first,
   with file and line. If there are bugs, tell the user before committing and wait for
   their answer. No style nits.
4. **README, only if needed.** Normally leave it alone. Edit `README.md` only if this release
   makes something in it wrong or missing (a feature status, a command, the folder layout,
   a licence). Change just those lines and commit them as `docs:` before releasing.
5. **Choose the bump.** New feature -> `minor`. Fixes only -> `patch`. Breaking change or
   unsure -> ask.
6. **Commit the change.** One Conventional Commits message (`feat:`, `fix:`, `refactor:`...)
   with the changed files staged by name. Then
   `npm version <patch|minor> --no-git-tag-version`.
   - **Who is the author.** Work the user wrote: commit with the default git identity.
     Work Claude wrote in this session: `git commit --author="Claude <noreply@anthropic.com>"`.
     The committer stays the user's identity, so it reads "done by Claude, committed by the
     user". No `Co-Authored-By` trailer is needed on those.
   - If the uncommitted changes mix both, split them into one commit per author, staging by
     file. If a single file mixes both, ask the user who gets it.
   - The `chore: release X.Y.Z` commit in step 7 is always authored by the user.
7. **Changelog.** Edit `CHANGELOG.md` (Keep a Changelog): add `## [X.Y.Z] - YYYY-MM-DD`
   under `## [Unreleased]` with `### Added` / `### Changed` / `### Fixed`, and update the
   compare links at the bottom (`[Unreleased]` -> `vX.Y.Z...HEAD`, new `[X.Y.Z]` line).
   Then `git add CHANGELOG.md package.json package-lock.json`,
   `git commit -m "chore: release X.Y.Z"`.
8. **Tag and push.** `git tag -a vX.Y.Z -m "vX.Y.Z"`, then
   `git push origin main --follow-tags`.
9. **Verify the deploy.** `gh run list --limit 1`. If `gh` is not installed, use
   `Invoke-RestMethod "https://api.github.com/repos/<owner>/<repo>/actions/runs?per_page=1"`
   (owner/repo from `git remote get-url origin`). Confirm `head_sha` equals
   `git rev-parse HEAD`, and wait for `status: completed`. Report the `conclusion`.
   `in_progress` is not success. If it fails, say so and show the failing job.

## Report

End with: version released, tag, commit hashes, deploy conclusion, and anything not checked.
