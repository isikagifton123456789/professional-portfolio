import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import profilePhoto from "../assets/profile.jpeg";


const PRIMARY = "#00b894";
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_BASE_URL || "http://127.0.0.1:10000").replace(/\/+$/, "");

const NAV_LINKS = [
  { label: "Home",       to: "/"           },
  { label: "Projects",   to: "/project"    },
  { label: "Experience", to: "/experience" },
];

const EXPERIENCES = [
  {
    title: "Backend Developer and Product Analyst", period: "",
    company: "Argus Trust", icon: "terminal", active: true,
    bullets: [
      "Built backend services and APIs in Rust using the Axum framework.",
      "Platform is live at argusttrust.com.",
    ],
  },
  {
    title: "Backend Engineer", period: "2025 – Present",
    company: "VeryDorm", icon: "storage", active: true,
    bullets: [
      "Built backend systems and APIs supporting a scalable property-management platform.",
    ],
  },
  {
    title: "Full Stack Developer", period: "2025 – Present",
    company: "AM Nexus Capital", icon: "code", active: true,
    bullets: [
      "Developed a full-stack platform connecting startups and investors.",
    ],
  },
  {
    title: "Volunteer Ambassador", period: "Jan 2025 – Apr 2025",
    company: "IEEE YESIST12", icon: "groups", active: false,
    bullets: [
      "Promoted the initiative and encouraged students to take part in innovation challenges.",
    ],
  },
  {
    title: "Volunteer Ambassador", period: "May 2024 – Dec 2024",
    company: "Power Learn Project", icon: "school", active: false,
    bullets: [
      "Supported learner engagement and peer-to-peer learning initiatives.",
    ],
  },
];

const SKILL_GROUPS = [
  { icon: "code", label: "Languages", skills: ["Python", "JavaScript", "TypeScript", "Rust"] },
  { icon: "desktop_windows", label: "Frontend", skills: ["React.js", "Tailwind CSS"] },
  { icon: "terminal", label: "Backend", skills: ["Node.js", "Express", "Django", "FastAPI", "Axum (Rust)"] },
  { icon: "storage", label: "Databases", skills: ["PostgreSQL", "MongoDB", "Firebase"] },
  { icon: "memory", label: "ML / AI", skills: ["TensorFlow", "scikit-learn", "Pandas"] },
];

const FALLBACK_EXPERIENCE_CONTENT = {
  title: "Experience & Skills",
  description: "Software Engineer with production experience across backend services, APIs, and full-stack platforms, alongside machine-learning applications.",
  entries: EXPERIENCES,
  education: {
    institution: "Dedan Kimathi University of Technology",
    qualification: "BSc Information Technology",
    period: "2024 – 2028",
  },
  skillGroups: SKILL_GROUPS,
  strengths: "API design, backend architecture, database management, full-stack development, problem solving, and delivering production systems.",
  callToAction: {
    title: "Want to see my code in action?",
    description: "Explore my portfolio of architectural designs and full-stack projects.",
    label: "View Projects Catalog",
    href: "/project",
  },
  footer: {
    copyright: "2026 Gifton Isika. All rights reserved.",
    links: [
      { label: "GitHub", href: "https://github.com/isikagifton123456789" },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/giftonmwange" },
      { label: "Email", href: "mailto:mwangegifton@gmail.com" },
    ],
  },
};

function normalizeExperienceContent(content) {
  return {
    ...FALLBACK_EXPERIENCE_CONTENT,
    ...content,
    entries: Array.isArray(content?.entries)
      ? content.entries.map(entry => ({
        ...entry,
        period: typeof entry.period === "string" ? entry.period.replace(/ - /g, " – ") : "",
        bullets: Array.isArray(entry.bullets) ? entry.bullets : [],
      }))
      : EXPERIENCES,
    education: {
      ...FALLBACK_EXPERIENCE_CONTENT.education,
      ...(content?.education ?? {}),
      period: typeof content?.education?.period === "string"
        ? content.education.period.replace(/ - /g, " – ")
        : FALLBACK_EXPERIENCE_CONTENT.education.period,
    },
    skillGroups: Array.isArray(content?.skillGroups) ? content.skillGroups : SKILL_GROUPS,
    callToAction: {
      ...FALLBACK_EXPERIENCE_CONTENT.callToAction,
      ...(content?.callToAction ?? {}),
    },
    footer: {
      ...FALLBACK_EXPERIENCE_CONTENT.footer,
      ...(content?.footer ?? {}),
      links: Array.isArray(content?.footer?.links)
        ? content.footer.links
        : FALLBACK_EXPERIENCE_CONTENT.footer.links,
    },
  };
}



