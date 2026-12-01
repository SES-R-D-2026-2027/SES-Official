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
          Array.from({ length: numberOfColumns }, (_, columnOffset) =>
            rows[row + rowOffset - 1]?.[column + columnOffset - 1] ?? ""
          )
        );
      },
      setValues(values) {
        values.forEach((valuesRow, rowOffset) => {
          const targetRow = row + rowOffset - 1;
          rows[targetRow] = rows[targetRow] ?? [];
          valuesRow.forEach((value, columnOffset) => {
            rows[targetRow][column + columnOffset - 1] = value;
          });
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
    openById(id) {
      assert.equal(id, "fake-spreadsheet-id");
      return fakeSpreadsheet;
    },
    flush() {},
  },
  LockService: {
    getScriptLock() {
      return { tryLock() { return true; }, releaseLock() {} };
    },
  },
  MailApp: {
    getRemainingDailyQuota() { return 100; },
    sendEmail(options) { emails.push(options); },
  },
  Utilities: {
    getUuid() { return `test-submission-${rows.length}`; },
    formatDate() { return "2026-12-01 12:00:00"; },
  },
  Logger: { log() {} },
  HtmlService: {
    createHtmlOutput(html) { return { html, setTitle(title) { this.title = title; return this; } }; },
  },
};

vm.runInNewContext(source, context, { filename: "Code.gs" });

const spreadsheetUrl = context.setupApplicationSpreadsheet();
assert.equal(spreadsheetUrl, fakeSpreadsheet.getUrl());
assert.equal(rows.length, 1, "setup should create the header row");
assert.equal(rows[0][0], "Submission ID");
assert.equal(rows[0][10], "Applicant Type");
assert.equal(fakeSheet.name, "Applications", "setup should name the default sheet instead of leaving Sheet1");
assert.equal(properties.get("APPLICATION_SPREADSHEET_ID"), "fake-spreadsheet-id");

// Simulate the existing live spreadsheet's legacy 10-column header and verify migration is additive.
rows[0] = rows[0].slice(0, 10);
context.ensureApplicationSheet(fakeSpreadsheet);
assert.equal(rows[0][9], "SES Notification Email", "migration must preserve existing header order");
assert.equal(rows[0][10], "Applicant Type", "migration should append Applicant Type without replacing old columns");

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
    startedAt: String(startedAt),
    applicantType: "student",
    fullName: `${campus.name} Student`,
    email,
    rollNumber,
    interest: "development",
    message: "I would like to contribute to software projects and society activities.",
  });

  assert.equal(result.ok, true, `valid ${campus.name} student should be accepted`);
  assert.equal(result.applicantEmailSent, true, `${campus.name} acknowledgement should be sent`);
  assert.equal(result.teamEmailSent, true, `${campus.name} SES notification should be sent`);
  assert.equal(rows.at(-1)[4], email, `${campus.name} email should be saved`);
  assert.equal(rows.at(-1)[5], rollNumber, `${campus.name} roll number should be saved`);
  assert.equal(rows.at(-1)[10], "Student", `${campus.name} applicant type should be saved`);
}

assert.equal(rows.length, 7, "six campus applications should each append one row after the header");
assert.equal(emails.length, 12, "both emails should be attempted for each of six students");

const rootDomainStudent = context.submitApplication({
  startedAt: String(startedAt),
  applicantType: "student",
  fullName: "Root Domain Student",
  email: "k001234@nu.edu.pk",
  rollNumber: "00K-1234",
  interest: "development",
  message: "I would like to contribute to software projects and society activities.",
});
assert.equal(rootDomainStudent.ok, true, "a matching student address at the nu.edu.pk root domain should be accepted");

const campusDomainMismatch = context.submitApplication({
  startedAt: String(startedAt),
  applicantType: "student",
  fullName: "Mismatched Campus Domain",
  email: "k001234@lhr.nu.edu.pk",
  rollNumber: "00K-1234",
  interest: "development",
  message: "This campus domain does not agree with the Karachi campus roll number.",
});
assert.equal(campusDomainMismatch.ok, false, "a recognized campus domain must match the campus code");

const invalidCampusCode = context.submitApplication({
  startedAt: String(startedAt),
  applicantType: "student",
  fullName: "Invalid Campus Code",
  email: "x001234@unknown.nu.edu.pk",
  rollNumber: "00X-1234",
  interest: "development",
  message: "The X campus code is not one of the six FAST campuses.",
});
assert.equal(invalidCampusCode.ok, false, "unsupported campus codes should be rejected");

const beforeInvalid = rows.length;
const invalidMismatch = context.submitApplication({
  startedAt: String(startedAt),
  applicantType: "student",
  fullName: "Test Applicant",
  email: "i253207@isb.nu.edu.pk",
  rollNumber: "25I-9999",
  interest: "development",
  message: "This application must fail because identifiers do not match.",
});
assert.equal(invalidMismatch.ok, false, "email/roll mismatch should be rejected");
assert.equal(rows.length, beforeInvalid, "invalid student must not be stored");

const invalidStudentDomain = context.submitApplication({
  startedAt: String(startedAt),
  applicantType: "student",
  fullName: "Test Applicant",
  email: "p259876@gmail.com",
  rollNumber: "25P-9876",
  interest: "development",
  message: "A student email outside nu.edu.pk must be rejected.",
});
assert.equal(invalidStudentDomain.ok, false, "student email outside nu.edu.pk should be rejected");
assert.equal(rows.length, beforeInvalid, "invalid student domain must not be stored");

const mentorSubmission = context.submitApplication({
  startedAt: String(startedAt),
  applicantType: "mentor",
  fullName: "Dr Example",
  email: "mentor@example.com",
  rollNumber: "",
  interest: "",
  message: "",
});
assert.equal(mentorSubmission.ok, true, "mentor should be able to submit with any valid email and optional fields blank");
assert.equal(rows.length, 9, "mentor submission should be stored");
assert.equal(rows[8][4], "mentor@example.com");
assert.equal(rows[8][5], "", "non-student roll number should be blank");
assert.equal(rows[8][6], "", "non-student interest may be blank");
assert.equal(rows[8][7], "", "non-student feedback may be blank");
assert.equal(rows[8][10], "Mentor / Faculty");
assert.equal(emails[14].to, "mentor@example.com", "mentor confirmation should be sent to the supplied address");

const otherSubmission = context.submitApplication({
  startedAt: String(startedAt),
  applicantType: "other",
  fullName: "External Contributor",
  email: "contributor@gmail.com",
  interest: "feedback",
  message: "I would like to share feedback about society activities.",
});
assert.equal(otherSubmission.ok, true, "other applicants should be accepted with a non-university email");
assert.equal(rows.length, 10, "other applicant should be stored");
assert.equal(rows[9][10], "Other");
assert.equal(rows[9][6], "Society feedback");
assert.equal(emails[16].to, "contributor@gmail.com");

assert.equal(context.safeSheetValue("=IMPORTXML(\"https://example.com\")"), "'=IMPORTXML(\"https://example.com\")");
console.log("✓ Apps Script setup, legacy-sheet migration, six-campus email/roll validation, campus-domain matching, non-student submissions, email delivery and formula-injection checks passed.");
