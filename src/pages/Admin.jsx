import { createElement, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowUpRight,
  BriefcaseBusiness,
  ChartNoAxesCombined,
  CircleAlert,
  FileText,
  FolderKanban,
  Gauge,
  Globe2,
  ImagePlus,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
  MonitorSmartphone,
  PanelsTopLeft,
  Pencil,
  Plus,
  Settings2,
  Trash2,
  UsersRound,
} from "lucide-react";
import "./Admin.css";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_BASE_URL || "http://127.0.0.1:10000").replace(/\/+$/, "");

const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "experience", label: "Experience", icon: BriefcaseBusiness },
  { id: "home", label: "Home page", icon: PanelsTopLeft },
  { id: "analytics", label: "Analytics", icon: ChartNoAxesCombined },
];

const ANALYTICS_METRICS = [
  { label: "Total visits", icon: Activity },
  { label: "Unique visitors", icon: UsersRound },
  { label: "Page views", icon: FileText },
  { label: "Project views", icon: FolderKanban },
];

const ANALYTICS_BREAKDOWNS = [
  { label: "Referral sources", icon: ArrowUpRight },
  { label: "Devices and browsers", icon: MonitorSmartphone },
  { label: "Visitor locations", icon: Globe2 },
];

const HOME_SECTIONS = [
  { title: "Hero and profile", detail: "Headline, introduction, photo, and calls to action" },
  { title: "Core technical stack", detail: "Technologies displayed on the Home page" },
  { title: "Expertise cards", detail: "The three featured capability sections" },
];

const PAGE_DETAILS = {
  projects: {
    title: "Projects",
    description: "Manage project details, technologies, links, and screenshots.",
    icon: FolderKanban,
    notice: "Project content is managed through your local Firebase connection, with screenshots stored in Cloudinary.",
  },
  experience: {
    title: "Experience",
    description: "Manage roles, dates, descriptions, education, and skills.",
    icon: BriefcaseBusiness,
    notice: "Edit work history, education, and skills stored in Firestore.",
  },
  analytics: {
    title: "Analytics",
    description: "Understand how visitors find and use your portfolio.",
    icon: ChartNoAxesCombined,
    notice: "Cloudflare is not connected. No traffic data is being displayed.",
  },
  settings: {
    title: "Settings",
    description: "Connections and access controls for the portfolio dashboard.",
    icon: Settings2,
    notice: "Authentication and integrations will be configured in later stages.",
  },
};

function MetricCard({ label, icon: Icon, source }) {
  return (
    <article className="admin-metric">
      <div className="admin-metric-top">
        <span>{label}</span>
        {createElement(Icon, { size: 17, "aria-hidden": true })}
      </div>
      <strong className="admin-metric-value">--</strong>
      <span className="admin-metric-source">{source}</span>
    </article>
  );
}

function ConnectionNotice({ icon: Icon = CircleAlert, title, description }) {
  return (
    <div className="admin-empty-state">
      <span className="admin-empty-icon">{createElement(Icon, { size: 21, "aria-hidden": true })}</span>
      <h3>{title}</h3>
      <p>{description}</p>
      <span className="admin-pending-label">Setup required</span>
    </div>
  );
}

function Overview({ onNavigate }) {
  return (
    <>
      <section className="admin-metrics" aria-label="Portfolio metrics">
        <MetricCard label="Total visits" icon={Activity} source="Cloudflare not connected" />
        <MetricCard label="Unique visitors" icon={UsersRound} source="Cloudflare not connected" />
        <MetricCard label="Page views" icon={FileText} source="Cloudflare not connected" />
        <MetricCard label="Project views" icon={FolderKanban} source="Cloudflare not connected" />
      </section>

      <section className="admin-overview-grid">
        <article className="admin-panel admin-traffic-panel">
          <div className="admin-panel-heading">
            <div>
              <p className="admin-eyebrow">Portfolio performance</p>
              <h2>Traffic overview</h2>
            </div>
            <span className="admin-range-control" aria-disabled="true">Last 30 days</span>
          </div>
          <ConnectionNotice
            icon={ChartNoAxesCombined}
            title="Traffic data will appear here"
            description="Connect an available Cloudflare analytics source to see visits and trends over time."
          />
        </article>

        <article className="admin-panel admin-setup-panel">
          <div className="admin-panel-heading">
            <div>
              <p className="admin-eyebrow">Project setup</p>
              <h2>Next connections</h2>
            </div>
            <Gauge size={18} aria-hidden="true" />
          </div>
          <ul className="admin-setup-list">
            <li><span className="admin-setup-dot is-connected" />Firestore content database <span>Connected</span></li>
            <li><span className="admin-setup-dot is-connected" />Cloudinary image storage <span>Connected</span></li>
            <li><span className="admin-setup-dot" />Cloudflare analytics <span>Pending</span></li>
            <li><span className="admin-setup-dot" />Admin authentication <span>Pending</span></li>
          </ul>
          <button className="admin-text-button" onClick={() => onNavigate("settings")}>
            View setup status <ArrowUpRight size={15} aria-hidden="true" />
          </button>
        </article>
      </section>

      <section className="admin-panel admin-shortcuts">
        <div className="admin-panel-heading">
          <div>
            <p className="admin-eyebrow">Content management</p>
            <h2>Portfolio sections</h2>
          </div>
        </div>
        <div className="admin-shortcut-grid">
          {NAV_ITEMS.filter(({ id }) => ["projects", "experience", "home"].includes(id)).map(({ id, label, icon: Icon }) => (
            <button className="admin-shortcut" key={id} onClick={() => onNavigate(id)}>
              <span className="admin-shortcut-icon">{createElement(Icon, { size: 18, "aria-hidden": true })}</span>
              <span><strong>{label}</strong><small>{id === "projects" ? "Manage Firestore projects" : id === "experience" ? "Manage roles and skills" : "Edit hero and Home sections"}</small></span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </button>
          ))}
        </div>
      </section>
    </>
  );
}

