const http = require("http");
const { URL } = require("url");
const { handleApiRequest } = require("./src/api");
const { serveStatic } = require("./src/static");
const { applySecurityHeaders, sendJson } = require("./src/http");

const port = Number(process.env.PORT || 3000);

const server = http.createServer(async (req, res) => {
  applySecurityHeaders(res);

  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization"
    });
    res.end();
    return;
  }

  const url = new URL(req.url, `http://${req.headers.host}`);

  try {
    if (url.pathname.startsWith("/api/")) {
      await handleApiRequest(req, res, url);
      return;
    }

    await serveStatic(req, res, url);
  } catch (error) {
    console.error("Unhandled server error:", error);
    sendJson(res, 500, {
      error: "Internal server error"
    });
  }
});

server.listen(port, () => {
  console.log(`Secure Service Hub is running on http://localhost:${port}`);
});
