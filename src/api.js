const crypto = require("crypto");
const { readStore, writeStore } = require("./data");
const { fetchDemoPosts, fetchSecurityNews } = require("./external-service");
const { readJsonBody, sendJson } = require("./http");
const { rateLimit } = require("./rate-limit");
const {
  createToken,
  getBearerToken,
  hashPassword,
  verifyPassword,
  verifyToken
} = require("./security");

function validateCredentials(body) {
  const username = String(body.username || "").trim();
  const password = String(body.password || "");

  if (username.length < 3 || username.length > 20) {
    return "Username must be 3-20 characters long.";
  }

  if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    return "Username can contain only letters, numbers, and underscores.";
  }

  if (password.length < 8) {
    return "Password must be at least 8 characters long.";
  }

  return null;
}

function sanitizeReport(body) {
  const title = String(body.title || "").trim();
  const note = String(body.note || "").trim();
  const severity = String(body.severity || "medium").trim().toLowerCase();

  if (!title || title.length > 80) {
    return { error: "Title is required and must be under 80 characters." };
  }

  if (!note || note.length > 280) {
    return { error: "Note is required and must be under 280 characters." };
  }

  if (!["low", "medium", "high"].includes(severity)) {
    return { error: "Severity must be low, medium, or high." };
  }

  return {
    value: { title, note, severity }
  };
}

async function requireAuth(req, res) {
  const token = getBearerToken(req);
  const payload = verifyToken(token);

  if (!payload) {
    sendJson(res, 401, {
      error: "Authentication required"
    });
    return null;
  }

  return payload;
}

async function handleApiRequest(req, res, url) {
  const limiter = rateLimit(req);

  res.setHeader("X-RateLimit-Remaining", String(limiter.remaining));
  res.setHeader("X-RateLimit-Reset", String(limiter.resetAt));

  if (!limiter.allowed) {
    sendJson(res, 429, {
      error: "Too many requests. Please slow down."
    });
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/health") {
    sendJson(res, 200, {
      status: "ok",
      service: "Secure Service Hub API",
      externalIntegration: "dummyjson.com/test",
      timestamp: new Date().toISOString()
    });
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/products") {
    try {
      const externalResponse = await fetchDemoPosts();
      sendJson(res, 200, {
        source: "DummyJSON Test API",
        webServiceUrl: "https://dummyjson.com/test",
        restApiRoute: "/api/products",
        result: externalResponse
      });
    } catch (error) {
      sendJson(res, 502, {
        error: "Unable to fetch data from the external web service right now.",
        details: error.message
      });
    }
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/auth/register") {
    const body = await readJsonBody(req);
    const error = validateCredentials(body);

    if (error) {
      sendJson(res, 400, { error });
      return;
    }

    const store = await readStore();
    const username = body.username.trim();
    const exists = store.users.some((user) => user.username.toLowerCase() === username.toLowerCase());

    if (exists) {
      sendJson(res, 409, {
        error: "Username is already registered"
      });
      return;
    }

    const user = {
      id: crypto.randomUUID(),
      username,
      passwordHash: hashPassword(body.password),
      createdAt: new Date().toISOString()
    };

    store.users.push(user);
    await writeStore(store);

    sendJson(res, 201, {
      message: "User registered successfully"
    });
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/auth/login") {
    const body = await readJsonBody(req);
    const store = await readStore();
    const username = String(body.username || "").trim();
    const user = store.users.find((entry) => entry.username.toLowerCase() === username.toLowerCase());

    if (!user || !verifyPassword(String(body.password || ""), user.passwordHash)) {
      sendJson(res, 401, {
        error: "Invalid username or password"
      });
      return;
    }

    sendJson(res, 200, {
      token: createToken(user),
      user: {
        id: user.id,
        username: user.username
      }
    });
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/profile") {
    const auth = await requireAuth(req, res);
    if (!auth) return;

    sendJson(res, 200, {
      profile: {
        id: auth.sub,
        username: auth.username
      }
    });
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/integrations/security-feed") {
    const auth = await requireAuth(req, res);
    if (!auth) return;

    try {
      const articles = await fetchSecurityNews();
      sendJson(res, 200, {
        requestedBy: auth.username,
        articles
      });
    } catch (error) {
      sendJson(res, 502, {
        error: "External service is unavailable right now.",
        details: error.message
      });
    }
    return;
  }

  if (url.pathname === "/api/reports") {
    const auth = await requireAuth(req, res);
    if (!auth) return;

    const store = await readStore();

    if (req.method === "GET") {
      const reports = store.reports.filter((report) => report.ownerId === auth.sub);
      sendJson(res, 200, { reports });
      return;
    }

    if (req.method === "POST") {
      const body = await readJsonBody(req);
      const sanitized = sanitizeReport(body);

      if (sanitized.error) {
        sendJson(res, 400, { error: sanitized.error });
        return;
      }

      const report = {
        id: crypto.randomUUID(),
        ownerId: auth.sub,
        ...sanitized.value,
        createdAt: new Date().toISOString()
      };

      store.reports.unshift(report);
      await writeStore(store);

      sendJson(res, 201, {
        message: "Report created",
        report
      });
      return;
    }
  }

  if (url.pathname.startsWith("/api/reports/")) {
    const auth = await requireAuth(req, res);
    if (!auth) return;

    const reportId = url.pathname.split("/").pop();
    const store = await readStore();
    const index = store.reports.findIndex((report) => report.id === reportId && report.ownerId === auth.sub);

    if (index === -1) {
      sendJson(res, 404, {
        error: "Report not found"
      });
      return;
    }

    if (req.method === "PUT") {
      const body = await readJsonBody(req);
      const sanitized = sanitizeReport(body);

      if (sanitized.error) {
        sendJson(res, 400, { error: sanitized.error });
        return;
      }

      store.reports[index] = {
        ...store.reports[index],
        ...sanitized.value,
        updatedAt: new Date().toISOString()
      };

      await writeStore(store);
      sendJson(res, 200, {
        message: "Report updated",
        report: store.reports[index]
      });
      return;
    }

    if (req.method === "DELETE") {
      const [removed] = store.reports.splice(index, 1);
      await writeStore(store);
      sendJson(res, 200, {
        message: "Report deleted",
        report: removed
      });
      return;
    }
  }

  sendJson(res, 404, {
    error: "Endpoint not found"
  });
}

module.exports = {
  handleApiRequest
};
