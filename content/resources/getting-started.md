# SES content publishing guide

## Adding a new academic term

1. Add a new record to `tenures/tenures.json` using an ID such as `2028-2029`.
2. Add or update each person once in `members/members.json`. Use a stable ID/slug, a public university email, and a photo path such as `/images/members/i243115.jpg`. Do not add roll-number fields to public JSON.
3. Create `teams/assignments/2028-2029.json` as an array of assignments. Each assignment references an existing `teamId` and `memberId`, and includes `role`, `isHead`, and `order`. A person who serves on multiple teams gets one assignment per team.
4. Set the new term's `isCurrent` to `true` and set the previous term to `false`. There must be exactly one current term.
5. Add a matching file entry in `.pages.yml` so editors can manage the new term's assignment array through Pages CMS. The website automatically discovers assignment JSON files at build time; no application code change is required.
6. Run `npm run validate:content` and `npm run validate:assets`, review the resulting site, then commit the changes.

Supported assignment roles, from highest to lowest display priority: `advisor`, `lead`, `co-lead`, `head`, `co-head`, `member`. Set `isHead: true` only for the single Head assignment in each team.

## Publishing resources

Add verified learning resources through `resources.json`. Each resource should include a clear title, concise description, a category, and a working URL or repository-managed file. Do not publish unverified links or copyrighted materials without permission.

## Media

All public, CMS-managed images live under `public/images/` and are referenced with root-relative `/images/...` URLs. Use these directories:

- `brand/` for SES logos and marks.
- `homepage/` for homepage and lab-life photography.
- `events/<event-folder>/` for event covers and galleries.
- `members/` for every society member and leadership portrait.
- `mentors/` for faculty mentor portraits.
- `projects/` for project covers.

Upload through the matching Pages CMS image field. Its `media: images` configuration writes the binary file under `public/images/`; the field's `path` chooses the subfolder, and the CMS stores the resulting `/images/...` path in content JSON. For manual uploads, add the file to the matching directory and update the content JSON to the exact filename and case. Use descriptive lowercase hyphenated filenames for new images, and supply meaningful alt text.

Run `npm run validate:assets` before publishing. The validator reports missing referenced files and rejects legacy `/media/...` paths.

## Membership applications

Applicant records are not part of public content. The Join form posts to the separately deployed Google Apps Script web app. The script validates the official email/roll-number pair, appends the application to the private spreadsheet and sends applicant and SES notification emails. See the root `README.md` section **Membership applications: spreadsheet and email delivery** for the one-time deployment steps.

## Editorial status

Use `draft` for work in progress, `published` for content that should appear on the public site, and `archived` to retain a record without publishing it.
