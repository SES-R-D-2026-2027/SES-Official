const SES_APPLICATION_CONFIG = {
  notificationEmail: "i253207@isb.nu.edu.pk",
  returnUrl: "https://software-engineering-society.github.io/join/",
  recruitmentCycle: "2026-2027",
  spreadsheetTitle: "SES Membership Applications — 2026–2027",
  spreadsheetProperty: "APPLICATION_SPREADSHEET_ID",
  legacySheetName: "Applications",
  legacyArchiveSheetName: "Applications - Legacy Archive",
  sheetNames: {
    student: "Students",
    feedback: "Feedback Volunteers",
    other: "Other Submissions",
  },
}; 

const SES_STUDENT_HEADERS = [
  "Submission ID",
  "Submitted At (Asia/Karachi)",
  "Recruitment Cycle",
  "Full Name",
  "University Email",
  "Roll Number",
  "Area of Interest",
  "Applicant Statement",
  "Applicant Confirmation Email",
  "SES Notification Email",
];

const SES_FEEDBACK_HEADERS = [
  "Submission ID",
  "Submitted At (Asia/Karachi)",
  "Full Name",
  "Email Address",
  "Roll Number",
  "Department / Team",
  "Feedback",
  "Applicant Confirmation Email",
  "SES Notification Email",
];

const SES_OTHER_HEADERS = [
  "Submission ID",
  "Submitted At (Asia/Karachi)",
  "Full Name",
  "Email Address",
  "What Brings You to SES",
  "Applicant Confirmation Email",
  "SES Notification Email",
];

/**
 * Run once after installing this version of Code.gs.
 * Creates the three category tabs and migrates existing rows from the old
 * Applications tab. Existing rows are retained in an archive tab; rerunning
 * this function is safe and does not duplicate migrated submission IDs.
 */
function setupApplicationSpreadsheet() {
  const properties = PropertiesService.getScriptProperties();
  const existingId = properties.getProperty(SES_APPLICATION_CONFIG.spreadsheetProperty);
  const spreadsheet = existingId
    ? SpreadsheetApp.openById(existingId)
    : SpreadsheetApp.create(SES_APPLICATION_CONFIG.spreadsheetTitle);

  if (!existingId) {
    properties.setProperty(SES_APPLICATION_CONFIG.spreadsheetProperty, spreadsheet.getId());
  }

  ensureAllCategorySheets(spreadsheet);
  const migration = migrateLegacyApplications(spreadsheet);
  styleCategorySheets(spreadsheet);

  Logger.log("MailApp recipients remaining today: " + MailApp.getRemainingDailyQuota());
  Logger.log("SES application spreadsheet: " + spreadsheet.getUrl());
  Logger.log("Legacy rows migrated: " + migration.migrated + "; skipped as duplicates: " + migration.duplicates + "; archive: " + migration.archiveName);
  return spreadsheet.getUrl();
}

/** Receives a static Join form submission and stores it before sending email. */
function doPost(e) {
  const params = (e && e.parameter) || {};
  return responsePage(submitApplication(params));
}

