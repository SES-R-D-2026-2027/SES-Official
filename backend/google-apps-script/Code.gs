const SES_APPLICATION_CONFIG = {
  notificationEmail: "i253207@isb.nu.edu.pk",
  returnUrl: "https://ses-r-d-2026-2027.github.io/SES-Official/join/",
  recruitmentCycle: "2026-2027",
  maxMessageLength: 5000,
};

/** Receives the static Join form and emails the application to the SES inbox. */
function doPost(e) {
  const params = (e && e.parameter) || {};
  const result = submitApplication(params);
  return responsePage(result);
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
  const recruitmentCycle = clean(params.recruitmentCycle, 40) || SES_APPLICATION_CONFIG.recruitmentCycle;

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

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) {
    return failure("The application service is busy. Please try again shortly.");
  }

  try {
    MailApp.sendEmail({
      to: SES_APPLICATION_CONFIG.notificationEmail,
      replyTo: email,
      name: "SES Recruitment",
      subject: "New SES application — " + fullName + " (" + rollNumber + ")",
      body: [
        "A new SES membership application has been submitted.",
        "",
        "Submitted at: " + Utilities.formatDate(new Date(), "Asia/Karachi", "yyyy-MM-dd HH:mm:ss"),
        "Recruitment cycle: " + recruitmentCycle,
        "Name: " + fullName,
        "University email: " + email,
        "Roll number: " + rollNumber,
        "Area of interest: " + interest,
        "",
        "Applicant statement:",
        message,
      ].join("\n"),
    });
    return {
      ok: true,
      title: "Application email sent",
      message: "Your application has been emailed to the SES recruitment team.",
    };
  } catch (error) {
    console.error("Could not send SES application email: " + error);
    return failure("The email could not be sent. Please try again later or contact SES directly.");
  } finally {
    lock.releaseLock();
  }
}

function clean(value, maxLength) {
  return String(value == null ? "" : value).trim().slice(0, maxLength);
}

function failure(message) {
  return { ok: false, title: "Application not sent", message: message };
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
