// Serve only the public JSON files selected by the owner-site packager.
const files = new Set(require("../server/public-feed-files.json"));
const { Readable } = require("node:stream");
const { pipeline } = require("node:stream/promises");
const source = "https://raw.githubusercontent.com/lewis-337/seabornia-fish-finder/main/data/";

module.exports = async function publicFeed(req, res) {
  const file = req.query.file;
  if (!files.has(file)) return res.status(404).end();
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    return res.status(405).end();
  }

  // Browser cookies, request headers and query strings stay on the owner origin.
  let upstream;
  try {
    upstream = await fetch(source + file, {
      method: req.method,
      signal: AbortSignal.timeout(6000),
      redirect: "error",
    });
    if (!upstream.ok || !/^(application\/(?:json|octet-stream)|text\/plain)\b/i.test(upstream.headers.get("content-type") || "")) {
      throw new Error("Public feed unavailable");
    }
  } catch {
    res.setHeader("Cache-Control", "no-store");
    return res.redirect(307, "/feed-backup/" + file);
  }

  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Vercel-CDN-Cache-Control", "max-age=60");
  res.setHeader("X-Seabornia-Feed", "collector");
  if (req.method === "HEAD") return res.end();
  await pipeline(Readable.fromWeb(upstream.body), res);
};
