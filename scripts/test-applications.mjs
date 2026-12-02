import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const source = fs.readFileSync(new URL("../backend/google-apps-script/Code.gs", import.meta.url), "utf8");
const properties = new Map();
const emails = [];
const rows = [];

const fakeSheet = {
  getLastRow() { return rows.length; },
  getLastColumn() { return rows[0]?.length ?? 0; },
  getRange(row, column, numberOfRows = 1, numberOfColumns = 1) {
    return {
      getValues() {
        return Array.from({ length: numberOfRows }, (_, rowOffset) =>
          Array.from({ length: numberOfColumns }, (_, columnOffset) => rows[row + rowOffset - 1]?.[column + columnOffset - 1] ?? "")
        );
      },
      setValues(values) {
        values.forEach((valuesRow, rowOffset) => {
          const targetRow = row + rowOffset - 1;
          rows[targetRow] = rows[targetRow] ?? [];
          valuesRow.forEach((value, columnOffset) => { rows[targetRow][column + columnOffset - 1] = value; });
        });
        return this;
      },
      setValue(value) {
        rows[row - 1] = rows[row - 1] ?? [];
        rows[row - 1][column - 1] = value;
        return this;
      },
      setFontWeight() { return this; },
      setWrap() { return this; },
    };
  },
  appendRow(row) { rows.push(row.slice()); },
  setFrozenRows() {},
  autoResizeColumns() {},
  setName(name) { this.name = name; },
};

const fakeSpreadsheet = {
  getId() { return "fake-spreadsheet-id"; },
  getUrl() { return "https://docs.google.com/spreadsheets/d/fake-spreadsheet-id/edit"; },
  getSheetByName(name) { return name === "Applications" && fakeSheet.name === "Applications" ? fakeSheet : null; },
  getSheets() { return [fakeSheet]; },
  insertSheet(name) { fakeSheet.setName(name); return fakeSheet; },
};

const context = {
  console,
  Date,
  Object,
  String,
  Number,
  RegExp,
  Math,
  PropertiesService: {
    getScriptProperties() {
      return {
        getProperty(key) { return properties.get(key) ?? null; },
        setProperty(key, value) { properties.set(key, String(value)); },
      };
    },
  },
  SpreadsheetApp: {
    create() { return fakeSpreadsheet; },
    openById(id) { assert.equal(id, "fake-spreadsheet-id"); return fakeSpreadsheet; },
    flush() {},
  },
  LockService: { getScriptLock() { return { tryLock() { return true; }, releaseLock() {} }; } },
  MailApp: { getRemainingDailyQuota() { return 100; }, sendEmail(options) { emails.push(options); } },
  Utilities: { getUuid() { return `test-submission-${rows.length}`; }, formatDate() { return "2026-12-02 12:00:00"; } },
  Logger: { log() {} },
  HtmlService: { createHtmlOutput(html) { return { html, setTitle(title) { this.title = title; return this; } }; } },
};

vm.runInNewContext(source, context, { filename: "Code.gs" });

const spreadsheetUrl = context.setupApplicationSpreadsheet();
assert.equal(spreadsheetUrl, fakeSpreadsheet.getUrl());
assert.equal(rows.length, 1, "setup should create one header row");
assert.equal(rows[0][10], "Applicant Type");
assert.equal(rows[0][11], "Department / Team");
assert.equal(fakeSheet.name, "Applications");
assert.equal(properties.get("APPLICATION_SPREADSHEET_ID"), "fake-spreadsheet-id");

// Existing ten-column sheets migrate additively; prior columns and order stay untouched.
rows[0] = rows[0].slice(0, 10);
rows[0][4] = "University Email";
context.ensureApplicationSheet(fakeSpreadsheet);
assert.equal(rows[0][4], "Email Address", "legacy email column should be renamed in place without moving data");
assert.equal(rows[0][9], "SES Notification Email");
assert.equal(rows[0][10], "Applicant Type");
assert.equal(rows[0][11], "Department / Team");

// The six-campus release may already have appended Applicant Type to the live sheet.
rows[0] = rows[0].slice(0, 11);
rows[0][4] = "University Email";
context.ensureApplicationSheet(fakeSpreadsheet);
assert.equal(rows[0][4], "Email Address", "eleven-column sheet should rename the legacy email header in place");
assert.equal(rows[0][10], "Applicant Type", "existing applicant type column should be preserved");
assert.equal(rows[0][11], "Department / Team", "department should append after the existing applicant type column");

const startedAt = Date.now() - 10000;
const campusCases = [
  { name: "Karachi", code: "K", subdomain: "khi" },
  { name: "Lahore", code: "L", subdomain: "lhr" },
  { name: "Islamabad", code: "I", subdomain: "isb" },
  { name: "Peshawar", code: "P", subdomain: "pwr" },
  { name: "Chiniot-Faisalabad", code: "F", subdomain: "cfd" },
  { name: "Multan", code: "M", subdomain: "mtn" },
];

