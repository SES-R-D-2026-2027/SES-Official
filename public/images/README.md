# Public image assets

All content-managed images are stored under this directory and referenced from content JSON with root-relative `/images/...` paths. Do not add content-managed images under `src/` or keep a second copy elsewhere. Next.js metadata icons remain in `src/app/` (`favicon.ico`, `icon.png`, `apple-icon.png`).

| Asset category | Directory | Reference prefix |
| --- | --- | --- |
| Brand marks | `brand/` | `/images/brand/` |
| Homepage/lab-life photos | `homepage/` | `/images/homepage/` |
| Event covers and galleries | `events/<event-folder>/` | `/images/events/<event-folder>/` |
| All team/member portraits | `members/` | `/images/members/` |
| Faculty mentor portraits | `mentors/` | `/images/mentors/` |
| Project covers | `projects/` | `/images/projects/` |

Use descriptive, lowercase, hyphen-separated filenames for new uploads (for example `soventure-2025-cover.webp`). Keep filenames and references case-identical. Prefer WebP or AVIF for photographic content where quality is acceptable; PNG is suitable for transparent graphics and SVG for trusted vector artwork. Provide meaningful alt text in the content record.

Upload through the matching Pages CMS image field. The CMS writes files into `public/images/` and stores a `/images/...` URL in the relevant JSON file. For local manual uploads, add the file to the matching directory and set the JSON URL to the exact `/images/...` path.

Run `npm run validate:assets` before publishing. That check reports content image references whose local file is missing. The v1.4.0 archive restores the referenced event and homepage photographs and eight current member/leadership portraits; the remaining 24 roster portraits and three mentor portraits still need approved source photos uploaded through Pages CMS or restored from the society media backup.
