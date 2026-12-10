import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import wattchainImg1 from "../assets/p2p IoT.png";
import wattchainImg2 from "../assets/p2p website.png";
import amNexusCapitalImg from "../assets/AmNexusCapital.png";
import verydormImg from "../assets/verydorm.png";
import spamDetectorVideo from "../assets/sparm detector model.mp4";
import trexCollectionImg from "../assets/ecommerce site.jpg";
const PRIMARY = "#00b894";
const SECONDARY = "#00d4ff";
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_BASE_URL || "http://127.0.0.1:10000").replace(/\/+$/, "");

const NAV_LINKS = [
   {label: "Home",      to: "/"           },
  { label: "Projects",   to: "/project"   },
  { label: "Experience", to: "/experience" },
];
const PROJECTS = [
   {tags: ["Python","PostgreSQL","Next.js","Flask","FastAPI","IoT"], title: "WATTCHAIN",badge: "Production",
    desc: "IoT peer-to-peer green energy marketplace.",
    images: [wattchainImg1, wattchainImg2]},
    { tags: ["React.js","Node.js","Firebase"], title: "AM NEXUS CAPITAL",badge: "Live",
    desc: "Advisory platform for enterprises and investors.",
    image: amNexusCapitalImg, live: "https://amnexuscapital.com/"},
  { tags: ["React.js","Node.js","Firebase"], title: "VERYDORM",badge: "Live",
    desc: "Property management platform integrating security and trust.",
    image: verydormImg, live: "https://verydorm.com/" },
  { tags: ["Python","scikit-learn","MongoDB","Pandas","FastAPI"], title: "SPAM DETECTOR MODEL",badge: "Production",
    desc: "Machine-learning spam detection system.",
    image: spamDetectorVideo,
    mediaType: "video" },
    { tags: ["Python","Django"], title:"TREX COLLECTION", badge: "Production",
    desc: "E-commerce platform.",
    image: trexCollectionImg },
    { tags: ["Rust", "Axum", "APIs", "Compliance"], title: "ARGUST TRUST", badge: "Live",
      desc: "Digital verification network validating business registration, tax compliance, and operational footprints.",
      preview: "argust", live: "https://argusttrust.com/" },
    { tags: ["Portfolio Management", "Transactions", "Analytics"], title: "FINTRACK", badge: "Live",
      desc: "FinTrack is a portfolio and transaction tracker for analysts at a fictional investment operations team. Analysts can manage client portfolios, record buys and sells, and review holdings and indicative performance.",
      preview: "fintrack", live: "https://fin-track-eta-dusky.vercel.app/portfolios" },
];

const FILTERS = ["All Projects","React.js","Python","Node.js","PostgreSQL","MongoDB","Firebase","FastAPI","Django","scikit-learn","Flask","Next.js","IoT","Rust","Portfolio Management","Transactions","Analytics"];

const FRONTEND_ASSETS = {
  "p2p IoT.png": wattchainImg1,
  "p2p website.png": wattchainImg2,
  "AmNexusCapital.png": amNexusCapitalImg,
  "verydorm.png": verydormImg,
  "sparm detector model.mp4": spamDetectorVideo,
  "ecommerce site.jpg": trexCollectionImg,
};

const FALLBACK_PROJECT_PAGE = {
  title: "Featured Projects",
  description: "Projects that reflect my passion for backend engineering, structured problem-solving, and building systems that align with real business needs.",
  availability: "Available for new opportunities",
  filters: FILTERS,
  callToAction: "Want to see more technical explorations?",
  githubUrl: "https://github.com/isikagifton123456789",
};

function normalizeProjects(projectDocuments) {
  return projectDocuments.map(document => {
    const data = document.data ?? document;
    const media = Array.isArray(data.media) ? data.media : [];
    const mediaItems = media.flatMap(item => {
      if (item.type === "frontend-asset") {
        const source = FRONTEND_ASSETS[item.value];
        return source ? [{ type: item.mediaType === "video" ? "video" : "image", src: source }] : [];
      }

      if (item.type === "cloudinary" && typeof item.url === "string") {
        return [{ type: "image", src: item.url, publicId: item.publicId }];
      }

      return [];
    });
    const preview = mediaItems.length ? undefined : media.find(item => item.type === "preview")?.value;

    return {
      id: document.id,
      tags: data.tags ?? [],
      title: data.title,
      badge: data.badge,
      desc: data.description ?? "",
      mediaItems,
      preview,
      live: data.liveUrl,
      github: data.githubUrl,
    };
  });
}

