import { createElement, useState } from "react";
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
  LayoutDashboard,
  LockKeyhole,
  MonitorSmartphone,
  PanelsTopLeft,
  Settings2,
  UsersRound,
} from "lucide-react";
import "./Admin.css";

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
    notice: "Firebase content storage and Cloudinary image uploads are not connected yet.",
  },
  experience: {
    title: "Experience",
    description: "Manage roles, dates, descriptions, education, and skills.",
    icon: BriefcaseBusiness,
    notice: "Experience content is still stored in the website source code.",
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
            <li><span className="admin-setup-dot" />Firebase content database <span>Pending</span></li>
            <li><span className="admin-setup-dot" />Cloudinary image storage <span>Pending</span></li>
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
              <span><strong>{label}</strong><small>Content editor not connected</small></span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </button>
          ))}
        </div>
      </section>
    </>
  );
}

function SectionPage({ section, onNavigate }) {
  const details = PAGE_DETAILS[section] ?? {
    title: "Home page content",
    description: "Manage the content shown across your portfolio Home page.",
    icon: PanelsTopLeft,
    notice: "Firebase content storage is not connected yet.",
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
          <Link className="admin-view-site" to="/" target="_blank" rel="noreferrer">
            View portfolio <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </header>

        <div className="admin-content">
          <div className="admin-preview-warning" role="status">
            <LockKeyhole size={17} aria-hidden="true" />
            <span><strong>Preview only.</strong> Admin authentication and data connections are not configured. Do not deploy this route as a live admin panel yet.</span>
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
          ) : (
            <SectionPage section={activeSection} onNavigate={setActiveSection} />
          )}
        </div>
      </main>
    </div>
  );
}