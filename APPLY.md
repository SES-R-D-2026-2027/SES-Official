# SES Official v1.4.2 — Quick Links refinement

This is a source overlay for the existing v1.4.2 repository. It does not increment the project version and does not change the Google Apps Script backend or deployment URL.

## Apply

Extract the ZIP into the root of the existing `SES-Official` repository, preserving the directory structure and allowing the five listed source files to be replaced.

## Changes

- Adds `🙌🏻` as the final character in the Join page's “Other” prompt.
- Reduces mentor card heights while retaining fixed, matching front/back faces and no internal scrollbars.
- Shows each mentor's available quick-contact links on both faces.
- Shows the same Email, LinkedIn, GitHub, and Website/Portfolio action buttons on both faces of team cards, including homepage leadership cards.
- Keeps the flip controls available on both faces.

## Verify locally

```bash
npm run test:applications
npm run typecheck
npm run build
```

No Apps Script redeployment is required for this UI-only update.
