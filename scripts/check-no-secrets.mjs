import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const forbiddenFiles = ["openaikey.txt", ".env", ".env.local"];
const suspiciousPatterns = [/sk-[A-Za-z0-9_-]{20,}/, /OPENAI_API_KEY\s*=\s*sk-/];

let failed = false;

for (const file of forbiddenFiles) {
  if (fs.existsSync(path.join(root, file))) {
    console.error(`Secret-like local file should not be committed: ${file}`);
    failed = true;
  }
}

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (["node_modules", ".git", ".next", "data"].includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
    } else {
      const rel = path.relative(root, full);
      if (/\.(png|jpg|jpeg|gif|webp|pdf|zip)$/i.test(rel)) continue;
      const text = fs.readFileSync(full, "utf8");
      for (const pattern of suspiciousPatterns) {
        if (pattern.test(text)) {
          console.error(`Potential secret detected in ${rel}`);
          failed = true;
        }
      }
    }
  }
}

walk(root);

if (failed) process.exit(1);
console.log("No obvious secrets detected.");
