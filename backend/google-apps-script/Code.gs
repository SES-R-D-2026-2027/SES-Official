const SES_APPLICATION_CONFIG = {
  sheetName: "Applications",
  notificationEmail: "i253207@isb.nu.edu.pk",
  returnUrl: "https://ses-r-d-2026-2027.github.io/SES-Official/join/",
  defaultRecruitmentCycle: "2026-2027",
  maxMessageLength: 5000,
};

const APPLICATION_HEADERS = [
  "Application ID",
  "Submitted At (Asia/Karachi)",
  "Recruitment Cycle",
  "Full Name",
  "University Email",
  "Roll Number",
  "Application Number",
  "Current Semester",
  "Area of Interest",
  "Applicant Statement",
  "Status",
  "Review Notes",
];

/** Receives public join-form POSTs from the static website. */
function doPost(e) {
  const params = (e && e.parameter) || {};
  const requestId = String(params.requestId || "").slice(0, 100);
  let result;

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) {
    result = failure(requestId, "The application service is busy. Please try again shortly.");
    return responsePage(result);
  }

  try {
    result = saveApplication(params, requestId);
  } catch (error) {
    console.error(error);
    result = failure(requestId, "The application could not be recorded. Please try again later.");
  } finally {
    lock.releaseLock();
  }

  return responsePage(result);
}

function saveApplication(params, requestId) {
  if (String(params.website || "").trim()) {
    return failure(requestId, "The submission was rejected.");
  }

  const startedAt = Number(params.startedAt || 0);
  const elapsed = Date.now() - startedAt;
  if (!startedAt || elapsed < 2500 || elapsed > 2 * 60 * 60 * 1000) {
    return failure(requestId, "The form session expired. Reload the page and try again.");
  }

  const fullName = clean(params.fullName, 120);
  const email = clean(params.email, 254).toLowerCase();
  const rollNumber = clean(params.rollNumber, 8).toUpperCase();
  const semester = clean(params.semester, 40);
  const interest = clean(params.interest, 80);
  const message = clean(params.message, SES_APPLICATION_CONFIG.maxMessageLength);
  const recruitmentCycle = clean(params.recruitmentCycle, 40) || SES_APPLICATION_CONFIG.defaultRecruitmentCycle;

  if (fullName.length < 2 || !/^[A-Za-z0-9._%+-]+@isb\.nu\.edu\.pk$/.test(email)) {
    return failure(requestId, "Enter your name and official university email address.");
  }
  if (!/^\d{2}[A-Z]-\d{4}$/.test(rollNumber)) {
    return failure(requestId, "Enter your university roll number in the format YYI-NNNN.");
  }

  const emailParts = email.match(/^([a-z])(\d{2})(\d{4})@isb\.nu\.edu\.pk$/i);
  if (!emailParts) {
    return failure(requestId, "Your email address does not match the university roll-number format.");
  }
  const rollNumberFromEmail = emailParts[2] + emailParts[1].toUpperCase() + "-" + emailParts[3];
  if (rollNumberFromEmail !== rollNumber) {
    return failure(requestId, "Your roll number must match the one encoded in your university email.");
  }
  if (!semester || !interest || message.length < 10) {
    return failure(requestId, "Complete all required application fields.");
  }

  const spreadsheetId = PropertiesService.getScriptProperties().getProperty("SPREADSHEET_ID");
  if (!spreadsheetId) {
    return failure(requestId, "The application spreadsheet has not been configured.");
  }

  const spreadsheet = SpreadsheetApp.openById(spreadsheetId);
  const sheet = spreadsheet.getSheetByName(SES_APPLICATION_CONFIG.sheetName)
    || spreadsheet.insertSheet(SES_APPLICATION_CONFIG.sheetName);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(APPLICATION_HEADERS);
    sheet.setFrozenRows(1);
  }

  const lastRow = sheet.getLastRow();
  const previousRollNumbers = lastRow > 1
    ? sheet.getRange(2, 6, lastRow - 1, 1).getDisplayValues().flat()
    : [];
  const applicationNumber = previousRollNumbers.filter(
    (value) => String(value).trim().toUpperCase() === rollNumber,
  ).length + 1;

  const timestamp = new Date();
  const timestampText = Utilities.formatDate(timestamp, "Asia/Karachi", "yyyy-MM-dd HH:mm:ss");
  const applicationId = Utilities.getUuid();
  sheet.appendRow([
    applicationId,
    timestampText,
    safeCell(recruitmentCycle),
    safeCell(fullName),
    safeCell(email),
    rollNumber,
    applicationNumber,
    safeCell(semester),
    safeCell(interest),
    safeCell(message),
    "Pending",
    "",
  ]);

  let notificationSent = true;
  try {
    MailApp.sendEmail({
      to: SES_APPLICATION_CONFIG.notificationEmail,
      subject: "New SES application — " + fullName + " (" + rollNumber + ")",
      body: [
        "A new SES membership application has been recorded.",
        "",
        "Application ID: " + applicationId,
        "Applicant's application number: " + applicationNumber,
        "Recruitment cycle: " + recruitmentCycle,
        "Name: " + fullName,
        "University email: " + email,
        "Roll number: " + rollNumber,
        "Semester: " + semester,
        "Area of interest: " + interest,
        "",
        "Applicant statement:",
        message,
        "",
        "Review the private Applications spreadsheet for the complete record and decision status.",
      ].join("\n"),
    });
  } catch (error) {
    console.error("Application saved, but notification email failed: " + error);
    notificationSent = false;
  }

  return {
    type: "ses-application-result",
    requestId: requestId,
    ok: true,
    notificationSent: notificationSent,
    message: notificationSent ? "Application recorded and SES notified." : "Application recorded; notification email failed.",
  };
}

