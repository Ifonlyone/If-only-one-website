#!/usr/bin/env node
/**
 * Pre-publish verification for the site-wide Articles navigation menu.
 *
 * Checks:
 * 1. Every entry in articles-menu.js (featured & recent) has a valid href that
 *    resolves to an existing static file/page or explicit Express route in
 *    artifacts/api-server/src/app.ts (including #hash targets and articleId).
 * 2. Every local thumbnail path in articles-menu.js points to an existing file.
 *    With --check-external, external thumbnail URLs are also verified via HTTP
 *    HEAD/GET requests to confirm they return HTTP 200.
 * 3. Every site HTML page containing a <nav> element includes both the #ddar
 *    container and the /articles-menu.js script tag.
 *
 * Usage:
 *   pnpm run verify:articles-menu
 *   pnpm run verify:articles-menu:external
 *   node scripts/verify-articles-menu.mjs [--check-external] [--timeout <ms>] [--retries <n>] [--concurrency <n>]
 */

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = process.env.SITE_ROOT
  ? path.resolve(process.env.SITE_ROOT)
  : path.resolve(__dirname, "..");

const ARTICLES_MENU_PATH = path.join(ROOT, "articles-menu.js");
const API_APP_PATH = path.join(ROOT, "artifacts/api-server/src/app.ts");
const ARTICLES_INDEX_PATH = path.join(ROOT, "articles/index.html");
const HOME_INDEX_PATH = path.join(ROOT, "index.html");

const IGNORED_DIRS = new Set([
  "node_modules",
  "artifacts",
  "attached_assets",
  "lib",
  "scripts",
  "dist",
  "tmp",
]);

function stripHtmlComments(html) {
  return html.replace(/<!--[\s\S]*?-->/g, "");
}

function loadArticlesMenu(filePath) {
  const source = fs.readFileSync(filePath, "utf8");
  const mockWindow = {};
  const mockDocument = {
    readyState: "loading",
    addEventListener() {},
    getElementById() {
      return null;
    },
    querySelector() {
      return null;
    },
  };

  const sandbox = {
    window: mockWindow,
    document: mockDocument,
  };

  vm.runInNewContext(source, sandbox, { filename: filePath });

  if (!mockWindow.ARTICLES_MENU || typeof mockWindow.ARTICLES_MENU !== "object") {
    throw new Error("articles-menu.js did not assign window.ARTICLES_MENU");
  }

  return mockWindow.ARTICLES_MENU;
}

/**
 * Extracts explicit app.get("<route>", ...) routes and their res.sendFile targets
 * from artifacts/api-server/src/app.ts.
 */
function loadExplicitRoutes(appTsPath) {
  const routes = new Map();
  if (!fs.existsSync(appTsPath)) return routes;

  const source = fs.readFileSync(appTsPath, "utf8");
  const routeRegex =
    /app\.get\(\s*(["'])([^"']+)\1\s*,\s*[\s\S]*?res\.sendFile\(\s*path\.resolve\(\s*siteRoot\s*,\s*(["'])([^"']+)\3\s*\)\s*\)/g;

  let match;
  while ((match = routeRegex.exec(source)) !== null) {
    const routePath = match[2];
    const targetRelPath = match[4];
    routes.set(routePath, path.resolve(ROOT, targetRelPath));
  }

  return routes;
}

/**
 * Resolves a local URL pathname against explicit Express routes and
 * express.static(siteRoot, { extensions: ["html"] }).
 */
function resolveLocalRoute(urlPath, explicitRoutes) {
  const decoded = decodeURIComponent(urlPath);
  const normalized = decoded.startsWith("/") ? decoded : "/" + decoded;

  // 1. Explicit Express route (checked before express.static in app.ts)
  if (explicitRoutes.has(normalized)) {
    const target = explicitRoutes.get(normalized);
    if (fs.existsSync(target) && fs.statSync(target).isFile()) {
      return { ok: true, resolvedFile: target, via: "express-route" };
    }
    return {
      ok: false,
      reason: `explicit route ${normalized} points to missing file ${path.relative(ROOT, target)}`,
    };
  }

  // Prevent path traversal outside workspace root
  const relPath = normalized.replace(/^\/+/, "");
  const candidate = path.resolve(ROOT, relPath);
  if (candidate !== ROOT && !candidate.startsWith(ROOT + path.sep)) {
    return { ok: false, reason: `path escapes site root: ${urlPath}` };
  }

  // 2. Direct file match
  if (fs.existsSync(candidate)) {
    const stat = fs.statSync(candidate);
    if (stat.isFile()) {
      return { ok: true, resolvedFile: candidate, via: "static-file" };
    }
    if (stat.isDirectory()) {
      const indexHtml = path.join(candidate, "index.html");
      if (fs.existsSync(indexHtml) && fs.statSync(indexHtml).isFile()) {
        return { ok: true, resolvedFile: indexHtml, via: "static-dir-index" };
      }
      return {
        ok: false,
        reason: `directory exists but has no index.html: ${path.relative(ROOT, candidate) || "."}`,
      };
    }
  }

  // 3. express.static { extensions: ["html"] }
  if (!normalized.endsWith("/")) {
    const htmlCandidate = candidate + ".html";
    if (fs.existsSync(htmlCandidate) && fs.statSync(htmlCandidate).isFile()) {
      return { ok: true, resolvedFile: htmlCandidate, via: "static-html-ext" };
    }
  }

  return { ok: false, reason: `no matching file or route for ${urlPath}` };
}

function htmlContainsId(html, id) {
  const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`\\bid=(["'])${escaped}\\1`);
  return pattern.test(html);
}

function collectSiteHtmlFiles(dir, results = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (IGNORED_DIRS.has(entry.name)) continue;
      collectSiteHtmlFiles(fullPath, results);
    } else if (entry.isFile() && entry.name.endsWith(".html")) {
      results.push(fullPath);
    }
  }
  return results;
}

