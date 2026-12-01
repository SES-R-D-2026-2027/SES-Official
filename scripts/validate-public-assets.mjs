import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const contentRoot = path.join(root, "content");
const legacyPrefixes = ["/media/v1/", "/media/"];
const canonicalImagePath = /^\/images\/(?:[a-z0-9]+(?:-[a-z0-9]+)*\/)*[a-z0-9]+(?:-[a-z0-9]+)*\.(?:jpe?g|png|webp|avif|svg)$/;
const references = new Map();
const issues = [];

function walk(value, source) {
  if (typeof value === "string") {
    if (legacyPrefixes.some((prefix) => value.startsWith(prefix))) {
      issues.push(`${source}: legacy media URL is not allowed (${value})`);
      return;
    }
    if (!value.startsWith("/images/")) return;
    if (!canonicalImagePath.test(value)) {
      issues.push(`${source}: use lowercase, hyphen-separated public image paths (${value})`);
    }
    const existing = references.get(value) ?? [];
    existing.push(source);
    references.set(value, existing);
    return;
  }

  if (Array.isArray(value)) {
    value.forEach((entry, index) => walk(entry, `${source}[${index}]`));
    return;
  }

  if (value && typeof value === "object") {
    for (const [key, entry] of Object.entries(value)) {
      walk(entry, `${source}.${key}`);
    }
  }
}

function walkDirectory(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      walkDirectory(absolute);
    } else if (entry.isFile() && entry.name.endsWith(".json")) {
      try {
        walk(JSON.parse(fs.readFileSync(absolute, "utf8")), path.relative(root, absolute));
      } catch (error) {
        issues.push(`${path.relative(root, absolute)}: invalid JSON (${error.message})`);
      }
    }
  }
}

walkDirectory(contentRoot);

let missing = 0;
for (const [url, sources] of references) {
  const relative = url.replace(/^\//, "");
  const absolute = path.resolve(root, "public", relative);
  const publicRoot = path.resolve(root, "public") + path.sep;
  if (!absolute.startsWith(publicRoot)) {
    issues.push(`Unsafe public asset path: ${url}`);
    continue;
  }
  if (!fs.existsSync(absolute) || !fs.statSync(absolute).isFile()) {
    missing += 1;
    issues.push(`Missing ${url} (referenced by ${sources.join(", ")})`);
  }
}

if (issues.length) {
  console.error(`✗ ${issues.length} public asset issue(s) found (${missing} missing file(s)):`);
  for (const issue of issues) console.error(`  - ${issue}`);
  process.exitCode = 1;
} else {
  console.log(`✓ ${references.size} public image reference(s) resolve to files under public/images/`);
}
