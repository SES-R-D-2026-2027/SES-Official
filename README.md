# SES Official Website · v1.3.9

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

## Architecture

```text
Pages CMS → GitHub repository → GitHub Actions → Next.js static export → GitHub Pages

Join form → Google Apps Script web app → SES recruitment inbox
```

The public website has no D1, R2 upload API, admin API or server runtime. Applicant submissions are handled by a separately deployed Google Apps Script web app.

## Local setup and verification

Requirements: Node.js 20.9+ and npm. The repository `.nvmrc` specifies Node.js 24.

```bash
nvm use
npm ci
npm run validate:content
npm run validate:member-images
npm run typecheck
npm run build
npx serve out
```

Open `http://localhost:3000`. The static export is generated in `out/`.

## Pages CMS

1. Push the source branch to the SES repository.
2. Open [Pages CMS](https://app.pagescms.org/) and sign in with GitHub.
3. Install the Pages CMS GitHub App on the SES repository and select the deployment branch (currently `dev-v2`).
4. Pages CMS reads `.pages.yml` and manages public site settings, members, team assignments, mentors and other content collections.
5. Changes committed to the deployment branch trigger the GitHub Actions workflow.

Pages CMS documentation: https://pagescms.org/docs/.

## Member and mentor content

- `content/members/members.json`: one public profile per person.
- `content/teams/teams.json`: team definitions.
- `content/teams/assignments/2026-2027.json`: current team roles and assignments.
- `content/mentors/mentors.json`: consented mentor profiles and permitted public links.

### Portrait storage and framing

Store people photographs and the society's brand marks in these directories:

```text
public/images/members/   # all society members and executive roles
public/images/mentors/   # faculty mentor portraits
public/images/brand/     # locally served SES logos for light and dark themes
```

A member profile's `photo.url` must be a root-relative path, for example `/images/members/i243115.jpg`. Roll-number filenames are supported; the actual image file must be committed under `public/images/members/` with the same spelling and letter case.

Member photos use `object-fit: cover` and a default face-oriented focal position. In Pages CMS, edit the optional `photo.position` field to fine-tune the crop using CSS object-position values such as `50% 24%`, `50% 18%` or `center top`. The value changes the displayed crop without modifying the original image. The same member photo record is reused wherever that person appears.

Upload images through the Members collection in Pages CMS, or add them to `public/images/members/` and set `photo.url` in `content/members/members.json`. Run `npm run validate:member-images` to check that every configured member portrait exists locally. Team membership and role are managed separately in `content/teams/assignments/2026-2027.json`; do not create duplicate member profiles for cross-team assignments.

## Membership applications: email delivery

GitHub Pages cannot process form submissions on its own. The Join form posts to a Google Apps Script web app, which validates the official university email/roll-number match and emails submissions to the configured SES recruitment inbox. Submitted roll numbers are not stored in public member JSON or displayed on the site.

### Configure the email endpoint

1. Open [Google Apps Script](https://script.google.com/) and create a standalone project owned by the SES recruitment administrator.
2. Copy `backend/google-apps-script/Code.gs` into the project and save it.
3. Choose **Deploy → New deployment → Web app**.
4. Set **Execute as** to **Me**, configure access according to the university Google Workspace policy, authorize email delivery and deploy.
5. Copy the web-app URL ending in `/exec`.
6. In GitHub, open **Settings → Secrets and variables → Actions → Variables** and add `NEXT_PUBLIC_APPLICATION_ENDPOINT` with the web-app URL.
7. Re-run the GitHub Pages workflow or push a new commit to the deployment branch.
8. Submit a controlled test application and confirm email delivery before announcing recruitment.

Do not put applicant records, roll numbers, reviewer notes or credentials in public content files. This email-only workflow does not create an application database.

## GitHub Pages deployment

The deployment workflow detects whether the repository is an organization/user site (`OWNER.github.io`) or a project site, then configures the correct base path and canonical URL automatically. In repository **Settings → Pages**, set the publishing source to **GitHub Actions**.

For a custom domain, add these Actions repository variables:

- `NEXT_PUBLIC_CUSTOM_DOMAIN` = `true`
- `NEXT_PUBLIC_SITE_URL` = your custom HTTPS domain

The workflow deploys commits from its configured branches to the repository's GitHub Pages site; it does not create an isolated preview site.

## Validation

```bash
npm run validate:content
npm run validate:member-images
npm run typecheck
npm run build
```

The content validator checks IDs, slugs, references, current tenure, email format, assignment integrity and public/private field boundaries before deployment.