function isExternalUrl(value) {
  return /^https?:\/\//i.test(value);
}

const DEFAULT_EXTERNAL_TIMEOUT_MS = 10_000;
const DEFAULT_EXTERNAL_RETRIES = 2;
const DEFAULT_EXTERNAL_CONCURRENCY = 6;
const HEAD_FALLBACK_STATUSES = new Set([400, 403, 405, 501]);
const TRANSIENT_HTTP_STATUSES = new Set([408, 429, 500, 502, 503, 504]);

function parseNonNegativeInt(raw, flagName, { min = 0 } = {}) {
  const num = Number(raw);
  if (!Number.isInteger(num) || num < min) {
    throw new Error(`Invalid value for ${flagName}: "${raw}" (expected integer >= ${min})`);
  }
  return num;
}

function parseCliArgs(argv) {
  const envTimeout = process.env.EXTERNAL_CHECK_TIMEOUT_MS;
  const envRetries = process.env.EXTERNAL_CHECK_RETRIES;
  const envConcurrency = process.env.EXTERNAL_CHECK_CONCURRENCY;

  const options = {
    checkExternal: false,
    timeoutMs: envTimeout
      ? parseNonNegativeInt(envTimeout, "EXTERNAL_CHECK_TIMEOUT_MS", { min: 1 })
      : DEFAULT_EXTERNAL_TIMEOUT_MS,
    retries: envRetries !== undefined && envRetries !== ""
      ? parseNonNegativeInt(envRetries, "EXTERNAL_CHECK_RETRIES", { min: 0 })
      : DEFAULT_EXTERNAL_RETRIES,
    concurrency: envConcurrency
      ? parseNonNegativeInt(envConcurrency, "EXTERNAL_CHECK_CONCURRENCY", { min: 1 })
      : DEFAULT_EXTERNAL_CONCURRENCY,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--check-external") {
      options.checkExternal = true;
    } else if (arg === "-h" || arg === "--help") {
      options.help = true;
    } else if (arg === "--timeout" || arg.startsWith("--timeout=")) {
      const value = arg.includes("=") ? arg.slice("--timeout=".length) : argv[++i];
      options.timeoutMs = parseNonNegativeInt(value, "--timeout", { min: 1 });
    } else if (arg === "--retries" || arg.startsWith("--retries=")) {
      const value = arg.includes("=") ? arg.slice("--retries=".length) : argv[++i];
      options.retries = parseNonNegativeInt(value, "--retries", { min: 0 });
    } else if (arg === "--concurrency" || arg.startsWith("--concurrency=")) {
      const value = arg.includes("=") ? arg.slice("--concurrency=".length) : argv[++i];
      options.concurrency = parseNonNegativeInt(value, "--concurrency", { min: 1 });
    } else {
      throw new Error(`Unknown option: "${arg}"`);
    }
  }

  return options;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchStatusWithTimeout(url, method, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      method,
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; ArticlesMenuVerifier/1.0)",
        Accept: "image/*,*/*;q=0.8",
      },
    });
    if (response.body) {
      response.body.cancel().catch(() => {});
    }
    return {
      status: response.status,
      statusText: response.statusText || "",
      method,
    };
  } finally {
    clearTimeout(timer);
  }
}

