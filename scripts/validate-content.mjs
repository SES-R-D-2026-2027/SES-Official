import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const read = (relative) => JSON.parse(fs.readFileSync(path.join(root, relative), "utf8"));
const fail = (message) => { console.error(`✗ ${message}`); process.exitCode = 1; };
const ok = (message) => console.log(`✓ ${message}`);

function unique(values, label) {
  const seen = new Set();
  for (const value of values) {
    if (!value) { fail(`${label} contains an empty value`); continue; }
    if (seen.has(value)) fail(`${label} contains duplicate: ${value}`);
    seen.add(value);
  }
}


function rejectLegacyMedia(value, source) {
  if (typeof value === "string" && (value.startsWith("/media/") || value.includes("ses-official.fastnuces.workers.dev"))) {
    fail(`${source}: legacy Worker media reference is not allowed (${value})`);
  } else if (Array.isArray(value)) {
    value.forEach((entry, index) => rejectLegacyMedia(entry, `${source}[${index}]`));
  } else if (value && typeof value === "object") {
    for (const [key, entry] of Object.entries(value)) rejectLegacyMedia(entry, `${source}.${key}`);
  }
}

function validateContentFiles(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) validateContentFiles(absolute);
    else if (entry.isFile() && entry.name.endsWith(".json")) {
      rejectLegacyMedia(read(path.relative(root, absolute)), path.relative(root, absolute));
    }
  }
}

validateContentFiles(path.join(root, "content"));

const members = read("content/members/members.json");
const teams = read("content/teams/teams.json");
const events = read("content/events/events.json");
const projects = read("content/projects/projects.json");
const announcements = read("content/announcements/announcements.json");
const mentors = read("content/mentors/mentors.json");
const tenures = read("content/tenures/tenures.json");
const site = read("content/config/site.json");
const packageJson = read("package.json");
const applicationSettings = read("content/applications/settings.json");
const assignmentsByTerm = new Map();

const assignmentDirectory = path.join(root, "content/teams/assignments");
const assignmentFiles = fs.readdirSync(assignmentDirectory, { withFileTypes: true })
  .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
  .sort((a, b) => a.name.localeCompare(b.name));

for (const entry of assignmentFiles) {
  const term = entry.name.slice(0, -".json".length);
  const assignments = read(path.join("content/teams/assignments", entry.name));
  assignmentsByTerm.set(term, assignments);
  unique(assignments.map((item) => item.id), `${term} assignment IDs`);
  for (const assignment of assignments) {
    if (!members.some((member) => member.id === assignment.memberId)) fail(`${term}: unknown member ${assignment.memberId}`);
    if (!teams.some((team) => team.id === assignment.teamId)) fail(`${term}: unknown team ${assignment.teamId}`);
    if (!Number.isInteger(assignment.order) || assignment.order < 1) fail(`${term}: invalid order for ${assignment.id}`);
    if (!["advisor", "lead", "co-lead", "head", "co-head", "member"].includes(assignment.role)) fail(`${term}: invalid role for ${assignment.id}`);
    if (assignment.isHead !== (assignment.role === "head")) fail(`${term}: isHead must be true only for Head assignments (${assignment.id})`);
  }
  const teamMemberPairs = assignments.map((item) => `${item.teamId}:${item.memberId}`);
  unique(teamMemberPairs, `${term} team/member assignments`);
}

unique(members.map((item) => item.id), "Member IDs");
unique(members.map((item) => item.slug), "Member slugs");
const publicEmails = members.filter((item) => item.email).map((item) => String(item.email).toLowerCase());
unique(publicEmails, "Public member emails");
for (const member of members) {
  if (member.email && !/^[A-Z0-9._%+-]+@isb\.nu\.edu\.pk$/i.test(member.email)) {
    fail(`Invalid public university email for ${member.name}`);
  }
  if (member.rollNumber || member.rollNo || member.studentId) {
    fail(`Private student identifier must not be stored in public member JSON (${member.id})`);
  }
  if (member.photo) {
    if (typeof member.photo.url !== "string" || !member.photo.url.startsWith("/images/members/")) {
      fail(`Member portrait must use /images/members/ (${member.id})`);
    }
    if (member.photo.position && !/^\d+(?:\.\d+)?%\s+\d+(?:\.\d+)?%$/.test(member.photo.position)) {
      fail(`Invalid portrait focal position for ${member.name}; use a value such as 50% 24%`);
    }
  }
}
unique(teams.map((item) => item.id), "Team IDs");
unique(teams.map((item) => item.slug), "Team slugs");
unique(events.map((item) => item.id), "Event IDs");
unique(events.map((item) => item.slug), "Event slugs");
unique(projects.map((item) => item.id), "Project IDs");
unique(projects.map((item) => item.slug), "Project slugs");
unique(announcements.map((item) => item.id), "Announcement IDs");
unique(mentors.map((item) => item.id), "Mentor IDs");
for (const mentor of mentors) {
  if (!mentor.name || !mentor.role || !mentor.department) fail(`Incomplete mentor profile: ${mentor.id}`);
  if (!['main', 'minor'].includes(mentor.tier)) fail(`Invalid mentor tier: ${mentor.id}`);
  if (mentor.photo && !/^(https?:\/\/|\/)/.test(mentor.photo)) fail(`Invalid mentor photo path: ${mentor.id}`);
  for (const [key, value] of Object.entries(mentor.links ?? {})) {
    if (typeof value !== 'string' || !value.trim()) fail(`Empty mentor link ${key}: ${mentor.id}`);
  }
}

const current = tenures.filter((item) => item.isCurrent);
if (current.length !== 1) fail(`Exactly one tenure must be current; found ${current.length}`);
for (const tenure of tenures) {
  if (!assignmentsByTerm.has(tenure.id)) fail(`Missing assignments file for tenure ${tenure.id}`);
}
unique(tenures.map((item) => item.id), "Tenure IDs");

for (const item of [...members, ...teams, ...events, ...projects, ...announcements]) {
  if (item.slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug)) fail(`Invalid slug: ${item.slug}`);
  if (item.status && !["draft", "published", "archived"].includes(item.status)) fail(`Invalid status on ${item.id}`);
}
if (!site.name || !site.shortName || !site.url) fail("Site config is missing name, shortName or url");
if (site.version !== `v${packageJson.version}`) fail(`Site version ${site.version} does not match package version ${packageJson.version}`);
if (!applicationSettings.provider || typeof applicationSettings.enabled !== "boolean") fail("Application settings are incomplete");
if (tenures.find((item) => item.isCurrent)?.id === "2026-2027") {
  const currentAssignments = assignmentsByTerm.get("2026-2027") ?? [];
  for (const team of teams.filter((item) => item.status === "published")) {
    const teamAssignments = currentAssignments.filter((item) => item.teamId === team.id);
    const heads = teamAssignments.filter((item) => item.role === "head");
    if (heads.length !== 1) fail(`Current team ${team.name} must have exactly one Head assignment`);
  }
}

if (process.exitCode) {
  console.error("Content validation failed.");
} else {
  ok(`${members.length} public profiles, ${teams.length} teams, ${(assignmentsByTerm.get(current[0].id) ?? []).length} current assignments`);
  ok(`${events.length} events, ${projects.length} projects, ${announcements.length} announcements, ${mentors.length} mentors`);
  ok(`Current tenure: ${current[0].label}`);
  console.log("Content validation passed.");
}
