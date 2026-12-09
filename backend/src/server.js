import "dotenv/config";
import cors from "cors";
import express from "express";
import { getFirestoreDb } from "./firebase.js";

const app = express();
const port = Number(process.env.PORT) || 10000;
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
  methods: ["GET"],
  allowedHeaders: ["Content-Type"],
}));
app.use(express.json({ limit: "1mb" }));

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

    response.set("Cache-Control", "public, max-age=60");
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

    response.set("Cache-Control", "public, max-age=60");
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

    response.set("Cache-Control", "public, max-age=60");
    response.json({ id: snapshot.id, ...snapshot.data() });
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

app.listen(port, () => {
  console.log(`Portfolio API listening on port ${port}`);
});