const SES_APPLICATION_CONFIG = {
  notificationEmail: "i253207@isb.nu.edu.pk",
  returnUrl: "https://software-engineering-society.github.io/join/",
  recruitmentCycle: "2026-2027",
  spreadsheetTitle: "SES Membership Applications — 2026–2027",
  sheetName: "Applications",
  maxMessageLength: 5000,
  spreadsheetProperty: "APPLICATION_SPREADSHEET_ID",
};

// Applicant Type is appended to preserve the existing spreadsheet's column order.
const SES_APPLICATION_HEADERS = [
  "Submission ID",
  "Submitted At (Asia/Karachi)",
  "Recruitment Cycle",
  "Full Name",
  "Email Address", 
  "Roll Number",
  "Area of Interest",
  "Applicant Statement",
  "Applicant Confirmation Email",
  "SES Notification Email",
  "Applicant Type",
  "Department / Team",
];

/**
 * Run after deploying this script to ensure the private spreadsheet exists
 * and migrate an older header row by appending any newly required columns.
 * Running it again reuses the same spreadsheet.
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

  const sheet = ensureApplicationSheet(spreadsheet);
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, SES_APPLICATION_HEADERS.length)
    .setFontWeight("bold")
    .setWrap(true);
  sheet.autoResizeColumns(1, SES_APPLICATION_HEADERS.length);

  const remainingEmailRecipients = MailApp.getRemainingDailyQuota();
  Logger.log("MailApp recipients remaining today: " + remainingEmailRecipients);
  const url = spreadsheet.getUrl();
  Logger.log("SES application spreadsheet: " + url);
  return url;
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
  const message = clean(params.message, SES_APPLICATION_CONFIG.maxMessageLength);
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
    // Accept nu.edu.pk and its subdomains, e.g. k001234@khi.nu.edu.pk.
    const emailParts = email.match(/^([KLIPFM])(\d{2})(\d{4})@((?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)*)nu\.edu\.pk$/i);
    if (!emailParts) {
      return failure("Use your official FAST-NUCES student email ending in nu.edu.pk, for example k001234@khi.nu.edu.pk.");
    }

    const emailCampusCode = emailParts[1].toUpperCase();
    const emailRollNumber = emailParts[2] + emailCampusCode + "-" + emailParts[3];
    if (emailRollNumber !== rollNumber) {
      return failure("The campus letter and student ID in your email must match your roll number.");
    }

    // Where a recognized campus subdomain is used, it must agree with the
    // campus letter in the email local part. Root nu.edu.pk also remains valid.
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
    const sheet = ensureApplicationSheet(spreadsheet);
    const submittedAt = new Date();
    const submissionId = Utilities.getUuid();
    const row = [
      submissionId,
      submittedAt,
      recruitmentCycle,
      fullName,
      email,
      rollNumber,
      interest,
      message,
      "Pending",
      "Pending",
      applicantType,
      department,
    ].map(function (value) {
      return typeof value === "string" ? safeSheetValue(value) : value;
    });

    sheet.appendRow(row);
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

    // Email failures must never hide the fact that the spreadsheet row was saved.
    try {
      sheet.getRange(rowNumber, 9).setValue(applicantEmailStatus);
      sheet.getRange(rowNumber, 10).setValue(teamEmailStatus);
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

function ensureApplicationSheet(spreadsheet) {
  let sheet = spreadsheet.getSheetByName(SES_APPLICATION_CONFIG.sheetName);
  if (!sheet) {
    const existingSheets = spreadsheet.getSheets();
    const defaultSheet = existingSheets.length === 1 ? existingSheets[0] : null;
    if (defaultSheet && defaultSheet.getLastRow() === 0) {
      defaultSheet.setName(SES_APPLICATION_CONFIG.sheetName);
      sheet = defaultSheet;
    } else {
      sheet = spreadsheet.insertSheet(SES_APPLICATION_CONFIG.sheetName);
    }
  }

  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, SES_APPLICATION_HEADERS.length).setValues([SES_APPLICATION_HEADERS]);
  } else {
    // Add newly introduced columns to the right; never overwrite existing application data.
    const lastColumn = Math.max(sheet.getLastColumn(), 1);
    const existingHeaders = sheet.getRange(1, 1, 1, lastColumn).getValues()[0].map(function (value) {
      return String(value || "").trim();
    });
    const headerAliases = { "Email Address": "University Email" };
    let nextColumn = lastColumn + 1;
    SES_APPLICATION_HEADERS.forEach(function (header) {
      if (existingHeaders.indexOf(header) !== -1) return;
      const alias = headerAliases[header];
      const aliasIndex = alias ? existingHeaders.indexOf(alias) : -1;
      if (aliasIndex !== -1) {
        // Rename the legacy header in place; the existing email values stay in their column.
        sheet.getRange(1, aliasIndex + 1).setValue(header);
        existingHeaders[aliasIndex] = header;
      } else {
        sheet.getRange(1, nextColumn).setValue(header);
        existingHeaders.push(header);
        nextColumn += 1;
      }
    });
  }
  return sheet;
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