for (const campus of campusCases) {
  const localId = "001234";
  const email = `${campus.code.toLowerCase()}${localId}@${campus.subdomain}.nu.edu.pk`;
  const rollNumber = `${localId.slice(0, 2)}${campus.code}-${localId.slice(2)}`;
  const result = context.submitApplication({
    startedAt: String(startedAt), applicantType: "student", fullName: `${campus.name} Student`, email, rollNumber,
    interest: "development", message: "I would like to contribute to software projects and society activities.",
  });
  assert.equal(result.ok, true, `valid ${campus.name} student should be accepted`);
  assert.equal(result.applicantEmailSent, true);
  assert.equal(result.teamEmailSent, true);
  assert.ok(!result.message.toLowerCase().includes("email"), "public result page should not discuss email delivery details");
  assert.equal(rows.at(-1)[4], email);
  assert.equal(rows.at(-1)[5], rollNumber);
  assert.equal(rows.at(-1)[10], "Student");
  assert.equal(rows.at(-1)[11], "");
}
assert.equal(rows.length, 7);
assert.equal(emails.length, 12);

const rootDomainStudent = context.submitApplication({
  startedAt: String(startedAt), applicantType: "student", fullName: "Root Domain Student",
  email: "k001234@nu.edu.pk", rollNumber: "00K-1234", interest: "development",
  message: "I would like to contribute to software projects and society activities.",
});
assert.equal(rootDomainStudent.ok, true, "matching student address at the nu.edu.pk root domain should be accepted");

const invalidCases = [
  { applicantType: "student", fullName: "Mismatched Campus", email: "k001234@lhr.nu.edu.pk", rollNumber: "00K-1234", interest: "development", message: "This email domain does not agree with the campus letter in the roll number." },
  { applicantType: "student", fullName: "Invalid Campus", email: "x001234@unknown.nu.edu.pk", rollNumber: "00X-1234", interest: "development", message: "The X campus code is not one of the six FAST campuses." },
  { applicantType: "student", fullName: "Wrong Domain", email: "p001234@gmail.com", rollNumber: "00P-1234", interest: "development", message: "Student addresses outside nu.edu.pk must be rejected." },
  { applicantType: "student", fullName: "Roll Mismatch", email: "i253207@isb.nu.edu.pk", rollNumber: "25I-9999", interest: "development", message: "The roll number does not match the student email." },
];
const beforeInvalid = rows.length;
for (const payload of invalidCases) {
  assert.equal(context.submitApplication({ startedAt: String(startedAt), ...payload }).ok, false);
}
assert.equal(rows.length, beforeInvalid, "invalid student submissions must not be stored");

const feedbackMinimal = context.submitApplication({
  startedAt: String(startedAt), applicantType: "feedback", email: "volunteer@example.org",
});
assert.equal(feedbackMinimal.ok, true, "feedback volunteer should need only a valid email");
assert.equal(rows.at(-1)[3], "", "feedback volunteer name is optional");
assert.equal(rows.at(-1)[5], "", "feedback volunteer roll number is optional");
assert.equal(rows.at(-1)[7], "", "feedback volunteer comment is optional");
assert.equal(rows.at(-1)[10], "Feedback volunteer");
assert.equal(rows.at(-1)[11], "");
assert.equal(emails.at(-2).to, "volunteer@example.org");

const feedbackDetailed = context.submitApplication({
  startedAt: String(startedAt), applicantType: "feedback", fullName: "A Feedback Volunteer",
  email: "volunteer@example.org", rollNumber: "25I-3207", department: "Software Engineering",
  message: "I can share feedback after society events.",
});
assert.equal(feedbackDetailed.ok, true);
assert.ok(!feedbackDetailed.message.toLowerCase().includes("email"), "feedback result page should not discuss email delivery details");
assert.equal(rows.at(-1)[10], "Feedback volunteer");
assert.equal(rows.at(-1)[11], "Software Engineering");
assert.equal(rows.at(-1)[5], "25I-3207");

const feedbackWithoutEmail = context.submitApplication({ startedAt: String(startedAt), applicantType: "feedback", message: "Optional feedback" });
assert.equal(feedbackWithoutEmail.ok, false, "feedback volunteer email must be mandatory");

const otherSubmission = context.submitApplication({
  startedAt: String(startedAt), applicantType: "other", fullName: "External Contributor",
  email: "contributor@gmail.com", message: "I would like to explore mentorship and sponsorship with SES.",
});
assert.equal(otherSubmission.ok, true, "Other applicants should be accepted with name, valid email and message");
assert.equal(rows.at(-1)[10], "Other");
assert.equal(rows.at(-1)[6], "");
assert.equal(rows.at(-1)[11], "");
assert.equal(emails.at(-2).to, "contributor@gmail.com");

const invalidOther = context.submitApplication({ startedAt: String(startedAt), applicantType: "other", fullName: "", email: "valid@example.com", message: "" });
assert.equal(invalidOther.ok, false, "Other submissions require a name and a short statement");

assert.equal(context.safeSheetValue("=IMPORTXML(\"https://example.com\")"), "'=IMPORTXML(\"https://example.com\")");
console.log("✓ Spreadsheet migration, six-campus student validation, feedback volunteer optional fields, Other submissions, email delivery and formula-injection checks passed.");
