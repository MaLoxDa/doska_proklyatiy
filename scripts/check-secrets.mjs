#!/usr/bin/env node
/**
 * Проверка, что секреты не попали в репозиторий и в Docker-образы.
 *
 * Запуск: node scripts/check-secrets.mjs
 * Выход с кодом 1 — найдено что-то из списка ниже.
 *
 * Проверяются только файлы, которые отслеживает git: локальные .env и
 * сертификаты лежат вне репозитория и работе скрипта не мешают.
 *
 *  1. В индексе нет .env и файлов ключей.
 *  2. В Dockerfile нет ENV/ARG с секретным именем и непустым значением:
 *     такой секрет остаётся в слое образа и виден через docker history.
 *  3. В исходниках нет ключей Supabase (service_role / sb_secret_) и JWT.
 */

import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { extname } from "node:path";

let root;
let files;
try {
  root = execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
  files = execFileSync("git", ["ls-files", "-z"], { cwd: root, encoding: "utf8" })
    .split("\0")
    .filter(Boolean);
} catch (error) {
  console.error("Нужен установленный git: скрипт проверяет только отслеживаемые файлы.");
  console.error(String(error.message ?? error));
  process.exit(1);
}

const problems = [];

const SCAN_EXT = new Set([
  ".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".py", ".yml", ".yaml",
  ".conf", ".toml", ".css", ".html", ".md", ".env", "", ".example",
]);
const SKIP_FILE = /(^|\/)(package-lock\.json|pnpm-lock\.yaml|yarn\.lock)$/;

const SECRET_NAME = /(KEY|SECRET|TOKEN|PASSWORD|PASSWD|PRIVATE)/i;
const SUPABASE_SECRET = /sb_secret_[A-Za-z0-9_-]{10,}/;
const JWT = /eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/;

for (const name of files) {
  if (SKIP_FILE.test(name)) continue;

  if (/(^|\/)\.env(\.|$)/.test(name) && !name.endsWith(".example")) {
    problems.push(`${name}: файл .env не должен попадать в репозиторий`);
    continue;
  }

  if (name.endsWith(".pem") || name.endsWith(".key")) {
    problems.push(`${name}: ключ или сертификат в репозитории`);
    continue;
  }

  const ext = extname(name).toLowerCase();
  const base = name.split("/").pop() ?? "";
  if (!SCAN_EXT.has(ext) && !base.startsWith("Dockerfile")) continue;

  let text;
  try {
    text = readFileSync(`${root}/${name}`, "utf8");
  } catch {
    continue;
  }

  if (SUPABASE_SECRET.test(text)) {
    problems.push(`${name}: найден секретный ключ Supabase (sb_secret_…)`);
  }
  if (JWT.test(text)) {
    problems.push(`${name}: найден похожий на JWT токен`);
  }
  if (base.startsWith("Dockerfile")) {
    for (const [index, line] of text.split("\n").entries()) {
      const match = /^\s*(ENV|ARG)\s+([A-Za-z_][A-Za-z0-9_]*)\s*[=\s]\s*(\S+)/.exec(line);
      if (match && SECRET_NAME.test(match[2]) && match[3] && !match[3].startsWith("$")) {
        problems.push(
          `${name}:${index + 1}: ${match[1]} ${match[2]} с непустым значением попадёт в образ`,
        );
      }
    }
  }
}

if (problems.length > 0) {
  console.error("Найдены проблемы:");
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}

console.log(`Проверено файлов: ${files.length}. Секретов в репозитории и в Dockerfile нет.`);
