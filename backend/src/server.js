import "dotenv/config";
import { randomUUID } from "node:crypto";
import cors from "cors";
import express from "express";
import { getFirestoreDb } from "./firebase.js";

const app = express();
const port = Number(process.env.PORT) || 10000;
const isProduction = process.env.NODE_ENV === "production";
const host = process.env.HOST || (isProduction ? "0.0.0.0" : "127.0.0.1");
const allowedOrigins = (process.env.FRONTEND_ORIGINS ?? "http://localhost:5173,http://127.0.0.1:5173")
  .split(",")
  .map(origin => origin.trim())
  .filter(Boolean);

app.disable("x-powered-by");
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }

    callback(new Error("This origin is not allowed."));
  },
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type"],
}));
app.use(express.json({ limit: "1mb" }));

function requireLocalAdmin(request, response, next) {
  const origin = request.get("origin");
  const hostname = request.hostname;
  const remoteAddress = request.socket.remoteAddress;
  const isLoopbackAddress = ["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(remoteAddress);
  const isLocalHost = ["localhost", "127.0.0.1"].includes(hostname);

  if (isProduction || !isLoopbackAddress || !isLocalHost || !allowedOrigins.includes(origin)) {
    response.status(403).json({ error: "Admin writes are only available from the local development site." });
    return;
  }

  next();
}

function validateProjectInput(body) {
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const badge = typeof body.badge === "string" ? body.badge.trim() : "";
  const tags = Array.isArray(body.tags)
    ? [...new Set(body.tags.filter(tag => typeof tag === "string").map(tag => tag.trim()).filter(Boolean))]
    : [];

  if (!title || title.length > 100) return { error: "Project title is required and must be 100 characters or fewer." };
  if (description.length > 3000) return { error: "Project description must be 3000 characters or fewer." };
  if (badge.length > 40) return { error: "Project badge must be 40 characters or fewer." };
  if (tags.length > 20 || tags.some(tag => tag.length > 40)) return { error: "Use at most 20 technology tags, each 40 characters or fewer." };

  const data = { title, description, badge, tags };
  for (const field of ["liveUrl", "githubUrl"]) {
    const value = typeof body[field] === "string" ? body[field].trim() : "";
    if (!value) continue;

    try {
      const url = new URL(value);
      if (url.protocol !== "https:") throw new Error("invalid protocol");
    } catch {
      return { error: `${field} must be a valid HTTPS URL.` };
    }

    data[field] = value;
  }

  return { data };
}

function slugifyProjectTitle(title) {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
    || `project-${randomUUID().slice(0, 8)}`;
}

app.get("/health", (_request, response) => {
  response.json({
    status: "ok",
    service: "portfolio-api",
    firebaseConfigured: Boolean(process.env.GOOGLE_APPLICATION_CREDENTIALS),
  });
});

app.get("/api/content/home", async (_request, response, next) => {
  try {
    const database = await getFirestoreDb();
    const snapshot = await database.collection("siteContent").doc("home").get();

    if (!snapshot.exists) {
      response.status(404).json({ error: "Home page content has not been migrated yet." });
      return;
    }

    response.set("Cache-Control", "no-store");
    response.json({ id: snapshot.id, ...snapshot.data() });
  } catch (error) {
    next(error);
  }
});

app.get("/api/content/projects", async (_request, response, next) => {
  try {
    const database = await getFirestoreDb();
    const [pageSnapshot, projectsSnapshot] = await Promise.all([
      database.collection("siteContent").doc("projects").get(),
      database.collection("projects").orderBy("order", "asc").get(),
    ]);

    if (!pageSnapshot.exists) {
      response.status(404).json({ error: "Projects page content has not been migrated yet." });
      return;
    }

    response.set("Cache-Control", "no-store");
    response.json({
      page: { id: pageSnapshot.id, ...pageSnapshot.data() },
      projects: projectsSnapshot.docs.map(document => ({ id: document.id, ...document.data() })),
    });
  } catch (error) {
    next(error);
  }
});

app.get("/api/content/experience", async (_request, response, next) => {
  try {
    const database = await getFirestoreDb();
    const snapshot = await database.collection("siteContent").doc("experience").get();

    if (!snapshot.exists) {
      response.status(404).json({ error: "Experience page content has not been migrated yet." });
      return;
    }

    response.set("Cache-Control", "no-store");
    response.json({ id: snapshot.id, ...snapshot.data() });
  } catch (error) {
    next(error);
  }
});

app.post("/api/admin/projects", requireLocalAdmin, async (request, response, next) => {
  try {
    const validation = validateProjectInput(request.body);
    if (validation.error) {
      response.status(400).json({ error: validation.error });
      return;
    }

    const database = await getFirestoreDb();
    const projects = database.collection("projects");
    const lastProject = await projects.orderBy("order", "desc").limit(1).get();
    const order = lastProject.empty ? 0 : (lastProject.docs[0].data().order ?? -1) + 1;
    const baseId = slugifyProjectTitle(validation.data.title);
    let id = baseId;
    let suffix = 2;

    while ((await projects.doc(id).get()).exists) {
      id = `${baseId}-${suffix}`;
      suffix += 1;
    }

    const now = new Date().toISOString();
    const project = {
      ...validation.data,
      order,
      media: [],
      createdAt: now,
      updatedAt: now,
    };

    await projects.doc(id).create(project);
    response.status(201).json({ id, ...project });
  } catch (error) {
    next(error);
  }
});

app.put("/api/admin/projects/:id", requireLocalAdmin, async (request, response, next) => {
  try {
    const validation = validateProjectInput(request.body);
    if (validation.error) {
      response.status(400).json({ error: validation.error });
      return;
    }

    const database = await getFirestoreDb();
    const reference = database.collection("projects").doc(request.params.id);
    const existing = await reference.get();

    if (!existing.exists) {
      response.status(404).json({ error: "Project not found." });
      return;
    }

    const updatedAt = new Date().toISOString();
    await reference.update({ ...validation.data, updatedAt });
    response.json({ id: existing.id, ...existing.data(), ...validation.data, updatedAt });
  } catch (error) {
    next(error);
  }
});

app.delete("/api/admin/projects/:id", requireLocalAdmin, async (request, response, next) => {
  try {
    const database = await getFirestoreDb();
    const reference = database.collection("projects").doc(request.params.id);
    const existing = await reference.get();

    if (!existing.exists) {
      response.status(404).json({ error: "Project not found." });
      return;
    }

    await reference.delete();
    response.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.use((error, _request, response, _next) => {
  console.error(error.message);

  if (error.message === "This origin is not allowed.") {
    response.status(403).json({ error: error.message });
    return;
  }

  response.status(503).json({ error: "The portfolio content service is temporarily unavailable." });
});

app.listen(port, host, () => {
  console.log(`Portfolio API listening on http://${host}:${port}`);
});