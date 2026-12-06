import { writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { jsPDF } from "jspdf";

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const outputPath = resolve(scriptDirectory, "../src/assets/Gifton_Mwange_CV.pdf");
const document = new jsPDF({ format: "a4", unit: "mm" });
const sidebarWidth = 65;
const mainX = 77;
const mainWidth = 120;
const colors = {
  sidebar: [43, 53, 72],
  ink: [43, 53, 72],
  muted: [83, 94, 110],
  white: [255, 255, 255],
  accent: [0, 157, 127],
  line: [218, 224, 231],
};

document.setFillColor(...colors.sidebar);
document.rect(0, 0, sidebarWidth, 297, "F");
document.setFillColor(70, 87, 116);
document.circle(32.5, 28, 15, "F");
document.setTextColor(...colors.white);
document.setFont("helvetica", "bold");
document.setFontSize(18);
document.text("GM", 32.5, 34, { align: "center" });

function drawSidebarHeading(label, y) {
  document.setFont("helvetica", "bold");
  document.setFontSize(11);
  document.setTextColor(...colors.white);
  document.text(label, 10, y);
  document.setDrawColor(93, 110, 139);
  document.line(10, y + 2, 55, y + 2);
}

function drawSidebarText(text, y, options = {}) {
  const { bold = false, size = 7.7, color = colors.white, width = 46 } = options;
  document.setFont("helvetica", bold ? "bold" : "normal");
  document.setFontSize(size);
  document.setTextColor(...color);
  const lines = document.splitTextToSize(text, width);
  document.text(lines, 10, y);
  return y + lines.length * size * 0.39;
}

function drawSectionHeading(label, y) {
  document.setFont("helvetica", "bold");
  document.setFontSize(12.5);
  document.setTextColor(...colors.ink);
  document.text(label, mainX, y);
  document.setDrawColor(...colors.accent);
  document.setLineWidth(0.7);
  document.line(mainX, y + 2, mainX + 13, y + 2);
  return y + 8;
}

function drawRole(title, period, bullets, y) {
  document.setFont("helvetica", "bold");
  document.setFontSize(8.7);
  document.setTextColor(...colors.ink);
  document.text(title, mainX, y);
  if (period) {
    document.setFont("helvetica", "normal");
    document.setFontSize(7.5);
    document.setTextColor(...colors.muted);
    document.text(period, mainX + mainWidth, y, { align: "right" });
  }
  let nextY = y + 4.2;
  bullets.forEach((bullet) => {
    document.setFont("helvetica", "normal");
    document.setFontSize(7.6);
    document.setTextColor(...colors.muted);
    const lines = document.splitTextToSize(`- ${bullet}`, mainWidth - 2);
    document.text(lines, mainX + 1, nextY);
    nextY += lines.length * 3.25;
  });
  return nextY + 2.2;
}

function drawProject(title, status, stack, description, y) {
  document.setFont("helvetica", "bold");
  document.setFontSize(8.1);
  document.setTextColor(...colors.ink);
  document.text(title, mainX, y);
  document.setFont("helvetica", "bold");
  document.setFontSize(7.2);
  document.setTextColor(...colors.accent);
  document.text(status, mainX + mainWidth, y, { align: "right" });
  let nextY = y + 3.4;
  document.setFont("helvetica", "bold");
  document.setFontSize(7.2);
  document.setTextColor(...colors.muted);
  document.text("Stack:", mainX, nextY);
  document.setFont("helvetica", "normal");
  document.text(stack, mainX + 9, nextY);
  nextY += 3.4;
  document.setFontSize(7.3);
  const lines = document.splitTextToSize(description, mainWidth);
  document.text(lines, mainX, nextY);
  return nextY + lines.length * 3.1 + 2.3;
}

drawSidebarHeading("Contact", 62);
let sidebarY = 70;
sidebarY = drawSidebarText("mwangegifton@gmail.com", sidebarY);
sidebarY = drawSidebarText("github.com/isikagifton123456789", sidebarY + 1);
drawSidebarText("linkedin.com/in/giftonmwange", sidebarY + 1);

drawSidebarHeading("Education", 105);
sidebarY = drawSidebarText("Dedan Kimathi University of Technology", 113, { bold: true, size: 8.1 });
sidebarY = drawSidebarText("BSc Information Technology", sidebarY + 1, { size: 7.8 });
drawSidebarText("2024 - 2028", sidebarY + 1, { size: 7.8 });

drawSidebarHeading("Technical Skills", 148);
sidebarY = drawSidebarText("LANGUAGES", 156, { bold: true, size: 7.2, color: [155, 175, 199] });
sidebarY = drawSidebarText("Python, JavaScript, TypeScript, Rust", sidebarY + 0.5);
sidebarY = drawSidebarText("FRONTEND", sidebarY + 2, { bold: true, size: 7.2, color: [155, 175, 199] });
sidebarY = drawSidebarText("React.js, Tailwind CSS", sidebarY + 0.5);
sidebarY = drawSidebarText("BACKEND", sidebarY + 2, { bold: true, size: 7.2, color: [155, 175, 199] });
sidebarY = drawSidebarText("Node.js, Express, Django, FastAPI, Axum (Rust)", sidebarY + 0.5);
sidebarY = drawSidebarText("DATABASES", sidebarY + 2, { bold: true, size: 7.2, color: [155, 175, 199] });
sidebarY = drawSidebarText("PostgreSQL, MongoDB, Firebase", sidebarY + 0.5);
sidebarY = drawSidebarText("ML / AI", sidebarY + 2, { bold: true, size: 7.2, color: [155, 175, 199] });
sidebarY = drawSidebarText("TensorFlow, scikit-learn, Pandas", sidebarY + 0.5);

drawSidebarHeading("Key Strengths", Math.max(244, sidebarY + 8));
drawSidebarText("API design, backend architecture, database management, full-stack development, problem solving, and delivering production systems.", Math.max(252, sidebarY + 16), { size: 7.5 });

document.setFont("helvetica", "bold");
document.setFontSize(23);
document.setTextColor(...colors.ink);
document.text("Gifton Isika Mwange", mainX, 22);
document.setFont("helvetica", "normal");
document.setFontSize(10.5);
document.setTextColor(...colors.muted);
document.text("Software Engineer | Backend, APIs & Full-Stack Development", mainX, 31);

document.setFontSize(8.1);
const profile = "Software Engineer with hands-on experience designing, building, and running live production systems, including backend services and APIs in Rust, Node.js, Django, and FastAPI. Skilled in API design, relational and document databases, and full-stack delivery for financial, investment, and property-management platforms. Also building machine-learning applications, with a spam-detection model in production.";
const profileLines = document.splitTextToSize(profile, mainWidth);
document.text(profileLines, mainX, 40);

let mainY = drawSectionHeading("Work Experience", 68);
mainY = drawRole("Backend Developer, Argus Trust", "", [
  "Built backend services and APIs in Rust using the Axum framework.",
  "Platform is live at argusttrust.com.",
], mainY);
mainY = drawRole("Backend Engineer, VeryDorm", "2025 - Present", [
  "Built backend systems and APIs supporting a scalable property-management platform.",
], mainY);
mainY = drawRole("Full Stack Developer, AM Nexus Capital", "2025 - Present", [
  "Developed a full-stack platform connecting startups and investors.",
], mainY);
mainY = drawRole("Volunteer Ambassador, IEEE YESIST12", "Jan 2025 - Apr 2025", [], mainY);
mainY = drawRole("Volunteer Ambassador, Power Learn Project", "May 2024 - Dec 2024", [], mainY);

mainY = drawSectionHeading("Projects", mainY + 2);
mainY = drawProject("WATTCHAIN", "PRODUCTION", "Python, PostgreSQL, Next.js, Flask, FastAPI, IoT", "IoT P2P green energy marketplace.", mainY);
mainY = drawProject("AM NEXUS CAPITAL", "LIVE", "React.js, Node.js, Firebase", "Advisory platform for enterprises and investors.", mainY);
mainY = drawProject("VERYDORM", "LIVE", "React.js, Node.js, Firebase", "Property-management platform integrating security and trust.", mainY);
mainY = drawProject("SPAM DETECTOR MODEL", "PRODUCTION", "Python, scikit-learn, MongoDB, Pandas, FastAPI", "Machine-learning spam detection system.", mainY);
mainY = drawProject("TREX COLLECTION", "PRODUCTION", "Python, Django", "E-commerce platform.", mainY);

const referenceHeadingY = Math.min(mainY + 1, 268);
drawSectionHeading("References", referenceHeadingY);
document.setFont("helvetica", "bold");
document.setFontSize(7.6);
document.setTextColor(...colors.ink);
document.text("Emmanuel Muthomi", mainX, referenceHeadingY + 8);
document.text("Michael Kinuthya", mainX + 61, referenceHeadingY + 8);
document.setFont("helvetica", "normal");
document.setFontSize(6.7);
document.setTextColor(...colors.muted);
document.text("Founder, VeryDorm", mainX, referenceHeadingY + 12);
document.text("Founder and CEO, Argus Trust", mainX + 61, referenceHeadingY + 12);
document.text("Phone: +254 798 597 532", mainX, referenceHeadingY + 16);
document.text("Phone: +254 746 043 054", mainX + 61, referenceHeadingY + 16);

writeFileSync(outputPath, new Uint8Array(document.output("arraybuffer")));
console.log(`Generated ${outputPath}`);