function submitApplication(params) {
  if (String(params.website || "").trim()) {
    return failure("The submission was rejected. Please reload the form and try again.");
  }

  const startedAt = Number(params.startedAt || 0);
  const elapsed = Date.now() - startedAt;
  if (!startedAt || elapsed < 2500 || elapsed > 2 * 60 * 60 * 1000) {
    return failure("Your form session expired. Return to the Join page and submit again.");
  }

  const fullName = clean(params.fullName, 120);
  const email = clean(params.email, 254).toLowerCase();
  const applicantTypeKey = clean(params.applicantType || "student", 30).toLowerCase();
  const applicantTypes = {
    student: "Student",
    feedback: "Feedback volunteer",
    other: "Other",
  };
  const applicantType = applicantTypes[applicantTypeKey];
  const isStudent = applicantTypeKey === "student";
  const isFeedbackVolunteer = applicantTypeKey === "feedback";
  const rollNumber = clean(params.rollNumber, 8).toUpperCase();
  const department = clean(params.department, 120);
  const interestValue = clean(params.interest, 80);
  const interestLabels = {
    development: "Software Development",
    research: "Research and Development",
    design: "Media and Graphics",
    events: "Events and Operations",
    marketing: "Marketing and Communications",
    exploring: "Still exploring",
    mentorship: "Mentorship / Faculty guidance",
    collaboration: "Research or industry collaboration",
    feedback: "Society feedback",
    other: "Other",
  };
  const interest = interestLabels[interestValue] || "";
  const message = clean(params.message, 5000);
  const recruitmentCycle = SES_APPLICATION_CONFIG.recruitmentCycle;

  if (!applicantType) {
    return failure("Select Student, Feedback volunteer, or Other.");
  }
  if (!isValidEmailAddress(email)) {
    return failure("Enter a valid email address.");
  }
  if (interestValue && !interest) {
    return failure("Select a valid area of interest.");
  }
  if (isStudent && fullName.length < 2) {
    return failure("Enter your name.");
  }
  if (applicantTypeKey === "other" && (fullName.length < 2 || message.length < 10)) {
    return failure("Enter your name and tell us what brings you to SES.");
  }

  if (isStudent) {
    // FAST-NUCES campus codes: Karachi (K), Lahore (L), Islamabad (I),
    // Peshawar (P), Chiniot-Faisalabad (F), and Multan (M).
    const campusCodes = ["K", "L", "I", "P", "F", "M"];
    const rollParts = rollNumber.match(/^(\d{2})([A-Z])-(\d{4})$/);
    if (!rollParts || campusCodes.indexOf(rollParts[2]) === -1) {
      return failure("Enter a valid FAST-NUCES roll number for Karachi (K), Lahore (L), Islamabad (I), Peshawar (P), Faisalabad (F), or Multan (M), in YYX-XXXX format.");
    }

    // Student email local part: campus initial + two-digit intake year + four-digit ID.
    // Accept nu.edu.pk and its campus subdomains, e.g. k001234@khi.nu.edu.pk.
    const emailParts = email.match(/^([KLIPFM])(\d{2})(\d{4})@((?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)*)nu\.edu\.pk$/i);
    if (!emailParts) {
      return failure("Use your official FAST-NUCES student email ending in nu.edu.pk, for example k001234@khi.nu.edu.pk.");
    }

    const emailCampusCode = emailParts[1].toUpperCase();
    const emailRollNumber = emailParts[2] + emailCampusCode + "-" + emailParts[3];
    if (emailRollNumber !== rollNumber) {
      return failure("The campus letter and student ID in your email must match your roll number.");
    }

    const campusDomains = { khi: "K", lhr: "L", isb: "I", pwr: "P", cfd: "F", mtn: "M" };
    const subdomains = emailParts[4].split(".").filter(Boolean);
    const campusSubdomain = subdomains.length ? subdomains[subdomains.length - 1].toLowerCase() : "";
    if (campusDomains[campusSubdomain] && campusDomains[campusSubdomain] !== emailCampusCode) {
      return failure("The campus in your FAST-NUCES email domain does not match your roll number.");
    }
    if (!interest || message.length < 10) {
      return failure("Students must select an area of interest and provide a statement of at least 10 characters.");
    }
  }

  // Feedback volunteers need only a valid email. Their name, roll number,
  // department and feedback are intentionally optional.
  const spreadsheetId = PropertiesService.getScriptProperties()
    .getProperty(SES_APPLICATION_CONFIG.spreadsheetProperty);
  if (!spreadsheetId) {
    return failure("The application spreadsheet has not been configured. Please contact SES.");
  }

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) {
    return failure("The application service is busy. Please try again shortly.");
  }

  try {
    const spreadsheet = SpreadsheetApp.openById(spreadsheetId);
    const category = applicantTypeKey;
    const sheet = ensureCategorySheet(spreadsheet, category);
    const headers = getHeadersForCategory(category);
    const submittedAt = new Date();
    const submissionId = Utilities.getUuid();
    const record = {
      "Submission ID": submissionId,
      "Submitted At (Asia/Karachi)": submittedAt,
      "Recruitment Cycle": recruitmentCycle,
      "Full Name": fullName,
      "University Email": email,
      "Email Address": email,
      "Roll Number": rollNumber,
      "Area of Interest": interest,
      "Applicant Statement": message,
      "Feedback": message,
      "What Brings You to SES": message,
      "Department / Team": department,
      "Applicant Confirmation Email": "Pending",
      "SES Notification Email": "Pending",
    };

    appendRecord(sheet, headers, record);
    const rowNumber = sheet.getLastRow();
    SpreadsheetApp.flush();

    let applicantEmailSent = false;
    let teamEmailSent = false;
    let applicantEmailStatus = "Failed";
    let teamEmailStatus = "Failed";

    try {
      sendApplicantConfirmation({
        fullName: fullName,
        email: email,
        rollNumber: rollNumber,
        interest: interest,
        applicantType: applicantType,
        isStudent: isStudent,
        isFeedbackVolunteer: isFeedbackVolunteer,
        department: department,
        recruitmentCycle: recruitmentCycle,
      });
      applicantEmailSent = true;
      applicantEmailStatus = "Sent";
    } catch (error) {
      console.error("Could not send SES applicant confirmation: " + error);
    }

    try {
      sendTeamNotification({
        fullName: fullName,
        email: email,
        rollNumber: rollNumber,
        interest: interest,
        message: message,
        applicantType: applicantType,
        department: department,
        recruitmentCycle: recruitmentCycle,
        submittedAt: submittedAt,
        submissionId: submissionId,
      });
      teamEmailSent = true;
      teamEmailStatus = "Sent";
    } catch (error) {
      console.error("Could not send SES recruitment notification: " + error);
    }

    // Email failures never hide the fact that the spreadsheet row was saved.
    try {
      setEmailStatuses(sheet, headers, rowNumber, applicantEmailStatus, teamEmailStatus);
      SpreadsheetApp.flush();
    } catch (error) {
      console.error("Could not update SES application email statuses: " + error);
    }

    return {
      ok: true,
      applicantEmailSent: applicantEmailSent,
      teamEmailSent: teamEmailSent,
      title: "Submission received",
      message: "Your submission has been recorded successfully. Thank you for reaching out to SES.",
    };
  } catch (error) {
    console.error("Could not save SES application: " + error);
    return failure("Your submission could not be saved. Please try again later or contact SES directly.");
  } finally {
    lock.releaseLock();
  }
}