const EMPTY_PROJECT_FORM = {
  title: "",
  description: "",
  badge: "",
  tags: "",
  liveUrl: "",
  githubUrl: "",
};

function ProjectManager() {
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState(EMPTY_PROJECT_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingId, setUploadingId] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    fetch(`${API_BASE_URL}/api/content/projects`, { signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error(`Could not load projects (${response.status}).`);
        return response.json();
      })
      .then(content => setProjects(Array.isArray(content.projects) ? content.projects : []))
      .catch(fetchError => {
        if (fetchError.name !== "AbortError") setError(fetchError.message);
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, []);

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_PROJECT_FORM);
    setError("");
    setNotice("");
  }

  function editProject(project) {
    setEditingId(project.id);
    setForm({
      title: project.title ?? "",
      description: project.description ?? "",
      badge: project.badge ?? "",
      tags: (project.tags ?? []).join(", "),
      liveUrl: project.liveUrl ?? "",
      githubUrl: project.githubUrl ?? "",
    });
    setError("");
    setNotice("");
  }

  async function saveProject(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");

    const payload = {
      ...form,
      tags: form.tags.split(",").map(tag => tag.trim()).filter(Boolean),
    };
    const method = editingId ? "PUT" : "POST";
    const endpoint = editingId
      ? `${API_BASE_URL}/api/admin/projects/${encodeURIComponent(editingId)}`
      : `${API_BASE_URL}/api/admin/projects`;

    try {
      const response = await fetch(endpoint, {
        method,
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? `Save failed (${response.status}).`);

      setProjects(current => {
        const next = editingId
          ? current.map(project => project.id === result.id ? result : project)
          : [...current, result];
        return next.sort((left, right) => (left.order ?? 0) - (right.order ?? 0));
      });
      setNotice(editingId ? "Project updated." : "Project created.");
      setEditingId(null);
      setForm(EMPTY_PROJECT_FORM);
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteProject(project) {
    if (!window.confirm(`Delete ${project.title}? This cannot be undone.`)) return;

    setError("");
    setNotice("");
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/projects/${encodeURIComponent(project.id)}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error ?? `Delete failed (${response.status}).`);
      }

      setProjects(current => current.filter(item => item.id !== project.id));
      if (editingId === project.id) resetForm();
      setNotice("Project deleted.");
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  async function uploadProjectImage(project, file) {
    setUploadingId(project.id);
    setError("");
    setNotice("");

    const body = new FormData();
    body.append("image", file);

    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/projects/${encodeURIComponent(project.id)}/images`, {
        method: "POST",
        credentials: "include",
        body,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? `Upload failed (${response.status}).`);

      setProjects(current => current.map(item => item.id === project.id
        ? { ...item, media: [...(item.media ?? []), result.media] }
        : item));
      setNotice(`Screenshot uploaded for ${project.title}.`);
    } catch (uploadError) {
      setError(uploadError.message);
    } finally {
      setUploadingId(null);
    }
  }

  return (
    <section className="admin-panel admin-project-manager">
      <div className="admin-panel-heading">
        <div>
          <p className="admin-eyebrow">Firestore content</p>
          <h2>Projects</h2>
          <p className="admin-section-description">Changes are available from your local development setup only.</p>
        </div>
        <button className="admin-primary-button" onClick={resetForm}>
          <Plus size={16} aria-hidden="true" /> New project
        </button>
      </div>

      <p className="admin-inline-notice">Local-only editor. Writes are rejected in production. Project images upload to Cloudinary and their secure URLs are saved in Firestore.</p>
      {error && <p className="admin-form-message is-error" role="alert">{error}</p>}
      {notice && <p className="admin-form-message is-success" role="status">{notice}</p>}

      <div className="admin-project-layout">
        <div className="admin-project-list" aria-label="Saved projects">
          {loading ? <p className="admin-list-state">Loading projects…</p> : projects.length === 0 ? (
            <p className="admin-list-state">No projects found.</p>
          ) : projects.map(project => (
            <article className="admin-project-row" key={project.id}>
              <div className="admin-project-copy">
                <strong>{project.title}</strong>
                <p>{project.description}</p>
                <small>{(project.tags ?? []).join(" · ") || "No technologies added"} · {(project.media ?? []).filter(media => media.type === "cloudinary").length} uploaded images</small>
              </div>
              <div className="admin-project-actions">
                <label className="admin-icon-button admin-upload-button" title="Upload screenshot">
                  <ImagePlus size={15} aria-hidden="true" />
                  <input
                    className="admin-upload-input"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    aria-label={`Upload screenshot for ${project.title}`}
                    disabled={uploadingId === project.id}
                    onChange={event => {
                      const file = event.target.files?.[0];
                      if (file) uploadProjectImage(project, file);
                      event.target.value = "";
                    }}
                  />
                </label>
                <button className="admin-icon-button" onClick={() => editProject(project)} aria-label={`Edit ${project.title}`} title="Edit project">
                  <Pencil size={15} aria-hidden="true" />
                </button>
                <button className="admin-icon-button is-danger" onClick={() => deleteProject(project)} aria-label={`Delete ${project.title}`} title="Delete project">
                  <Trash2 size={15} aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>

        <form className="admin-project-form" onSubmit={saveProject}>
          <h3>{editingId ? "Edit project" : "New project"}</h3>
          <label>Project title<input required maxLength={100} value={form.title} onChange={event => setForm({ ...form, title: event.target.value })} /></label>
          <label>Description<textarea rows={4} maxLength={3000} value={form.description} onChange={event => setForm({ ...form, description: event.target.value })} /></label>
          <label>Technologies, separated by commas<input value={form.tags} onChange={event => setForm({ ...form, tags: event.target.value })} placeholder="React, Node.js, Firebase" /></label>
          <div className="admin-form-two-column">
            <label>Badge<input maxLength={40} value={form.badge} onChange={event => setForm({ ...form, badge: event.target.value })} placeholder="Live" /></label>
            <label>Live project URL<input type="url" value={form.liveUrl} onChange={event => setForm({ ...form, liveUrl: event.target.value })} placeholder="https://example.com" /></label>
          </div>
          <label>GitHub URL<input type="url" value={form.githubUrl} onChange={event => setForm({ ...form, githubUrl: event.target.value })} placeholder="https://github.com/..." /></label>
          <div className="admin-form-actions">
            {editingId && <button type="button" className="admin-secondary-button" onClick={resetForm}>Cancel</button>}
            <button type="submit" className="admin-primary-button" disabled={saving || loading}>
              {saving ? "Saving…" : editingId ? "Save changes" : "Create project"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}

function ExperienceManager() {
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    fetch(`${API_BASE_URL}/api/content/experience`, { signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error(`Could not load experience (${response.status}).`);
        return response.json();
      })
      .then(content => setForm({
        title: content.title ?? "",
        description: content.description ?? "",
        entries: Array.isArray(content.entries) ? content.entries : [],
        education: content.education ?? { institution: "", qualification: "", period: "" },
        skillGroups: Array.isArray(content.skillGroups) ? content.skillGroups : [],
        strengths: content.strengths ?? "",
        callToAction: content.callToAction ?? { title: "", description: "", label: "", href: "/project" },
      }))
      .catch(loadError => {
        if (loadError.name !== "AbortError") setError(loadError.message);
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, []);

  function updateEntry(index, field, value) {
    setForm(current => ({
      ...current,
      entries: current.entries.map((entry, entryIndex) => entryIndex === index
        ? { ...entry, [field]: value }
        : entry),
    }));
  }

  function updateSkillGroup(index, field, value) {
    setForm(current => ({
      ...current,
      skillGroups: current.skillGroups.map((group, groupIndex) => groupIndex === index
        ? { ...group, [field]: value }
        : group),
    }));
  }

  async function saveExperience(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/content/experience`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? `Save failed (${response.status}).`);

      setForm(current => ({ ...current, ...result }));
      setNotice("Experience content saved to Firestore.");
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="admin-panel admin-experience-manager">
      <div className="admin-panel-heading">
        <div>
          <p className="admin-eyebrow">Firestore content</p>
          <h2>Experience & skills</h2>
          <p className="admin-section-description">Edit the roles and qualifications shown on your public Experience page.</p>
        </div>
      </div>

      <p className="admin-inline-notice">Local-only editor. Changes save to Firestore and appear on the public page. Add authentication before hosting the admin dashboard.</p>
      {error && <p className="admin-form-message is-error" role="alert">{error}</p>}
      {notice && <p className="admin-form-message is-success" role="status">{notice}</p>}
      {loading || !form ? (
        <p className="admin-list-state">Loading Experience content…</p>
      ) : (
        <form className="admin-experience-form" onSubmit={saveExperience}>
          <div className="admin-experience-section">
            <h3>Page introduction</h3>
            <div className="admin-form-two-column">
              <label>Heading<input required maxLength={120} value={form.title} onChange={event => setForm({ ...form, title: event.target.value })} /></label>
              <label>Short introduction<textarea required rows={3} maxLength={2000} value={form.description} onChange={event => setForm({ ...form, description: event.target.value })} /></label>
            </div>
          </div>

          <div className="admin-experience-section">
            <div className="admin-experience-section-heading">
              <h3>Work history</h3>
              <button type="button" className="admin-secondary-button" onClick={() => setForm(current => ({
                ...current,
                entries: [...current.entries, { title: "", company: "", period: "", icon: "work", active: false, bullets: [] }],
              }))}>
                <Plus size={14} aria-hidden="true" /> Add role
              </button>
            </div>
            <div className="admin-experience-entries">
              {form.entries.map((entry, index) => (
                <fieldset className="admin-experience-entry" key={`${entry.company}-${entry.title}-${index}`}>
                  <legend>Role {index + 1}</legend>
                  <button type="button" className="admin-icon-button is-danger admin-entry-remove" aria-label={`Remove role ${index + 1}`} onClick={() => setForm(current => ({
                    ...current,
                    entries: current.entries.filter((_, entryIndex) => entryIndex !== index),
                  }))}>
                    <Trash2 size={15} aria-hidden="true" />
                  </button>
                  <div className="admin-form-two-column">
                    <label>Job title<input required maxLength={120} value={entry.title} onChange={event => updateEntry(index, "title", event.target.value)} /></label>
                    <label>Company or organization<input required maxLength={120} value={entry.company} onChange={event => updateEntry(index, "company", event.target.value)} /></label>
                  </div>
                  <div className="admin-form-three-column">
                    <label>Period<input maxLength={80} value={entry.period} onChange={event => updateEntry(index, "period", event.target.value)} placeholder="2025 – Present" /></label>
                    <label>Material icon name<input maxLength={40} value={entry.icon} onChange={event => updateEntry(index, "icon", event.target.value)} /></label>
                    <label className="admin-checkbox-label"><input type="checkbox" checked={Boolean(entry.active)} onChange={event => updateEntry(index, "active", event.target.checked)} /> Current role</label>
                  </div>
                  <label>Bullet points, one per line<textarea rows={3} value={(entry.bullets ?? []).join("\n")} onChange={event => updateEntry(index, "bullets", event.target.value.split("\n"))} /></label>
                </fieldset>
              ))}
            </div>
          </div>

          <div className="admin-experience-section">
            <h3>Education</h3>
            <div className="admin-form-three-column">
              <label>Institution<input required maxLength={180} value={form.education.institution} onChange={event => setForm({ ...form, education: { ...form.education, institution: event.target.value } })} /></label>
              <label>Qualification<input required maxLength={120} value={form.education.qualification} onChange={event => setForm({ ...form, education: { ...form.education, qualification: event.target.value } })} /></label>
              <label>Period<input maxLength={80} value={form.education.period} onChange={event => setForm({ ...form, education: { ...form.education, period: event.target.value } })} /></label>
            </div>
          </div>

          <div className="admin-experience-section">
            <div className="admin-experience-section-heading">
              <h3>Skill groups</h3>
              <button type="button" className="admin-secondary-button" onClick={() => setForm(current => ({
                ...current,
                skillGroups: [...current.skillGroups, { icon: "code", label: "", skills: [] }],
              }))}>
                <Plus size={14} aria-hidden="true" /> Add skill group
              </button>
            </div>
            <div className="admin-experience-entries">
              {form.skillGroups.map((group, index) => (
                <div className="admin-skill-group-row" key={`${group.label}-${index}`}>
                  <label>Group label<input required maxLength={80} value={group.label} onChange={event => updateSkillGroup(index, "label", event.target.value)} /></label>
                  <label>Icon<input maxLength={40} value={group.icon} onChange={event => updateSkillGroup(index, "icon", event.target.value)} /></label>
                  <label>Skills, separated by commas<input value={(group.skills ?? []).join(", ")} onChange={event => updateSkillGroup(index, "skills", event.target.value.split(",").map(skill => skill.trim()))} /></label>
                  <button type="button" className="admin-icon-button is-danger" aria-label={`Remove ${group.label || `skill group ${index + 1}`}`} onClick={() => setForm(current => ({
                    ...current,
                    skillGroups: current.skillGroups.filter((_, groupIndex) => groupIndex !== index),
                  }))}>
                    <Trash2 size={15} aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="admin-experience-section">
            <h3>Key strengths</h3>
            <label>Strengths<textarea rows={3} maxLength={2000} value={form.strengths} onChange={event => setForm({ ...form, strengths: event.target.value })} /></label>
          </div>

          <div className="admin-experience-section">
            <h3>Closing call to action</h3>
            <div className="admin-form-two-column">
              <label>Heading<input required maxLength={160} value={form.callToAction.title} onChange={event => setForm({ ...form, callToAction: { ...form.callToAction, title: event.target.value } })} /></label>
              <label>Description<textarea required rows={2} maxLength={500} value={form.callToAction.description} onChange={event => setForm({ ...form, callToAction: { ...form.callToAction, description: event.target.value } })} /></label>
            </div>
            <div className="admin-form-two-column">
              <label>Button label<input required maxLength={80} value={form.callToAction.label} onChange={event => setForm({ ...form, callToAction: { ...form.callToAction, label: event.target.value } })} /></label>
              <label>Link<input value={form.callToAction.href} onChange={event => setForm({ ...form, callToAction: { ...form.callToAction, href: event.target.value } })} placeholder="/project" /></label>
            </div>
          </div>

          <div className="admin-form-actions">
            <button type="submit" className="admin-primary-button" disabled={saving}>
              {saving ? "Saving…" : "Save Experience content"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

function HomeManager() {
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    fetch(`${API_BASE_URL}/api/content/home`, { signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error(`Could not load Home content (${response.status}).`);
        return response.json();
      })
      .then(content => {
        const sections = Array.isArray(content.sections) ? content.sections : [];
        setForm({
          hero: sections.find(section => section.id === "hero") ?? {
            availability: "",
            headline: [],
            description: "",
            profileImage: null,
            status: "",
            actions: [],
          },
          technicalStack: sections.find(section => section.id === "technical-stack") ?? { title: "", items: [] },
          expertiseCards: (sections.find(section => section.id === "expertise")?.cards ?? []).map(card => ({
            ...card,
            description: card.description ?? card.desc ?? "",
          })),
          footer: content.footer ?? { copyright: "", links: [] },
        });
      })
      .catch(loadError => {
        if (loadError.name !== "AbortError") setError(loadError.message);
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, []);

  function updateHero(field, value) {
    setForm(current => ({ ...current, hero: { ...current.hero, [field]: value } }));
  }

  async function uploadProfileImage(file) {
    setUploadingPhoto(true);
    setError("");
    setNotice("");
    const body = new FormData();
    body.append("image", file);

    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/content/home/profile-image`, {
        method: "POST",
        credentials: "include",
        body,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? `Upload failed (${response.status}).`);
      updateHero("profileImage", result.profileImage);
      setNotice("Profile photo uploaded to Cloudinary.");
    } catch (uploadError) {
      setError(uploadError.message);
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function saveHome(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");

    const payload = {
      sections: [
        { ...form.hero, id: "hero" },
        { ...form.technicalStack, id: "technical-stack" },
        { id: "expertise", cards: form.expertiseCards },
      ],
      footer: form.footer,
    };

    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/content/home`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? `Save failed (${response.status}).`);
      setNotice("Home page content saved to Firestore.");
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading || !form) {
    return <section className="admin-panel admin-home-manager"><p className="admin-list-state">Loading Home content…</p></section>;
  }

  return (
    <section className="admin-panel admin-home-manager">
      <div className="admin-panel-heading">
        <div>
          <p className="admin-eyebrow">Firestore content</p>
          <h2>Home page</h2>
          <p className="admin-section-description">Edit the copy and sections shown on your public Home page.</p>
        </div>
      </div>

      <p className="admin-inline-notice">Local-only editor. Changes save to Firestore. The profile photo uploads to Cloudinary; the CV remains the bundled PDF.</p>
      {error && <p className="admin-form-message is-error" role="alert">{error}</p>}
      {notice && <p className="admin-form-message is-success" role="status">{notice}</p>}

      <form className="admin-experience-form" onSubmit={saveHome}>
        <div className="admin-experience-section">
          <h3>Hero</h3>
          <div className="admin-form-two-column">
            <label>Availability label<input maxLength={120} value={form.hero.availability} onChange={event => updateHero("availability", event.target.value)} /></label>
            <label>Profile status<input maxLength={80} value={form.hero.status} onChange={event => updateHero("status", event.target.value)} /></label>
          </div>
          <div className="admin-home-headline-list">
            <div className="admin-experience-section-heading">
              <p>Headline lines</p>
              <button type="button" className="admin-secondary-button" onClick={() => updateHero("headline", [...form.hero.headline, ""])}>
                <Plus size={14} aria-hidden="true" /> Add line
              </button>
            </div>
            {form.hero.headline.map((line, index) => (
              <div className="admin-home-inline-row is-headline" key={`headline-${index}`}>
                <label>Line {index + 1}<input required maxLength={120} value={line} onChange={event => updateHero("headline", form.hero.headline.map((item, lineIndex) => lineIndex === index ? event.target.value : item))} /></label>
                <button type="button" className="admin-icon-button is-danger" aria-label={`Remove headline line ${index + 1}`} onClick={() => updateHero("headline", form.hero.headline.filter((_, lineIndex) => lineIndex !== index))}>
                  <Trash2 size={15} aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
          <label>Introduction<textarea rows={5} maxLength={2000} value={form.hero.description} onChange={event => updateHero("description", event.target.value)} /></label>
          <div className="admin-form-two-column">
            {form.hero.actions.map((action, index) => (
              <label key={`action-${index}`}>{index === 0 ? "Work button label" : "CV button label"}
                <input maxLength={80} value={action.label} onChange={event => updateHero("actions", form.hero.actions.map((item, actionIndex) => actionIndex === index ? { ...item, label: event.target.value } : item))} />
              </label>
            ))}
          </div>
          <div className="admin-form-two-column">
            <label>Work button link<input value={form.hero.actions[0]?.href ?? ""} onChange={event => updateHero("actions", form.hero.actions.map((item, index) => index === 0 ? { ...item, href: event.target.value } : item))} placeholder="/project" /></label>
            <label>CV file<input value={form.hero.actions[1]?.asset ?? ""} readOnly aria-readonly="true" /></label>
          </div>
          <div className="admin-profile-photo-row">
            {form.hero.profileImage?.type === "cloudinary" && <img src={form.hero.profileImage.url} alt="Current profile photo" />}
            <label className="admin-secondary-button admin-profile-upload">
              <ImagePlus size={15} aria-hidden="true" /> {uploadingPhoto ? "Uploading…" : "Upload profile photo"}
              <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" aria-label="Upload Home profile photo" disabled={uploadingPhoto} onChange={event => {
                const file = event.target.files?.[0];
                if (file) uploadProfileImage(file);
                event.target.value = "";
              }} />
            </label>
            {form.hero.profileImage?.type !== "cloudinary" && <span>Current photo uses the bundled profile image.</span>}
          </div>
        </div>

        <div className="admin-experience-section">
          <div className="admin-experience-section-heading">
            <h3>Technical stack</h3>
            <button type="button" className="admin-secondary-button" onClick={() => setForm(current => ({
              ...current,
              technicalStack: { ...current.technicalStack, items: [...current.technicalStack.items, { icon: "code", label: "" }] },
            }))}>
              <Plus size={14} aria-hidden="true" /> Add technology
            </button>
          </div>
          <label>Section title<input maxLength={100} value={form.technicalStack.title} onChange={event => setForm({ ...form, technicalStack: { ...form.technicalStack, title: event.target.value } })} /></label>
          <div className="admin-home-item-list">
            {form.technicalStack.items.map((item, index) => (
              <div className="admin-home-inline-row is-technology" key={`tech-${index}`}>
                <label>Technology<input required maxLength={80} value={item.label} onChange={event => setForm(current => ({
                  ...current,
                  technicalStack: { ...current.technicalStack, items: current.technicalStack.items.map((entry, itemIndex) => itemIndex === index ? { ...entry, label: event.target.value } : entry) },
                }))} /></label>
                <label>Icon<input maxLength={40} value={item.icon} onChange={event => setForm(current => ({
                  ...current,
                  technicalStack: { ...current.technicalStack, items: current.technicalStack.items.map((entry, itemIndex) => itemIndex === index ? { ...entry, icon: event.target.value } : entry) },
                }))} /></label>
                <button type="button" className="admin-icon-button is-danger" aria-label={`Remove ${item.label || `technology ${index + 1}`}`} onClick={() => setForm(current => ({
                  ...current,
                  technicalStack: { ...current.technicalStack, items: current.technicalStack.items.filter((_, itemIndex) => itemIndex !== index) },
                }))}>
                  <Trash2 size={15} aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="admin-experience-section">
          <div className="admin-experience-section-heading">
            <h3>Expertise cards</h3>
            <button type="button" className="admin-secondary-button" onClick={() => setForm(current => ({
              ...current,
              expertiseCards: [...current.expertiseCards, { icon: "code", title: "", description: "" }],
            }))}>
              <Plus size={14} aria-hidden="true" /> Add card
            </button>
          </div>
          <div className="admin-experience-entries">
            {form.expertiseCards.map((card, index) => (
              <fieldset className="admin-experience-entry" key={`card-${index}`}>
                <legend>Card {index + 1}</legend>
                <button type="button" className="admin-icon-button is-danger admin-entry-remove" aria-label={`Remove expertise card ${index + 1}`} onClick={() => setForm(current => ({ ...current, expertiseCards: current.expertiseCards.filter((_, cardIndex) => cardIndex !== index) }))}>
                  <Trash2 size={15} aria-hidden="true" />
                </button>
                <div className="admin-form-two-column">
                  <label>Title<input required maxLength={120} value={card.title} onChange={event => setForm(current => ({ ...current, expertiseCards: current.expertiseCards.map((item, cardIndex) => cardIndex === index ? { ...item, title: event.target.value } : item) }))} /></label>
                  <label>Icon<input maxLength={40} value={card.icon} onChange={event => setForm(current => ({ ...current, expertiseCards: current.expertiseCards.map((item, cardIndex) => cardIndex === index ? { ...item, icon: event.target.value } : item) }))} /></label>
                </div>
                <label>Description<textarea rows={3} maxLength={600} value={card.description} onChange={event => setForm(current => ({ ...current, expertiseCards: current.expertiseCards.map((item, cardIndex) => cardIndex === index ? { ...item, description: event.target.value } : item) }))} /></label>
              </fieldset>
            ))}
          </div>
        </div>

        <div className="admin-experience-section">
          <div className="admin-experience-section-heading">
            <h3>Footer</h3>
            <button type="button" className="admin-secondary-button" onClick={() => setForm(current => ({
              ...current,
              footer: { ...current.footer, links: [...current.footer.links, { label: "", href: "" }] },
            }))}>
              <Plus size={14} aria-hidden="true" /> Add link
            </button>
          </div>
          <label>Copyright<input maxLength={160} value={form.footer.copyright} onChange={event => setForm({ ...form, footer: { ...form.footer, copyright: event.target.value } })} /></label>
          {form.footer.links.map((link, index) => (
            <div className="admin-home-inline-row is-footer" key={`footer-${index}`}>
              <label>Label<input required maxLength={80} value={link.label} onChange={event => setForm(current => ({ ...current, footer: { ...current.footer, links: current.footer.links.map((item, linkIndex) => linkIndex === index ? { ...item, label: event.target.value } : item) } }))} /></label>
              <label>URL<input required value={link.href} onChange={event => setForm(current => ({ ...current, footer: { ...current.footer, links: current.footer.links.map((item, linkIndex) => linkIndex === index ? { ...item, href: event.target.value } : item) } }))} /></label>
              <button type="button" className="admin-icon-button is-danger" aria-label={`Remove footer link ${index + 1}`} onClick={() => setForm(current => ({ ...current, footer: { ...current.footer, links: current.footer.links.filter((_, linkIndex) => linkIndex !== index) } }))}>
                <Trash2 size={15} aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>

        <div className="admin-form-actions">
          <button type="submit" className="admin-primary-button" disabled={saving || uploadingPhoto}>
            {saving ? "Saving…" : "Save Home content"}
          </button>
        </div>
      </form>
    </section>
  );
}

function SectionPage({ section, onNavigate }) {
  const details = PAGE_DETAILS[section] ?? {
    title: "Home page content",
    description: "Manage the content shown across your portfolio Home page.",
    icon: PanelsTopLeft,
    notice: "Home content is API-backed; its admin editor is not implemented yet.",
  };
  const Icon = details.icon;

  return (
    <section className="admin-panel admin-section-panel">
      <div className="admin-panel-heading">
        <div>
          <p className="admin-eyebrow">Dashboard section</p>
          <h2>{details.title}</h2>
          <p className="admin-section-description">{details.description}</p>
        </div>
        <span className="admin-section-icon">{createElement(Icon, { size: 22, "aria-hidden": true })}</span>
      </div>

      {section === "home" ? (
        <div className="admin-home-sections">
          {HOME_SECTIONS.map(({ title, detail }) => (
            <div className="admin-home-row" key={title}>
              <div><strong>{title}</strong><p>{detail}</p></div>
              <span>Source content</span>
            </div>
          ))}
          <p className="admin-inline-notice">{details.notice}</p>
        </div>
      ) : section === "analytics" ? (
        <>
          <div className="admin-metrics admin-detail-metrics">
            {ANALYTICS_METRICS.map(({ label, icon }) => (
              <MetricCard key={label} label={label} icon={icon} source="Unavailable until connected" />
            ))}
          </div>
          <div className="admin-breakdowns">
            {ANALYTICS_BREAKDOWNS.map(({ label, icon: BreakdownIcon }) => (
              <div className="admin-breakdown" key={label}>
                {createElement(BreakdownIcon, { size: 18, "aria-hidden": true })}
                <span>{label}</span>
                <small>Pending</small>
              </div>
            ))}
          </div>
          <p className="admin-inline-notice">Daily, weekly, and monthly trends, page and section views, referrals, devices, browsers, and geography depend on the Cloudflare data source and configuration.</p>
          <ConnectionNotice icon={ChartNoAxesCombined} title="No analytics data yet" description={details.notice} />
        </>
      ) : (
        <ConnectionNotice
          icon={section === "settings" ? LockKeyhole : Icon}
          title="This section is not connected yet"
          description={details.notice}
        />
      )}

      <button className="admin-text-button admin-back-link" onClick={() => onNavigate("overview")}>
        Back to overview <ArrowUpRight size={15} aria-hidden="true" />
      </button>
    </section>
  );
}

export default function Admin() {
  const [activeSection, setActiveSection] = useState("overview");
  const [authState, setAuthState] = useState({ checking: true, configured: false, authenticated: false, email: "", error: "" });

  useEffect(() => {
    const controller = new AbortController();

    fetch(`${API_BASE_URL}/api/auth/session`, { credentials: "include", signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error(`Could not check admin session (${response.status}).`);
        return response.json();
      })
      .then(session => setAuthState({
        checking: false,
        configured: session.configured,
        authenticated: session.authenticated,
        email: session.email ?? "",
        error: "",
      }))
      .catch(error => {
        if (error.name !== "AbortError") {
          setAuthState({ checking: false, configured: false, authenticated: false, email: "", error: "Cannot reach the admin API. Start the backend and try again." });
        }
      });

    return () => controller.abort();
  }, []);

  async function logout() {
    try {
      await fetch(`${API_BASE_URL}/api/auth/logout`, { method: "POST", credentials: "include" });
    } finally {
      setAuthState(current => ({ ...current, authenticated: false, email: "" }));
    }
  }

  if (authState.checking) {
    return <main className="admin-auth-shell"><p className="admin-list-state">Checking admin session…</p></main>;
  }

  if (!authState.configured) {
    return <AdminLogin configurationMessage={authState.error || "Configure DEFAULT_EMAIL, DEFAULT_PASSWORD, and ADMIN_SESSION_SECRET (at least 32 characters) in backend/.env, then restart the backend."} />;
  }

  if (!authState.authenticated) {
    return <AdminLogin onLogin={email => setAuthState(current => ({ ...current, authenticated: true, email, error: "" }))} />;
  }

  const todayLabel = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date());
  const currentNav = NAV_ITEMS.find(({ id }) => id === activeSection);
  const pageTitle = activeSection === "overview"
    ? "Overview"
    : activeSection === "home"
      ? "Home page content"
      : PAGE_DETAILS[activeSection]?.title ?? "Home page content";

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link className="admin-brand" to="/" aria-label="Portfolio admin, return to public portfolio">
          <span className="admin-brand-mark">G</span>
          <span><strong>GIFTON</strong><small>PORTFOLIO CONTROL</small></span>
        </Link>

        <div className="admin-nav-label">Workspace</div>
        <nav className="admin-nav" aria-label="Admin dashboard">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              className={`admin-nav-item${activeSection === id ? " is-active" : ""}`}
              key={id}
              onClick={() => setActiveSection(id)}
              aria-current={activeSection === id ? "page" : undefined}
            >
              {createElement(Icon, { size: 18, "aria-hidden": true })}
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <button
            className={`admin-nav-item${activeSection === "settings" ? " is-active" : ""}`}
            onClick={() => setActiveSection("settings")}
            aria-current={activeSection === "settings" ? "page" : undefined}
          >
            <Settings2 size={18} aria-hidden="true" /><span>Settings</span>
          </button>
          <div className="admin-sidebar-status"><span /> Preview environment</div>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div className="admin-breadcrumb"><span>Portfolio</span><span>/</span><strong>{pageTitle}</strong></div>
          <div className="admin-topbar-actions">
            <Link className="admin-view-site" to="/" target="_blank" rel="noreferrer">
              View portfolio <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
            <button className="admin-logout-button" onClick={logout} title={`Sign out ${authState.email}`}>
              <LogOut size={15} aria-hidden="true" /> Sign out
            </button>
          </div>
        </header>

        <div className="admin-content">
          <div className="admin-preview-warning" role="status">
            <LockKeyhole size={17} aria-hidden="true" />
            <span><strong>Local-only editor.</strong> Content writes are restricted to this machine. Add authentication before hosting the admin dashboard.</span>
          </div>

          <div className="admin-page-heading">
            <div>
              <p className="admin-eyebrow">{todayLabel}</p>
              <h1>{activeSection === "overview" ? "Portfolio at a glance" : pageTitle}</h1>
              <p>{activeSection === "overview" ? "Your portfolio management workspace is taking shape." : currentNav?.label === "Analytics" ? PAGE_DETAILS.analytics.description : PAGE_DETAILS[activeSection]?.description ?? "Manage the content shown across your portfolio Home page."}</p>
            </div>
            <span className="admin-connection-badge"><span /> Setup in progress</span>
          </div>

          {activeSection === "overview" ? (
            <Overview onNavigate={setActiveSection} />
          ) : activeSection === "projects" ? (
            <ProjectManager />
          ) : activeSection === "experience" ? (
            <ExperienceManager />
          ) : activeSection === "home" ? (
            <HomeManager />
          ) : (
            <SectionPage section={activeSection} onNavigate={setActiveSection} />
          )}
        </div>
      </main>
    </div>
  );
}

function AdminLogin({ onLogin, configurationMessage = "" }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(configurationMessage);

  async function submit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? `Sign in failed (${response.status}).`);
      onLogin(result.email);
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="admin-auth-shell">
      <Link className="admin-brand admin-auth-brand" to="/" aria-label="Return to public portfolio">
        <span className="admin-brand-mark">G</span>
        <span><strong>GIFTON</strong><small>PORTFOLIO CONTROL</small></span>
      </Link>
      <form className="admin-auth-form" onSubmit={submit}>
        <p className="admin-eyebrow">Admin access</p>
        <h1>Sign in</h1>
        <p className="admin-section-description">Use the administrator credentials configured on the backend.</p>
        {error && <p className="admin-form-message is-error" role="alert">{error}</p>}
        <label>Email<input type="email" autoComplete="username" required value={email} onChange={event => setEmail(event.target.value)} /></label>
        <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={event => setPassword(event.target.value)} /></label>
        <button type="submit" className="admin-primary-button" disabled={submitting || Boolean(configurationMessage)}>
          {submitting ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </main>
  );
}