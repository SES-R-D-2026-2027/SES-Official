# SES Official Website · Static Git CMS Edition

This branch is an alternative deployment architecture for the existing SES frontend. It keeps the Next.js/React design, uses JSON files in Git as the content database, Pages CMS as the editing interface, and GitHub Actions + GitHub Pages for static hosting.

## Architecture

```text
Pages CMS (hosted editor)
        │ commits JSON and media to GitHub
        ▼
GitHub repository
  ├── content/       editable JSON content
  ├── public/images/ CMS-uploaded images
  └── src/           frontend and content adapters
        │ push / pull request
        ▼
GitHub Actions
  ├── validate JSON and references
  ├── typecheck
  └── Next.js static export
        │
        ▼
GitHub Pages (HTML, CSS, JS, static assets)
```

There is no D1, R2 upload API, admin backend, or server runtime in this branch. Pages CMS writes edits to GitHub. The site rebuilds after commits. GitHub repository permissions and Pages CMS collaborator access control who can edit content.

## Local testing

Requirements: Node.js 22 (Node.js 20.9+ is the minimum required by this project) and npm.

```bash
cp .env.example .env.local
npm ci
npm run validate:content
npm run dev
```

Open `http://localhost:3000`.

Test the production static export locally:

```bash
npm run typecheck
npm run build
npx serve out
```

The static export is generated in `out/`. The dev server and local build use an empty base path. On GitHub Pages, the workflow derives a project-site base path from the repository name.

## Pages CMS setup

1. Push this branch to GitHub as `static-cms` (or edit `.github/workflows/deploy.yml` if you choose another deployment branch name).
2. Open [Pages CMS](https://app.pagescms.org/) and sign in with GitHub.
3. Install the Pages CMS GitHub App on the SES repository.
4. Select the repository and the `static-cms` branch.
5. Pages CMS reads the root `.pages.yml`. The sidebar is grouped into Site settings, Homepage, People and organization, Public content, Membership applications, and Resource publishing guide.
6. Edit records, upload new images through the Website images media source, and save. Changes are committed to GitHub.
7. A push to `static-cms` triggers the static build and GitHub Pages deployment workflow.

Pages CMS docs: https://pagescms.org/docs/ . The `.pages.yml` is the repository's CMS schema; content remains in the GitHub repository.

## Content organization

```text
content/
├── config/
│   ├── site.json
│   ├── home.json
│   └── stats.json
├── members/members.json
├── teams/
│   ├── teams.json
│   └── assignments/
│       ├── 2026-2027.json
│       └── 2027-2028.json
├── tenures/tenures.json
├── mentors/mentors.json
├── events/events.json
├── projects/projects.json
├── announcements/announcements.json
├── research/
│   ├── initiatives.json
│   └── publications.json
├── resources/
│   ├── resources.json
│   └── getting-started.md
└── applications/settings.json

public/
├── images/       # Pages CMS image uploads
└── documents/    # Pages CMS document uploads
```

Collections are JSON arrays, which Pages CMS can edit using structured list fields. Team/department definitions are separate from annual member assignments. `tenures.json` identifies the current term; exactly one record must have `isCurrent: true`.

## Media note

The source archive supplied for this static branch did not contain the original image binaries; they had already been moved to the existing Cloudflare R2 bucket. Existing `/media/v1/...` references are therefore resolved against `NEXT_PUBLIC_LEGACY_MEDIA_ORIGIN` (default: the existing SES Worker media route). New Pages CMS uploads are stored in this repository under `public/images/` and work as static GitHub Pages assets. The website HTML, CSS, JavaScript, content JSON, and new uploads are static; existing legacy photos continue to load from the pre-existing public media origin until you migrate those binaries.

For a fully self-contained static media library, copy the legacy images into `public/media/v1/` and switch `src/lib/media/url.ts` to serve `/media/...` locally. Do not delete or disable the old media Worker until that migration has been verified.

## Membership applications and contact forms

GitHub Pages cannot receive or securely store form submissions. The join page remains a clearly labelled frontend preview unless `content/applications/settings.json` is configured with an external form URL. This CMS manages the form link and page state, not applicants or private submissions. A separate serverless form service/backend is required for private application records, rate limiting, spam protection, and reviewer workflows.

## Deployment settings

The workflow automatically configures a project-site base path and canonical URL. For a custom domain, add these GitHub Actions repository variables:

- `NEXT_PUBLIC_CUSTOM_DOMAIN` = `true`
- `NEXT_PUBLIC_SITE_URL` = your custom HTTPS domain

The workflow then builds with an empty base path. For a repository deployed at its project URL, leave these variables unset. `NEXT_PUBLIC_BASE_PATH` can be set explicitly when using a non-default path. GitHub Pages must be enabled with **GitHub Actions** as the build and deployment source.

## Validation

```bash
npm run validate:content
npm run typecheck
npm run build
```

The content validator checks unique IDs/slugs, valid member/team references, tenure selection, and site settings before the build.