function describeNetworkError(err) {
  if (!err) return "unknown network error";
  const cause = err.cause;
  const code = cause?.code || err.code;
  const message = cause?.message || err.message || String(err);
  if (code && !message.includes(code)) {
    return `${code}: ${message}`;
  }
  return message;
}

async function checkExternalThumbnailUrl(url, { timeoutMs, retries }) {
  const maxAttempts = retries + 1;
  let lastResult = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      let res = await fetchStatusWithTimeout(url, "HEAD", timeoutMs);
      if (HEAD_FALLBACK_STATUSES.has(res.status)) {
        res = await fetchStatusWithTimeout(url, "GET", timeoutMs);
      }

      if (res.status === 200) {
        return { ok: true, status: 200, method: res.method, attempts: attempt };
      }

      lastResult = {
        ok: false,
        kind: "http",
        status: res.status,
        statusText: res.statusText,
        method: res.method,
        attempts: attempt,
      };

      if (!TRANSIENT_HTTP_STATUSES.has(res.status)) {
        return lastResult;
      }
    } catch (err) {
      const isTimeout = err?.name === "AbortError" || err?.name === "TimeoutError";
      lastResult = {
        ok: false,
        kind: isTimeout ? "timeout" : "network",
        detail: isTimeout ? `timed out after ${timeoutMs}ms` : describeNetworkError(err),
        attempts: attempt,
      };
    }

    if (attempt < maxAttempts) {
      await sleep(300 * attempt);
    }
  }

  return lastResult;
}

async function verifyExternalThumbnails(entries, { timeoutMs, retries, concurrency }) {
  const labelsByUrl = new Map();
  for (const { label, url } of entries) {
    if (!labelsByUrl.has(url)) {
      labelsByUrl.set(url, []);
    }
    labelsByUrl.get(url).push(label);
  }

  const urls = Array.from(labelsByUrl.keys());
  const resultsByUrl = new Map();
  let nextIndex = 0;

  async function worker() {
    while (nextIndex < urls.length) {
      const url = urls[nextIndex++];
      const result = await checkExternalThumbnailUrl(url, { timeoutMs, retries });
      resultsByUrl.set(url, result);
    }
  }

  const workerCount = Math.min(concurrency, urls.length);
  await Promise.all(Array.from({ length: workerCount }, () => worker()));

  const errors = [];
  for (const [url, labels] of labelsByUrl.entries()) {
    const result = resultsByUrl.get(url);
    if (result.ok) continue;

    for (const label of labels) {
      if (result.kind === "http") {
        const statusDesc = result.statusText
          ? `HTTP ${result.status} ${result.statusText}`
          : `HTTP ${result.status}`;
        errors.push(
          `${label}: external thumbnail returned ${statusDesc} (${result.method}) for "${url}"`,
        );
      } else if (result.kind === "timeout") {
        errors.push(
          `${label}: external thumbnail request ${result.detail} after ${result.attempts} attempt(s) for "${url}"`,
        );
      } else {
        errors.push(
          `${label}: external thumbnail network error (${result.detail}) after ${result.attempts} attempt(s) for "${url}"`,
        );
      }
    }
  }

  return { errors, uniqueUrls: urls.length };
}

