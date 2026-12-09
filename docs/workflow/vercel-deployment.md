# Vercel Deployment via GitHub Actions

This document explains how this app is deployed to Vercel from GitHub Actions and what a new contributor needs to set up to make it work.

The deployment approach is recorded in ADR 0012. The CI gate is a separate workflow that runs lint, typecheck, tests, and build on every pull request.

---

## 1. What Runs When

- `ci.yml` runs on every pull request and push to `main`: `npm ci`, lint, typecheck, Vitest, and a production build.
- `deploy-vercel.yml` runs on every pull request and push to `main`:
  - pull requests create a preview deployment with its own URL
  - pushes to `main` create the production deployment
  - the preview URL is posted as a comment on the pull request

Both workflows run the build themselves, so a broken build fails CI before anything reaches Vercel.

---

## 2. One-Time Setup

### 2.1 Create the Vercel project

1. Sign in to Vercel and create a new project linked to this repository, or create an empty project manually.
2. Note the project ID and the team (org) ID:
   - project ID: visible in the project settings under `Project ID`
   - org ID: visible in the team settings under `ID`
3. Keep the project framework set to Next.js so the Vercel CLI pulls the right build settings.

### 2.2 Create a Vercel token

1. In Vercel, go to Account Settings, then Tokens.
2. Create a token with a clear name, for example `github-actions-deploy`.
3. Copy the token value immediately; it is only shown once.

### 2.3 Add GitHub secrets

In the GitHub repository settings, go to Settings, then Secrets and variables, then Actions, and add:

- `VERCEL_TOKEN`: the token from 2.2
- `VERCEL_ORG_ID`: the org ID from 2.1
- `VERCEL_PROJECT_ID`: the project ID from 2.1

The workflow references only these names; if the secrets are missing, the deploy step fails with an authentication error.

### 2.4 Disable Vercel native Git integration (optional but recommended)

If the Vercel project was created by linking the GitHub repository, Vercel deploys on every push by itself. That is fine, but it duplicates the GitHub Actions deployment. To keep one source of truth:

1. In the Vercel project settings, go to Git.
2. Disable the git integration or unlink the repository.
3. Deployment then happens only through `deploy-vercel.yml`.

If you keep both, production works, but deployments run twice and the Vercel dashboard history no longer matches GitHub history.

---

## 3. Local Testing

The same commands the workflows run can be run locally:

```bash
npm run lint
npx tsc --noEmit
npm test
npm run build
```

To test a Vercel deploy locally you need the token and IDs from section 2:

```bash
vercel pull --yes --environment=preview --token=<token>
vercel build --token=<token>
vercel deploy --prebuilt --yes --token=<token>
```

---

## 4. Troubleshooting

- `Error: No existing credentials found` or a 401: the `VERCEL_TOKEN` secret is wrong, missing, or expired. Recreate the token and update the secret.
- `Project not found`: the `VERCEL_ORG_ID` or `VERCEL_PROJECT_ID` secret is wrong. Copy the IDs again from the Vercel settings.
- Deploy fails in CI but passes locally: check that the branch name in the workflow matches the default branch (`main`) and that the production environment was linked in the Vercel project.
- Preview comment missing on a pull request: the `pull-requests: write` permission is required; if it was removed, deployments still succeed but the comment step fails.