function ensureAllCategorySheets(spreadsheet) {
  ["student", "feedback", "other"].forEach(function (category) {
    ensureCategorySheet(spreadsheet, category);
  });
}

function ensureCategorySheet(spreadsheet, category) {
  const sheetName = getSheetNameForCategory(category);
  const headers = getHeadersForCategory(category);
  let sheet = spreadsheet.getSheetByName(sheetName);

  if (!sheet) {
    const sheets = spreadsheet.getSheets();
    const defaultSheet = sheets.length === 1 && sheets[0].getLastRow() === 0 ? sheets[0] : null;
    if (defaultSheet) {
      defaultSheet.setName(sheetName);
      sheet = defaultSheet;
    } else {
      sheet = spreadsheet.insertSheet(sheetName);
    }
  }

  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  }
  return sheet;
}

function getSheetNameForCategory(category) {
  return SES_APPLICATION_CONFIG.sheetNames[category];
}

function getHeadersForCategory(category) {
  if (category === "student") return SES_STUDENT_HEADERS;
  if (category === "feedback") return SES_FEEDBACK_HEADERS;
  if (category === "other") return SES_OTHER_HEADERS;
  throw new Error("Unknown applicant category: " + category);
}

function appendRecord(sheet, headers, record) {
  const row = headers.map(function (header) {
    const value = Object.prototype.hasOwnProperty.call(record, header) ? record[header] : "";
    return typeof value === "string" ? safeSheetValue(value) : value;
  });
  sheet.appendRow(row);
}

function setEmailStatuses(sheet, headers, rowNumber, applicantStatus, teamStatus) {
  const applicantColumn = headers.indexOf("Applicant Confirmation Email") + 1;
  const teamColumn = headers.indexOf("SES Notification Email") + 1;
  if (applicantColumn > 0) sheet.getRange(rowNumber, applicantColumn).setValue(applicantStatus);
  if (teamColumn > 0) sheet.getRange(rowNumber, teamColumn).setValue(teamStatus);
}

