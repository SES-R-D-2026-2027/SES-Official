# SES content repository

This folder is the content source of truth for the static website. Pages CMS edits these JSON files directly in GitHub. A change to a content file triggers a new GitHub Pages build.

## Content model

- `config/site.json`: global identity, navigation, footer, contact and social links.
- `config/home.json`: homepage copy and section labels.
- `config/stats.json`: homepage statistic tiles.
- `members/members.json`: people records. Department membership is intentionally kept out of member records.
- `teams/teams.json`: team/department definitions.
- `teams/assignments/<tenure>.json`: member-to-team assignments for each academic term.
- `tenures/tenures.json`: available terms and the one current term.
- `events/events.json`, `projects/projects.json`, `announcements/announcements.json`: public collections.
- `mentors/mentors.json`, `research/`, `resources/`: verified or future public records.
- `applications/settings.json`: controls the public join-page presentation and optional external application URL. It does not store applicants.

## Editing rules

1. Keep every `id` unique within its collection.
2. Keep every `slug` unique and URL-safe (`lowercase-words-with-hyphens`).
3. Assignments must reference existing member and team IDs.
4. Exactly one tenure should have `isCurrent: true`.
5. Only records with `status: "published"` appear on public pages.
6. Use `/images/...` for new uploads made through Pages CMS. Existing `/media/...` images still use the legacy public Cloudflare media origin until they are migrated into this repository.
7. Never add private applicant details, credentials, or secrets to this folder. Git history is public if the repository is public.

Run `npm run validate:content` before committing content changes.