export default function Experience() {
  const [theme, setTheme] = useState("dark");
  const [experienceContent, setExperienceContent] = useState(FALLBACK_EXPERIENCE_CONTENT);
  const navigate = useNavigate();

  useEffect(() => {
    const controller = new AbortController();

    fetch(`${API_BASE_URL}/api/content/experience`, { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error(`Experience content request failed (${response.status}).`);
        return response.json();
      })
      .then(content => setExperienceContent(normalizeExperienceContent(content)))
      .catch(error => {
        if (error.name !== "AbortError") {
          console.warn("Using local Experience content because the API is unavailable.", error);
        }
      });

    return () => controller.abort();
  }, []);

  const { entries, education, skillGroups, strengths, callToAction, footer } = experienceContent;
  const [titleLead, titleAccent = "Skills"] = experienceContent.title.split("&").map(part => part.trim());

  const dark    = theme === "dark";
  const bg      = dark ? "#110d1a" : "#f7f6f8";
  const surface = dark ? "#1a1525" : "#ffffff";
  const border  = dark ? "rgba(0,184,148,0.14)" : "#e2e8f0";
  const text    = dark ? "#f1f5f9" : "#0f172a";
  const muted   = dark ? "#64748b" : "#64748b";
  const subtle  = dark ? "#1e293b" : "#f1f5f9";

  return (
    <div style={{ fontFamily: "Inter, sans-serif", backgroundColor: bg, color: text, minHeight: "100vh", display: "flex", flexDirection: "column", width: "100%" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');
        @import url('https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap');
        .material-symbols-outlined { font-family:'Material Symbols Outlined'; font-weight:normal; font-style:normal; font-size:24px; line-height:1; display:inline-block; white-space:nowrap; -webkit-font-smoothing:antialiased; }
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html, body, #root { width: 100%; min-height: 100vh; }
        .exp-scroll::-webkit-scrollbar { width: 4px; }
        .exp-scroll::-webkit-scrollbar-thumb { background: rgba(0,184,148,0.25); border-radius: 6px; }
        .skill-tag { transition: border-color 0.18s, color 0.18s; cursor: default; }
        .skill-tag:hover { border-color: ${PRIMARY} !important; color: ${PRIMARY} !important; }
        .cta-outline { transition: all 0.18s; }
        .cta-outline:hover { background: ${PRIMARY} !important; color: #fff !important; }
        .footer-a { text-decoration: none; transition: color 0.18s; }
        .footer-a:hover { color: ${PRIMARY} !important; }
        .timeline-item:last-child { padding-bottom: 0; }
      `}</style>

      <Navbar
        logo={{ text: "GIFTON ISIKA MWANGE", icon: "terminal" }}
        links={NAV_LINKS}
        ctaLabel="Ready to collaborate"
        ctaIcon="handshake"
        theme={theme}
        onThemeToggle={() => setTheme(t => t === "dark" ? "light" : "dark")}
        avatarSrc={profilePhoto}
      />

      <main className="exp-scroll" style={{ flex: 1, overflowY: "auto", padding: "56px 24px 80px" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>

          {/* Page Header */}
          <div style={{ marginBottom: 56 }}>
            <h2 style={{ fontSize: "clamp(32px, 5vw, 52px)", fontWeight: 900, letterSpacing: "-0.04em", marginBottom: 14 }}>
              {titleLead} & <span style={{ color: PRIMARY }}>{titleAccent}</span>
            </h2>
            <p style={{ fontSize: 17, color: muted, maxWidth: 560, lineHeight: 1.75 }}>
              {experienceContent.description}
            </p>
          </div>

          {/* Two-column layout: Timeline | Skills */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 56, alignItems: "start" }}>

            {/* ── Timeline ── */}
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 32 }}>
                <span style={{ width: 28, height: 2, backgroundColor: PRIMARY, display: "block", borderRadius: 9999 }} />
                <h3 style={{ fontSize: 10, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.22em", color: PRIMARY }}>Work History</h3>
              </div>

              <div style={{ position: "relative", borderLeft: `2px solid ${border}`, marginLeft: 8 }}>
                {entries.map(({ title, period, company, icon, active, bullets, text: bodyText }) => (
                  <div key={`${company}-${title}`} className="timeline-item" style={{ position: "relative", paddingLeft: 28, paddingBottom: 40 }}>
                    {/* Dot */}
                    <div style={{ position: "absolute", left: -8, top: 5, width: 14, height: 14, borderRadius: "50%", backgroundColor: active ? PRIMARY : "rgba(0,184,148,0.3)", border: `3px solid ${bg}`, transition: "background 0.2s" }} />

                    {/* Title + period */}
                    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 6, marginBottom: 6 }}>
                      <h4 style={{ fontSize: 16, fontWeight: 700, color: text }}>{title}</h4>
                      {period && (
                        <span style={{ fontSize: 10, fontWeight: 700, padding: "3px 10px", borderRadius: 9999, backgroundColor: active ? "rgba(0,184,148,0.12)" : subtle, color: active ? PRIMARY : muted, border: active ? "1px solid rgba(0,184,148,0.22)" : "none" }}>
                          {period}
                        </span>
                      )}
                    </div>

                    {/* Company */}
                    <p style={{ fontSize: 13, fontWeight: 600, color: "#a5b4c8", marginBottom: 12, display: "flex", alignItems: "center", gap: 5 }}>
                      <span className="material-symbols-outlined" style={{ fontSize: 13, color: PRIMARY }}>{icon}</span>
                      {company}
                    </p>

                    {/* Bullets or text */}
                    {bullets ? (
                      <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 8 }}>
                        {bullets.map(b => (
                          <li key={b} style={{ display: "flex", gap: 8, fontSize: 13, color: muted, lineHeight: 1.65 }}>
                            <span style={{ color: PRIMARY, fontSize: 8, marginTop: 5, flexShrink: 0 }}>●</span>
                            {b}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p style={{ fontSize: 13, color: muted, lineHeight: 1.65 }}>{bodyText}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* ── Skills ── */}
            <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ width: 28, height: 2, backgroundColor: PRIMARY, display: "block", borderRadius: 9999 }} />
                <h3 style={{ fontSize: 10, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.22em", color: PRIMARY }}>Technical Skills</h3>
              </div>

              <div style={{ backgroundColor: "rgba(0,184,148,0.06)", padding: 24, borderRadius: 12, border: `1px solid rgba(0,184,148,0.12)` }}>
                <p style={{ fontSize: 9, fontWeight: 800, color: PRIMARY, textTransform: "uppercase", letterSpacing: "0.15em", marginBottom: 12 }}>Education</p>
                <h4 style={{ fontSize: 15, fontWeight: 700, color: text, marginBottom: 5 }}>{education.institution}</h4>
                <p style={{ fontSize: 13, color: muted, lineHeight: 1.65 }}>{education.qualification} · {education.period}</p>
              </div>

              {/* Skill tag groups */}
              {skillGroups.map(({ icon, label, skills }) => (
                <div key={label}>
                  <p style={{ fontSize: 10, fontWeight: 700, color: muted, textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}>
                    <span className="material-symbols-outlined" style={{ fontSize: 13 }}>{icon}</span>
                    {label}
                  </p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
                    {skills.map(s => (
                      <span key={s} className="skill-tag"
                        style={{ padding: "6px 12px", fontSize: 12, fontWeight: 500, borderRadius: 6, backgroundColor: surface, border: `1px solid ${border}`, color: muted }}>
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              ))}

              <div>
                <p style={{ fontSize: 10, fontWeight: 700, color: muted, textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: 10 }}>Key Strengths</p>
                <p style={{ fontSize: 13, color: muted, lineHeight: 1.7 }}>{strengths}</p>
              </div>
            </div>
          </div>

          {/* CTA Banner */}
          <div style={{ marginTop: 64, padding: 32, borderRadius: 14, background: `linear-gradient(120deg, rgba(0,184,148,0.18) 0%, transparent 100%)`, border: `1px solid rgba(0,184,148,0.15)`, display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 20 }}>
            <div>
              <h4 style={{ fontSize: 20, fontWeight: 700, color: text, marginBottom: 6 }}>{callToAction.title}</h4>
              <p style={{ color: muted, fontSize: 14 }}>{callToAction.description}</p>
            </div>
            <button className="cta-outline" onClick={() => navigate(callToAction.href)}
              style={{ padding: "12px 24px", borderRadius: 8, border: `2px solid ${PRIMARY}`, color: PRIMARY, backgroundColor: "transparent", fontWeight: 700, cursor: "pointer", fontSize: 14, whiteSpace: "nowrap" }}>
              {callToAction.label}
            </button>
          </div>

          {/* Footer */}
         <footer style={{ borderTop: `1px solid ${border}`, padding: "32px 40px", backgroundColor: dark ? "rgba(19,19,22,0.6)" : "#f1f5f9", position: "relative", zIndex: 10 }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
          <p style={{ fontSize: 13, color: muted }}>© {footer.copyright}</p>
         <div style={{ display: "flex", gap: 24 }}>
  {footer.links.map(({ label, href }) => (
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
      <span className="material-symbols-outlined" style={{ fontSize: 16 }}>link</span>
      {label}
    </a>
  ))}
</div>
        </div>
      </footer>

        </div>
      </main>
    </div>
  );
}