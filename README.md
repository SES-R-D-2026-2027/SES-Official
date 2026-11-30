# SES Official Website · v1.3.3

Static Next.js website for the Software Engineering Society at FAST-NUCES Islamabad. Public content is maintained in JSON files in Git, Pages CMS provides the editing interface, and GitHub Actions publishes the static export to GitHub Pages.

## Version history

- **v1.1.0 — Media storage migration:** media records and image files moved to Cloudflare-backed persistence using D1 metadata and R2 object storage.
- **v1.2.0 — Static architecture:** moved the website from the dynamic Cloudflare Worker/D1/R2 runtime to a Next.js static export with GitHub Pages hosting and Git-managed JSON content. Existing legacy images may continue to load from the previous public media origin until migrated.
- **v1.3.0 — Team directory:** expanded the roster from nine to twelve teams, added 121 distinct student profiles across 123 team assignments and public email links, updated Research & Development navigation, and introduced mandatory roll-number collection on the Join form.
- **v1.3.1 — Join and homepage refinements:** removed semester collection, switched the initial application workflow to email-only Apps Script delivery, removed the redundant hover detail panel and instruction note, and refined About page labels/title.
- **v1.3.2 — Homepage layout correction:** refined the homepage team map and rotating progress-card layout, and removed the remaining About-page source notes.
- **v1.3.3 — Roster and visual refinement:** restored the original single-ring twelve-team wheel with non-overlapping labels, refined homepage CTA/progress-card alignment, added the Workshop cross-team assignment for Alishba Nasir, and prepared the team-role model for the future Lead/Co-Lead tier above Head/Co-Head.

## Architecture

```text
Pages CMS → GitHub repository → GitHub Actions → Next.js static export → GitHub Pages
                                      │
                                      └── public website assets/content

Join form → Google Apps Script web app → SES recruitment email inbox
```

The public website has no D1, R2 upload API, admin API or server runtime. The application endpoint is deployed separately as a Google Apps Script web app. For this initial phase it emails submitted details to the SES recruitment inbox; it does not store applications in a spreadsheet or repository.

## Local setup and verification

Requirements: Node.js 22 and npm (Node.js 20.9+ is the minimum required by this project).

```bash
npm ci
npm run validate:content
npm run typecheck
npm run build
npx serve out
```

Open `http://localhost:3000`. The static export is generated in `out/`.

To test the Join form against a deployed Apps Script endpoint, create `.env.local` in the project root with:

```dotenv
NEXT_PUBLIC_APPLICATION_ENDPOINT=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
```

Then rebuild with `npm run build`. Do not commit `.env.local`.

## Team content

- `content/members/members.json`: one public profile per person, including public university email addresses.
- `content/teams/teams.json`: the twelve team definitions.
- `content/teams/assignments/2026-2027.json`: current team assignments and roles.
- `content/tenures/tenures.json`: the active and future academic terms.

The current public roster has **124 team assignments** across **121 distinct students**. Three students have cross-team assignments. The duplicate Vareesha Abbas row in the supplied list has been consolidated into one PR & Marketing assignment. University roll numbers are not stored in public member JSON, public CSV files or site pages. Team email icons use `mailto:` links.

## Pages CMS

1. Push the source branch to the SES repository (the current working branch is `dev-v2`).
2. Open [Pages CMS](https://app.pagescms.org/) and sign in with GitHub.
3. Install the Pages CMS GitHub App on the SES repository and select the `dev-v2` branch.
4. Pages CMS reads `.pages.yml`; it manages public site settings, team/member records, events, projects, research and the Join page's open/closed state.
5. Changes committed to the branch trigger GitHub Actions when that branch is included in `.github/workflows/deploy.yml`.

Pages CMS docs: https://pagescms.org/docs/. Applicant responses are not a Pages CMS collection.

## Membership applications: email delivery

GitHub Pages cannot process form submissions on its own. The Join form posts to a separately deployed Google Apps Script web app, which validates the official university email/roll-number match and emails the application details to `i253207@isb.nu.edu.pk`. The form has no semester field. Submitted roll numbers are used only for validation and are included in the private notification email; they are never published on the website.

### Configure the email endpoint

1. Open [Google Apps Script](https://script.google.com/) and create a standalone project owned by the SES recruitment administrator.
2. Replace the editor contents with `backend/google-apps-script/Code.gs` and save the project.
3. Choose **Deploy → New deployment → Web app**.
4. Set **Execute as** to **Me** and access to **Anyone**, subject to the university Google Workspace administrator's policy. Authorize the requested email permission and deploy.
5. Copy the deployed web-app URL ending in `/exec`.
6. In the SES GitHub repository, open **Settings → Secrets and variables → Actions → Variables** and add `NEXT_PUBLIC_APPLICATION_ENDPOINT` with the web-app URL. The endpoint URL is public by design; never put private credentials or applicant data in this variable.
7. Re-run the GitHub Pages workflow or push a new commit to the deployment branch. The workflow injects the endpoint at build time; once the deployed site is rebuilt, the Join button becomes active.
8. Submit one controlled test application and confirm the email arrives at `i253207@isb.nu.edu.pk` before announcing recruitment.

The Apps Script validates required fields, official university email format, roll-number/email consistency, a hidden honeypot and a minimum form-completion time. It uses a script lock to prevent concurrent email operations. Each valid submission generates an email containing the applicant's name, university email, roll number, area of interest and statement. The applicant sees a confirmation page in a new tab if email delivery succeeds, or an error page if it fails.

This email-only phase does not create an application database or count repeat applicants. Keep the Apps Script project and the destination inbox access restricted. Because the endpoint accepts public submissions, monitor Apps Script quota/abuse; introduce stronger rate-limiting or CAPTCHA if spam becomes an issue. Do not put applicant records, roll numbers, credentials or the Apps Script deployment URL in public content files unnecessarily.

When the later recruitment-management workflow is introduced, migrate from inbox-only handling to a private data store with application history and review statuses. Do not put unsuccessful applicant records or reviewer notes in the public repository.

## Media

New images uploaded through Pages CMS are stored under `public/images/` and exported as static assets. Documents are stored under `public/documents/`. Existing `/media/...` references may continue to use `NEXT_PUBLIC_LEGACY_MEDIA_ORIGIN` (the previous SES Worker media route) until those images are migrated. Do not remove the legacy media service before verifying that migration.

## GitHub Pages deployment

The workflow derives the project-site base path from the repository name and sets the canonical site URL automatically. For a custom domain, add these Actions repository variables:

- `NEXT_PUBLIC_CUSTOM_DOMAIN` = `true`
- `NEXT_PUBLIC_SITE_URL` = your custom HTTPS domain

For Join form email delivery, configure `NEXT_PUBLIC_APPLICATION_ENDPOINT` as described above. GitHub Pages must use **GitHub Actions** as the deployment source. A run from `dev-v2` deploys that build to the repository's GitHub Pages site; it is not an isolated preview deployment.

## Validation

```bash
npm run validate:content
npm run typecheck
npm run build
```

The validator checks unique content IDs/slugs, references, current tenure, roster email uniqueness, assignment references and public/private field boundaries before deployment.
