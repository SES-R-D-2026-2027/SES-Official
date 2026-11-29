"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import { AlertCircle, Mail } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { Tag } from "@/components/ui/Tag";
import { applicationEndpoint, applicationSettings } from "@/lib/data/applications";

const interestOptions = [
  { value: "development", label: "Software Development" },
  { value: "research", label: "Research and Development" },
  { value: "design", label: "Media and Graphics" },
  { value: "events", label: "Events and Operations" },
  { value: "marketing", label: "Marketing and Communications" },
  { value: "exploring", label: "Still exploring" },
];

const semesterOptions = [
  "1st semester", "2nd semester", "3rd semester", "4th semester",
  "5th semester", "6th semester", "7th semester", "8th semester", "Graduate / Other",
].map((value) => ({ value, label: value }));

type SubmissionStatus = "idle" | "confirmation-open";

export function JoinApplicationForm() {
  const requestId = useId().replace(/:/g, "");
  const [status, setStatus] = useState<SubmissionStatus>("idle");
  const [startedAt, setStartedAt] = useState("");

  const endpointConfigured = applicationSettings.provider === "apps-script" && Boolean(applicationEndpoint);
  const formEnabled = applicationSettings.enabled && endpointConfigured;

  useEffect(() => {
    setStartedAt(String(Date.now()));
  }, []);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    if (!formEnabled || status !== "idle") {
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
          {formEnabled ? "Applications open" : "Applications currently closed"}
        </Tag>
        <span className="font-mono text-xs text-muted">All fields marked * are required</span>
      </div>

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
          label="University email"
          name="email"
          type="email"
          placeholder="student@isb.nu.edu.pk"
          autoComplete="email"
          pattern="[A-Za-z0-9._%+-]+@isb[.]nu[.]edu[.]pk"
          title="Enter your official FAST-NUCES Islamabad email address."
          required
        />
        <Input
          label="University roll number"
          name="rollNumber"
          placeholder="25I-0000"
          hint="Use the format YYCampus-ID, and make sure it matches your university email."
          pattern="[0-9]{2}[A-Za-z]-[0-9]{4}"
          title="Use the format YYI-NNNN, with the campus letter between the year and student ID."
          autoCapitalize="characters"
          maxLength={8}
          required
        />
        <Select
          label="Current semester"
          name="semester"
          options={semesterOptions}
          placeholder="Choose your semester"
          required
        />
        <Select
          label="Area of interest"
          name="interest"
          options={interestOptions}
          placeholder="Choose an area"
          required
        />
      </div>

      <Textarea
        label="Tell us about yourself"
        name="message"
        rows={5}
        maxLength={5000}
        placeholder="Your interests, skills, ideas, or what you would like to explore with SES..."
        required
      />

      <input type="hidden" name="recruitmentCycle" value={applicationSettings.recruitmentCycle} />
      <input type="hidden" name="requestId" value={requestId} />
      <input type="hidden" name="startedAt" value={startedAt} />
      <div aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">
        <label htmlFor="ses-website">Leave this field empty</label>
        <input id="ses-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex flex-col gap-3 border-t-brutal pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-md text-sm leading-relaxed text-muted">
          {applicationSettings.enabled
            ? endpointConfigured
              ? "Applications are stored in a private SES recruitment spreadsheet. Only selected members’ names, roles and university emails are published; roll numbers and applicant records remain private."
              : "The application form has not been connected to the private submission service yet. Submissions are disabled until the service is configured."
            : applicationSettings.closedMessage}
        </p>
        <Button type="submit" arrow disabled={!formEnabled || status !== "idle"}>
          {status === "confirmation-open" ? "Check confirmation tab" : "Submit application"}
        </Button>
      </div>

      {status === "confirmation-open" && (
        <div role="status" className="flex items-start gap-3 rounded-brutal border-brutal bg-highlight p-4 text-ink">
          <AlertCircle aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          <div>
            <p className="font-display font-bold">Check the new tab for your result</p>
            <p className="mt-1 text-sm leading-relaxed">
              The confirmation page will tell you whether your application was saved and whether SES was notified. Check it before trying again.
            </p>
          </div>
        </div>
      )}

      {status === "idle" && formEnabled && (
        <p className="flex items-center gap-2 text-xs text-muted">
          <Mail aria-hidden="true" className="size-4" />
          A submission notification is sent to the SES recruitment inbox.
        </p>
      )}
    </form>
  );
}
