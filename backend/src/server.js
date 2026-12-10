import "dotenv/config";
import { createHash, createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import cors from "cors";
import express from "express";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import { FieldValue } from "firebase-admin/firestore";
import { getFirestoreDb } from "./firebase.js";

const app = express();
const port = Number(process.env.PORT) || 10000;
const isProduction = process.env.NODE_ENV === "production";
const host = process.env.HOST || (isProduction ? "0.0.0.0" : "127.0.0.1");
const cloudinaryConfigured = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME
  && process.env.CLOUDINARY_API_KEY
  && process.env.CLOUDINARY_API_SECRET,
);
const adminEmail = (process.env.DEFAULT_EMAIL ?? "").trim().toLowerCase();
const adminPassword = process.env.DEFAULT_PASSWORD ?? "";
const adminSessionSecret = process.env.ADMIN_SESSION_SECRET ?? "";
const adminAuthConfigured = Boolean(adminEmail && adminPassword && adminSessionSecret.length >= 32);
const adminCookieName = "portfolio_admin_session";
const adminSessionDurationSeconds = 8 * 60 * 60;
const loginAttempts = new Map();
const loginWindowMilliseconds = 15 * 60 * 1000;
const maxLoginAttempts = 5;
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
  credentials: true,
}));
app.use(express.json({ limit: "1mb" }));

if (cloudinaryConfigured) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

const projectImageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024, files: 1 },
  fileFilter(_request, file, callback) {
    const supportedTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
    if (!supportedTypes.has(file.mimetype)) {
      callback(new Error("Choose a JPEG, PNG, WebP, or GIF image."));
      return;
    }
    callback(null, true);
  },
});

function parseProjectImage(request, response, next) {
  projectImageUpload.single("image")(request, response, error => {
    if (!error) {
      next();
      return;
    }

    const status = error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    response.status(status).json({
      error: status === 413 ? "Image must be 8 MB or smaller." : error.message,
    });
  });
}

function uploadImageToCloudinary(file, assetKey, folder = "portfolio/projects") {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream({
      folder,
      public_id: `${assetKey}-${randomUUID()}`,
      resource_type: "image",
      overwrite: false,
      transformation: [{ width: 1800, height: 1200, crop: "limit", quality: "auto", fetch_format: "auto" }],
    }, (error, result) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(result);
    });

    uploadStream.end(file.buffer);
  });
}

function requestHasAllowedOrigin(request) {
  const origin = request.get("origin");
  return Boolean(origin && allowedOrigins.includes(origin));
}

function getAdminSessionToken(request) {
  const cookieHeader = request.get("cookie") ?? "";
  const cookie = cookieHeader.split(";").map(part => part.trim()).find(part => part.startsWith(`${adminCookieName}=`));
  return cookie?.slice(adminCookieName.length + 1) ?? "";
}

function verifyAdminSession(request) {
  if (!adminAuthConfigured) return false;

  const [payload, signature, extra] = getAdminSessionToken(request).split(".");
  if (!payload || !signature || extra) return false;

  const expectedSignature = createHmac("sha256", adminSessionSecret).update(payload).digest();
  let actualSignature;
  try {
    actualSignature = Buffer.from(signature, "base64url");
  } catch {
    return false;
  }
  if (actualSignature.length !== expectedSignature.length || !timingSafeEqual(actualSignature, expectedSignature)) return false;

  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return session.email === adminEmail && session.expiresAt > Date.now();
  } catch {
    return false;
  }
}