async function main() {
  let options;
  try {
    options = parseCliArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`FAIL: ${err.message}`);
    console.error(
      "Usage: node scripts/verify-articles-menu.mjs [--check-external] [--timeout <ms>] [--retries <n>] [--concurrency <n>]",
    );
    process.exit(1);
  }

  if (options.help) {
    console.log(
      "Usage: node scripts/verify-articles-menu.mjs [--check-external] [--timeout <ms>] [--retries <n>] [--concurrency <n>]",
    );
    process.exit(0);
  }

  const errors = [];
  const htmlCache = new Map();

  function readHtml(filePath) {
    if (!htmlCache.has(filePath)) {
      htmlCache.set(filePath, stripHtmlComments(fs.readFileSync(filePath, "utf8")));
    }
    return htmlCache.get(filePath);
  }

  // --- 1. Load articles-menu.js ---
  let menu;
  try {
    menu = loadArticlesMenu(ARTICLES_MENU_PATH);
  } catch (err) {
    console.error(`FAIL: Could not load articles-menu.js: ${err.message}`);
    process.exit(1);
  }

  const explicitRoutes = loadExplicitRoutes(API_APP_PATH);

  const sections = [
    ["featured", menu.featured],
    ["recent", menu.recent],
  ];
  if (menu.archive !== undefined) {
    sections.push(["archive", menu.archive]);
  }

  const featuredFiles = new Set();
  const externalThumbsToCheck = [];
  let checkedEntries = 0;
  let checkedLocalThumbs = 0;
  let externalThumbCount = 0;

  for (const [sectionName, items] of sections) {
    if (!Array.isArray(items)) {
      errors.push(`articles-menu.js: "${sectionName}" must be an array`);
      continue;
    }

    items.forEach((item, index) => {
      checkedEntries += 1;
      const label = `${sectionName}[${index}] (${item?.title || "untitled"})`;

      // Validate catalog metadata needed by the listing and homepage featured card
      if (!item?.date || typeof item.date !== "string" || !item.date.trim()) {
        errors.push(`${label}: missing or invalid date`);
      }
      if (sectionName === "featured") {
        if (!item?.summary || typeof item.summary !== "string" || !item.summary.trim()) {
          errors.push(`${label}: featured entry missing summary`);
        }
        if (!item?.pullQuote || typeof item.pullQuote !== "string" || !item.pullQuote.trim()) {
          errors.push(`${label}: featured entry missing pullQuote`);
        }
      }

      // Validate href
      if (!item?.href || typeof item.href !== "string") {
        errors.push(`${label}: missing or invalid href`);
      } else if (isExternalUrl(item.href)) {
        try {
          new URL(item.href);
        } catch {
          errors.push(`${label}: malformed external href "${item.href}"`);
        }
      } else {
        const [pathAndQuery, hash = ""] = item.href.split("#");
        const [pathname] = pathAndQuery.split("?");
        const routeCheck = resolveLocalRoute(pathname || "/", explicitRoutes);

        if (!routeCheck.ok) {
          errors.push(`${label}: broken href "${item.href}" (${routeCheck.reason})`);
        } else {
          if (sectionName === "featured") {
            featuredFiles.add(routeCheck.resolvedFile);
          }
          if (hash && routeCheck.resolvedFile.endsWith(".html")) {
            const targetHtml = readHtml(routeCheck.resolvedFile);
            const hasDirectId = htmlContainsId(targetHtml, hash);
            const hasPageId = htmlContainsId(targetHtml, `pg-${hash}`);
            if (!hasDirectId && !hasPageId) {
              errors.push(
                `${label}: href "${item.href}" hash "#${hash}" not found as id="${hash}" or id="pg-${hash}" in ${path.relative(ROOT, routeCheck.resolvedFile)}`,
              );
            }
          }
        }
      }

      // Validate articleId if present (used for SPA navigation on /articles/)
      if (item?.articleId) {
        if (fs.existsSync(ARTICLES_INDEX_PATH)) {
          const articlesHtml = readHtml(ARTICLES_INDEX_PATH);
          if (!htmlContainsId(articlesHtml, `pg-${item.articleId}`)) {
            errors.push(
              `${label}: articleId "${item.articleId}" has no matching id="pg-${item.articleId}" in articles/index.html`,
            );
          }
        } else {
          errors.push(`${label}: articles/index.html missing for articleId "${item.articleId}"`);
        }
      }

      // Validate local thumbnail path
      if (item?.thumb) {
        if (typeof item.thumb !== "string") {
          errors.push(`${label}: thumb must be a string`);
        } else if (isExternalUrl(item.thumb)) {
          externalThumbCount += 1;
          try {
            new URL(item.thumb);
            externalThumbsToCheck.push({ label, url: item.thumb });
          } catch {
            errors.push(`${label}: malformed external thumb URL "${item.thumb}"`);
          }
        } else {
          checkedLocalThumbs += 1;
          const [thumbPath] = item.thumb.split(/[?#]/);
          const decodedThumb = decodeURIComponent(thumbPath).replace(/^\/+/, "");
          const fullThumbPath = path.resolve(ROOT, decodedThumb);

          if (
            fullThumbPath !== ROOT &&
            !fullThumbPath.startsWith(ROOT + path.sep)
          ) {
            errors.push(`${label}: thumb path escapes site root: "${item.thumb}"`);
          } else if (
            !fs.existsSync(fullThumbPath) ||
            !fs.statSync(fullThumbPath).isFile()
          ) {
            errors.push(`${label}: missing local thumbnail "${item.thumb}"`);
          } else if (fs.statSync(fullThumbPath).size === 0) {
            errors.push(`${label}: local thumbnail is empty (0 bytes): "${item.thumb}"`);
          }
        }
      }
    });
  }

  // --- 2. Check all site HTML pages ---
  const htmlFiles = collectSiteHtmlFiles(ROOT).sort();
  let navPageCount = 0;
  let nonNavPageCount = 0;

  const navRegex = /<nav\b/i;
  const ddarRegex = /\bid=(["'])ddar\1/;
  const scriptRegex =
    /<script\b[^>]*\bsrc=(["'])\/articles-menu\.js(?:\?[^"']*)?\1[^>]*>/i;
  const staleNewTagRegex =
    /<[^>]*\bclass=(["'])[^"']*\bart-tag\b[^"']*\1[^>]*>[\s\S]*?\bNew\s+Article\b[\s\S]*?<\/[^>]+>/i;

  for (const filePath of htmlFiles) {
    const rel = path.relative(ROOT, filePath);
    const html = readHtml(filePath);

    if (!navRegex.test(html)) {
      nonNavPageCount += 1;
      continue;
    }

    navPageCount += 1;

    if (!ddarRegex.test(html)) {
      errors.push(`${rel}: has <nav> but is missing the #ddar container (id="ddar")`);
    }
    if (!scriptRegex.test(html)) {
      errors.push(
        `${rel}: has <nav> but is missing <script src="/articles-menu.js">`,
      );
    }
    if (!featuredFiles.has(filePath) && staleNewTagRegex.test(html)) {
      errors.push(
        `${rel}: non-featured article page has a hardcoded "New Article" label in .art-tag`,
      );
    }
  }

  // --- 2b. Check shared listing & homepage featured slide mount points ---
  if (fs.existsSync(ARTICLES_INDEX_PATH)) {
    const articlesHtml = readHtml(ARTICLES_INDEX_PATH);
    if (!htmlContainsId(articlesHtml, "articles-list")) {
      errors.push('articles/index.html: missing #articles-list container (id="articles-list")');
    }
  } else {
    errors.push("articles/index.html: file not found");
  }

  if (fs.existsSync(HOME_INDEX_PATH)) {
    const homeHtml = readHtml(HOME_INDEX_PATH);
    if (!htmlContainsId(homeHtml, "featured-article-slide")) {
      errors.push(
        'index.html: missing #featured-article-slide container (id="featured-article-slide")',
      );
    }
  } else {
    errors.push("index.html: file not found");
  }

  // --- 2c. Optional live HTTP check for external thumbnails ---
  let verifiedExternalThumbs = 0;
  if (options.checkExternal && externalThumbsToCheck.length > 0) {
    const extResult = await verifyExternalThumbnails(externalThumbsToCheck, options);
    verifiedExternalThumbs = externalThumbsToCheck.length;
    errors.push(...extResult.errors);
  }

  // --- 3. Report results ---
  if (errors.length > 0) {
    console.error(`Articles menu verification failed with ${errors.length} error(s):\n`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    console.error("");
    process.exit(1);
  }

  const externalSummary = options.checkExternal
    ? `${verifiedExternalThumbs} external thumbnails verified HTTP 200`
    : `${externalThumbCount} external thumbnails syntax-checked; pass --check-external to verify live URLs`;

  console.log("Articles menu verification passed.");
  console.log(
    `  - Checked ${checkedEntries} menu entries (${checkedLocalThumbs} local thumbnails, ${externalSummary})`,
  );
  console.log(
    `  - Checked ${navPageCount} HTML pages with a navigation bar (${nonNavPageCount} non-nav HTML page(s) skipped)`,
  );
}

main().catch((err) => {
  console.error(`FAIL: Unexpected error during verification: ${err?.message || err}`);
  process.exit(1);
});