function styleCategorySheets(spreadsheet) {
  ["student", "feedback", "other"].forEach(function (category) {
    const sheet = spreadsheet.getSheetByName(getSheetNameForCategory(category));
    const headers = getHeadersForCategory(category);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold").setWrap(true);
    sheet.autoResizeColumns(1, headers.length);
  });
}

/**
 * Safely splits historic rows out of the old Applications sheet.
 * Original data is retained in "Applications - Legacy Archive". A submission
 * ID is checked before each import, making setup idempotent if interrupted.
 */
function migrateLegacyApplications(spreadsheet) {
  const result = { migrated: 0, duplicates: 0, archiveName: "not present" };
  const legacy = spreadsheet.getSheetByName(SES_APPLICATION_CONFIG.legacySheetName);
  if (!legacy) {
    const existingArchive = spreadsheet.getSheetByName(SES_APPLICATION_CONFIG.legacyArchiveSheetName);
    if (existingArchive) result.archiveName = SES_APPLICATION_CONFIG.legacyArchiveSheetName;
    return result;
  }

  if (legacy.getLastRow() < 2 || legacy.getLastColumn() < 1) {
    if (!spreadsheet.getSheetByName(SES_APPLICATION_CONFIG.legacyArchiveSheetName)) {
      legacy.setName(SES_APPLICATION_CONFIG.legacyArchiveSheetName);
    }
    result.archiveName = SES_APPLICATION_CONFIG.legacyArchiveSheetName;
    return result;
  }

  const values = legacy.getRange(1, 1, legacy.getLastRow(), legacy.getLastColumn()).getValues();
  const headerMap = {};
  values[0].forEach(function (header, index) {
    headerMap[String(header || "").trim().toLowerCase()] = index;
  });

  const existingIds = {
    student: getExistingSubmissionIds(spreadsheet.getSheetByName(SES_APPLICATION_CONFIG.sheetNames.student)),
    feedback: getExistingSubmissionIds(spreadsheet.getSheetByName(SES_APPLICATION_CONFIG.sheetNames.feedback)),
    other: getExistingSubmissionIds(spreadsheet.getSheetByName(SES_APPLICATION_CONFIG.sheetNames.other)),
  };
  const pending = { student: [], feedback: [], other: [] };
  const legacySheetId = legacy.getSheetId ? legacy.getSheetId() : "legacy";

  for (let rowIndex = 1; rowIndex < values.length; rowIndex += 1) {
    const source = values[rowIndex];
    if (source.every(function (cell) { return cell === "" || cell === null; })) continue;

    const applicantType = String(readLegacyValue(source, headerMap, ["Applicant Type", "Type"]) || "").toLowerCase();
    const rollNumber = String(readLegacyValue(source, headerMap, ["Roll Number"]) || "").trim();
    let category;
    if (applicantType.indexOf("feedback") !== -1) category = "feedback";
    else if (applicantType.indexOf("other") !== -1) category = "other";
    else if (applicantType.indexOf("student") !== -1 || rollNumber) category = "student";
    else category = "other";

    let submissionId = String(readLegacyValue(source, headerMap, ["Submission ID"]) || "").trim();
    if (!submissionId) submissionId = "legacy-" + legacySheetId + "-" + (rowIndex + 1);
    if (existingIds[category].has(submissionId)) {
      result.duplicates += 1;
      continue;
    }

    const fullName = String(readLegacyValue(source, headerMap, ["Full Name", "Name"]) || "");
    const email = String(readLegacyValue(source, headerMap, ["Email Address", "University Email", "Email"]) || "");
    const department = String(readLegacyValue(source, headerMap, ["Department / Team", "Department", "Team"]) || "");
    const message = String(readLegacyValue(source, headerMap, ["Applicant Statement", "Feedback", "What Brings You to SES", "Message"]) || "");
    const common = {
      "Submission ID": submissionId,
      "Submitted At (Asia/Karachi)": readLegacyValue(source, headerMap, ["Submitted At (Asia/Karachi)", "Submitted At", "Timestamp"]) || "",
      "Full Name": fullName,
      "Email Address": email,
      "Roll Number": rollNumber,
      "Department / Team": department,
      "Feedback": message,
      "What Brings You to SES": message,
      "Applicant Confirmation Email": readLegacyValue(source, headerMap, ["Applicant Confirmation Email"]) || "Legacy record",
      "SES Notification Email": readLegacyValue(source, headerMap, ["SES Notification Email"]) || "Legacy record",
      "Recruitment Cycle": readLegacyValue(source, headerMap, ["Recruitment Cycle"]) || SES_APPLICATION_CONFIG.recruitmentCycle,
      "University Email": email,
      "Area of Interest": readLegacyValue(source, headerMap, ["Area of Interest"]) || "",
      "Applicant Statement": message,
    };

    pending[category].push(getHeadersForCategory(category).map(function (header) {
      const value = Object.prototype.hasOwnProperty.call(common, header) ? common[header] : "";
      return typeof value === "string" ? safeSheetValue(value) : value;
    }));
    existingIds[category].add(submissionId);
  }

  ["student", "feedback", "other"].forEach(function (category) {
    if (!pending[category].length) return;
    const sheet = spreadsheet.getSheetByName(getSheetNameForCategory(category));
    const headers = getHeadersForCategory(category);
    sheet.getRange(sheet.getLastRow() + 1, 1, pending[category].length, headers.length).setValues(pending[category]);
    result.migrated += pending[category].length;
  });

  if (!spreadsheet.getSheetByName(SES_APPLICATION_CONFIG.legacyArchiveSheetName)) {
    legacy.setName(SES_APPLICATION_CONFIG.legacyArchiveSheetName);
  }
  result.archiveName = SES_APPLICATION_CONFIG.legacyArchiveSheetName;
  return result;
}

