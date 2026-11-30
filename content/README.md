# SES content repository

This folder is the public content source of truth for the static website. Pages CMS edits these JSON files directly in GitHub. A change to a content file triggers a new GitHub Pages build.

## Content model

- `config/site.json`: global identity, navigation, footer, contact and social links, including the public release version.
- `config/home.json`: homepage copy and section labels.
- `config/stats.json`: homepage statistic tiles.
- `members/members.json`: one public profile per person, including the public university email used by the team email buttons.
- `teams/teams.json`: team definitions.
- `teams/assignments/<tenure>.json`: member-to-team assignments; the same member may be assigned to multiple teams. Supported roles are `advisor`, `lead`, `co-lead`, `head`, `co-head` and `member`, displayed in that order.
- `tenures/tenures.json`: available terms and the one current term.
- `events/events.json`, `projects/projects.json`, `announcements/announcements.json`: public collections.
- `mentors/mentors.json`, `research/`, `resources/`: verified or future public records.
- `applications/settings.json`: controls the Join form's open/closed state and active recruitment cycle. It does not contain applicant data or the Apps Script endpoint.

## Editing rules

1. Keep every `id` unique within its collection.
2. Keep every `slug` unique and URL-safe (`lowercase-words-with-hyphens`).
3. Assignments must reference existing member and team IDs; repeat a member ID in a different team assignment when needed.
4. Exactly one tenure should have `isCurrent: true`.
5. Only records with `status: "published"` appear on public pages.
6. Use `/images/members/...` for all people portraits (including presidents, vice presidents, advisors, leads, co-leads, heads, co-heads and officers), and `/images/mentors/...` for faculty mentor portraits. Use `/images/...` for other assets. Do not store roll numbers in public JSON; image filenames may follow the supplied roll-number convention when the society has approved that choice.
7. Public team profiles may contain a university email address, but never add roll numbers, application history, reviewer notes, private contacts or credentials to this folder. Public Git history is visible to repository readers.
8. Applicant submissions are stored only in the private Google Spreadsheet connected through `backend/google-apps-script/Code.gs`.

Run `npm run validate:content` before committing content changes.
