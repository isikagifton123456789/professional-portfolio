export const INITIAL_CONTENT = {
  siteContent: [
    {
      id: "home",
      data: {
        sections: [
          {
            id: "hero",
            availability: "Open for collaborations and opportunities",
            headline: ["Software Engineer", "Backend, APIs & Full-Stack", "Development"],
            description: "Software Engineer with hands-on experience designing, building, and running live production systems, including backend services and APIs in Rust, Node.js, Django, and FastAPI. Skilled in API design, relational and document databases, and full-stack delivery for financial, investment, and property-management platforms. Also building machine-learning applications, with a spam-detection model in production.",
            profileImage: { type: "frontend-asset", value: "profile.jpeg" },
            status: "Open to work",
            actions: [
              { label: "View Work", href: "/project" },
              { label: "Download CV", asset: "Gifton_Mwange_CV.pdf" },
            ],
          },
          {
            id: "technical-stack",
            title: "Core Technical Stack",
            items: [
              { icon: "code", label: "Python" },
              { icon: "code", label: "JavaScript" },
              { icon: "code", label: "TypeScript" },
              { icon: "terminal", label: "Rust / Axum" },
              { icon: "code", label: "React.js" },
              { icon: "terminal", label: "Node.js" },
              { icon: "code", label: "FastAPI" },
              { icon: "storage", label: "PostgreSQL" },
            ],
          },
          {
            id: "expertise",
            cards: [
              {
                icon: "insights",
                title: "API design & backend architecture",
                description: "Designing backend services and APIs, with attention to clear contracts, maintainable architecture, and reliable data management.",
              },
              {
                icon: "code",
                title: "Production systems",
                description: "Hands-on experience building and running production services for financial, investment, and property-management platforms.",
              },
              {
                icon: "groups",
                title: "Full-stack & machine learning",
                description: "Delivering across frontend and backend, while also building machine-learning applications including a spam-detection model in production.",
              },
            ],
          },
        ],
        footer: {
          copyright: "2026 Gifton Isika. All rights reserved.",
          links: [
            { label: "GitHub", href: "https://github.com/isikagifton123456789" },
            { label: "LinkedIn", href: "https://www.linkedin.com/in/giftonmwange/" },
            { label: "Email", href: "mailto:mwangegifton@gmail.com" },
          ],
        },
      },
    },
    {
      id: "projects",
      data: {
        title: "Featured Projects",
        description: "Projects that reflect my passion for backend engineering, structured problem-solving, and building systems that align with real business needs.",
        availability: "Available for new opportunities",
        filters: ["All Projects", "React.js", "Python", "Node.js", "PostgreSQL", "MongoDB", "Firebase", "FastAPI", "Django", "scikit-learn", "Flask", "Next.js", "IoT", "Rust", "Portfolio Management", "Transactions", "Analytics"],
        callToAction: "Want to see more technical explorations?",
        githubUrl: "https://github.com/isikagifton123456789",
      },
    },
    {
      id: "experience",
      data: {
        title: "Experience & Skills",
        description: "Software Engineer with production experience across backend services, APIs, and full-stack platforms, alongside machine-learning applications.",
        entries: [
          {
            title: "Backend Developer and Product Analyst",
            period: "",
            company: "Argus Trust",
            icon: "terminal",
            active: true,
            bullets: ["Built backend services and APIs in Rust using the Axum framework.", "Platform is live at argusttrust.com."],
          },
          {
            title: "Backend Engineer",
            period: "2025 - Present",
            company: "VeryDorm",
            icon: "storage",
            active: true,
            bullets: ["Built backend systems and APIs supporting a scalable property-management platform."],
          },
          {
            title: "Full Stack Developer",
            period: "2025 - Present",
            company: "AM Nexus Capital",
            icon: "code",
            active: true,
            bullets: ["Developed a full-stack platform connecting startups and investors."],
          },
          {
            title: "Volunteer Ambassador",
            period: "Jan 2025 - Apr 2025",
            company: "IEEE YESIST12",
            icon: "groups",
            active: false,
            bullets: ["Promoted the initiative and encouraged students to take part in innovation challenges."],
          },
          {
            title: "Volunteer Ambassador",
            period: "May 2024 - Dec 2024",
            company: "Power Learn Project",
            icon: "school",
            active: false,
            bullets: ["Supported learner engagement and peer-to-peer learning initiatives."],
          },
        ],
        education: {
          institution: "Dedan Kimathi University of Technology",
          qualification: "BSc Information Technology",
          period: "2024 - 2028",
        },
        skillGroups: [
          { icon: "code", label: "Languages", skills: ["Python", "JavaScript", "TypeScript", "Rust"] },
          { icon: "desktop_windows", label: "Frontend", skills: ["React.js", "Tailwind CSS"] },
          { icon: "terminal", label: "Backend", skills: ["Node.js", "Express", "Django", "FastAPI", "Axum (Rust)"] },
          { icon: "storage", label: "Databases", skills: ["PostgreSQL", "MongoDB", "Firebase"] },
          { icon: "memory", label: "ML / AI", skills: ["TensorFlow", "scikit-learn", "Pandas"] },
        ],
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
      },
    },
  ],
  projects: [
    {
      id: "wattchain",
      data: {
        order: 0,
        tags: ["Python", "PostgreSQL", "Next.js", "Flask", "FastAPI", "IoT"],
        title: "WATTCHAIN",
        badge: "Production",
        description: "IoT peer-to-peer green energy marketplace.",
        media: [
          { type: "frontend-asset", value: "p2p IoT.png" },
          { type: "frontend-asset", value: "p2p website.png" },
        ],
      },
    },
    {
      id: "am-nexus-capital",
      data: {
        order: 1,
        tags: ["React.js", "Node.js", "Firebase"],
        title: "AM NEXUS CAPITAL",
        badge: "Live",
        description: "Advisory platform for enterprises and investors.",
        media: [{ type: "frontend-asset", value: "AmNexusCapital.png" }],
        liveUrl: "https://amnexuscapital.com/",
      },
    },
    {
      id: "verydorm",
      data: {
        order: 2,
        tags: ["React.js", "Node.js", "Firebase"],
        title: "VERYDORM",
        badge: "Live",
        description: "Property management platform integrating security and trust.",
        media: [{ type: "frontend-asset", value: "verydorm.png" }],
        liveUrl: "https://verydorm.com/",
      },
    },
    {
      id: "spam-detector-model",
      data: {
        order: 3,
        tags: ["Python", "scikit-learn", "MongoDB", "Pandas", "FastAPI"],
        title: "SPAM DETECTOR MODEL",
        badge: "Production",
        description: "Machine-learning spam detection system.",
        media: [{ type: "frontend-asset", value: "sparm detector model.mp4", mediaType: "video" }],
      },
    },
    {
      id: "trex-collection",
      data: {
        order: 4,
        tags: ["Python", "Django"],
        title: "TREX COLLECTION",
        badge: "Production",
        description: "E-commerce platform.",
        media: [{ type: "frontend-asset", value: "ecommerce site.jpg" }],
      },
    },
    {
      id: "argust-trust",
      data: {
        order: 5,
        tags: ["Rust", "Axum", "APIs", "Compliance"],
        title: "ARGUST TRUST",
        badge: "Live",
        description: "Digital verification network validating business registration, tax compliance, and operational footprints.",
        media: [{ type: "preview", value: "argust" }],
        liveUrl: "https://argusttrust.com/",
      },
    },
    {
      id: "fintrack",
      data: {
        order: 6,
        tags: ["Portfolio Management", "Transactions", "Analytics"],
        title: "FINTRACK",
        badge: "Live",
        description: "FinTrack is a portfolio and transaction tracker for analysts at a fictional investment operations team. Analysts can manage client portfolios, record buys and sells, and review holdings and indicative performance.",
        media: [{ type: "preview", value: "fintrack" }],
        liveUrl: "https://fin-track-eta-dusky.vercel.app/portfolios",
      },
    },
  ],
};