"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AlertCircle, Mail } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { Tag } from "@/components/ui/Tag";
import { applicationEndpoint, applicationSettings } from "@/lib/data/applications";

const studentInterestOptions = [
  { value: "development", label: "Software Development" },
  { value: "research", label: "Research and Development" },
  { value: "design", label: "Media and Graphics" },
  { value: "events", label: "Events and Operations" },
  { value: "marketing", label: "Marketing and Communications" },
  { value: "exploring", label: "Still exploring" },
];

const externalInterestOptions = [
  { value: "mentorship", label: "Mentorship / Faculty guidance" },
  { value: "collaboration", label: "Research or industry collaboration" },
  { value: "feedback", label: "Society feedback" },
  { value: "other", label: "Other" },
];

type ApplicantType = "student" | "mentor" | "other";
type SubmissionStatus = "idle" | "confirmation-open";

const applicantTypeOptions = [
  { value: "student", label: "FAST-NUCES student" },
  { value: "mentor", label: "Mentor / Faculty member" },
  { value: "other", label: "Other" },
];

export function JoinApplicationForm() {
  const [status, setStatus] = useState<SubmissionStatus>("idle");
  const [startedAt, setStartedAt] = useState("");
  const [applicantType, setApplicantType] = useState<ApplicantType>("student");

  const endpointConfigured = applicationSettings.provider === "apps-script" && Boolean(applicationEndpoint);
  const formEnabled = applicationSettings.enabled && endpointConfigured;
  const isStudent = applicantType === "student";

  useEffect(() => {
    setStartedAt(String(Date.now()));
  }, []);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    if (!formEnabled || !startedAt || status !== "idle") {
      event.preventDefault();
      return;
    }
    // The native form POST opens the Apps Script result page in a new tab.
    // This avoids CORS and cross-origin iframe restrictions while showing the
    // backend's actual saved/failed result to the applicant.
    setStatus("confirmation-open");
  };

  return (
    <form
      action={applicationEndpoint || undefined}
      method="POST"
      target="_blank"
      onSubmit={handleSubmit}
      className="flex flex-col gap-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tag color={formEnabled ? "mint" : "yellow"}>
          {formEnabled ? "Applications open" : applicationSettings.enabled ? "Email setup pending" : "Applications closed"}
        </Tag>
        <span className="font-mono text-xs text-muted">All fields marked * are required</span>
      </div>

      <Select
        label="I am applying as"
        name="applicantType"
        options={applicantTypeOptions}
        defaultValue="student"
        required
        onChange={(event) => setApplicantType(event.target.value as ApplicantType)}
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          label="Full name"
          name="fullName"
          placeholder="Your name"
          autoComplete="name"
          maxLength={120}
          required
        />
        <Input
          label={isStudent ? "FAST-NUCES email" : "Email address"}
          name="email"
          type="email"
          placeholder={isStudent ? "k001234@khi.nu.edu.pk" : "name@example.com"}
          autoComplete="email"
          hint={isStudent
            ? "Use your official FAST-NUCES email ending in nu.edu.pk. Its student code must match your roll number."
            : "Any valid email address is accepted."}
          required
        />
        {isStudent && (
          <Input
            label="University roll number"
            name="rollNumber"
            placeholder="00K-1234"
            pattern="[0-9]{2}[KkLlIiPpFfMm]-[0-9]{4}"
            title="Use YYX-XXXX with K, L, I, P, F, or M as the campus code; for example 00K-1234."
            autoCapitalize="characters"
            maxLength={8}
            required
          />
        )}
        <Select
          key={applicantType}
          label={isStudent ? "Area of interest" : "Area of interest (optional)"}
          name="interest"
          options={isStudent ? studentInterestOptions : externalInterestOptions}
          placeholder="Choose an area"
          required={isStudent}
        />
      </div>

      <Textarea
        label={isStudent ? "Tell us about yourself" : "Interests or feedback (optional)"}
        name="message"
        rows={5}
        maxLength={5000}
        placeholder={isStudent
          ? "Your interests, skills, ideas, or what you would like to explore with SES..."
          : "Share your interests, feedback, mentorship offer, or anything you'd like the SES team to know..."}
        required={isStudent}
        minLength={isStudent ? 10 : undefined}
      />

      <input type="hidden" name="recruitmentCycle" value={applicationSettings.recruitmentCycle} />
      <input type="hidden" name="startedAt" value={startedAt} />
      <div aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">
        <label htmlFor="ses-website">Leave this field empty</label>
        <input id="ses-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex flex-col gap-3 border-t-brutal pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-md text-sm leading-relaxed text-muted">
          {applicationSettings.enabled
            ? endpointConfigured
              ? "Your submission is saved to a private SES spreadsheet. A confirmation email is sent to the address you provide."
              : "The application email service still needs to be connected. Submissions will open once it is configured."
            : applicationSettings.closedMessage}
        </p>
        <Button type="submit" arrow disabled={!formEnabled || !startedAt || status !== "idle"}>
          {status === "confirmation-open" ? "Check confirmation tab" : "Submit application"}
        </Button>
      </div>

      {status === "confirmation-open" && (
        <div role="status" className="flex items-start gap-3 rounded-brutal border-brutal bg-highlight p-4 text-ink">
          <AlertCircle aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          <div>
            <p className="font-display font-bold">Check the new tab for your result</p>
            <p className="mt-1 text-sm leading-relaxed">
              The confirmation page will confirm whether your submission was saved and whether its email was sent. Check it before trying again.
            </p>
          </div>
        </div>
      )}

      {status === "idle" && formEnabled && (
        <p className="flex items-center gap-2 text-xs text-muted">
          <Mail aria-hidden="true" className="size-4" />
          A confirmation email is sent to you, and the SES team is notified.
        </p>
      )}
    </form>
  );
}