function getProjectMedia(project) {
  if (Array.isArray(project.mediaItems)) return project.mediaItems;
  if (Array.isArray(project.images)) return project.images.map(src => ({ type: "image", src }));
  if (project.image) return [{ type: project.mediaType === "video" ? "video" : "image", src: project.image }];
  return [];
}

export default function Projects() {
  const [filter, setFilter] = useState("All Projects");
  const [theme, setTheme]   = useState("dark");
  const [imageIndices, setImageIndices] = useState({});
  const [projects, setProjects] = useState(PROJECTS);
  const [projectPage, setProjectPage] = useState(FALLBACK_PROJECT_PAGE);
  const navigate = useNavigate();

  useEffect(() => {
    const controller = new AbortController();

    fetch(`${API_BASE_URL}/api/content/projects`, { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error(`Projects content request failed (${response.status}).`);
        return response.json();
      })
      .then(content => {
        if (Array.isArray(content.projects)) setProjects(normalizeProjects(content.projects));
        if (content.page) {
          setProjectPage({
            ...FALLBACK_PROJECT_PAGE,
            ...content.page,
            filters: Array.isArray(content.page.filters) ? content.page.filters : FILTERS,
          });
        }
      })
      .catch(error => {
        if (error.name !== "AbortError") {
          console.warn("Using local Projects content because the API is unavailable.", error);
        }
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setImageIndices(prevIndices => {
        const newIndices = { ...prevIndices };
        projects.forEach(project => {
          const mediaItems = getProjectMedia(project);
          if (mediaItems.length > 1) {
            const currentIdx = newIndices[project.title] || 0;
            newIndices[project.title] = (currentIdx + 1) % mediaItems.length;
          }
        });
        return newIndices;
      });
    }, 5000);

    return () => clearInterval(interval);
  }, [projects]);

  const dark    = theme === "dark";
  const surface = dark ? "#131e2a" : "#ffffff";
  const border  = dark ? "rgba(148,163,184,0.3)" : "rgba(15,23,42,0.14)";
  const text    = dark ? "#eef2ff" : "#0f172a";
  const muted   = dark ? "#c2cfdd" : "#475569";
  const bgGradient = dark
    ? "linear-gradient(135deg, #090b12 0%, #0f1020 50%, #0a1128 100%)"
    : "linear-gradient(135deg, #eef4ff 0%, #f8fbff 50%, #eef2ff 100%)";

  const displayed = filter === "All Projects" ? projects : projects.filter(project => project.tags.includes(filter));
  const titleWords = projectPage.title.trim().split(/\s+/);
  const titleAccent = titleWords.pop();
  const titlePrefix = titleWords.join(" ");

  return (
    <div style={{ fontFamily: "Inter, sans-serif", background: bgGradient, color: text, minHeight: "100vh", width: "100%", position: "relative", overflow: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');
        @import url('https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap');
        .material-symbols-outlined { font-family:'Material Symbols Outlined'; font-weight:normal; font-style:normal; font-size:24px; line-height:1; display:inline-block; white-space:nowrap; -webkit-font-smoothing:antialiased; }
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html, body, #root { width: 100%; min-height: 100vh; }
        @keyframes ping { 75%,100%{transform:scale(2);opacity:0} }
        @keyframes fadeUp { from { opacity: 1; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes pulseGlow { 0%,100% { box-shadow: 0 0 0 0 rgba(18,194,255,0.2); } 50% { box-shadow: 0 0 0 10px rgba(18,194,255,0); } }
        @keyframes shimmer { 0% { transform: translateX(-130%); } 100% { transform: translateX(140%); } }
        .project-grid { background-image: radial-gradient(rgba(148,163,184,0.12) 1px, transparent 1px); background-size: 24px 24px; }
        .project-empty-media { width: 100%; height: 100%; display: grid; place-items: center; background: rgba(148,163,184,0.08); color: ${muted}; }
        .project-empty-media .material-symbols-outlined { font-size: 30px; opacity: 0.65; }
        .proj-card { transform: perspective(900px) rotateX(var(--tilt-y, 0deg)) rotateY(var(--tilt-x, 0deg)); transform-style: preserve-3d; transition: transform 0.28s ease, border-color 0.25s ease, box-shadow 0.25s ease; backdrop-filter: blur(10px); animation: fadeUp 0.42s ease both; will-change: transform; }
        .proj-card:hover { transform: perspective(900px) translateY(-5px) rotateX(var(--tilt-y, 0deg)) rotateY(var(--tilt-x, 0deg)); border-color: ${PRIMARY} !important; box-shadow: 0 18px 42px rgba(10, 14, 28, 0.3); }
        .proj-card:hover .card-title { color: ${PRIMARY}; }
        .proj-card .media { transition: transform 0.45s ease; }
        .proj-card:hover .media { transform: scale(1.06); }
        .filter-btn:hover { border-color: ${PRIMARY} !important; color: ${PRIMARY} !important; transform: translateY(-1px); }
        .footer-a { text-decoration: none; transition: color 0.18s; }
        .footer-a:hover { color: ${PRIMARY} !important; }
        .hero-chip { animation: pulseGlow 2.6s infinite; }
        .hero-title-accent { background: linear-gradient(120deg, ${PRIMARY}, ${SECONDARY}); -webkit-background-clip: text; background-clip: text; color: transparent; }
        .project-link { transition: transform 0.2s ease, box-shadow 0.2s ease; }
        .project-link:hover { transform: translateY(-2px); box-shadow: 0 9px 24px rgba(0,184,148,0.28); }
        .argust-preview { position: absolute; inset: 0; overflow: hidden; background: #070a12; }
        .argust-preview > img { width: 100%; height: 100%; object-fit: cover; filter: brightness(0.55); transition: transform 0.7s ease; }
        .proj-card:hover .argust-preview > img { transform: scale(1.06); }
        .argust-preview::after { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, rgba(6,8,16,0.94), rgba(6,8,16,0.46) 58%, rgba(6,8,16,0.08)); }
        .argust-header { position: absolute; z-index: 1; top: 9%; left: 7%; display: flex; align-items: center; gap: 7px; color: #eef2ff; font-size: 11px; font-weight: 700; }
        .argust-header img { width: 22px; height: 22px; border-radius: 6px; }
        .argust-copy { position: absolute; z-index: 1; left: 7%; top: 31%; width: 62%; color: #eef2ff; }
        .argust-copy small { color: #a78bfa; font-size: 8px; text-transform: uppercase; letter-spacing: 0.1em; }
        .argust-copy strong { display: block; margin-top: 8px; font-size: clamp(17px, 2.1vw, 29px); line-height: 1.05; }
        .argust-copy span { display: block; margin-top: 8px; color: #cbd5e1; font-size: 9px; line-height: 1.45; }
        .argust-cta { position: absolute; z-index: 1; left: 7%; bottom: 13%; padding: 7px 11px; border-radius: 5px; background: #6651dc; color: white; font-size: 9px; font-weight: 700; }
        .fintrack-preview { position: absolute; inset: 0; display: grid; grid-template-columns: 19% 81%; background: #0e1721; color: #e7edf5; font-family: Inter, sans-serif; font-size: 7px; }
        .fintrack-sidebar { padding: 11px 8px; background: #172530; border-right: 1px solid #2a3945; }
        .fintrack-brand { font-size: 10px; font-weight: 800; }
        .fintrack-brand small { display: block; color: #91a4b7; font-size: 5px; font-weight: 400; }
        .fintrack-nav { margin-top: 22px; padding: 7px 5px; border-radius: 4px; background: rgba(215,151,66,0.18); color: #f0c27b; }
        .fintrack-main { min-width: 0; }
        .fintrack-topbar { height: 34px; display: flex; align-items: center; justify-content: space-between; padding: 0 12px; border-bottom: 1px solid #25333e; font-weight: 700; }
        .fintrack-topbar small { color: #aebdcb; font-size: 6px; font-weight: 400; }
        .fintrack-content { padding: 16px 13px; }
        .fintrack-content > small { color: #adc0d3; }
        .fintrack-content h4 { margin: 4px 0 10px; font-size: 13px; }
        .fintrack-toolbar { height: 24px; margin-bottom: 13px; padding: 6px 8px; border: 1px solid #293945; border-radius: 5px; color: #91a4b7; }
        .fintrack-portfolio { width: 45%; min-width: 100px; padding: 10px; border: 1px solid #2a3945; border-radius: 7px; background: #172530; }
        .fintrack-portfolio small { color: #df9b48; }
        .fintrack-portfolio strong { display: block; margin-top: 6px; font-size: 10px; }
        .fintrack-portfolio hr { margin: 10px 0; border: 0; border-top: 1px solid #2a3945; }
        .fintrack-portfolio b { display: block; margin-top: 5px; font-size: 10px; }
        @media (prefers-reduced-motion: reduce) { .proj-card, .proj-card .media, .argust-preview > img { animation: none; transition: none; } }
        @media (max-width: 600px) { .argust-copy { width: 80%; } .fintrack-portfolio { width: 70%; } }
      `}</style>

      <Navbar
        logo={{ text:"GIFTON ISIKA MWANGE", icon: "terminal" }}
        links={NAV_LINKS}
        ctaLabel="Ready to collaborate"
        ctaIcon="handshake"
        theme={theme}
        onThemeToggle={() => setTheme(t => t === "dark" ? "light" : "dark")}
      />

      <main style={{ maxWidth: 1200, margin: "0 auto", padding: "56px 24px 80px", position: "relative", zIndex: 1 }}>

        {/* Header */}
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: 20, marginBottom: 44, background: surface, border: `1px solid ${border}`, borderRadius: 18, padding: "26px 24px" }}>
          <div style={{ maxWidth: 600 }}>
            <h1 style={{ fontSize: "clamp(28px,5vw,48px)", fontWeight: 900, letterSpacing: "-0.04em", marginBottom: 12 }}>{titlePrefix && `${titlePrefix} `}<span className="hero-title-accent">{titleAccent}</span></h1>
            <p style={{ fontSize: 16, color: muted, lineHeight: 1.72 }}>{projectPage.description}</p>
          </div>
          <div className="hero-chip" style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 600, color: muted, backgroundColor: dark ? "rgba(13,18,30,0.85)" : "rgba(255,255,255,0.85)", padding: "8px 16px", borderRadius: 9999, border: `1px solid ${border}`, whiteSpace: "nowrap" }}>
            <span style={{ position: "relative", display: "inline-flex", width: 8, height: 8 }}>
              <span style={{ position: "absolute", inset: 0, borderRadius: "50%", backgroundColor: "#10b981", animation: "ping 1.4s infinite" }} />
              <span style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: "#10b981", display: "inline-block" }} />
            </span>
            {projectPage.availability}
          </div>
        </div>

        {/* Filters */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 36 }}>
          {projectPage.filters.map(f => (
            <button key={f} className="filter-btn" onClick={() => setFilter(f)}
              style={{ padding: "8px 18px", fontSize: 13, fontWeight: 600, borderRadius: 9999, border: `1px solid ${f === filter ? PRIMARY : border}`, background: f === filter ? `linear-gradient(120deg, ${PRIMARY}, ${SECONDARY})` : surface, color: f === filter ? "#fff" : muted, cursor: "pointer", transition: "all 0.2s", boxShadow: f === filter ? "0 10px 24px rgba(0,184,148,0.28)" : "none" }}>
              {f}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="project-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 340px), 1fr))", gap: 24, padding: "12px 0 28px" }}>
          {displayed.map((project, idx) => {
            const { tags, title, desc, badge, live, github, preview } = project;
            const mediaItems = getProjectMedia(project);
            const currentImageIndex = (imageIndices[title] ?? 0) % Math.max(mediaItems.length, 1);
            const currentMedia = mediaItems[currentImageIndex];
            const hasMultipleImages = mediaItems.length > 1;
            return (
            <div key={title} className="proj-card"
              onPointerMove={(event) => {
                if (event.pointerType !== "mouse") return;
                const bounds = event.currentTarget.getBoundingClientRect();
                const x = (event.clientX - bounds.left) / bounds.width - 0.5;
                const y = (event.clientY - bounds.top) / bounds.height - 0.5;
                event.currentTarget.style.setProperty("--tilt-x", `${x * 4}deg`);
                event.currentTarget.style.setProperty("--tilt-y", `${y * -4}deg`);
              }}
              onPointerLeave={(event) => {
                event.currentTarget.style.setProperty("--tilt-x", "0deg");
                event.currentTarget.style.setProperty("--tilt-y", "0deg");
              }}
              style={{ display: "flex", flexDirection: "column", backgroundColor: surface, borderRadius: 10, border: `1px solid ${border}`, overflow: "hidden", animationDelay: `${idx * 55}ms` }}>
              <div style={{ position: "relative", aspectRatio: "16/9", overflow: "hidden" }}>
                {preview === "argust" ? (
                  <div className="argust-preview">
                    <img src="https://images.unsplash.com/photo-1487958449943-2429e8be8625?auto=format&fit=crop&w=1200&q=80" alt="Modern office building representing Argust Trust" />
                    <div className="argust-header"><img src="https://argusttrust.com/logo1.jpeg" alt="" />Argust Trust</div>
                    <div className="argust-copy"><small>Official Digital Verification Network</small><strong>Instant business trust,<br />verified & protected.</strong><span>Validate business registration, tax compliance, and operational footprints.</span></div>
                    <span className="argust-cta">Verify Business&nbsp; →</span>
                  </div>
                ) : preview === "fintrack" ? (
                  <div className="fintrack-preview" aria-label="FinTrack portfolio dashboard preview">
                    <aside className="fintrack-sidebar"><div className="fintrack-brand">FinTrack<small>by Finnet Technologies</small></div><div className="fintrack-nav">▦ &nbsp; Portfolios</div></aside>
                    <div className="fintrack-main"><header className="fintrack-topbar">Portfolios <small>⌕ &nbsp; Search portfolios &nbsp;&nbsp; Gifton Isika</small></header><main className="fintrack-content"><small>A considered view of your client accounts.</small><h4>Your portfolios</h4><div className="fintrack-toolbar">⌕ &nbsp; Search by portfolio or client</div><article className="fintrack-portfolio"><small>USD</small><strong>Isika</strong><span>23</span><hr /><small>Current value</small><b>USD 0.00</b></article></main></div>
                  </div>
                ) : currentMedia?.type === "video" ? (
                  <video
                    src={currentMedia.src}
                    className="media"
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="metadata"
                  />
                ) : currentMedia?.src ? (
                  <img src={currentMedia.src} alt={title} className="media" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : (
                  <div className="project-empty-media" role="img" aria-label={`${title} preview not uploaded`}>
                    <span className="material-symbols-outlined" aria-hidden="true">image</span>
                  </div>
                )}
                <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,0.24), transparent 60%)", pointerEvents: "none" }} />
                {badge && <span style={{ position: "absolute", top: 10, right: 10, backgroundColor: "rgba(0,0,0,0.75)", backdropFilter: "blur(4px)", color: "#fff", fontSize: 9, fontWeight: 700, padding: "4px 8px", borderRadius: 4, textTransform: "uppercase", letterSpacing: "0.06em" }}>{badge}</span>}
                {hasMultipleImages && (
                  <div style={{ position: "absolute", bottom: 10, left: "50%", transform: "translateX(-50%)", display: "flex", gap: 6 }}>
                    {mediaItems.map((_, mediaIndex) => (
                      <button
                        key={mediaIndex}
                        aria-label={`Show media ${mediaIndex + 1} for ${title}`}
                        onClick={() => setImageIndices(current => ({ ...current, [title]: mediaIndex }))}
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: "50%",
                          border: "none",
                          backgroundColor: mediaIndex === currentImageIndex ? PRIMARY : "rgba(255,255,255,0.5)",
                          cursor: "pointer",
                          transition: "all 0.2s"
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>
              <div style={{ padding: 22, flex: 1, display: "flex", flexDirection: "column" }}>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
                  {tags.map(t => <span key={t} style={{ fontSize: 9, fontWeight: 700, padding: "4px 8px", borderRadius: 4, backgroundColor: dark ? "rgba(0,184,148,0.17)" : "rgba(0,125,105,0.1)", color: dark ? "#67e8c3" : "#006b59", border: dark ? "1px solid rgba(103,232,195,0.35)" : "1px solid rgba(0,107,89,0.24)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{t}</span>)}
                </div>
                <h3 className="card-title" style={{ fontSize: 17, fontWeight: 700, color: text, marginBottom: 8, transition: "color 0.18s" }}>{title}</h3>
                <p style={{ fontSize: 13, color: muted, lineHeight: 1.7, flex: 1 }}>{desc}</p>
                <div style={{ marginTop: 18, paddingTop: 18, borderTop: `1px solid ${border}`, display: "flex", gap: 10 }}>
                  {live && <a className="project-link" href={live} target="_blank" rel="noopener noreferrer" aria-label={`Open ${title} live project`} style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "10px", borderRadius: 6, background: `linear-gradient(120deg, ${PRIMARY}, ${SECONDARY})`, color: "#fff", fontSize: 13, fontWeight: 700, textDecoration: "none" }}><span className="material-symbols-outlined" style={{ fontSize: 15 }}>open_in_new</span>Visit Live Project</a>}

  {github && (
    <a
      href={github}
      target="_blank"
      rel="noopener noreferrer"
      style={{ textDecoration: "none" }}
    >
      <button
        style={{
          padding: "9px 11px",
          borderRadius: 7,
          border: `1px solid ${border}`,
          backgroundColor: "transparent",
          color: muted,
          cursor: "pointer",
          display: "flex",
          alignItems: "center"
        }}
      >
        <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
          code
        </span>
      </button>
    </a>
  )}
                </div>
              </div>
            </div>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <div style={{ marginTop: 60, textAlign: "center" }}>
          <p style={{ color: muted, marginBottom: 18, fontSize: 15 }}>{projectPage.callToAction}</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 14, justifyContent: "center" }}>
            <a 
  href={projectPage.githubUrl}
  target="_blank" 
  rel="noopener noreferrer"
  style={{ textDecoration: "none" }}
>
  <button
    style={{
      display: "flex",
      alignItems: "center",
      gap: 8,
      padding: "11px 26px",
      borderRadius: 8,
      border: `1px solid ${border}`,
      backgroundColor: surface,
      color: text,
      fontWeight: 700,
      cursor: "pointer",
      fontSize: 14
    }}
  >
    <span className="material-symbols-outlined">hub</span>
    Explore GitHub
  </button>
</a>
            <button onClick={() => navigate("/experience")}
              style={{ display: "flex", alignItems: "center", gap: 8, padding: "11px 26px", borderRadius: 8, background: `linear-gradient(120deg, ${PRIMARY}, ${SECONDARY})`, color: "#fff", fontWeight: 700, border: "none", cursor: "pointer", fontSize: 14, boxShadow: "0 10px 28px rgba(0,184,148,0.3)" }}>
              View Experience <span className="material-symbols-outlined">arrow_forward</span>
            </button>
          </div>
        </div>
      </main>

       <footer style={{ borderTop: `1px solid ${border}`, padding: "32px 40px", backgroundColor: dark ? "rgba(19,19,22,0.6)" : "#f1f5f9", position: "relative", zIndex: 10 }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
          <p style={{ fontSize: 13, color: muted }}>© 2026 Gifton Isika. All rights reserved.</p>
         <div style={{ display: "flex", gap: 24 }}>
  {[
    { 
      icon: "link", 
      label: "GitHub", 
      href: "https://github.com/isikagifton123456789" 
    },
    { 
      icon: "link", 
      label: "LinkedIn", 
      href: "https://www.linkedin.com/in/giftonmwange/" 
    },
    { 
      icon: "mail", 
      label: "Email", 
      href: "mailto:mwangegifton@gmail.com" 
    }
  ].map(({ icon, label, href }) => (
    <a
      key={label}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="footer-a"
      style={{
        color: muted,
        display: "flex",
        alignItems: "center",
        gap: 5,
        fontSize: 13,
        textDecoration: "none"
      }}
    >
      <span
        className="material-symbols-outlined"
        style={{ fontSize: 16 }}
      >
        {icon}
      </span>
      {label}
    </a>
  ))}
</div>
        </div>
      </footer>
    </div>
  );
}