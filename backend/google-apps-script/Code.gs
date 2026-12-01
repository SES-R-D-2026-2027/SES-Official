const SES_APPLICATION_CONFIG = {
  notificationEmail: "i253207@isb.nu.edu.pk",
  returnUrl: "https://software-engineering-society.github.io/join/",
  recruitmentCycle: "2026-2027",
  spreadsheetTitle: "SES Membership Applications — 2026–2027",
  sheetName: "Applications",
  maxMessageLength: 5000,
  spreadsheetProperty: "APPLICATION_SPREADSHEET_ID",
};

const SES_APPLICATION_HEADERS = [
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

/**
 * Run once from the Apps Script editor as the deployment owner.
 * Creates the private application spreadsheet and stores its ID in Script Properties.
 * Running it again reuses the same spreadsheet instead of creating duplicates.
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
  const rollNumber = clean(params.rollNumber, 8).toUpperCase();
  const interestValue = clean(params.interest, 80);
  const interestLabels = {
    development: "Software Development",
    research: "Research and Development",
    design: "Media and Graphics",
    events: "Events and Operations",
    marketing: "Marketing and Communications",
    exploring: "Still exploring",
  };
  const interest = interestLabels[interestValue];
  const message = clean(params.message, SES_APPLICATION_CONFIG.maxMessageLength);
  const recruitmentCycle = SES_APPLICATION_CONFIG.recruitmentCycle;

  if (fullName.length < 2 || !/^[A-Za-z0-9._%+-]+@isb\.nu\.edu\.pk$/.test(email)) {
    return failure("Enter your name and official university email address.");
  }
  if (!/^\d{2}[A-Z]-\d{4}$/.test(rollNumber)) {
    return failure("Enter a valid university roll number.");
  }

  // The email local part encodes campus + enrollment year + student ID.
  const emailParts = email.match(/^([ikl])(\d{2})(\d{4})@isb\.nu\.edu\.pk$/i);
  if (!emailParts) {
    return failure("The university email address is not in the expected student format.");
  }
  const emailRollNumber = emailParts[2] + emailParts[1].toUpperCase() + "-" + emailParts[3];
  if (emailRollNumber !== rollNumber) {
    return failure("The roll number does not match the university email address.");
  }
  if (!interest || message.length < 10) {
    return failure("Complete all required application fields.");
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
      sendApplicantConfirmation({ fullName: fullName, email: email, rollNumber: rollNumber, interest: interest, recruitmentCycle: recruitmentCycle });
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
      title: "Application received",
      message: applicantEmailSent
        ? "Your application has been saved successfully. A confirmation email has been sent to your university email address."
        : "Your application has been saved successfully, but the confirmation email could not be sent. Please contact SES if you need confirmation.",
    };
  } catch (error) {
    console.error("Could not save SES application: " + error);
    return failure("Your application could not be saved. Please try again later or contact SES directly.");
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
  }
  return sheet;
}

function sendApplicantConfirmation(application) {
  const subject = "Your SES membership application has been received";
  const body = [
    "Hello " + application.fullName + ",",
    "",
    "Thank you for applying to join the Software Engineering Society (SES) at FAST-NUCES Islamabad.",
    "Your application has been received and recorded for the " + application.recruitmentCycle + " recruitment cycle.",
    "",
    "Application details:",
    "Roll number: " + application.rollNumber,
    "Area of interest: " + application.interest,
    "",
    "The SES team will review your application and contact you about the next steps.",
    "",
    "Regards,",
    "SES Recruitment Team",
    "Software Engineering Society · FAST-NUCES Islamabad",
  ].join("\n");
  const htmlBody = [
    "<p>Hello " + escapeHtml(application.fullName) + ",</p>",
    "<p>Thank you for applying to join the <strong>Software Engineering Society (SES)</strong> at FAST-NUCES Islamabad.</p>",
    "<p>Your application has been received and recorded for the <strong>" + escapeHtml(application.recruitmentCycle) + "</strong> recruitment cycle.</p>",
    "<p><strong>Application details</strong><br>Roll number: " + escapeHtml(application.rollNumber) + "<br>Area of interest: " + escapeHtml(application.interest) + "</p>",
    "<p>The SES team will review your application and contact you about the next steps.</p>",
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
    subject: "New SES application — " + application.fullName + " (" + application.rollNumber + ")",
    body: [
      "A new SES membership application has been saved to the private application spreadsheet.",
      "",
      "Submission ID: " + application.submissionId,
      "Submitted at: " + submittedAt,
      "Recruitment cycle: " + application.recruitmentCycle,
      "Name: " + application.fullName,
      "University email: " + application.email,
      "Roll number: " + application.rollNumber,
      "Area of interest: " + application.interest,
      "",
      "Applicant statement:",
      application.message,
    ].join("\n"),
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
    title: "Application not submitted",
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
