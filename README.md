# SES Official Website · v1.4.1

Static Next.js website for the Software Engineering Society at FAST-NUCES Islamabad. Public content is maintained in JSON files in Git, Pages CMS provides the editing interface, and GitHub Actions publishes the static export to GitHub Pages.

## Version history

- **v1.1.0** — Media storage foundation.
- **v1.2.0** — Migration to static Next.js export and GitHub Pages.
- **v1.3.0** — Team directory and structured content expansion.
- **v1.3.1** — Recruitment form and content refinements.
- **v1.3.2** — Homepage layout refinements.
- **v1.3.3** — Team hierarchy and roster structure.
- **v1.3.4** — Mentor profiles and interaction refinements.
- **v1.3.5** — Ferris-wheel visuals and hydration stability.
- **v1.3.6** — Roster, role hierarchy and portrait path consolidation.
- **v1.3.7** — Team member flip cards, role-based presentation, image focal-point controls and image loading refinements.
- **v1.3.8** — Advisor and mentor card refinements; repository-local logo and favicon assets.
- **v1.3.9** — GitHub organization/repository links and root-level Pages deployment configuration.
- **v1.4.0** — Unified public image storage and path handling; removal of the legacy Worker media dependency; spreadsheet-backed membership applications with applicant confirmation email.
- **v1.4.1** — About-page branding, mentor and team-card refinements, and three-path Join submissions for students, feedback volunteers and other contacts.

## Architecture

```text
Pages CMS → GitHub repository → GitHub Actions → Next.js static export → GitHub Pages

Join form → Google Apps Script web app → private Google Spreadsheet
                                  ├→ applicant confirmation email
                                  └→ SES recruitment notification email
```

The website remains a static export; no Next.js API server is deployed. The public form endpoint is a separately deployed Google Apps Script web app. Spreadsheet IDs and Google authorization stay in Apps Script Script Properties and are never shipped to the browser or stored in this repository.

## Requirements and local setup

Requirements: Node.js 20.9+ and npm. The repository `.nvmrc` specifies Node.js 24.

```bash
nvm use
npm ci
cp .env.example .env.local
npm run validate:content
npm run validate:assets
npm run typecheck
npm run build
npx serve out
```

Open `http://localhost:3000`. The static export is generated in `out/`.

`NEXT_PUBLIC_APPLICATION_ENDPOINT` may be added to `.env.local` to test the Join form against a deployed Apps Script web app. Leave it empty when you do not want the form enabled locally.

## Pages CMS

