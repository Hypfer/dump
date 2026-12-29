import fs from "node:fs";
import { execFileSync } from "node:child_process";

const TZ = "Europe/Berlin";

const args = process.argv.slice(2);
const link = args[0] && /^https?:\/\//.test(args[0]) ? args[0] : "";
const title = (link ? args.slice(1).join(" ") : "").replace(/\n/g, " ").trim();

const now = new Date();
const ts = Math.floor(now.getTime() / 1000);

const fmt = new Intl.DateTimeFormat("en-CA", {
  timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
});
const p = {};
for (const part of fmt.formatToParts(now)) p[part.type] = part.value;
if (p.hour === "24") p.hour = "00";

const dir = `entries/${p.year}/${p.month}`;
fs.mkdirSync(dir, { recursive: true });

let base = `${dir}/${p.year}-${p.month}-${p.day}-${p.hour}${p.minute}`;
let file = `${base}.md`, n = 2;
while (fs.existsSync(file)) file = `${base}-${n++}.md`;

const fields = { date: ts, link, title, ref: "", via: "", via_link: "", follows: "" };
let fm = "---\n";
for (const [k, v] of Object.entries(fields)) fm += v ? `${k}: ${v}\n` : `${k}:\n`;
fm += "---\n\n";

fs.writeFileSync(file, fm, "utf8");

let staged = false;
try {
  execFileSync("git", ["add", "--", file], { stdio: "inherit", windowsHide: true });
  staged = true;
} catch {
  console.warn("git add failed - stage it yourself");
}
console.log(file + (staged ? " (staged)" : ""));
