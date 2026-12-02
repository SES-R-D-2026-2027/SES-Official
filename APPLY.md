# SES Official v1.4.1 overlay

Apply this archive over the existing `SES-Official` repository root. It is an overlay patch, not a fresh full-source archive. It intentionally does not contain `public/images/`, so approved portraits and other local media already in your checkout remain untouched.

## Apply locally

```bash
cd ~/Work/SES-R&D/SES-Official
unzip -o ~/Downloads/SES-Official-v1.4.1-UI-Join-Refinement-Patch.zip
npm run test:applications
npm run validate:content
npm run validate:assets
npm run typecheck
npm run build
```

## Google Apps Script update

1. Copy the updated `backend/google-apps-script/Code.gs` into the existing Apps Script project and save.
2. Run `setupApplicationSpreadsheet` once. It reuses the existing spreadsheet and migrates its headers additively, preserving the existing application rows and email-status columns.
3. Open **Deploy → Manage deployments → Edit → New version → Deploy**. The existing `/exec` URL remains the endpoint, so the GitHub Actions variable does not need to change.

## Join form categories

- **Student:** name, roll number, FAST student email, area of interest and statement are required. Campus identifiers K/L/I/P/F/M are matched to the email local part and recognized campus subdomain.
- **Feedback volunteer:** email is the only required field; name, roll number, department/team and feedback are optional.
- **Other:** name, email and a short explanation are required.

The spreadsheet records applicant type and optional department/team. Applicant acknowledgements and SES notifications continue through Apps Script.