function getExistingSubmissionIds(sheet) {
  const ids = new Set();
  if (!sheet || sheet.getLastRow() < 2) return ids;
  sheet.getRange(2, 1, sheet.getLastRow() - 1, 1).getValues().forEach(function (row) {
    const id = String(row[0] || "").trim();
    if (id) ids.add(id);
  });
  return ids;
}

function readLegacyValue(row, headerMap, candidates) {
  for (let i = 0; i < candidates.length; i += 1) {
    const index = headerMap[candidates[i].toLowerCase()];
    if (index !== undefined) return row[index];
  }
  return "";
}

function sendApplicantConfirmation(application) {
  const subject = application.isStudent
    ? "Your SES membership application has been received"
    : application.isFeedbackVolunteer
      ? "Your SES feedback submission has been received"
      : "Your message to SES has been received";
  const intro = application.isStudent
    ? "Thank you for applying to join the Software Engineering Society (SES) at FAST-NUCES."
    : application.isFeedbackVolunteer
      ? "Thank you for volunteering to share feedback with the Software Engineering Society (SES)."
      : "Thank you for reaching out to the Software Engineering Society (SES) at FAST-NUCES Islamabad.";
  const confirmation = application.isStudent
    ? "Your membership application has been received for the " + application.recruitmentCycle + " recruitment cycle."
    : "Your submission has been received. The SES team will review it and follow up when appropriate.";
  const details = [
    "Applicant type: " + application.applicantType,
    application.rollNumber ? "Roll number: " + application.rollNumber : "",
    application.department ? "Department: " + application.department : "",
    application.interest ? "Area of interest: " + application.interest : "",
  ].filter(Boolean);
  const greetingName = application.fullName || "there";
  const body = [
    "Hello " + greetingName + ",",
    "",
    intro,
    confirmation,
    "",
    "Submission details:",
    details.join("\n"),
    "",
    "Regards,",
    "SES Recruitment Team",
    "Software Engineering Society · FAST-NUCES Islamabad",
  ].join("\n");
  const htmlDetails = details.map(function (detail) {
    return "<li>" + escapeHtml(detail) + "</li>";
  }).join("");
  const htmlBody = [
    "<p>Hello " + escapeHtml(greetingName) + ",</p>",
    "<p>" + escapeHtml(intro) + "</p>",
    "<p>" + escapeHtml(confirmation) + "</p>",
    "<p><strong>Submission details</strong></p><ul>" + htmlDetails + "</ul>",
    "<p>Regards,<br><strong>SES Recruitment Team</strong><br>Software Engineering Society · FAST-NUCES Islamabad</p>",
  ].join("");

  MailApp.sendEmail({
    to: application.email,
    replyTo: SES_APPLICATION_CONFIG.notificationEmail,
    name: "SES Recruitment",
    subject: subject,
    body: body,
    htmlBody: htmlBody,
  });
}

