# Vercel Deployment

This document explains how this app is deployed to Vercel and how CI runs on GitHub.

---

## 1. What Runs When

- **CI (`.github/workflows/ci.yml`):** runs on every pull request and push to `main`: `npm ci`, lint, typecheck, Vitest, and a production build.
- **Deployment (Vercel native GitHub integration):** Vercel is linked directly to this GitHub repository:
  - pull requests automatically receive a preview deployment
  - pushes to `main` automatically deploy to production

GitHub Actions does not run a separate `deploy-vercel.yml` workflow, so deployments stay single-sourced in Vercel without requiring duplicated GitHub secrets.

---

## 2. Local Verification

Run the same checks that `.github/workflows/ci.yml` runs before pushing:

```bash
npm run lint
npx tsc --noEmit
npm test
npm run build
```
