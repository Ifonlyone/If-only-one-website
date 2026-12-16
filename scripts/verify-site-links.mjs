#!/usr/bin/env node
/**
 * Pre-publish verification for internal links and local images across all site
 * HTML pages.
 *
 * Checks:
 * 1. Every local <a href="..."> link resolves to an existing static page/file
 *    or explicit Express route in artifacts/api-server/src/app.ts (and any
 *    #hash fragment on a cross-page local link exists as id="<hash>" or
 *    id="pg-<hash>" in the target HTML file).
 * 2. Every local <img src="..."> path resolves to an existing, non-empty file
 *    on disk within the site root.
 *
 * Usage:
 *   pnpm run verify:site-links
 *   node scripts/verify-site-links.mjs
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  collectSiteHtmlFiles,
  htmlContainsId,
  loadExplicitRoutes,
  resolveLocalRoute,
  safeDecodeURIComponent,
  stripHtmlComments,
  stripNonMarkupBlocks,
} from "./lib/site-utils.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = process.env.SITE_ROOT
  ? path.resolve(process.env.SITE_ROOT)
  : path.resolve(__dirname, "..");

const API_APP_PATH = path.join(ROOT, "artifacts/api-server/src/app.ts");

const SCHEME_REGEX = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;

function isNonLocalUrl(value) {
  return value.startsWith("//") || SCHEME_REGEX.test(value);
}

function getLineNumber(text, index) {
  let line = 1;
  for (let i = 0; i < index; i += 1) {
    if (text.charCodeAt(i) === 10) line += 1;
  }
  return line;
}

function extractAttribute(attrs, attrName) {
  const regex = new RegExp(
    `(?:^|\\s)${attrName}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`,
    "i",
  );
  const match = regex.exec(attrs);
  if (!match) return null;
  return match[1] ?? match[2] ?? match[3] ?? "";
}

function hasIdAttribute(attrs) {
  const idValue = extractAttribute(attrs, "id");
  return idValue !== null && idValue.trim() !== "";
}

/**
 * Resolves a local pathname (root-relative or document-relative) against the
 * current HTML file's directory and site root.
 */
function resolveLocalPathname(rawPathname, currentFilePath, rootDir) {
  const decodedResult = safeDecodeURIComponent(rawPathname);
  if (!decodedResult.ok) {
    return { ok: false, reason: decodedResult.reason };
  }

  const decoded = decodedResult.value;
  if (decoded.startsWith("/")) {
    return { ok: true, urlPath: decoded };
  }

  const baseDir = path.dirname(currentFilePath);
  const resolvedAbs = path.resolve(baseDir, decoded);
  if (resolvedAbs !== rootDir && !resolvedAbs.startsWith(rootDir + path.sep)) {
    return { ok: false, reason: `path escapes site root: ${rawPathname}` };
  }

  const relFromRoot = path.relative(rootDir, resolvedAbs).split(path.sep).join("/");
  const trailingSlash = decoded.endsWith("/") && relFromRoot !== "" ? "/" : "";
  return { ok: true, urlPath: "/" + relFromRoot + trailingSlash };
}

/**
 * Resolves a local <img src="..."> path to an absolute file path inside rootDir.
 */