function sendTeamNotification(application) {
  const submittedAt = Utilities.formatDate(application.submittedAt, "Asia/Karachi", "yyyy-MM-dd HH:mm:ss");
  MailApp.sendEmail({
    to: SES_APPLICATION_CONFIG.notificationEmail,
    replyTo: application.email,
    name: "SES Recruitment",
    subject: "New SES submission — " + (application.fullName || application.email) + " (" + application.applicantType + ")",
    body: [
      "A new SES submission has been saved to the private application spreadsheet.",
      "",
      "Submission ID: " + application.submissionId,
      "Submitted at: " + submittedAt,
      "Recruitment cycle: " + application.recruitmentCycle,
      "Applicant type: " + application.applicantType,
      "Name: " + (application.fullName || "Not provided"),
      "Email: " + application.email,
      "Roll number: " + (application.rollNumber || "Not provided"),
      "Department / team: " + (application.department || "Not provided"),
      "Area of interest: " + (application.interest || "Not provided"),
      "",
      "Applicant statement / feedback:",
      application.message || "Not provided",
      "",
      "Destination tab: " + getSheetNameForCategory(application.applicantType === "Student" ? "student" : application.applicantType === "Feedback volunteer" ? "feedback" : "other"),
    ].join("\n"),
  });
}

function isValidEmailAddress(email) {
  if (!email || email.length > 254 || /\s/.test(email)) return false;
  const parts = email.match(/^([^@]+)@([^@]+)$/);
  if (!parts) return false;
  const local = parts[1];
  const domain = parts[2];
  if (local.length > 64 || !/^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+$/i.test(local) || local.startsWith(".") || local.endsWith(".") || local.indexOf("..") !== -1) {
    return false;
  }
  const labels = domain.split(".");
  return labels.length >= 2 && labels.every(function (label) {
    return label.length <= 63 && /^[A-Z0-9](?:[A-Z0-9-]*[A-Z0-9])?$/i.test(label);
  });
}

function clean(value, maxLength) {
  return String(value == null ? "" : value)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLength);
}

/** Prevent spreadsheet formula injection from form-provided strings. */
function safeSheetValue(value) {
  const text = String(value == null ? "" : value);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function failure(message) {
  return {
    ok: false,
    title: "Submission not received",
    message: message,
  };
}

function responsePage(result) {
  const title = escapeHtml(result.title);
  const message = escapeHtml(result.message);
  const tone = result.ok ? "#e8fff3" : "#fff0e8";
  const html = "<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\">" +
    "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">" +
    "<title>" + title + " | SES</title><style>" +
    "*{box-sizing:border-box}body{margin:0;padding:32px 16px;font:16px/1.6 system-ui,sans-serif;color:#17152b;background:#f6f5fb}" +
    "main{max-width:620px;margin:8vh auto;padding:32px;border:2px solid #17152b;border-radius:16px;background:#fff;box-shadow:6px 6px 0 #17152b}" +
    "h1{font-size:clamp(26px,5vw,38px);line-height:1.15;margin:0 0 16px}p{margin:0 0 16px}.status{padding:16px;border-radius:10px;background:" + tone + "}" +
    "a{display:inline-block;margin-top:12px;padding:12px 18px;border:2px solid #17152b;border-radius:10px;background:#d9d0ff;color:#17152b;font-weight:700;text-decoration:none}" +
    "</style></head><body><main><p><strong>Software Engineering Society · FAST-NUCES Islamabad</strong></p>" +
    "<h1>" + title + "</h1><p class=\"status\">" + message + "</p>" +
    "<a href=\"" + SES_APPLICATION_CONFIG.returnUrl + "\">Return to the SES website</a></main></body></html>";

  return HtmlService.createHtmlOutput(html).setTitle(result.title + " | SES");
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
