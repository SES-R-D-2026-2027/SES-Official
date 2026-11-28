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

const members = read("content/members/members.json");
const teams = read("content/teams/teams.json");
const events = read("content/events/events.json");
const projects = read("content/projects/projects.json");
const announcements = read("content/announcements/announcements.json");
const tenures = read("content/tenures/tenures.json");
const site = read("content/config/site.json");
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
  }
}

unique(members.map((item) => item.id), "Member IDs");
unique(members.map((item) => item.slug), "Member slugs");
unique(teams.map((item) => item.id), "Team IDs");
unique(teams.map((item) => item.slug), "Team slugs");
unique(events.map((item) => item.id), "Event IDs");
unique(events.map((item) => item.slug), "Event slugs");
unique(projects.map((item) => item.id), "Project IDs");
unique(projects.map((item) => item.slug), "Project slugs");
unique(announcements.map((item) => item.id), "Announcement IDs");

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

if (process.exitCode) {
  console.error("Content validation failed.");
} else {
  ok(`${members.length} members, ${teams.length} teams, ${(assignmentsByTerm.get(current[0].id) ?? []).length} current assignments`);
  ok(`${events.length} events, ${projects.length} projects, ${announcements.length} announcements`);
  ok(`Current tenure: ${current[0].label}`);
  console.log("Content validation passed.");
}
