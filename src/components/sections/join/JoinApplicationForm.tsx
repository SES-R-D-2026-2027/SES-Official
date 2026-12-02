"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2 } from "lucide-react";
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

const applicantTypeOptions = [
  { value: "student", label: "Student" },
  { value: "feedback", label: "Feedback volunteer" },
  { value: "other", label: "Other" },
];

type ApplicantType = "student" | "feedback" | "other";
type SubmissionStatus = "idle" | "confirmation-open";

export function JoinApplicationForm() {
  const [status, setStatus] = useState<SubmissionStatus>("idle");
  const [startedAt, setStartedAt] = useState("");
  const [applicantType, setApplicantType] = useState<ApplicantType>("student");

  const endpointConfigured = applicationSettings.provider === "apps-script" && Boolean(applicationEndpoint);
  const formEnabled = applicationSettings.enabled && endpointConfigured;

  useEffect(() => {
    setStartedAt(String(Date.now()));
  }, []);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    if (!formEnabled || !startedAt || status !== "idle") {
      event.preventDefault();
      return;
    }
    setStatus("confirmation-open");
  };

  return (
    <form action={applicationEndpoint || undefined} method="POST" target="_blank" onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tag color={formEnabled ? "mint" : "yellow"}>
          {formEnabled ? "Applications open" : applicationSettings.enabled ? "Setup pending" : "Applications closed"}
        </Tag>
        <span className="font-mono text-xs text-muted">* Required</span>
      </div>

      <Select
        label="I am applying as"
        name="applicantType"
        options={applicantTypeOptions}
        defaultValue="student"
        required
        onChange={(event) => setApplicantType(event.target.value as ApplicantType)}
      />

      {applicantType === "student" && (
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label="Name" name="fullName" placeholder="Your full name" autoComplete="name" maxLength={120} required />
          <Input label="University roll number" name="rollNumber" placeholder="00K-1234" pattern="[0-9]{2}[KkLlIiPpFfMm]-[0-9]{4}" title="Use YYX-XXXX with K, L, I, P, F, or M as the campus code." autoCapitalize="characters" maxLength={8} required />
          <Input label="University email" name="email" type="email" placeholder="k001234@khi.nu.edu.pk" autoComplete="email" required />
          <Select label="Area of interest" name="interest" options={studentInterestOptions} placeholder="Choose an area" required />
        </div>
      )}

      {applicantType === "feedback" && (
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label="Email address" name="email" type="email" placeholder="name@example.com" autoComplete="email" required />
          <Input label="Name (optional)" name="fullName" placeholder="Your name" autoComplete="name" maxLength={120} />
          <Input label="Roll number (optional)" name="rollNumber" placeholder="YYX-XXXX" autoCapitalize="characters" maxLength={8} />
          <Input label="Department (optional)" name="department" placeholder="Your department or team" maxLength={120} />
        </div>
      )}

      {applicantType === "other" && (
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label="Name" name="fullName" placeholder="Your name" autoComplete="name" maxLength={120} required />
          <Input label="Email address" name="email" type="email" placeholder="name@example.com" autoComplete="email" required />
        </div>
      )}

      <Textarea
        label={applicantType === "student" ? "Tell us about yourself" : applicantType === "feedback" ? "Your feedback (optional)" : "What brings you to us?"}
        name="message"
        rows={5}
        maxLength={5000}
        placeholder={applicantType === "student"
          ? "Your interests, skills, ideas, or what you would like to explore with SES..."
          : applicantType === "feedback"
            ? "Share feedback or anything you would like the SES team to know..."
            : "Tell us whether you are interested in mentorship, sponsorship, collaboration, or joining SES."}
        required={applicantType !== "feedback"}
        minLength={applicantType === "feedback" ? undefined : 10}
      />

      <input type="hidden" name="recruitmentCycle" value={applicationSettings.recruitmentCycle} />
      <input type="hidden" name="startedAt" value={startedAt} />
      <div aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">
        <label htmlFor="ses-website">Leave this field empty</label>
        <input id="ses-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex flex-col gap-3 border-t-brutal pt-5 sm:flex-row sm:items-center sm:justify-end">
        {!applicationSettings.enabled && <p className="text-sm leading-relaxed text-muted sm:mr-auto">{applicationSettings.closedMessage}</p>}
        <Button type="submit" arrow disabled={!formEnabled || !startedAt || status !== "idle"}>
          {status === "confirmation-open" ? "Submission opened" : "Submit"}
        </Button>
      </div>

      {status === "confirmation-open" && (
        <div role="status" className="flex items-center gap-3 rounded-brutal border-brutal bg-highlight p-4 text-ink">
          <CheckCircle2 aria-hidden="true" className="size-5 shrink-0" />
          <p className="text-sm font-semibold">Your submission result is opening in a new tab.</p>
        </div>
      )}
    </form>
  );
}
