# SES Official Website · v1.4.2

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
- **v1.4.1** — Six-campus student validation and flexible feedback/other submissions with spreadsheet and email handling.
- **v1.4.2** — Leadership card spacing, balanced non-scrollable mentor cards, and Join form placeholder/label refinements.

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

The Join page uses a native HTML form POST to a Google Apps Script web app. The script validates the official university email/roll-number match, writes the application to a private Google Spreadsheet, sends an acknowledgement to the applicant, and sends a notification to the configured SES recruitment inbox. The form opens the Apps Script result page in a new tab so the applicant sees the backend's actual saved/failed result without relying on cross-origin browser response access.

### One-time Google setup

1. Sign in to [Google Apps Script](https://script.google.com/) using the Google account that should own the applicant spreadsheet and send the emails. Set the Apps Script project time zone to `Asia/Karachi`.
2. Create a standalone Apps Script project and copy `backend/google-apps-script/Code.gs` into its editor.
3. In the function selector, choose `setupApplicationSpreadsheet` and click **Run**. Authorize Google Sheets access and email sending when prompted. The function creates the private spreadsheet, adds the `Applications` tab and header row, checks the MailApp recipient quota, and saves the spreadsheet ID in Script Properties. It is safe to run again; it reuses the configured spreadsheet.
4. Open the execution log to get the spreadsheet URL. Share the spreadsheet only with the SES reviewers who need access. Do not make it public or add its ID to the website repository.
5. In `SES_APPLICATION_CONFIG` at the top of `Code.gs`, verify the recruitment cycle, return URL and `notificationEmail`. Set the notification email to the inbox managed by the recruitment team.
6. Choose **Deploy → New deployment → Web app**. Set **Execute as** to **Me**. Set access to **Anyone** if permitted by your Google Workspace administrator; applicants must be able to submit without being granted access to the spreadsheet. Authorize the Mail service and deploy.
7. Copy the deployed URL ending in `/exec`.
8. In the GitHub repository, open **Settings → Secrets and variables → Actions → Variables** and add `NEXT_PUBLIC_APPLICATION_ENDPOINT` with that `/exec` URL. It is a public form endpoint, not a credential; the spreadsheet ID and all Google authorization remain server-side in Apps Script.
9. Re-run the GitHub Pages workflow or push a new commit to the deployment branch.
10. Submit a controlled test using a valid FAST-NUCES Islamabad university email and its matching roll number. Verify the row appears in the private spreadsheet, the applicant receives the acknowledgement, and the SES inbox receives the notification before announcing recruitment.

The spreadsheet tracks a unique submission ID, timestamp, recruitment cycle, applicant name, university email, roll number, interest area, statement, and both email delivery statuses. Applicant records are not stored in public JSON or Git history. If the Apps Script account cannot deploy an anonymously accessible web app, the Join form must remain disabled until an approved public submission endpoint is configured.

### Changing the recruitment cycle or inbox

Update `recruitmentCycle` and `notificationEmail` in `backend/google-apps-script/Code.gs`, save the script and deploy a new version of the web app. Update `content/applications/settings.json` to match the recruitment cycle shown on the form, then commit and redeploy the site. Do not put applicant data or spreadsheet credentials in `content/`.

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
