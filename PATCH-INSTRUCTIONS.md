# SES v1.3.6 roster patch

This is a patch bundle for the existing SES Official v1.3.5 repository. Extract it into the repository root and allow files to overwrite their matching paths.

## Apply locally

```bash
unzip -o SES-Official-v1.3.6-Roster-Patch.zip -d .
bash scripts/migrate-team-images.sh
npm run validate:content
npm run typecheck
npm run build
```

The migration script moves image files from `public/images/teams/` into `public/images/members/` without overwriting a file that already exists in the destination.

## Updated data

- 129 public member profiles.
- 129 current assignments across 12 teams.
- Lead / Co-Lead roles appear above Head / Co-Head.
- Malik Usman is assigned as R&D Advisor.
- Ermish Tabassum is assigned as Lead in both Workshop and Research & Development.
- Roll numbers are not stored as JSON fields. Existing image filenames retain the roll-number convention supplied by the society.
- All 31 existing portrait references now use `/images/members/`.

## Portraits still to add

These image filenames were not present in the `public/images/teams/` directory listing supplied for this update:

- `i243072.jpg` — Ashar Ahmed
- `i253086.jpg` — Muhammad Zain Ul Abidin
- `i263032.jpg` — Amna Arshad
- `i263268.jpg` — Zainab Abbasi
- `i250136.jpg` — Tatheer Ali

Add any available files to `public/images/members/` and set the corresponding `photo.url` in `content/members/members.json` to `/images/members/<filename>.jpg`.

The bundle does not include the society's local image binaries; the migration script operates on the images already in your working repository.
