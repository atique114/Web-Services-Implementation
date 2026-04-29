const fs = require("fs/promises");
const path = require("path");
const { sendFile } = require("./http");

const publicDirectory = path.join(__dirname, "..", "public");

async function serveStatic(req, res, url) {
  const requestedPath = url.pathname === "/" ? "/index.html" : url.pathname;
  const normalized = path.normalize(path.join(publicDirectory, requestedPath));

  if (!normalized.startsWith(publicDirectory)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  try {
    const stats = await fs.stat(normalized);

    if (stats.isDirectory()) {
      await sendFile(res, path.join(normalized, "index.html"));
      return;
    }

    await sendFile(res, normalized);
  } catch {
    await sendFile(res, path.join(publicDirectory, "index.html"));
  }
}

module.exports = {
  serveStatic
};
