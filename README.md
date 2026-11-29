# SES Official Website · v1.3.0

Static Next.js website for the Software Engineering Society at FAST-NUCES Islamabad. The frontend is exported as static HTML/CSS/JavaScript, public content is maintained in JSON files in Git, Pages CMS provides the editing interface, and GitHub Actions publishes the `out/` directory to GitHub Pages.

## Version history

- **v1.1.0 — Media storage migration:** media records and image files moved to Cloudflare-backed persistence using D1 metadata and R2 object storage.
- **v1.2.0 — Static architecture:** moved the website from the dynamic Cloudflare Worker/D1/R2 runtime to a Next.js static export with GitHub Pages hosting and Git-managed JSON content. Existing legacy images may continue to load from the previous public media origin until migrated into `public/`.
- **v1.3.0 — Team directory and applications:** expanded the roster from nine to twelve teams, added 121 distinct student profiles across 123 team assignments and public email links, updated the Research & Development navigation label, and introduced a required roll-number field with a Google Apps Script + private Google Sheets application workflow.

## Architecture

```text
Pages CMS
   │ edits public content JSON / uploads public media
   ▼
GitHub repository
   ├── content/                 public website content
   ├── public/images/           public image assets
   ├── public/documents/        public downloadable documents
   └── backend/google-apps-script/Code.gs
          │ (separately deployed by the SES owner)
          ▼
      Private Google Spreadsheet + SES notification email

GitHub Actions → validate → typecheck → Next.js static export → GitHub Pages
```

The public website has no D1, R2 upload API, admin API or server runtime. Applicant submissions are sent to the separately deployed Google Apps Script endpoint; applicant records are not written to this repository.

## Local setup and verification

Requirements: Node.js 22 (Node.js 20.9+ is the minimum required by this project) and npm.

```bash
cp .env.example .env.local
npm ci
npm run validate:content
npm run typecheck
npm run build
npx serve out
```

Open `http://localhost:3000`. The static export is generated in `out/`. For local testing of the submission endpoint, set `NEXT_PUBLIC_APPLICATION_ENDPOINT` in `.env.local` to the deployed Apps Script web-app URL and rebuild. Without that URL, the Join form remains disabled and will not pretend to submit data.

## Team content

The current public roster is stored in:

- `content/members/members.json`: one public profile per person, including public university email addresses.
- `content/teams/teams.json`: the twelve team definitions.
- `content/teams/assignments/2026-2027.json`: current team assignments and roles.
- `content/tenures/tenures.json`: the active and future academic terms.

The current roster has **123 team assignments** across **121 distinct students**. Two students are assigned to two teams. The duplicate Vareesha Abbas row in the supplied list has been consolidated into one PR & Marketing assignment. University roll numbers are not stored in the public member JSON, public CSV files or site pages. Team email icons use `mailto:` links.

## Pages CMS