1. Push the source branch to the SES repository.
2. Open [Pages CMS](https://app.pagescms.org/) and sign in with GitHub.
3. Install the Pages CMS GitHub App on the SES repository and select the deployment branch (currently `dev-v2`).
4. Pages CMS reads `.pages.yml` and manages public site settings, members, team assignments, mentors and other content collections.
5. Upload images through the image field belonging to the relevant content collection. The CMS stores them in `public/images/` and writes a `/images/...` reference into the JSON record.
6. Changes committed to the deployment branch trigger the GitHub Actions workflow.

Pages CMS documentation: https://pagescms.org/docs/.

## Public image conventions

All content-managed public images belong under `public/images/`. They are referenced from JSON using root-relative `/images/...` URLs; do not use the legacy `/media/v1/...` route or the old Worker media host.

```text
public/images/
├── brand/       # site logos and brand marks
├── homepage/    # homepage/lab-life photos
├── events/      # event covers and galleries, grouped by event
├── members/     # every member and leadership portrait
├── mentors/     # faculty mentor portraits
└── projects/    # project cover images
```

Next.js serves files in `public/` from the site root. This is the correct location for Pages CMS-managed content because records can store stable URL strings without importing each image into application code. Use `src/assets/` only for component-specific images or fonts imported by code for bundler processing; do not put content-managed photos there. Next.js App Router metadata icons remain in `src/app/`.

Use lowercase, descriptive, hyphen-separated names for new uploads (for example `soventure-2025-cover.webp`). Keep path spelling and filename case identical. Prefer WebP or AVIF for photographs where quality is acceptable; PNG is suitable for transparency and SVG for trusted vector artwork. Add meaningful alt text in the content record. `public/images/README.md` contains the category map and upload rules.

Run `npm run validate:assets` before publishing. It reports every `/images/...` reference whose file is not present in the local `public/images/` tree. The event covers/galleries, homepage photos and eight current member/leadership portraits have been restored from the available SES media archive. The supplied archives did not contain the remaining 24 roster portraits or three mentor portraits; upload those approved photos through Pages CMS or restore them from the society media backup. Member and mentor cards now fall back to initials if a referenced portrait is unavailable, rather than displaying a broken-image icon. The validator intentionally flags the missing originals instead of silently treating remote Worker paths as valid.

### Member and mentor content

- `content/members/members.json`: one public profile per person.
- `content/teams/teams.json`: team definitions.
- `content/teams/assignments/2026-2027.json`: current team roles and assignments.
- `content/mentors/mentors.json`: consented mentor profiles and permitted public links.

Every society member and executive role uses `public/images/members/`; all faculty mentor portraits use `public/images/mentors/`. A member profile's `photo.url` must be a root-relative path such as `/images/members/i243115.jpg`. Roll-number filenames are supported; the image file must be committed with exactly the same spelling and letter case. The optional `photo.position` field controls `object-position` without modifying the original image.

Team membership and role are managed separately in the assignment JSON files. Do not create duplicate member profiles for cross-team assignments. Never add roll numbers, application history, reviewer notes, private contacts or credentials to public content files.

## Membership applications: spreadsheet and email delivery

The Join page accepts three submission types: **Student**, **Feedback volunteer**, and **Other**. Student submissions require a name, roll number, FAST student email, area of interest and statement. The email identifier must match the `YYX-XXXX` roll number; supported campus codes are `K` (Karachi), `L` (Lahore), `I` (Islamabad), `P` (Peshawar), `F` (Chiniot-Faisalabad) and `M` (Multan). Feedback volunteers must provide only a valid email address; name, roll number, department/team and feedback are optional. Other submissions require a name, valid email and a short explanation of what brings the applicant to SES.

The native form POSTs to the Google Apps Script web app. Each accepted submission is saved to the private `Applications` spreadsheet, an acknowledgement is sent to the submitter, and the configured SES inbox receives a notification. The result page reports whether the submission was recorded without exposing email-delivery details.

### Google setup and updates

1. Sign in to [Google Apps Script](https://script.google.com/) using the account that owns the spreadsheet and sends notifications. Set the project time zone to `Asia/Karachi`.
2. Copy `backend/google-apps-script/Code.gs` into the Apps Script editor.
3. Run `setupApplicationSpreadsheet` and authorize Google Sheets and Mail access. It creates the private spreadsheet on first run and safely migrates existing sheets on later runs without moving existing application rows.
4. Verify `recruitmentCycle`, `returnUrl` and `notificationEmail` in `SES_APPLICATION_CONFIG`. Share the spreadsheet only with authorized SES reviewers; never make it public or commit its ID.
5. Deploy as a web app with **Execute as: Me** and access set to **Anyone** (if allowed by the Workspace administrator). Applicants must not need spreadsheet access.
6. Add the deployed `/exec` URL as the GitHub Actions repository variable `NEXT_PUBLIC_APPLICATION_ENDPOINT`. Keep it out of source control; it is an endpoint, not a credential.
7. To update the backend later, replace `Code.gs`, run `setupApplicationSpreadsheet` to apply additive header migrations, then use **Deploy → Manage deployments → Edit → New version → Deploy**. The existing `/exec` URL remains unchanged.

The spreadsheet records submission ID, timestamp, recruitment cycle, applicant name, email, roll number, area of interest, statement/feedback, applicant and SES email statuses, applicant type, and optional department/team. Applicant records are never stored in public JSON or Git history.

## Validation

```bash
npm run validate:content
npm run validate:assets
npm run validate:member-images
npm run test:applications
npm run typecheck
npm run build
```

The Apps Script test harness covers six-campus email/roll-number matching, feedback volunteers with email-only submissions, Other submissions, spreadsheet header migration, email delivery and formula-injection protection.

## GitHub Pages deployment

The deployment workflow detects whether the repository is an organization/user site (`OWNER.github.io`) or a project site, then configures the correct base path and canonical URL automatically. In repository **Settings → Pages**, set the publishing source to **GitHub Actions**.

For a custom domain, add these Actions repository variables:

- `NEXT_PUBLIC_CUSTOM_DOMAIN` = `true`
- `NEXT_PUBLIC_SITE_URL` = your custom HTTPS domain

The workflow deploys commits from its configured branches to the repository's GitHub Pages site; it does not create an isolated preview site.

## Validation

```bash
npm run validate:content
npm run validate:assets
npm run validate:member-images
npm run test:applications
npm run typecheck
npm run build
```

The content validator checks IDs, slugs, references, current tenure, email format, assignment integrity and public/private field boundaries. The asset validator checks local image references. The Apps Script test harness exercises spreadsheet setup, valid application storage, both email sends, and roll-number mismatch rejection with mocked Google services.

## Official technical references

- Next.js `public/` file convention: https://nextjs.org/docs/app/api-reference/file-conventions/public-folder
- Next.js static export: https://nextjs.org/docs/pages/guides/static-exports
- Google Apps Script web-app deployment: https://developers.google.com/apps-script/guides/web
- Apps Script MailApp: https://developers.google.com/apps-script/reference/mail/mail-app
- Apps Script service quotas: https://developers.google.com/apps-script/guides/services/quotas
- Pages CMS: https://pagescms.org/docs/
