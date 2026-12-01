import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const source = fs.readFileSync(new URL("../backend/google-apps-script/Code.gs", import.meta.url), "utf8");
const properties = new Map();
const emails = [];
const rows = [];

const fakeSheet = {
  getLastRow() { return rows.length; },
  getRange(row, column, numberOfRows = 1, numberOfColumns = 1) {
    return {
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
    getUuid() { return "test-submission-id"; },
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
assert.equal(fakeSheet.name, "Applications", "setup should name the default sheet instead of leaving Sheet1");
assert.equal(properties.get("APPLICATION_SPREADSHEET_ID"), "fake-spreadsheet-id");

const startedAt = Date.now() - 10000;
const result = context.submitApplication({
  startedAt: String(startedAt),
  fullName: "Test Applicant",
  email: "i259876@isb.nu.edu.pk",
  rollNumber: "25I-9876",
  interest: "development",
  message: "I would like to contribute to software projects and society activities.",
});

assert.equal(result.ok, true, "valid application should be saved");
assert.equal(result.applicantEmailSent, true, "applicant acknowledgement should be sent");
assert.equal(result.teamEmailSent, true, "SES notification should be sent");
assert.equal(rows.length, 2, "one application row should be appended");
assert.equal(rows[1][3], "Test Applicant");
assert.equal(rows[1][4], "i259876@isb.nu.edu.pk");
assert.equal(rows[1][5], "25I-9876");
assert.equal(rows[1][8], "Sent");
assert.equal(rows[1][9], "Sent");
assert.equal(emails.length, 2, "both email messages should be attempted");
assert.equal(emails[0].to, "i259876@isb.nu.edu.pk");
assert.equal(emails[1].to, "i253207@isb.nu.edu.pk");

const beforeInvalid = rows.length;
const invalid = context.submitApplication({
  startedAt: String(startedAt),
  fullName: "Test Applicant",
  email: "i253207@isb.nu.edu.pk",
  rollNumber: "25I-9999",
  interest: "development",
  message: "This application must fail because identifiers do not match.",
});
assert.equal(invalid.ok, false, "email/roll mismatch should be rejected");
assert.equal(rows.length, beforeInvalid, "invalid application must not be stored");

assert.equal(context.safeSheetValue("=IMPORTXML(\"https://example.com\")"), "'=IMPORTXML(\"https://example.com\")");
console.log("✓ Apps Script setup, spreadsheet row, applicant email, SES notification, validation and formula-injection checks passed.");