1. Push the source branch to the SES repository (the current working branch is `dev-v2`).
2. Open [Pages CMS](https://app.pagescms.org/) and sign in with GitHub.
3. Install the Pages CMS GitHub App on the SES repository and select the `dev-v2` branch.
4. Pages CMS reads `.pages.yml`; it manages public site settings, team/member records, events, projects, research and the Join page's open/closed state.
5. Changes committed to the branch trigger the GitHub Actions workflow when that branch is configured in `.github/workflows/deploy.yml`.

Pages CMS docs: https://pagescms.org/docs/ . Applicant responses are not a Pages CMS collection; they live only in the private spreadsheet described below.

## Membership applications: Google Apps Script + Google Sheets

GitHub Pages cannot receive or securely store form submissions. v1.3.0 includes the form integration and the Apps Script backend source, but **live submissions remain disabled until the SES owner deploys and configures the endpoint**.

### Configure the private spreadsheet and endpoint

1. Create a Google Spreadsheet owned by the SES recruitment administrator. Keep its sharing restricted to authorized reviewers; do not publish it or add applicant records to GitHub.
2. Open **Extensions → Apps Script** from the spreadsheet and paste `backend/google-apps-script/Code.gs` into the script editor.
3. In Apps Script, open **Project Settings → Script properties** and add `SPREADSHEET_ID` with the ID from the spreadsheet URL. The script creates an `Applications` sheet and its header row automatically.
4. In Apps Script, choose **Deploy → New deployment → Web app**. Set **Execute as** to the spreadsheet owner and access to **Anyone**, subject to the university Google Workspace administrator's policy. Authorize the requested spreadsheet and email permissions, deploy, and copy the web-app URL ending in `/exec`.
5. In the GitHub repository, open **Settings → Secrets and variables → Actions → Variables** and create `NEXT_PUBLIC_APPLICATION_ENDPOINT` with that web-app URL. The endpoint URL is public by design; do not put the spreadsheet ID or private applicant data in a public variable.
6. In `content/applications/settings.json`, set `enabled` to `true` when recruitment opens and confirm `provider` is `apps-script`. The current configuration is intentionally disabled until steps 1–5 are completed.
7. Rebuild and test a controlled submission. Confirm the row appears in the private `Applications` sheet and the notification arrives at `i253207@isb.nu.edu.pk` before opening the form publicly.

The form requires full name, official `@isb.nu.edu.pk` email, roll number, semester, area of interest and applicant statement. The roll number must match the university email format: the first character is the campus code, the next two digits are the enrollment year, and the final four digits are the student ID (for example, the pattern is `iYYNNNN@isb.nu.edu.pk` → `YYI-NNNN`). The Apps Script checks that match and counts previous submissions for the same roll number. Every submission is retained as a new row with an incrementing application number; previous applications are not overwritten.

Each row includes an application ID, timestamp (Asia/Karachi), recruitment cycle, applicant details, application number, status and reviewer notes. New records start as `Pending`. An email notification containing the application details is sent to `i253207@isb.nu.edu.pk`. The native form POST opens a separate confirmation tab, which reports whether the application was recorded and whether the notification email was sent. If saving succeeds but the notification email fails, the confirmation page still reports that the application was recorded. The response tab returns applicants to the default SES Join page; update `returnUrl` in `Code.gs` if the website URL changes.

Selected candidates can be added to the public team JSON files manually after review. The public website exposes the selected member's name, role and university email only; roll numbers, review notes and unsuccessful applicant records remain in the private spreadsheet. The Apps Script endpoint includes server-side format checks, a hidden honeypot, a submission-time check, spreadsheet formula-injection protection and a script lock. Because it is a public endpoint, monitor usage and Apps Script quotas; add CAPTCHA or stronger abuse controls if the form receives spam.

## Media

New images uploaded through Pages CMS are stored under `public/images/` and exported as static assets. Documents are stored under `public/documents/`. The source archive did not contain the old image binaries; existing `/media/...` references continue to use `NEXT_PUBLIC_LEGACY_MEDIA_ORIGIN` (the previous SES Worker media route) until those images are migrated. Do not remove the legacy media service before verifying the migration.

## GitHub Pages deployment

The workflow derives the project-site base path from the repository name and sets the canonical site URL automatically. For a custom domain, add these Actions repository variables:

- `NEXT_PUBLIC_CUSTOM_DOMAIN` = `true`
- `NEXT_PUBLIC_SITE_URL` = your custom HTTPS domain

For the Join form, also configure `NEXT_PUBLIC_APPLICATION_ENDPOINT` as described above. GitHub Pages must use **GitHub Actions** as the deployment source. A run from `dev-v2` deploys that build to the repository's GitHub Pages site; it is not an isolated preview deployment.

## Validation

```bash
npm run validate:content
npm run typecheck
npm run build
```

The validator checks unique content IDs/slugs, references, current tenure, roster email uniqueness, assignment references and public/private field boundaries before deployment.
