# SES content publishing guide

## Adding a new academic term

1. Add a new record to `tenures/tenures.json` using an ID such as `2028-2029`.
2. Create `teams/assignments/2028-2029.json` as an array of assignments. Each assignment references an existing `teamId` and `memberId`, and includes `role`, `isHead`, and `order`.
3. Set the new term's `isCurrent` to `true` and set the previous term to `false`. There must be exactly one current term.
4. Add a matching file entry in `.pages.yml` so editors can manage the new term's assignment array through Pages CMS. The website automatically discovers assignment JSON files at build time; no application code change is required.
5. Run `npm run validate:content`, review the resulting site, then commit the changes.

## Publishing resources

Add verified learning resources through `resources.json`. Each resource should include a clear title, concise description, a category, and a working URL or repository-managed file. Do not publish unverified links or copyrighted materials without permission.

## Media

Upload images through the corresponding Pages CMS image field. Images are committed under `public/images/` and referenced using `/images/...` paths. Upload documents through the document media field under `public/documents/`.

## Editorial status

Use `draft` for work in progress, `published` for content that should appear on the public site, and `archived` to retain a record without publishing it.
