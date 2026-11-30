import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const members = JSON.parse(
  fs.readFileSync(path.join(root, "content/members/members.json"), "utf8"),
);

const missing = [];
let checked = 0;
for (const member of members) {
  const url = member.photo?.url;
  if (!url) continue;
  checked += 1;
  if (!url.startsWith("/images/members/")) {
    missing.push(`${member.name}: expected /images/members/ path, received ${url}`);
    continue;
  }
  const assetPath = path.join(root, "public", url.replace(/^\//, ""));
  if (!fs.existsSync(assetPath)) missing.push(`${member.name}: missing ${assetPath}`);
}

if (missing.length) {
  console.error(`✗ ${missing.length} member portrait issue(s) found:`);
  for (const issue of missing) console.error(`  - ${issue}`);
  process.exitCode = 1;
} else {
  console.log(`✓ ${checked} member portrait reference(s) resolve to files under public/images/members/`);
}
