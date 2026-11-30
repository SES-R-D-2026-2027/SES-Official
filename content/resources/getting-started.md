# SES content publishing guide

## Adding a new academic term

1. Add a new record to `tenures/tenures.json` using an ID such as `2028-2029`.
2. Add or update each person once in `members/members.json`. Use a stable ID/slug, a public university email, and a photo path such as `/images/members/i243115.jpg`. Do not add roll-number fields to public JSON.
3. Create `teams/assignments/2028-2029.json` as an array of assignments. Each assignment references an existing `teamId` and `memberId`, and includes `role`, `isHead`, and `order`. A person who serves on multiple teams gets one assignment per team.
4. Set the new term's `isCurrent` to `true` and set the previous term to `false`. There must be exactly one current term.
5. Add a matching file entry in `.pages.yml` so editors can manage the new term's assignment array through Pages CMS. The website automatically discovers assignment JSON files at build time; no application code change is required.
6. Run `npm run validate:content`, review the resulting site, then commit the changes.

Supported assignment roles, from highest to lowest display priority: `advisor`, `lead`, `co-lead`, `head`, `co-head`, `member`. Set `isHead: true` only for the single Head assignment in each team.

## Publishing resources

Add verified learning resources through `resources.json`. Each resource should include a clear title, concise description, a category, and a working URL or repository-managed file. Do not publish unverified links or copyrighted materials without permission.

## Media

Upload team-member and society-leadership portraits through the member Photo field. Store every president, vice president, advisor, lead, co-lead, head, co-head and officer portrait in `public/images/members/`, then reference it as `/images/members/filename.jpg`. Faculty mentor portraits belong in `public/images/mentors/`. Images are committed under `public/images/` and referenced using `/images/...` paths. Upload documents through the document media field under `public/documents/`.

## Editorial status

Use `draft` for work in progress, `published` for content that should appear on the public site, and `archived` to retain a record without publishing it.