function createAdminSessionToken() {
  const payload = Buffer.from(JSON.stringify({
    email: adminEmail,
    expiresAt: Date.now() + adminSessionDurationSeconds * 1000,
  })).toString("base64url");
  const signature = createHmac("sha256", adminSessionSecret).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

function setAdminSessionCookie(response, token) {
  const secure = isProduction ? "; Secure; SameSite=None" : "; SameSite=Lax";
  response.setHeader("Set-Cookie", `${adminCookieName}=${token}; HttpOnly; Path=/; Max-Age=${adminSessionDurationSeconds}${secure}`);
}

function clearAdminSessionCookie(response) {
  const secure = isProduction ? "; Secure; SameSite=None" : "; SameSite=Lax";
  response.setHeader("Set-Cookie", `${adminCookieName}=; HttpOnly; Path=/; Max-Age=0${secure}`);
}

function requireLocalAdmin(request, response, next) {
  const originAllowed = requestHasAllowedOrigin(request);
  const hostname = request.hostname;
  const remoteAddress = request.socket.remoteAddress;
  const isLoopbackAddress = ["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(remoteAddress);
  const isLocalHost = ["localhost", "127.0.0.1"].includes(hostname);

  if (!originAllowed || (!isProduction && (!isLoopbackAddress || !isLocalHost))) {
    response.status(403).json({ error: "Admin requests must come from the configured frontend origin." });
    return;
  }

  if (!adminAuthConfigured) {
    response.status(503).json({ error: "Admin authentication is not configured on the backend." });
    return;
  }

  if (!verifyAdminSession(request)) {
    response.status(401).json({ error: "Sign in to manage portfolio content." });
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

function validateExperienceInput(body) {
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const strengths = typeof body.strengths === "string" ? body.strengths.trim() : "";
  const entries = Array.isArray(body.entries) ? body.entries : null;
  const education = body.education;
  const skillGroups = Array.isArray(body.skillGroups) ? body.skillGroups : null;
  const callToAction = body.callToAction;

  if (!title || title.length > 120) return { error: "Experience heading is required and must be 120 characters or fewer." };
  if (!description || description.length > 2000) return { error: "Experience introduction is required and must be 2000 characters or fewer." };
  if (!entries || entries.length > 40) return { error: "Provide at most 40 experience entries." };
  if (!education || typeof education !== "object") return { error: "Education details are required." };
  if (!skillGroups || skillGroups.length > 30) return { error: "Provide at most 30 skill groups." };
  if (strengths.length > 2000) return { error: "Key strengths must be 2000 characters or fewer." };
  if (!callToAction || typeof callToAction !== "object") return { error: "Call-to-action details are required." };

  const normalizedEntries = [];
  for (const entry of entries) {
    const roleTitle = typeof entry.title === "string" ? entry.title.trim() : "";
    const company = typeof entry.company === "string" ? entry.company.trim() : "";
    const period = typeof entry.period === "string" ? entry.period.trim() : "";
    const icon = typeof entry.icon === "string" ? entry.icon.trim() : "work";
    const bullets = Array.isArray(entry.bullets) ? entry.bullets : [];
    if (!roleTitle || roleTitle.length > 120 || !company || company.length > 120) {
      return { error: "Every experience entry needs a title and company, each 120 characters or fewer." };
    }
    if (period.length > 80 || icon.length > 40 || bullets.length > 20) {
      return { error: "Experience period, icon, or bullet count exceeds the allowed limit." };
    }
    if (bullets.some(bullet => typeof bullet !== "string" || bullet.trim().length > 500)) {
      return { error: "Each experience bullet must be text of 500 characters or fewer." };
    }
    normalizedEntries.push({
      title: roleTitle,
      company,
      period,
      icon,
      active: Boolean(entry.active),
      bullets: bullets.map(bullet => bullet.trim()).filter(Boolean),
    });
  }

  const institution = typeof education.institution === "string" ? education.institution.trim() : "";
  const qualification = typeof education.qualification === "string" ? education.qualification.trim() : "";
  const educationPeriod = typeof education.period === "string" ? education.period.trim() : "";
  if (!institution || institution.length > 180 || !qualification || qualification.length > 120 || educationPeriod.length > 80) {
    return { error: "Provide a valid institution, qualification, and education period." };
  }

  const normalizedSkillGroups = [];
  for (const group of skillGroups) {
    const label = typeof group.label === "string" ? group.label.trim() : "";
    const icon = typeof group.icon === "string" ? group.icon.trim() : "code";
    const skills = Array.isArray(group.skills) ? group.skills : [];
    if (!label || label.length > 80 || icon.length > 40 || skills.length > 40) {
      return { error: "Each skill group needs a label and can contain at most 40 skills." };
    }
    if (skills.some(skill => typeof skill !== "string" || skill.trim().length > 80)) {
      return { error: "Each skill must be text of 80 characters or fewer." };
    }
    normalizedSkillGroups.push({ label, icon, skills: skills.map(skill => skill.trim()).filter(Boolean) });
  }

  const ctaTitle = typeof callToAction.title === "string" ? callToAction.title.trim() : "";
  const ctaDescription = typeof callToAction.description === "string" ? callToAction.description.trim() : "";
  const ctaLabel = typeof callToAction.label === "string" ? callToAction.label.trim() : "";
  const ctaHref = typeof callToAction.href === "string" ? callToAction.href.trim() : "";
  if (!ctaTitle || ctaTitle.length > 160 || !ctaDescription || ctaDescription.length > 500 || !ctaLabel || ctaLabel.length > 80) {
    return { error: "Provide valid call-to-action title, description, and button label." };
  }
  if (ctaHref && !ctaHref.startsWith("/") && !/^https:\/\//i.test(ctaHref)) {
    return { error: "Call-to-action link must be a relative path or HTTPS URL." };
  }

  return {
    data: {
      title,
      description,
      entries: normalizedEntries,
      education: { institution, qualification, period: educationPeriod },
      skillGroups: normalizedSkillGroups,
      strengths,
      callToAction: { title: ctaTitle, description: ctaDescription, label: ctaLabel, href: ctaHref || "/project" },
    },
  };
}

function validateHomeInput(body, existingContent) {
  const sections = Array.isArray(body.sections) ? body.sections : [];
  const hero = sections.find(section => section.id === "hero");
  const technicalStack = sections.find(section => section.id === "technical-stack");
  const expertise = sections.find(section => section.id === "expertise");
  const footer = body.footer;

  if (!hero || !technicalStack || !expertise || !footer) {
    return { error: "Home page requires hero, technical stack, expertise, and footer sections." };
  }

  const availability = typeof hero.availability === "string" ? hero.availability.trim() : "";
  const description = typeof hero.description === "string" ? hero.description.trim() : "";
  const status = typeof hero.status === "string" ? hero.status.trim() : "";
  const headline = Array.isArray(hero.headline) ? hero.headline.map(line => typeof line === "string" ? line.trim() : "") : [];
  if (!availability || availability.length > 120 || !description || description.length > 2000 || !status || status.length > 80) {
    return { error: "Provide valid Home hero availability, description, and status text." };
  }
  if (headline.length < 1 || headline.length > 5 || headline.some(line => !line || line.length > 120)) {
    return { error: "The Home headline needs 1 to 5 non-empty lines of 120 characters or fewer." };
  }

  const actions = Array.isArray(hero.actions) ? hero.actions : [];
  if (actions.length !== 2) return { error: "The Home hero must have its work and CV actions." };
  for (const action of actions) {
    if (typeof action.label !== "string" || !action.label.trim() || action.label.length > 80) {
      return { error: "Each Home hero action needs a label of 80 characters or fewer." };
    }
    const target = action.href ?? action.asset;
    if (typeof target !== "string" || (!target.startsWith("/") && !/^https:\/\//i.test(target) && !/^[\w .-]+\.pdf$/i.test(target))) {
      return { error: "Home hero actions must use a relative path, HTTPS URL, or PDF filename." };
    }
  }

  const stackTitle = typeof technicalStack.title === "string" ? technicalStack.title.trim() : "";
  const stackItems = Array.isArray(technicalStack.items) ? technicalStack.items : [];
  if (!stackTitle || stackTitle.length > 100 || stackItems.length > 40) {
    return { error: "Provide a stack heading and at most 40 stack items." };
  }
  if (stackItems.some(item => typeof item.label !== "string" || !item.label.trim() || item.label.length > 80 || typeof item.icon !== "string" || item.icon.length > 40)) {
    return { error: "Each stack item needs a label of 80 characters or fewer and an icon name." };
  }

  const cards = Array.isArray(expertise.cards) ? expertise.cards : [];
  if (cards.length > 12) return { error: "Provide at most 12 expertise cards." };
  if (cards.some(card => typeof card.title !== "string" || !card.title.trim() || card.title.length > 120 || typeof card.description !== "string" || card.description.length > 600 || typeof card.icon !== "string" || card.icon.length > 40)) {
    return { error: "Each expertise card needs a title, description under 600 characters, and icon name." };
  }

  const copyright = typeof footer.copyright === "string" ? footer.copyright.trim() : "";
  const links = Array.isArray(footer.links) ? footer.links : [];
  if (copyright.length > 160 || links.length > 10) return { error: "Footer copyright or link count exceeds the allowed limit." };
  if (links.some(link => typeof link.label !== "string" || !link.label.trim() || link.label.length > 80 || typeof link.href !== "string" || !/^(https:\/\/|mailto:|\/)/i.test(link.href))) {
    return { error: "Footer links need a label and an HTTPS, mailto, or relative URL." };
  }

  const existingHero = existingContent.sections?.find(section => section.id === "hero") ?? {};
  const profileImage = hero.profileImage ?? existingHero.profileImage ?? null;

  return {
    data: {
      sections: [
        { id: "hero", availability, headline, description, profileImage, status, actions: actions.map(action => ({ ...action, label: action.label.trim() })) },
        { id: "technical-stack", title: stackTitle, items: stackItems.map(item => ({ icon: item.icon.trim(), label: item.label.trim() })) },
        { id: "expertise", cards: cards.map(card => ({ icon: card.icon.trim(), title: card.title.trim(), description: card.description.trim() })) },
      ],
      footer: { copyright, links: links.map(link => ({ label: link.label.trim(), href: link.href.trim() })) },
    },
  };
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
    cloudinaryConfigured,
  });
});

app.get("/api/auth/session", (request, response) => {
  response.set("Cache-Control", "no-store");
  response.json({ configured: adminAuthConfigured, authenticated: verifyAdminSession(request) });
});

app.post("/api/auth/login", (request, response) => {
  if (!requestHasAllowedOrigin(request)) {
    response.status(403).json({ error: "Login must come from the configured frontend origin." });
    return;
  }

  if (!adminAuthConfigured) {
    response.status(503).json({ error: "Set DEFAULT_EMAIL, DEFAULT_PASSWORD, and an ADMIN_SESSION_SECRET of at least 32 characters in the backend environment." });
    return;
  }

  const now = Date.now();
  const attemptKey = request.socket.remoteAddress ?? "unknown";
  const previousAttempts = loginAttempts.get(attemptKey);
  const attempt = previousAttempts && previousAttempts.resetAt > now
    ? previousAttempts
    : { count: 0, resetAt: now + loginWindowMilliseconds };

  if (attempt.count >= maxLoginAttempts) {
    response.set("Retry-After", String(Math.ceil((attempt.resetAt - now) / 1000)));
    response.status(429).json({ error: "Too many sign-in attempts. Try again later." });
    return;
  }

  const submittedEmail = typeof request.body?.email === "string" ? request.body.email.trim().toLowerCase() : "";
  const submittedPassword = typeof request.body?.password === "string" ? request.body.password : "";
  const configuredPasswordHash = createHash("sha256").update(adminPassword).digest();
  const submittedPasswordHash = createHash("sha256").update(submittedPassword).digest();
  const passwordMatches = timingSafeEqual(configuredPasswordHash, submittedPasswordHash);

  if (submittedEmail !== adminEmail || !passwordMatches) {
    attempt.count += 1;
    loginAttempts.set(attemptKey, attempt);
    response.status(401).json({ error: "Email or password is incorrect." });
    return;
  }

  loginAttempts.delete(attemptKey);
  setAdminSessionCookie(response, createAdminSessionToken());
  response.set("Cache-Control", "no-store");
  response.json({ authenticated: true, email: adminEmail });
});

app.post("/api/auth/logout", (request, response) => {
  if (!requestHasAllowedOrigin(request)) {
    response.status(403).json({ error: "Logout must come from the configured frontend origin." });
    return;
  }

  clearAdminSessionCookie(response);
  response.status(204).end();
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

app.put("/api/admin/content/home", requireLocalAdmin, async (request, response, next) => {
  try {
    const database = await getFirestoreDb();
    const reference = database.collection("siteContent").doc("home");
    const existing = await reference.get();

    if (!existing.exists) {
      response.status(404).json({ error: "Home page content has not been migrated yet." });
      return;
    }

    const validation = validateHomeInput(request.body, existing.data());
    if (validation.error) {
      response.status(400).json({ error: validation.error });
      return;
    }

    const updatedAt = new Date().toISOString();
    await reference.update({ ...validation.data, updatedAt });
    response.json({ id: existing.id, ...existing.data(), ...validation.data, updatedAt });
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

app.put("/api/admin/content/experience", requireLocalAdmin, async (request, response, next) => {
  try {
    const validation = validateExperienceInput(request.body);
    if (validation.error) {
      response.status(400).json({ error: validation.error });
      return;
    }

    const database = await getFirestoreDb();
    const reference = database.collection("siteContent").doc("experience");
    const existing = await reference.get();
    if (!existing.exists) {
      response.status(404).json({ error: "Experience content has not been migrated yet." });
      return;
    }

    const updatedAt = new Date().toISOString();
    await reference.update({ ...validation.data, updatedAt });
    response.json({ id: existing.id, ...existing.data(), ...validation.data, updatedAt });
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

    const cloudinaryPublicIds = (existing.data().media ?? [])
      .filter(media => media.type === "cloudinary" && typeof media.publicId === "string")
      .map(media => media.publicId);

    if (cloudinaryPublicIds.length > 0 && !cloudinaryConfigured) {
      response.status(503).json({ error: "Cloudinary must be configured to delete this project's uploaded images." });
      return;
    }

    await reference.delete();

    if (cloudinaryPublicIds.length > 0) {
      try {
        await cloudinary.api.delete_resources(cloudinaryPublicIds, { resource_type: "image" });
      } catch {
        console.error("Project was deleted, but Cloudinary image cleanup failed.");
      }
    }

    response.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.post("/api/admin/projects/:id/images", requireLocalAdmin, parseProjectImage, async (request, response, next) => {
  if (!cloudinaryConfigured) {
    response.status(503).json({ error: "Cloudinary is not configured on the backend." });
    return;
  }

  if (!request.file) {
    response.status(400).json({ error: "Select an image to upload." });
    return;
  }

  let uploadedAsset;

  try {
    const database = await getFirestoreDb();
    const projectReference = database.collection("projects").doc(request.params.id);
    const projectSnapshot = await projectReference.get();

    if (!projectSnapshot.exists) {
      response.status(404).json({ error: "Project not found." });
      return;
    }

    uploadedAsset = await uploadImageToCloudinary(request.file, projectSnapshot.id);
    const media = {
      type: "cloudinary",
      url: uploadedAsset.secure_url,
      publicId: uploadedAsset.public_id,
      format: uploadedAsset.format,
      width: uploadedAsset.width,
      height: uploadedAsset.height,
      uploadedAt: new Date().toISOString(),
    };

    await projectReference.update({
      media: FieldValue.arrayUnion(media),
      updatedAt: new Date().toISOString(),
    });

    response.status(201).json({ media });
  } catch (error) {
    if (uploadedAsset?.public_id) {
      try {
        await cloudinary.uploader.destroy(uploadedAsset.public_id, { resource_type: "image" });
      } catch {
        console.error("Could not clean up an unreferenced Cloudinary upload.");
      }
    }

    if (error.http_code) {
      console.error(`Cloudinary upload rejected with HTTP ${error.http_code}.`);
      response.status(502).json({
        error: "Cloudinary rejected the upload. Check CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in the backend environment.",
      });
      return;
    }

    console.error("Project image upload or Firestore update failed.");
    next(error);
  }
});

app.post("/api/admin/content/home/profile-image", requireLocalAdmin, parseProjectImage, async (request, response, next) => {
  if (!cloudinaryConfigured) {
    response.status(503).json({ error: "Cloudinary is not configured on the backend." });
    return;
  }

  if (!request.file) {
    response.status(400).json({ error: "Select a profile image to upload." });
    return;
  }

  let uploadedAsset;

  try {
    const database = await getFirestoreDb();
    const reference = database.collection("siteContent").doc("home");
    const snapshot = await reference.get();
    if (!snapshot.exists) {
      response.status(404).json({ error: "Home page content has not been migrated yet." });
      return;
    }

    const content = snapshot.data();
    const existingHero = content.sections?.find(section => section.id === "hero");
    if (!existingHero) {
      response.status(400).json({ error: "The Home page hero section is missing." });
      return;
    }

    uploadedAsset = await uploadImageToCloudinary(request.file, "profile", "portfolio/profile");
    const profileImage = {
      type: "cloudinary",
      url: uploadedAsset.secure_url,
      publicId: uploadedAsset.public_id,
      format: uploadedAsset.format,
      width: uploadedAsset.width,
      height: uploadedAsset.height,
      uploadedAt: new Date().toISOString(),
    };
    const sections = content.sections.map(section => section.id === "hero"
      ? { ...section, profileImage }
      : section);

    await reference.update({ sections, updatedAt: new Date().toISOString() });

    if (existingHero.profileImage?.type === "cloudinary" && existingHero.profileImage.publicId) {
      try {
        await cloudinary.uploader.destroy(existingHero.profileImage.publicId, { resource_type: "image" });
      } catch {
        console.error("Profile image was updated, but the previous Cloudinary image cleanup failed.");
      }
    }

    response.status(201).json({ profileImage });
  } catch (error) {
    if (uploadedAsset?.public_id) {
      try {
        await cloudinary.uploader.destroy(uploadedAsset.public_id, { resource_type: "image" });
      } catch {
        console.error("Could not clean up an unreferenced profile image upload.");
      }
    }

    if (error.http_code) {
      console.error(`Cloudinary profile upload rejected with HTTP ${error.http_code}.`);
      response.status(502).json({
        error: "Cloudinary rejected the profile image. Check the backend Cloudinary configuration.",
      });
      return;
    }

    console.error("Profile image upload or Firestore update failed.");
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
  console.log(`Portfolio API listening on https://${host}:${port}`);
});