function resolveLocalFilePath(rawSrc, currentFilePath, rootDir) {
  const [pathOnly] = rawSrc.split(/[?#]/);
  const decodedResult = safeDecodeURIComponent(pathOnly);
  if (!decodedResult.ok) {
    return { ok: false, reason: decodedResult.reason };
  }

  const decoded = decodedResult.value;
  const fullPath = decoded.startsWith("/")
    ? path.resolve(rootDir, decoded.replace(/^\/+/, ""))
    : path.resolve(path.dirname(currentFilePath), decoded);

  if (fullPath !== rootDir && !fullPath.startsWith(rootDir + path.sep)) {
    return { ok: false, reason: `path escapes site root: ${rawSrc}` };
  }

  return { ok: true, fullPath };
}

function main() {
  const args = process.argv.slice(2);
  if (args.includes("-h") || args.includes("--help")) {
    console.log("Usage: node scripts/verify-site-links.mjs");
    process.exit(0);
  }
  if (args.length > 0) {
    console.error(`FAIL: Unknown option: "${args[0]}"`);
    console.error("Usage: node scripts/verify-site-links.mjs");
    process.exit(1);
  }

  const explicitRoutes = loadExplicitRoutes(API_APP_PATH, ROOT);
  const htmlFiles = collectSiteHtmlFiles(ROOT).sort();

  const errors = [];
  const commentStrippedCache = new Map();

  function readHtmlForIds(filePath) {
    if (!commentStrippedCache.has(filePath)) {
      commentStrippedCache.set(
        filePath,
        stripHtmlComments(fs.readFileSync(filePath, "utf8")),
      );
    }
    return commentStrippedCache.get(filePath);
  }

  let checkedLocalLinks = 0;
  let skippedExternalLinks = 0;
  let checkedLocalImages = 0;
  let skippedExternalImages = 0;

  const anchorTagRegex = /<a\b([^>]*)>/gi;
  const imgTagRegex = /<img\b([^>]*)>/gi;

  for (const filePath of htmlFiles) {
    const rel = path.relative(ROOT, filePath);
    const rawHtml = fs.readFileSync(filePath, "utf8");
    const markupHtml = stripNonMarkupBlocks(rawHtml);

    // --- Check <a href="..."> links ---
    anchorTagRegex.lastIndex = 0;
    let anchorMatch;
    while ((anchorMatch = anchorTagRegex.exec(markupHtml)) !== null) {
      const attrs = anchorMatch[1];
      const rawHref = extractAttribute(attrs, "href");
      if (rawHref === null) continue;

      const href = rawHref.trim();
      const line = getLineNumber(markupHtml, anchorMatch.index);

      if (href === "") {
        // Dynamically populated placeholder elements (e.g. modal email links) carry an id
        if (hasIdAttribute(attrs)) continue;
        errors.push(`${rel}:${line}: empty <a href=""> link`);
        continue;
      }

      if (isNonLocalUrl(href)) {
        skippedExternalLinks += 1;
        continue;
      }

      // Same-page fragment links (#section) do not navigate to another file/route
      if (href.startsWith("#")) {
        continue;
      }

      checkedLocalLinks += 1;

      const [pathAndQuery, hash = ""] = href.split("#");
      const [pathname] = pathAndQuery.split("?");

      const resolvedPath = resolveLocalPathname(pathname || "/", filePath, ROOT);
      if (!resolvedPath.ok) {
        errors.push(`${rel}:${line}: broken link "${href}" (${resolvedPath.reason})`);
        continue;
      }

      const routeCheck = resolveLocalRoute(resolvedPath.urlPath, explicitRoutes, ROOT);
      if (!routeCheck.ok) {
        errors.push(`${rel}:${line}: broken link "${href}" (${routeCheck.reason})`);
        continue;
      }

      if (hash && routeCheck.resolvedFile.endsWith(".html")) {
        const targetHtml = readHtmlForIds(routeCheck.resolvedFile);
        const hasDirectId = htmlContainsId(targetHtml, hash);
        const hasPageId = htmlContainsId(targetHtml, `pg-${hash}`);
        if (!hasDirectId && !hasPageId) {
          errors.push(
            `${rel}:${line}: link "${href}" hash "#${hash}" not found as id="${hash}" or id="pg-${hash}" in ${path.relative(ROOT, routeCheck.resolvedFile)}`,
          );
        }
      }
    }

    // --- Check <img src="..."> paths ---
    imgTagRegex.lastIndex = 0;
    let imgMatch;
    while ((imgMatch = imgTagRegex.exec(markupHtml)) !== null) {
      const attrs = imgMatch[1];
      const rawSrc = extractAttribute(attrs, "src");
      const line = getLineNumber(markupHtml, imgMatch.index);

      if (rawSrc === null) {
        if (hasIdAttribute(attrs)) continue;
        errors.push(`${rel}:${line}: <img> tag is missing a src attribute`);
        continue;
      }

      const src = rawSrc.trim();
      if (src === "") {
        // Dynamically populated placeholder images (e.g. modal portraits) carry an id
        if (hasIdAttribute(attrs)) continue;
        errors.push(`${rel}:${line}: empty <img src=""> path`);
        continue;
      }

      if (isNonLocalUrl(src)) {
        skippedExternalImages += 1;
        continue;
      }

      checkedLocalImages += 1;

      const resolvedImg = resolveLocalFilePath(src, filePath, ROOT);
      if (!resolvedImg.ok) {
        errors.push(`${rel}:${line}: invalid image path "${src}" (${resolvedImg.reason})`);
        continue;
      }

      if (
        !fs.existsSync(resolvedImg.fullPath) ||
        !fs.statSync(resolvedImg.fullPath).isFile()
      ) {
        errors.push(`${rel}:${line}: missing local image "${src}"`);
      } else if (fs.statSync(resolvedImg.fullPath).size === 0) {
        errors.push(`${rel}:${line}: local image is empty (0 bytes): "${src}"`);
      }
    }
  }

  if (errors.length > 0) {
    console.error(`Site links & images verification failed with ${errors.length} error(s):\n`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    console.error("");
    process.exit(1);
  }

  console.log("Site links & images verification passed.");
  console.log(`  - Scanned ${htmlFiles.length} site HTML pages`);
  console.log(
    `  - Verified ${checkedLocalLinks} local links (${skippedExternalLinks} external/scheme links skipped)`,
  );
  console.log(
    `  - Verified ${checkedLocalImages} local images (${skippedExternalImages} external/data images skipped)`,
  );
}

try {
  main();
} catch (err) {
  console.error(`FAIL: Unexpected error during verification: ${err?.message || err}`);
  process.exit(1);
}