function clean(value, maxLength) {
  return String(value == null ? "" : value).trim().slice(0, maxLength);
}

/** Prevents applicant-provided text from being interpreted as a spreadsheet formula. */
function safeCell(value) {
  const text = String(value == null ? "" : value);
  return /^[=+@\-]/.test(text) ? "'" + text : text;
}

function failure(requestId, message) {
  return {
    type: "ses-application-result",
    requestId: requestId,
    ok: false,
    notificationSent: false,
    message: message,
  };
}

/** Renders a direct confirmation page in the form's new browser tab. */
function responsePage(result) {
  const saved = result.ok === true;
  const notified = result.notificationSent === true;
  const heading = saved ? "Application received" : "Application not submitted";
  const message = escapeHtml(result.message || "The application service returned no details.");
  const statusText = saved
    ? (notified
      ? "Your application has been recorded, and SES has been notified."
      : "Your application has been recorded, but the notification email could not be sent. SES still has your application.")
    : "Your application was not confirmed as saved. Please return to the form and try again later.";
  const background = saved ? "#e8fff3" : "#fff0e8";
  const html = "<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\">" +
    "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">" +
    "<title>" + heading + " | SES</title><style>" +
    "*{box-sizing:border-box}body{margin:0;padding:32px 16px;font:16px/1.6 system-ui,sans-serif;color:#17152b;background:#f6f5fb}" +
    "main{max-width:620px;margin:8vh auto;padding:32px;border:2px solid #17152b;border-radius:16px;background:#fff;box-shadow:6px 6px 0 #17152b}" +
    "h1{font-size:clamp(26px,5vw,38px);line-height:1.15;margin:0 0 16px}p{margin:0 0 16px}.status{padding:16px;border-radius:10px;background:" + background + "}" +
    "a{display:inline-block;margin-top:12px;padding:12px 18px;border:2px solid #17152b;border-radius:10px;background:#d9d0ff;color:#17152b;font-weight:700;text-decoration:none}" +
    "</style></head><body><main><p><strong>Software Engineering Society · FAST-NUCES Islamabad</strong></p>" +
    "<h1>" + heading + "</h1><p class=\"status\">" + escapeHtml(statusText) + "</p>" +
    "<p>" + message + "</p><a href=\"" + SES_APPLICATION_CONFIG.returnUrl + "\">Return to the SES website</a>" +
    "</main></body></html>";

  return HtmlService.createHtmlOutput(html).setTitle(heading + " | SES");
}

function escapeHtml(value) {
  return String(value).replace(/[&<>\"']/g, function (character) {
    return {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      "\"": "&quot;",
      "'": "&#39;",
    }[character];
  });
}
