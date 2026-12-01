# SES Join workflow update

This patch updates only three files:

- `src/components/sections/join/JoinApplicationForm.tsx`
- `backend/google-apps-script/Code.gs`
- `scripts/test-applications.mjs`

## Applicant rules

- FAST-NUCES students must supply a roll number in `YYX-XXXX` format using one of the six campus codes: Karachi `K`, Lahore `L`, Islamabad `I`, Peshawar `P`, Chiniot-Faisalabad `F`, or Multan `M`.
- Student email local parts must be `<campus-code><YY><XXXX>` and map exactly to the roll number (for example, `k001234@khi.nu.edu.pk` maps to `00K-1234`). The email must end in `nu.edu.pk`. Recognized campus subdomains (`khi`, `lhr`, `isb`, `pwr`, `cfd`, `mtn`) must agree with the campus code. The root `@nu.edu.pk` domain is also accepted when the email local part and roll number match.
- Mentors/faculty and other applicants may use any valid email address. Roll number, interest area, and feedback are optional.
- All applicants receive a confirmation email, and the SES notification inbox receives a submission notification.

## Apply locally

From the repository root, extract this archive while preserving its directory structure, allowing the three files to be replaced. Then run:

```bash
npm run test:applications
npm run typecheck
npm run build
```

Do not test by submitting real applications until the updated Apps Script version is deployed.

## Update the existing Google Sheet and Apps Script

1. Open the existing standalone Apps Script project.
2. Replace all contents of `Code.gs` with the patched `backend/google-apps-script/Code.gs`.
3. Save the project.
4. Run `setupApplicationSpreadsheet` once and authorize only if Google requests a new permission. It reuses the current spreadsheet and appends the `Applicant Type` column to the right of the existing columns; it does not replace existing rows.
5. Choose **Deploy → Manage deployments → Edit** on the existing web app deployment.
6. Select **New version**, then deploy. Keep **Execute as: Me** and the existing anonymous/public access setting.
7. The `/exec` URL should remain the same when editing the existing deployment. No endpoint environment-variable change should be needed.
8. Test valid student submissions for all six campus codes, including `k001234@khi.nu.edu.pk` / `00K-1234`, then one mentor/other submission using a non-university email. Verify spreadsheet rows and both confirmation/SES notification emails.

The spreadsheet's new `Applicant Type` field is appended as the final column to keep all pre-existing columns and status updates in place.
