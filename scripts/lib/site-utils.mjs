import fs from "node:fs";
import path from "node:path";

export const IGNORED_DIRS = new Set([
  "node_modules",
  "artifacts",
  "attached_assets",
  "lib",
  "scripts",
  "dist",
  "tmp",
]);

/**
 * Replaces matched spans with an equal number of newline characters so line
 * numbers in the remaining HTML stay aligned with the original source file.
 */
function blankPreservingNewlines(match) {
  return match.replace(/[^\n]/g, " ");
}

export function stripHtmlComments(html) {
  return html.replace(/<!--[\s\S]*?-->/g, blankPreservingNewlines);
}

/**
 * Strips HTML comments as well as <script> and <style> blocks while preserving
 * line numbers for accurate error reporting.
 */
export function stripNonMarkupBlocks(html) {
  return stripHtmlComments(html)
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, blankPreservingNewlines)
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, blankPreservingNewlines);
}

export function safeDecodeURIComponent(value) {
  try {
    return { ok: true, value: decodeURIComponent(value) };
  } catch {
    return { ok: false, reason: `malformed URI encoding in "${value}"` };
  }
}

/**
 * Extracts explicit app.get("<route>", ...) routes and their res.sendFile targets
 * from artifacts/api-server/src/app.ts.
 */
export function loadExplicitRoutes(appTsPath, rootDir) {
  const routes = new Map();
  if (!fs.existsSync(appTsPath)) return routes;

  const source = fs.readFileSync(appTsPath, "utf8");
  const routeRegex =
    /app\.get\(\s*(["'])([^"']+)\1\s*,\s*[\s\S]*?res\.sendFile\(\s*path\.resolve\(\s*siteRoot\s*,\s*(["'])([^"']+)\3\s*\)\s*\)/g;

  let match;
  while ((match = routeRegex.exec(source)) !== null) {
    const routePath = match[2];
    const targetRelPath = match[4];
    routes.set(routePath, path.resolve(rootDir, targetRelPath));
  }

  return routes;
}

/**
 * Resolves a local URL pathname against explicit Express routes and
 * express.static(siteRoot, { extensions: ["html"] }).
 */
export function resolveLocalRoute(urlPath, explicitRoutes, rootDir) {
  const decodedResult = safeDecodeURIComponent(urlPath);
  if (!decodedResult.ok) {
    return { ok: false, reason: decodedResult.reason };
  }

  const decoded = decodedResult.value;
  const normalized = decoded.startsWith("/") ? decoded : "/" + decoded;

  // 1. Explicit Express route (checked before express.static in app.ts)
  if (explicitRoutes.has(normalized)) {
    const target = explicitRoutes.get(normalized);
    if (fs.existsSync(target) && fs.statSync(target).isFile()) {
      return { ok: true, resolvedFile: target, via: "express-route" };
    }
    return {
      ok: false,
      reason: `explicit route ${normalized} points to missing file ${path.relative(rootDir, target)}`,
    };
  }

  // Prevent path traversal outside workspace root
  const relPath = normalized.replace(/^\/+/, "");
  const candidate = path.resolve(rootDir, relPath);
  if (candidate !== rootDir && !candidate.startsWith(rootDir + path.sep)) {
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
        reason: `directory exists but has no index.html: ${path.relative(rootDir, candidate) || "."}`,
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

export function htmlContainsId(html, id) {
  const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`\\bid=(["'])${escaped}\\1`);
  return pattern.test(html);
}

export function collectSiteHtmlFiles(dir, results = []) {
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

export function isExternalUrl(value) {
  return /^https?:\/\//i.test(value);
}
