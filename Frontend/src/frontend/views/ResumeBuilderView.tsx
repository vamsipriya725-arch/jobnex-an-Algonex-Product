import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@/lib/nav";
import { useJobNex } from "@/frontend/context/JobNexContext";
import {
  FileText,
  Plus,
  Trash2,
  Copy,
  Download,
  Printer,
  Undo2,
  Redo2,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ArrowLeft,
  Search,
  ShieldCheck,
  Briefcase,
  GraduationCap,
  Code2,
  Award,
  User as UserIcon,
  FolderGit2,
  LayoutTemplate,
  Upload,
  Check,
  ChevronUp,
  ChevronDown,
  Target,
  Clock,
  Star,
} from "lucide-react";

type TemplateId = "modern" | "classic" | "minimal" | "executive";
type EditorTab =
  | "personal"
  | "summary"
  | "experience"
  | "education"
  | "skills"
  | "projects"
  | "certifications"
  | "ats"
  | "export";

interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  bullets: string[];
}

interface EducationItem {
  id: string;
  school: string;
  degree: string;
  field: string;
  location: string;
  graduationDate: string;
  gpa: string;
}

interface ProjectItem {
  id: string;
  name: string;
  techStack: string;
  url: string;
  description: string;
}

interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  date: string;
}

interface ResumeDocument {
  id: string;
  title: string;
  template: TemplateId;
  accentColor: string;
  isActive: boolean;
  updatedAt: string;
  personal: {
    fullName: string;
    headline: string;
    email: string;
    phone: string;
    location: string;
    linkedin: string;
    github: string;
    website: string;
  };
  summary: string;
  experience: ExperienceItem[];
  education: EducationItem[];
  skills: string[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
  targetJd: string;
}

const STORAGE_KEY = "jobnex_resume_builder_docs_v1";

const ACTION_VERBS = [
  "built",
  "developed",
  "designed",
  "engineered",
  "led",
  "launched",
  "improved",
  "increased",
  "reduced",
  "optimized",
  "automated",
  "architected",
  "delivered",
  "implemented",
  "created",
  "managed",
  "mentored",
  "scaled",
  "spearheaded",
  "streamlined",
  "deployed",
  "migrated",
];

const SUGGESTED_SKILLS = [
  "React",
  "TypeScript",
  "JavaScript",
  "Node.js",
  "Python",
  "SQL",
  "PostgreSQL",
  "MongoDB",
  "REST APIs",
  "GraphQL",
  "AWS",
  "Docker",
  "Kubernetes",
  "Git",
  "CI/CD",
  "Tailwind CSS",
  "Next.js",
  "FastAPI",
  "System Design",
  "Agile",
];

const COMMON_STOP_WORDS = new Set([
  "with",
  "that",
  "this",
  "from",
  "have",
  "will",
  "your",
  "their",
  "about",
  "into",
  "more",
  "than",
  "also",
  "such",
  "some",
  "what",
  "when",
  "where",
  "which",
  "while",
  "would",
  "should",
  "could",
  "must",
  "able",
  "work",
  "working",
  "team",
  "teams",
  "role",
  "years",
  "year",
  "experience",
  "strong",
  "good",
  "skills",
  "skill",
  "looking",
  "including",
  "across",
  "build",
  "building",
  "using",
  "based",
  "required",
  "preferred",
  "plus",
  "knowledge",
  "understanding",
  "hands",
  "ability",
  "company",
  "candidate",
  "responsibilities",
  "qualifications",
  "requirements",
  "degree",
  "computer",
  "science",
  "related",
  "field",
  "excellent",
  "communication",
  "written",
  "verbal",
  "collaborative",
  "environment",
  "fast",
  "paced",
  "other",
  "both",
  "over",
  "through",
  "between",
  "under",
  "after",
  "before",
  "well",
  "very",
  "high",
  "make",
  "help",
  "join",
  "opportunity",
  "position",
  "job",
  "description",
  "developer",
  "engineer",
  "senior",
  "junior",
  "full",
  "stack",
  "software",
]);

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function createSampleResume(
  prefill?: {
    name?: string | undefined;
    email?: string | undefined;
    phone?: string | undefined;
    headline?: string | undefined;
  },
  blank = false,
): ResumeDocument {
  const now = new Date().toISOString();
  if (blank) {
    return {
      id: uid("res"),
      title: "Untitled Resume",
      template: "modern",
      accentColor: "#646ca6",
      isActive: false,
      updatedAt: now,
      personal: {
        fullName: prefill?.name || "",
        headline: prefill?.headline || "",
        email: prefill?.email || "",
        phone: prefill?.phone || "",
        location: "",
        linkedin: "",
        github: "",
        website: "",
      },
      summary: "",
      experience: [],
      education: [],
      skills: [],
      projects: [],
      certifications: [],
      targetJd: "",
    };
  }

  return {
    id: uid("res"),
    title: "Full-Stack Engineer Resume",
    template: "modern",
    accentColor: "#646ca6",
    isActive: true,
    updatedAt: now,
    personal: {
      fullName: prefill?.name || "Your Name",
      headline: prefill?.headline || "Full-Stack Software Engineer",
      email: prefill?.email || "you@example.com",
      phone: prefill?.phone || "+91 98765 43210",
      location: "Hyderabad, India",
      linkedin: "linkedin.com/in/your-profile",
      github: "github.com/your-username",
      website: "",
    },
    summary:
      "Results-driven Full-Stack Engineer with 3+ years of experience building scalable React, TypeScript, and Node.js applications. Focused on clean architecture, performance optimization, and shipping user-facing features with measurable impact.",
    experience: [
      {
        id: uid("exp"),
        company: "Tech Innovators",
        role: "Software Engineer",
        location: "Hyderabad, India",
        startDate: "2023",
        endDate: "Present",
        current: true,
        bullets: [
          "Built and maintained React + TypeScript dashboards serving 25,000+ monthly active users, improving page load speed by 38%.",
          "Designed RESTful APIs with Node.js and PostgreSQL, reducing average endpoint latency from 420ms to 140ms.",
          "Automated CI/CD deployment workflows with Docker and GitHub Actions, cutting release cycles by 50%.",
        ],
      },
    ],
    education: [
      {
        id: uid("edu"),
        school: "Jawaharlal Nehru Technological University",
        degree: "Bachelor of Technology",
        field: "Computer Science & Engineering",
        location: "Hyderabad, India",
        graduationDate: "2023",
        gpa: "8.6 / 10",
      },
    ],
    skills: [
      "React",
      "TypeScript",
      "JavaScript",
      "Node.js",
      "Python",
      "PostgreSQL",
      "REST APIs",
      "Tailwind CSS",
      "Docker",
      "Git",
    ],
    projects: [
      {
        id: uid("prj"),
        name: "AI Career Assistant",
        techStack: "React, TypeScript, Supabase, Gemini API",
        url: "github.com/your-username/jobnex",
        description:
          "Developed an ATS resume analyzer and conversational career copilot with real-time streaming responses and OAuth authentication.",
      },
    ],
    certifications: [
      {
        id: uid("crt"),
        name: "AWS Certified Cloud Practitioner",
        issuer: "Amazon Web Services",
        date: "2024",
      },
    ],
    targetJd: "",
  };
}

function loadDocs(): ResumeDocument[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveDocs(docs: ResumeDocument[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(docs));
  } catch {
    // ignore storage quota errors
  }
}

function extractJdKeywords(jd: string): string[] {
  if (!jd.trim()) return [];
  const knownMatches: string[] = [];
  const lower = jd.toLowerCase();

  for (const s of SUGGESTED_SKILLS) {
    if (lower.includes(s.toLowerCase())) {
      knownMatches.push(s);
    }
  }

  const tokens = jd
    .replace(/[^a-zA-Z0-9+#./\s-]/g, " ")
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 4 && !COMMON_STOP_WORDS.has(w.toLowerCase()));

  const counts = new Map<string, { label: string; count: number }>();
  for (const t of tokens) {
    const key = t.toLowerCase();
    const existing = counts.get(key);
    if (existing) existing.count += 1;
    else counts.set(key, { label: t, count: 1 });
  }

  const extra = Array.from(counts.values())
    .sort((a, b) => b.count - a.count)
    .map((x) => x.label)
    .filter((w) => !knownMatches.some((k) => k.toLowerCase() === w.toLowerCase()))
    .slice(0, Math.max(0, 14 - knownMatches.length));

  return [...knownMatches, ...extra].slice(0, 16);
}

interface AtsCheck {
  label: string;
  passed: boolean;
  points: number;
  tip: string;
}

function computeAts(doc: ResumeDocument) {
  const fullText = [
    doc.personal.fullName,
    doc.personal.headline,
    doc.summary,
    ...doc.experience.flatMap((e) => [e.role, e.company, ...e.bullets]),
    ...doc.education.map((e) => `${e.degree} ${e.field} ${e.school}`),
    ...doc.skills,
    ...doc.projects.map((p) => `${p.name} ${p.techStack} ${p.description}`),
    ...doc.certifications.map((c) => `${c.name} ${c.issuer}`),
  ]
    .join(" ")
    .toLowerCase();

  const hasContact =
    Boolean(doc.personal.fullName.trim()) &&
    Boolean(doc.personal.email.trim()) &&
    Boolean(doc.personal.phone.trim()) &&
    Boolean(doc.personal.location.trim());

  const hasLinks = Boolean(doc.personal.linkedin.trim() || doc.personal.github.trim());
  const summaryWords = doc.summary.trim().split(/\s+/).filter(Boolean).length;
  const hasGoodSummary = summaryWords >= 20 && summaryWords <= 90;

  const allBullets = doc.experience.flatMap((e) => e.bullets.filter((b) => b.trim()));
  const hasBullets = allBullets.length >= 2;
  const quantifiedCount = allBullets.filter((b) => /\d+%|\$\d+|\d+\+|\d+\s?(ms|s|x|users|k|m)/i.test(b)).length;
  const actionVerbCount = allBullets.filter((b) =>
    ACTION_VERBS.some((v) => b.trim().toLowerCase().startsWith(v)),
  ).length;

  const hasSkills = doc.skills.length >= 6;
  const hasEdu = doc.education.length >= 1;
  const hasProjectsOrCerts = doc.projects.length >= 1 || doc.certifications.length >= 1;

  const jdKeywords = extractJdKeywords(doc.targetJd);
  const matchedKeywords = jdKeywords.filter((k) => fullText.includes(k.toLowerCase()));
  const missingKeywords = jdKeywords.filter((k) => !fullText.includes(k.toLowerCase()));

  const checks: AtsCheck[] = [
    {
      label: "Complete contact details",
      passed: hasContact,
      points: 15,
      tip: "Add full name, email, phone number, and city/country.",
    },
    {
      label: "Professional profile link",
      passed: hasLinks,
      points: 5,
      tip: "Include your LinkedIn or GitHub URL for recruiter verification.",
    },
    {
      label: "Concise professional summary (20–90 words)",
      passed: hasGoodSummary,
      points: 15,
      tip: `Current summary has ${summaryWords} words. Aim for 20–90 crisp words.`,
    },
    {
      label: "Strong experience bullet points",
      passed: hasBullets,
      points: 15,
      tip: "Add at least 2–3 achievement-oriented bullets under Experience.",
    },
    {
      label: "Quantified metrics in bullets",
      passed: quantifiedCount >= 1,
      points: 15,
      tip: "Include numbers (e.g., 35%, 25k+ users, 140ms) to prove impact.",
    },
    {
      label: "Starts bullets with action verbs",
      passed: actionVerbCount >= 1,
      points: 10,
      tip: "Lead bullets with verbs like Built, Designed, Optimized, or Led.",
    },
    {
      label: "Core skills listed (6+ skills)",
      passed: hasSkills,
      points: 10,
      tip: `You have ${doc.skills.length} skills. Add at least 6 relevant keywords.`,
    },
    {
      label: "Education section filled",
      passed: hasEdu,
      points: 10,
      tip: "Add at least one degree or certification program.",
    },
    {
      label: "Projects or certifications included",
      passed: hasProjectsOrCerts,
      points: 5,
      tip: "Adding projects or certifications boosts technical credibility.",
    },
  ];

  const baseScore = checks.reduce((sum, c) => sum + (c.passed ? c.points : 0), 0);
  const score =
    jdKeywords.length > 0
      ? Math.round(baseScore * 0.65 + (matchedKeywords.length / jdKeywords.length) * 100 * 0.35)
      : baseScore;

  return { score, checks, jdKeywords, matchedKeywords, missingKeywords };
}

function resumeToPlainText(doc: ResumeDocument): string {
  const lines: string[] = [];
  if (doc.personal.fullName) lines.push(doc.personal.fullName.toUpperCase());
  if (doc.personal.headline) lines.push(doc.personal.headline);
  const contact = [
    doc.personal.email,
    doc.personal.phone,
    doc.personal.location,
    doc.personal.linkedin,
    doc.personal.github,
    doc.personal.website,
  ].filter(Boolean);
  if (contact.length) lines.push(contact.join(" | "));
  lines.push("");

  if (doc.summary.trim()) {
    lines.push("SUMMARY");
    lines.push(doc.summary.trim());
    lines.push("");
  }

  if (doc.experience.length) {
    lines.push("EXPERIENCE");
    for (const e of doc.experience) {
      lines.push(`${e.role} — ${e.company} (${e.startDate} – ${e.current ? "Present" : e.endDate})`);
      if (e.location) lines.push(e.location);
      for (const b of e.bullets) {
        if (b.trim()) lines.push(`• ${b.trim()}`);
      }
      lines.push("");
    }
  }

  if (doc.skills.length) {
    lines.push("SKILLS");
    lines.push(doc.skills.join(", "));
    lines.push("");
  }

  if (doc.projects.length) {
    lines.push("PROJECTS");
    for (const p of doc.projects) {
      lines.push(`${p.name}${p.techStack ? ` (${p.techStack})` : ""}`);
      if (p.url) lines.push(p.url);
      if (p.description.trim()) lines.push(p.description.trim());
      lines.push("");
    }
  }

  if (doc.education.length) {
    lines.push("EDUCATION");
    for (const ed of doc.education) {
      lines.push(`${ed.degree}${ed.field ? ` in ${ed.field}` : ""} — ${ed.school}`);
      const meta = [ed.location, ed.graduationDate, ed.gpa ? `GPA: ${ed.gpa}` : ""].filter(Boolean);
      if (meta.length) lines.push(meta.join(" | "));
      lines.push("");
    }
  }

  if (doc.certifications.length) {
    lines.push("CERTIFICATIONS");
    for (const c of doc.certifications) {
      lines.push(`${c.name}${c.issuer ? ` — ${c.issuer}` : ""}${c.date ? ` (${c.date})` : ""}`);
    }
  }

  return lines.join("\n").trim();
}

function downloadBlob(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function ResumePreviewSheet({ doc }: { doc: ResumeDocument }) {
  const { personal, summary, experience, education, skills, projects, certifications, template } =
    doc;
  const accent = doc.accentColor || "#646ca6";

  const isClassic = template === "classic";
  const isMinimal = template === "minimal";
  const isExecutive = template === "executive";

  const contactItems = [
    personal.email,
    personal.phone,
    personal.location,
    personal.linkedin,
    personal.github,
    personal.website,
  ].filter(Boolean);

  const headingStyle: React.CSSProperties = isClassic
    ? {
        borderBottom: "1px solid #363a4e",
        color: "#1d1f2b",
        letterSpacing: "0.08em",
      }
    : isMinimal
      ? {
          color: "#363a4e",
          letterSpacing: "0.14em",
        }
      : {
          borderBottom: `2px solid ${accent}`,
          color: accent,
          letterSpacing: "0.08em",
        };

  return (
    <div
      className={`resume-print-sheet bg-white text-slate-900 shadow-lg border border-slate-200 rounded-md w-full mx-auto overflow-hidden ${
        isClassic ? "font-serif" : "font-sans"
      }`}
      style={{ maxWidth: "794px", minHeight: "980px" }}
    >
      {/* Header */}
      {isExecutive ? (
        <div
          className="px-8 py-6 text-white"
          style={{ backgroundColor: accent }}
        >
          <h1 className="text-2xl font-bold tracking-tight">
            {personal.fullName || "Your Name"}
          </h1>
          {personal.headline && (
            <p className="text-sm opacity-90 mt-1">{personal.headline}</p>
          )}
          {contactItems.length > 0 && (
            <p className="text-[11px] opacity-85 mt-3 leading-relaxed">
              {contactItems.join("  •  ")}
            </p>
          )}
        </div>
      ) : (
        <div
          className={`px-8 pt-8 pb-4 ${
            isClassic
              ? "text-center border-b border-slate-800"
              : isMinimal
                ? "text-left border-b border-slate-200"
                : "text-left border-b-2"
          }`}
          style={!isClassic && !isMinimal ? { borderColor: accent } : undefined}
        >
          <h1
            className="text-2xl font-bold tracking-tight text-slate-900"
            style={!isClassic && !isMinimal ? { color: "#1d1f2b" } : undefined}
          >
            {personal.fullName || "Your Name"}
          </h1>
          {personal.headline && (
            <p
              className="text-sm font-medium mt-0.5"
              style={!isClassic && !isMinimal ? { color: accent } : { color: "#565b7a" }}
            >
              {personal.headline}
            </p>
          )}
          {contactItems.length > 0 && (
            <p className="text-[11px] text-slate-600 mt-2.5 leading-relaxed">
              {contactItems.join("  |  ")}
            </p>
          )}
        </div>
      )}

      {/* Body */}
      <div className="px-8 py-6 space-y-5 text-[12px] leading-relaxed text-slate-800">
        {summary.trim() && (
          <section className="space-y-1.5">
            <h2 className="text-[11px] font-bold uppercase pb-1" style={headingStyle}>
              Professional Summary
            </h2>
            <p className="text-slate-700 whitespace-pre-line">{summary}</p>
          </section>
        )}

        {experience.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-[11px] font-bold uppercase pb-1" style={headingStyle}>
              Experience
            </h2>
            {experience.map((exp) => (
              <div key={exp.id} className="space-y-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-bold text-slate-900 text-[12.5px]">
                    {exp.role || "Role Title"}
                    {exp.company && (
                      <span className="font-medium text-slate-600"> — {exp.company}</span>
                    )}
                  </p>
                  <p className="text-[11px] text-slate-500 whitespace-nowrap">
                    {[exp.startDate, exp.current ? "Present" : exp.endDate]
                      .filter(Boolean)
                      .join(" – ")}
                  </p>
                </div>
                {exp.location && <p className="text-[11px] text-slate-500">{exp.location}</p>}
                {exp.bullets.filter((b) => b.trim()).length > 0 && (
                  <ul className="list-disc pl-4 space-y-1 text-slate-700 mt-1">
                    {exp.bullets
                      .filter((b) => b.trim())
                      .map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                  </ul>
                )}
              </div>
            ))}
          </section>
        )}

        {skills.length > 0 && (
          <section className="space-y-2">
            <h2 className="text-[11px] font-bold uppercase pb-1" style={headingStyle}>
              Skills
            </h2>
            {isClassic || isMinimal ? (
              <p className="text-slate-700">{skills.join(" • ")}</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {skills.map((skill) => (
                  <span
                    key={skill}
                    className="px-2 py-0.5 rounded text-[11px] font-medium bg-brand-50 text-slate-800 border border-slate-200"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            )}
          </section>
        )}

        {projects.length > 0 && (
          <section className="space-y-2.5">
            <h2 className="text-[11px] font-bold uppercase pb-1" style={headingStyle}>
              Projects
            </h2>
            {projects.map((prj) => (
              <div key={prj.id} className="space-y-0.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-bold text-slate-900">
                    {prj.name || "Project Name"}
                    {prj.techStack && (
                      <span className="font-normal text-slate-500 text-[11px]">
                        {" "}
                        | {prj.techStack}
                      </span>
                    )}
                  </p>
                  {prj.url && (
                    <span className="text-[11px] text-slate-500">{prj.url}</span>
                  )}
                </div>
                {prj.description.trim() && (
                  <p className="text-slate-700 whitespace-pre-line">{prj.description}</p>
                )}
              </div>
            ))}
          </section>
        )}

        {education.length > 0 && (
          <section className="space-y-2.5">
            <h2 className="text-[11px] font-bold uppercase pb-1" style={headingStyle}>
              Education
            </h2>
            {education.map((edu) => (
              <div key={edu.id} className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <p className="font-bold text-slate-900">
                    {edu.degree || "Degree"}
                    {edu.field ? ` in ${edu.field}` : ""}
                  </p>
                  <p className="text-slate-600 text-[11.5px]">
                    {edu.school || "University"}
                    {edu.location ? `, ${edu.location}` : ""}
                    {edu.gpa ? ` • GPA: ${edu.gpa}` : ""}
                  </p>
                </div>
                {edu.graduationDate && (
                  <p className="text-[11px] text-slate-500">{edu.graduationDate}</p>
                )}
              </div>
            ))}
          </section>
        )}

        {certifications.length > 0 && (
          <section className="space-y-1.5">
            <h2 className="text-[11px] font-bold uppercase pb-1" style={headingStyle}>
              Certifications
            </h2>
            <ul className="space-y-1 text-slate-700">
              {certifications.map((cert) => (
                <li key={cert.id} className="flex flex-wrap items-baseline justify-between gap-2">
                  <span>
                    <strong className="text-slate-900">{cert.name || "Certification"}</strong>
                    {cert.issuer ? ` — ${cert.issuer}` : ""}
                  </span>
                  {cert.date && <span className="text-[11px] text-slate-500">{cert.date}</span>}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}

export function ResumeBuilderView() {
  const { currentUser, isLoggedIn } = useJobNex();

  const [docs, setDocs] = useState<ResumeDocument[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<EditorTab>("personal");
  const [searchQuery, setSearchQuery] = useState("");
  const [newSkill, setNewSkill] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [copiedText, setCopiedText] = useState(false);
  const [mobilePane, setMobilePane] = useState<"edit" | "preview">("edit");

  // Undo / Redo history for current editing doc
  const [past, setPast] = useState<ResumeDocument[]>([]);
  const [future, setFuture] = useState<ResumeDocument[]>([]);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    const existing = loadDocs();
    if (existing.length > 0) {
      setDocs(existing);
    } else {
      const sample = createSampleResume({
        name: isLoggedIn ? currentUser?.name : undefined,
        email: isLoggedIn ? currentUser?.email : undefined,
        phone: isLoggedIn ? currentUser?.phone : undefined,
        headline: isLoggedIn ? currentUser?.headline : undefined,
      });
      setDocs([sample]);
      saveDocs([sample]);
    }
    setHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentDoc = useMemo(
    () => docs.find((d) => d.id === editingId) || null,
    [docs, editingId],
  );

  const ats = useMemo(() => (currentDoc ? computeAts(currentDoc) : null), [currentDoc]);

  const persistDocs = (nextDocs: ResumeDocument[]) => {
    setDocs(nextDocs);
    saveDocs(nextDocs);
  };

  const updateCurrentDoc = (updater: (prev: ResumeDocument) => ResumeDocument, recordHistory = true) => {
    if (!currentDoc) return;
    if (recordHistory) {
      setPast((prev) => [...prev.slice(-24), currentDoc]);
      setFuture([]);
    }
    const updated: ResumeDocument = {
      ...updater(currentDoc),
      updatedAt: new Date().toISOString(),
    };
    const nextDocs = docs.map((d) => (d.id === currentDoc.id ? updated : d));
    persistDocs(nextDocs);
  };

  const handleUndo = () => {
    const previous = past[past.length - 1];
    if (!previous || !currentDoc) return;
    setPast((prev) => prev.slice(0, -1));
    setFuture((prev) => [currentDoc, ...prev.slice(0, 24)]);
    persistDocs(docs.map((d) => (d.id === currentDoc.id ? previous : d)));
  };

  const handleRedo = () => {
    const next = future[0];
    if (!next || !currentDoc) return;
    setFuture((prev) => prev.slice(1));
    setPast((prev) => [...prev.slice(-24), currentDoc]);
    persistDocs(docs.map((d) => (d.id === currentDoc.id ? next : d)));
  };

  const handleCreateResume = (blank: boolean) => {
    const newDoc = createSampleResume(
      {
        name: isLoggedIn ? currentUser?.name : undefined,
        email: isLoggedIn ? currentUser?.email : undefined,
        phone: isLoggedIn ? currentUser?.phone : undefined,
        headline: isLoggedIn ? currentUser?.headline : undefined,
      },
      blank,
    );
    newDoc.isActive = docs.length === 0;
    const next = [newDoc, ...docs];
    persistDocs(next);
    setPast([]);
    setFuture([]);
    setActiveTab("personal");
    setEditingId(newDoc.id);
    showToast(blank ? "Blank resume created!" : "Sample resume created!");
  };

  const handleDuplicate = (doc: ResumeDocument) => {
    const copy: ResumeDocument = {
      ...JSON.parse(JSON.stringify(doc)),
      id: uid("res"),
      title: `${doc.title} (Copy)`,
      isActive: false,
      updatedAt: new Date().toISOString(),
    };
    persistDocs([copy, ...docs]);
    showToast("Resume duplicated.");
  };

  const handleDelete = (id: string) => {
    const next = docs.filter((d) => d.id !== id);
    const first = next[0];
    if (first && !next.some((d) => d.isActive)) {
      next[0] = { ...first, isActive: true };
    }
    persistDocs(next);
    if (editingId === id) setEditingId(null);
    showToast("Resume deleted.");
  };

  const handleSetActive = (id: string) => {
    persistDocs(docs.map((d) => ({ ...d, isActive: d.id === id })));
    showToast("Active resume updated.");
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || "{}"));
        if (!parsed || typeof parsed !== "object" || !parsed.personal) {
          showToast("Invalid resume JSON file.");
          return;
        }
        const imported: ResumeDocument = {
          ...createSampleResume(undefined, true),
          ...parsed,
          id: uid("res"),
          title: parsed.title || file.name.replace(/\.json$/i, ""),
          updatedAt: new Date().toISOString(),
        };
        persistDocs([imported, ...docs]);
        setEditingId(imported.id);
        showToast("Resume imported successfully!");
      } catch {
        showToast("Could not parse JSON file.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleAddSkill = (skill: string) => {
    const clean = skill.trim();
    if (!clean || !currentDoc) return;
    if (currentDoc.skills.some((s) => s.toLowerCase() === clean.toLowerCase())) {
      setNewSkill("");
      return;
    }
    updateCurrentDoc((d) => ({ ...d, skills: [...d.skills, clean] }));
    setNewSkill("");
  };

  const filteredDocs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return docs;
    return docs.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        d.personal.fullName.toLowerCase().includes(q) ||
        d.personal.headline.toLowerCase().includes(q),
    );
  }, [docs, searchQuery]);

  if (!hydrated) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center text-sm text-slate-500">
        Loading Resume Builder…
      </div>
    );
  }

  // =========================================================================
  // DASHBOARD VIEW (No resume currently open)
  // =========================================================================
  if (!currentDoc) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {toast && (
          <div className="fixed top-20 right-6 z-50 bg-white border border-slate-200 shadow-xl rounded-xl px-4 py-3 flex items-center gap-2.5 text-xs font-semibold text-slate-800">
            <CheckCircle2 className="w-4 h-4 text-brand-600" />
            <span>{toast}</span>
          </div>
        )}

        {/* Hero */}
        <div className="relative overflow-hidden bg-gradient-to-r from-brand-700 via-brand-600 to-brand-500 rounded-2xl p-6 sm:p-8 text-white shadow-lg">
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>AI-Ready ATS Resume Architect</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                JobNex Resume Builder
              </h1>
              <p className="text-sm text-white/90 leading-relaxed">
                Create, tailor, and score recruiter-ready resumes engineered for modern Applicant
                Tracking Systems. Everything saves automatically to your browser.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link
                href="/resume-privacy"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-xs sm:text-sm border border-white/25 transition-colors"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Resume & Privacy</span>
              </Link>
              <button
                type="button"
                onClick={() => handleCreateResume(false)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-brand-700 hover:bg-brand-50 font-bold text-xs sm:text-sm shadow-md transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>New Resume</span>
              </button>
            </div>
          </div>
        </div>

        {/* Actions Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search your resumes…"
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-400"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleCreateResume(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white text-slate-700 border border-slate-200 rounded-xl hover:bg-brand-50 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-brand-600" />
              Start Blank
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white text-slate-700 border border-slate-200 rounded-xl hover:bg-brand-50 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-brand-600" />
              Import JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportJson}
              className="hidden"
            />
          </div>
        </div>

        {/* Resumes Grid */}
        {filteredDocs.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">No resumes yet</h2>
              <p className="text-xs text-slate-500 mt-1">
                Create a sample resume to get started or build one from scratch.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleCreateResume(false)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Create Sample Resume
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredDocs.map((doc) => {
              const docAts = computeAts(doc);
              return (
                <div
                  key={doc.id}
                  className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4 hover:shadow-md transition-shadow"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-sm font-bold text-slate-900 truncate">{doc.title}</h3>
                          {doc.isActive && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-brand-50 text-brand-700 border border-brand-200 text-[10px] font-bold">
                              <Star className="w-2.5 h-2.5 fill-brand-600" />
                              Active
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 truncate mt-0.5">
                          {doc.personal.headline || "Add a target role title"}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 px-2.5 py-1 rounded-lg text-xs font-bold border ${
                          docAts.score >= 80
                            ? "bg-brand-50 text-brand-700 border-brand-200"
                            : "bg-amber-50 text-amber-700 border-amber-200"
                        }`}
                      >
                        ATS {docAts.score}%
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                      <span className="inline-flex items-center gap-1 capitalize">
                        <LayoutTemplate className="w-3.5 h-3.5" />
                        {doc.template}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {new Date(doc.updatedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => {
                        setPast([]);
                        setFuture([]);
                        setActiveTab("personal");
                        setEditingId(doc.id);
                      }}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      Open Editor
                    </button>
                    {!doc.isActive && (
                      <button
                        type="button"
                        onClick={() => handleSetActive(doc.id)}
                        title="Set as Active"
                        className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-brand-600 hover:bg-brand-50 cursor-pointer"
                      >
                        <Star className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDuplicate(doc)}
                      title="Duplicate"
                      className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-brand-600 hover:bg-brand-50 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(doc.id)}
                      title="Delete"
                      className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-amber-700 hover:bg-amber-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // EDITOR VIEW
  // =========================================================================
  const tabs: Array<{ id: EditorTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: "personal", label: "Personal", icon: UserIcon },
    { id: "summary", label: "Summary", icon: FileText },
    { id: "experience", label: "Experience", icon: Briefcase },
    { id: "education", label: "Education", icon: GraduationCap },
    { id: "skills", label: "Skills", icon: Code2 },
    { id: "projects", label: "Projects", icon: FolderGit2 },
    { id: "certifications", label: "Certs", icon: Award },
    { id: "ats", label: `ATS (${ats?.score ?? 0}%)`, icon: Target },
    { id: "export", label: "Export", icon: Download },
  ];

  const inputClass =
    "w-full px-3 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-400 text-slate-900 placeholder:text-slate-400";
  const labelClass = "block text-[11px] font-semibold text-slate-600 mb-1";

  return (
    <div className="max-w-[1440px] mx-auto px-3 sm:px-6 py-5 space-y-4">
      {toast && (
        <div className="fixed top-20 right-6 z-50 bg-white border border-slate-200 shadow-xl rounded-xl px-4 py-3 flex items-center gap-2.5 text-xs font-semibold text-slate-800 print:hidden">
          <CheckCircle2 className="w-4 h-4 text-brand-600" />
          <span>{toast}</span>
        </div>
      )}

      {/* Editor Top Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-xs print:hidden">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={() => setEditingId(null)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-brand-50 cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All Resumes
          </button>
          <input
            type="text"
            value={currentDoc.title}
            onChange={(e) =>
              updateCurrentDoc((d) => ({ ...d, title: e.target.value }), false)
            }
            aria-label="Resume title"
            className="min-w-0 flex-1 max-w-xs px-2.5 py-1 text-sm font-bold text-slate-900 bg-transparent border border-transparent hover:border-slate-200 focus:border-brand-400 focus:bg-white rounded-lg focus:outline-none"
          />
          <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
            <CheckCircle2 className="w-3.5 h-3.5 text-brand-600" />
            Saved locally
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span
            className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${
              (ats?.score ?? 0) >= 80
                ? "bg-brand-50 text-brand-700 border-brand-200"
                : "bg-amber-50 text-amber-700 border-amber-200"
            }`}
          >
            ATS {ats?.score ?? 0}%
          </span>

          <button
            type="button"
            onClick={handleUndo}
            disabled={!past.length}
            title="Undo"
            className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-brand-50 disabled:opacity-40 cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={!future.length}
            title="Redo"
            className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-brand-50 disabled:opacity-40 cursor-pointer"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold cursor-pointer shadow-xs"
          >
            <Printer className="w-3.5 h-3.5" />
            Print / PDF
          </button>
        </div>
      </div>

      {/* Mobile Pane Toggle */}
      <div className="flex lg:hidden gap-2 print:hidden">
        <button
          type="button"
          onClick={() => setMobilePane("edit")}
          className={`flex-1 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
            mobilePane === "edit"
              ? "bg-brand-600 text-white border-brand-600"
              : "bg-white text-slate-700 border-slate-200"
          }`}
        >
          Editor
        </button>
        <button
          type="button"
          onClick={() => setMobilePane("preview")}
          className={`flex-1 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
            mobilePane === "preview"
              ? "bg-brand-600 text-white border-brand-600"
              : "bg-white text-slate-700 border-slate-200"
          }`}
        >
          Live Preview
        </button>
      </div>

      {/* Main Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT EDITOR PANEL */}
        <div
          className={`lg:col-span-5 space-y-4 print:hidden ${
            mobilePane === "preview" ? "hidden lg:block" : "block"
          }`}
        >
          {/* Section Tabs */}
          <div className="bg-white border border-slate-200 rounded-2xl p-2 flex flex-wrap gap-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-brand-600 text-white"
                      : "text-slate-600 hover:bg-brand-50 hover:text-slate-900"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Active Section Form */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            {activeTab === "personal" && (
              <div className="space-y-3">
                <h2 className="text-sm font-bold text-slate-900">Personal Details</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Full Name</label>
                    <input
                      className={inputClass}
                      value={currentDoc.personal.fullName}
                      onChange={(e) =>
                        updateCurrentDoc((d) => ({
                          ...d,
                          personal: { ...d.personal, fullName: e.target.value },
                        }))
                      }
                      placeholder="Jane Doe"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Target Role / Headline</label>
                    <input
                      className={inputClass}
                      value={currentDoc.personal.headline}
                      onChange={(e) =>
                        updateCurrentDoc((d) => ({
                          ...d,
                          personal: { ...d.personal, headline: e.target.value },
                        }))
                      }
                      placeholder="Full-Stack Software Engineer"
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Email</label>
                    <input
                      type="email"
                      className={inputClass}
                      value={currentDoc.personal.email}
                      onChange={(e) =>
                        updateCurrentDoc((d) => ({
                          ...d,
                          personal: { ...d.personal, email: e.target.value },
                        }))
                      }
                      placeholder="you@example.com"
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Phone</label>
                    <input
                      className={inputClass}
                      value={currentDoc.personal.phone}
                      onChange={(e) =>
                        updateCurrentDoc((d) => ({
                          ...d,
                          personal: { ...d.personal, phone: e.target.value },
                        }))
                      }
                      placeholder="+91 98765 43210"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Location</label>
                    <input
                      className={inputClass}
                      value={currentDoc.personal.location}
                      onChange={(e) =>
                        updateCurrentDoc((d) => ({
                          ...d,
                          personal: { ...d.personal, location: e.target.value },
                        }))
                      }
                      placeholder="Hyderabad, India"
                    />
                  </div>
                  <div>
                    <label className={labelClass}>LinkedIn</label>
                    <input
                      className={inputClass}
                      value={currentDoc.personal.linkedin}
                      onChange={(e) =>
                        updateCurrentDoc((d) => ({
                          ...d,
                          personal: { ...d.personal, linkedin: e.target.value },
                        }))
                      }
                      placeholder="linkedin.com/in/..."
                    />
                  </div>
                  <div>
                    <label className={labelClass}>GitHub</label>
                    <input
                      className={inputClass}
                      value={currentDoc.personal.github}
                      onChange={(e) =>
                        updateCurrentDoc((d) => ({
                          ...d,
                          personal: { ...d.personal, github: e.target.value },
                        }))
                      }
                      placeholder="github.com/..."
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Portfolio / Website</label>
                    <input
                      className={inputClass}
                      value={currentDoc.personal.website}
                      onChange={(e) =>
                        updateCurrentDoc((d) => ({
                          ...d,
                          personal: { ...d.personal, website: e.target.value },
                        }))
                      }
                      placeholder="yourportfolio.dev"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === "summary" && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-slate-900">Professional Summary</h2>
                  <span className="text-[11px] text-slate-500">
                    {currentDoc.summary.trim().split(/\s+/).filter(Boolean).length} words
                  </span>
                </div>
                <textarea
                  rows={6}
                  className={inputClass}
                  value={currentDoc.summary}
                  onChange={(e) => updateCurrentDoc((d) => ({ ...d, summary: e.target.value }))}
                  placeholder="Write a 2–4 sentence pitch highlighting your years of experience, core tech stack, and measurable impact..."
                />
                <p className="text-[11px] text-slate-500">
                  Tip: Aim for 20–90 words with your target role title and top 2–3 achievements.
                </p>
              </div>
            )}

            {activeTab === "experience" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-slate-900">Experience</h2>
                  <button
                    type="button"
                    onClick={() =>
                      updateCurrentDoc((d) => ({
                        ...d,
                        experience: [
                          ...d.experience,
                          {
                            id: uid("exp"),
                            company: "",
                            role: "",
                            location: "",
                            startDate: "",
                            endDate: "",
                            current: false,
                            bullets: [""],
                          },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-brand-600 text-white text-[11px] font-semibold hover:bg-brand-700 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Role
                  </button>
                </div>

                {currentDoc.experience.length === 0 && (
                  <p className="text-xs text-slate-500">No work experience added yet.</p>
                )}

                {currentDoc.experience.map((exp, idx) => (
                  <div
                    key={exp.id}
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800">
                        {exp.role || exp.company || `Role #${idx + 1}`}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() =>
                            updateCurrentDoc((d) => {
                              const arr = [...d.experience];
                              const prevItem = arr[idx - 1];
                              const currItem = arr[idx];
                              if (prevItem && currItem) {
                                arr[idx - 1] = currItem;
                                arr[idx] = prevItem;
                              }
                              return { ...d, experience: arr };
                            })
                          }
                          className="p-1 text-slate-500 hover:text-slate-900 disabled:opacity-30 cursor-pointer"
                        >
                          <ChevronUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === currentDoc.experience.length - 1}
                          onClick={() =>
                            updateCurrentDoc((d) => {
                              const arr = [...d.experience];
                              const currItem = arr[idx];
                              const nextItem = arr[idx + 1];
                              if (currItem && nextItem) {
                                arr[idx] = nextItem;
                                arr[idx + 1] = currItem;
                              }
                              return { ...d, experience: arr };
                            })
                          }
                          className="p-1 text-slate-500 hover:text-slate-900 disabled:opacity-30 cursor-pointer"
                        >
                          <ChevronDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateCurrentDoc((d) => ({
                              ...d,
                              experience: d.experience.filter((item) => item.id !== exp.id),
                            }))
                          }
                          className="p-1 text-slate-400 hover:text-amber-700 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className={labelClass}>Role Title</label>
                        <input
                          className={inputClass}
                          value={exp.role}
                          onChange={(e) =>
                            updateCurrentDoc((d) => ({
                              ...d,
                              experience: d.experience.map((x) =>
                                x.id === exp.id ? { ...x, role: e.target.value } : x,
                              ),
                            }))
                          }
                          placeholder="Software Engineer"
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Company</label>
                        <input
                          className={inputClass}
                          value={exp.company}
                          onChange={(e) =>
                            updateCurrentDoc((d) => ({
                              ...d,
                              experience: d.experience.map((x) =>
                                x.id === exp.id ? { ...x, company: e.target.value } : x,
                              ),
                            }))
                          }
                          placeholder="Acme Corp"
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Start Date</label>
                        <input
                          className={inputClass}
                          value={exp.startDate}
                          onChange={(e) =>
                            updateCurrentDoc((d) => ({
                              ...d,
                              experience: d.experience.map((x) =>
                                x.id === exp.id ? { ...x, startDate: e.target.value } : x,
                              ),
                            }))
                          }
                          placeholder="2023"
                        />
                      </div>
                      <div>
                        <label className={labelClass}>End Date</label>
                        <input
                          className={inputClass}
                          disabled={exp.current}
                          value={exp.current ? "Present" : exp.endDate}
                          onChange={(e) =>
                            updateCurrentDoc((d) => ({
                              ...d,
                              experience: d.experience.map((x) =>
                                x.id === exp.id ? { ...x, endDate: e.target.value } : x,
                              ),
                            }))
                          }
                          placeholder="2025"
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Location</label>
                        <input
                          className={inputClass}
                          value={exp.location}
                          onChange={(e) =>
                            updateCurrentDoc((d) => ({
                              ...d,
                              experience: d.experience.map((x) =>
                                x.id === exp.id ? { ...x, location: e.target.value } : x,
                              ),
                            }))
                          }
                          placeholder="Remote / City"
                        />
                      </div>
                      <label className="flex items-center gap-2 text-xs text-slate-600 self-end pb-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={exp.current}
                          onChange={(e) =>
                            updateCurrentDoc((d) => ({
                              ...d,
                              experience: d.experience.map((x) =>
                                x.id === exp.id ? { ...x, current: e.target.checked } : x,
                              ),
                            }))
                          }
                        />
                        Currently working here
                      </label>
                    </div>

                    <div className="space-y-2">
                      <label className={labelClass}>Achievement Bullets</label>
                      {exp.bullets.map((b, bi) => (
                        <div key={bi} className="flex items-start gap-2">
                          <textarea
                            rows={2}
                            className={inputClass}
                            value={b}
                            onChange={(e) =>
                              updateCurrentDoc((d) => ({
                                ...d,
                                experience: d.experience.map((x) =>
                                  x.id === exp.id
                                    ? {
                                        ...x,
                                        bullets: x.bullets.map((old, j) =>
                                          j === bi ? e.target.value : old,
                                        ),
                                      }
                                    : x,
                                ),
                              }))
                            }
                            placeholder="Improved API latency by 40% using caching..."
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateCurrentDoc((d) => ({
                                ...d,
                                experience: d.experience.map((x) =>
                                  x.id === exp.id
                                    ? {
                                        ...x,
                                        bullets: x.bullets.filter((_, j) => j !== bi),
                                      }
                                    : x,
                                ),
                              }))
                            }
                            className="p-2 text-slate-400 hover:text-amber-700 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() =>
                          updateCurrentDoc((d) => ({
                            ...d,
                            experience: d.experience.map((x) =>
                              x.id === exp.id ? { ...x, bullets: [...x.bullets, ""] } : x,
                            ),
                          }))
                        }
                        className="text-[11px] font-semibold text-brand-700 hover:underline cursor-pointer"
                      >
                        + Add bullet
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "education" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-slate-900">Education</h2>
                  <button
                    type="button"
                    onClick={() =>
                      updateCurrentDoc((d) => ({
                        ...d,
                        education: [
                          ...d.education,
                          {
                            id: uid("edu"),
                            school: "",
                            degree: "",
                            field: "",
                            location: "",
                            graduationDate: "",
                            gpa: "",
                          },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-brand-600 text-white text-[11px] font-semibold hover:bg-brand-700 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Education
                  </button>
                </div>

                {currentDoc.education.map((edu, idx) => (
                  <div
                    key={edu.id}
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800">
                        {edu.school || `Education #${idx + 1}`}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateCurrentDoc((d) => ({
                            ...d,
                            education: d.education.filter((x) => x.id !== edu.id),
                          }))
                        }
                        className="p-1 text-slate-400 hover:text-amber-700 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div className="sm:col-span-2">
                        <label className={labelClass}>Institution</label>
                        <input
                          className={inputClass}
                          value={edu.school}
                          onChange={(e) =>
                            updateCurrentDoc((d) => ({
                              ...d,
                              education: d.education.map((x) =>
                                x.id === edu.id ? { ...x, school: e.target.value } : x,
                              ),
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Degree</label>
                        <input
                          className={inputClass}
                          value={edu.degree}
                          onChange={(e) =>
                            updateCurrentDoc((d) => ({
                              ...d,
                              education: d.education.map((x) =>
                                x.id === edu.id ? { ...x, degree: e.target.value } : x,
                              ),
                            }))
                          }
                          placeholder="B.Tech"
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Field of Study</label>
                        <input
                          className={inputClass}
                          value={edu.field}
                          onChange={(e) =>
                            updateCurrentDoc((d) => ({
                              ...d,
                              education: d.education.map((x) =>
                                x.id === edu.id ? { ...x, field: e.target.value } : x,
                              ),
                            }))
                          }
                          placeholder="Computer Science"
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Graduation Year</label>
                        <input
                          className={inputClass}
                          value={edu.graduationDate}
                          onChange={(e) =>
                            updateCurrentDoc((d) => ({
                              ...d,
                              education: d.education.map((x) =>
                                x.id === edu.id ? { ...x, graduationDate: e.target.value } : x,
                              ),
                            }))
                          }
                          placeholder="2024"
                        />
                      </div>
                      <div>
                        <label className={labelClass}>GPA / Grade</label>
                        <input
                          className={inputClass}
                          value={edu.gpa}
                          onChange={(e) =>
                            updateCurrentDoc((d) => ({
                              ...d,
                              education: d.education.map((x) =>
                                x.id === edu.id ? { ...x, gpa: e.target.value } : x,
                              ),
                            }))
                          }
                          placeholder="8.6 / 10"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className={labelClass}>Location</label>
                        <input
                          className={inputClass}
                          value={edu.location}
                          onChange={(e) =>
                            updateCurrentDoc((d) => ({
                              ...d,
                              education: d.education.map((x) =>
                                x.id === edu.id ? { ...x, location: e.target.value } : x,
                              ),
                            }))
                          }
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "skills" && (
              <div className="space-y-4">
                <h2 className="text-sm font-bold text-slate-900">Skills</h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleAddSkill(newSkill);
                  }}
                  className="flex gap-2"
                >
                  <input
                    className={inputClass}
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    placeholder="Add a skill (e.g. TypeScript, AWS)..."
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 rounded-lg bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 cursor-pointer shrink-0"
                  >
                    Add
                  </button>
                </form>

                <div className="flex flex-wrap gap-1.5">
                  {currentDoc.skills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-brand-50 border border-brand-200 text-xs font-medium text-slate-800"
                    >
                      {skill}
                      <button
                        type="button"
                        onClick={() =>
                          updateCurrentDoc((d) => ({
                            ...d,
                            skills: d.skills.filter((s) => s !== skill),
                          }))
                        }
                        className="text-slate-400 hover:text-amber-700 cursor-pointer"
                        aria-label={`Remove ${skill}`}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>

                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <p className="text-[11px] font-semibold text-slate-500">Quick-add suggestions</p>
                  <div className="flex flex-wrap gap-1.5">
                    {SUGGESTED_SKILLS.filter(
                      (s) => !currentDoc.skills.some((x) => x.toLowerCase() === s.toLowerCase()),
                    )
                      .slice(0, 12)
                      .map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => handleAddSkill(s)}
                          className="px-2 py-1 rounded-lg border border-dashed border-slate-300 text-[11px] text-slate-600 hover:border-brand-400 hover:text-brand-700 hover:bg-brand-50 cursor-pointer"
                        >
                          + {s}
                        </button>
                      ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "projects" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-slate-900">Projects</h2>
                  <button
                    type="button"
                    onClick={() =>
                      updateCurrentDoc((d) => ({
                        ...d,
                        projects: [
                          ...d.projects,
                          { id: uid("prj"), name: "", techStack: "", url: "", description: "" },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-brand-600 text-white text-[11px] font-semibold hover:bg-brand-700 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Project
                  </button>
                </div>

                {currentDoc.projects.map((prj, idx) => (
                  <div
                    key={prj.id}
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800">
                        {prj.name || `Project #${idx + 1}`}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateCurrentDoc((d) => ({
                            ...d,
                            projects: d.projects.filter((x) => x.id !== prj.id),
                          }))
                        }
                        className="p-1 text-slate-400 hover:text-amber-700 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className={labelClass}>Project Name</label>
                        <input
                          className={inputClass}
                          value={prj.name}
                          onChange={(e) =>
                            updateCurrentDoc((d) => ({
                              ...d,
                              projects: d.projects.map((x) =>
                                x.id === prj.id ? { ...x, name: e.target.value } : x,
                              ),
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Tech Stack</label>
                        <input
                          className={inputClass}
                          value={prj.techStack}
                          onChange={(e) =>
                            updateCurrentDoc((d) => ({
                              ...d,
                              projects: d.projects.map((x) =>
                                x.id === prj.id ? { ...x, techStack: e.target.value } : x,
                              ),
                            }))
                          }
                          placeholder="React, Node.js"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className={labelClass}>URL</label>
                        <input
                          className={inputClass}
                          value={prj.url}
                          onChange={(e) =>
                            updateCurrentDoc((d) => ({
                              ...d,
                              projects: d.projects.map((x) =>
                                x.id === prj.id ? { ...x, url: e.target.value } : x,
                              ),
                            }))
                          }
                          placeholder="github.com/..."
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className={labelClass}>Description</label>
                        <textarea
                          rows={2}
                          className={inputClass}
                          value={prj.description}
                          onChange={(e) =>
                            updateCurrentDoc((d) => ({
                              ...d,
                              projects: d.projects.map((x) =>
                                x.id === prj.id ? { ...x, description: e.target.value } : x,
                              ),
                            }))
                          }
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "certifications" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-slate-900">Certifications</h2>
                  <button
                    type="button"
                    onClick={() =>
                      updateCurrentDoc((d) => ({
                        ...d,
                        certifications: [
                          ...d.certifications,
                          { id: uid("crt"), name: "", issuer: "", date: "" },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-brand-600 text-white text-[11px] font-semibold hover:bg-brand-700 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Cert
                  </button>
                </div>

                {currentDoc.certifications.map((cert, idx) => (
                  <div
                    key={cert.id}
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800">
                        {cert.name || `Certification #${idx + 1}`}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateCurrentDoc((d) => ({
                            ...d,
                            certifications: d.certifications.filter((x) => x.id !== cert.id),
                          }))
                        }
                        className="p-1 text-slate-400 hover:text-amber-700 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div className="sm:col-span-2">
                        <label className={labelClass}>Name</label>
                        <input
                          className={inputClass}
                          value={cert.name}
                          onChange={(e) =>
                            updateCurrentDoc((d) => ({
                              ...d,
                              certifications: d.certifications.map((x) =>
                                x.id === cert.id ? { ...x, name: e.target.value } : x,
                              ),
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Issuer</label>
                        <input
                          className={inputClass}
                          value={cert.issuer}
                          onChange={(e) =>
                            updateCurrentDoc((d) => ({
                              ...d,
                              certifications: d.certifications.map((x) =>
                                x.id === cert.id ? { ...x, issuer: e.target.value } : x,
                              ),
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Date</label>
                        <input
                          className={inputClass}
                          value={cert.date}
                          onChange={(e) =>
                            updateCurrentDoc((d) => ({
                              ...d,
                              certifications: d.certifications.map((x) =>
                                x.id === cert.id ? { ...x, date: e.target.value } : x,
                              ),
                            }))
                          }
                          placeholder="2025"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "ats" && ats && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-slate-900">ATS Score & Checklist</h2>
                  <span className="text-lg font-extrabold text-brand-700">{ats.score}%</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-brand-600 transition-all duration-300"
                    style={{ width: `${ats.score}%` }}
                  />
                </div>

                <ul className="space-y-2">
                  {ats.checks.map((c) => (
                    <li
                      key={c.label}
                      className="flex items-start gap-2.5 p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-xs"
                    >
                      {c.passed ? (
                        <CheckCircle2 className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <p className="font-semibold text-slate-800">
                          {c.label}{" "}
                          <span className="text-[10px] text-slate-500">({c.points} pts)</span>
                        </p>
                        {!c.passed && <p className="text-[11px] text-slate-500 mt-0.5">{c.tip}</p>}
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="pt-3 border-t border-slate-100 space-y-2">
                  <label className={labelClass}>Tailor to Target Job Description (Optional)</label>
                  <textarea
                    rows={4}
                    className={inputClass}
                    value={currentDoc.targetJd}
                    onChange={(e) =>
                      updateCurrentDoc((d) => ({ ...d, targetJd: e.target.value }), false)
                    }
                    placeholder="Paste a job description here to compare keywords..."
                  />
                  {ats.jdKeywords.length > 0 && (
                    <div className="space-y-2 pt-1">
                      <p className="text-[11px] font-semibold text-slate-600">
                        Matched ({ats.matchedKeywords.length}/{ats.jdKeywords.length})
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {ats.matchedKeywords.map((k) => (
                          <span
                            key={k}
                            className="px-2 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-200 text-[10px] font-semibold"
                          >
                            ✓ {k}
                          </span>
                        ))}
                      </div>
                      {ats.missingKeywords.length > 0 && (
                        <>
                          <p className="text-[11px] font-semibold text-amber-700">
                            Missing (click to add as skill)
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {ats.missingKeywords.map((k) => (
                              <button
                                key={k}
                                type="button"
                                onClick={() => handleAddSkill(k)}
                                className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-semibold hover:bg-amber-100 cursor-pointer"
                              >
                                + {k}
                              </button>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === "export" && (
              <div className="space-y-4">
                <h2 className="text-sm font-bold text-slate-900">Export & Backup</h2>
                <div className="grid grid-cols-1 gap-2.5">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Printer className="w-4 h-4" />
                      Print or Save as PDF
                    </span>
                    <span className="text-[10px] opacity-80">Recommended</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const name = currentDoc.title.replace(/[^a-z0-9-_]+/gi, "_") || "resume";
                      downloadBlob(resumeToPlainText(currentDoc), `${name}.txt`, "text/plain");
                      showToast("Downloaded plain-text resume.");
                    }}
                    className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white border border-slate-200 hover:bg-brand-50 text-slate-800 text-xs font-semibold cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Download className="w-4 h-4 text-brand-600" />
                      Download Plain Text (.txt)
                    </span>
                    <span className="text-[10px] text-slate-500">ATS Safe</span>
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await navigator.clipboard.writeText(resumeToPlainText(currentDoc));
                      setCopiedText(true);
                      showToast("Copied resume text to clipboard.");
                      setTimeout(() => setCopiedText(false), 2000);
                    }}
                    className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white border border-slate-200 hover:bg-brand-50 text-slate-800 text-xs font-semibold cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      {copiedText ? (
                        <Check className="w-4 h-4 text-brand-600" />
                      ) : (
                        <Copy className="w-4 h-4 text-brand-600" />
                      )}
                      {copiedText ? "Copied!" : "Copy Plain Text"}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const name = currentDoc.title.replace(/[^a-z0-9-_]+/gi, "_") || "resume";
                      downloadBlob(
                        JSON.stringify(currentDoc, null, 2),
                        `${name}.json`,
                        "application/json",
                      );
                      showToast("Downloaded JSON backup.");
                    }}
                    className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white border border-slate-200 hover:bg-brand-50 text-slate-800 text-xs font-semibold cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Download className="w-4 h-4 text-brand-600" />
                      Download Backup (.json)
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT LIVE PREVIEW PANEL */}
        <div
          className={`lg:col-span-7 space-y-3 ${
            mobilePane === "edit" ? "hidden lg:block" : "block"
          }`}
        >
          {/* Template & Accent Toolbar */}
          <div className="bg-white border border-slate-200 rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 print:hidden">
            <div className="flex items-center gap-1.5 flex-wrap">
              <LayoutTemplate className="w-4 h-4 text-slate-500 mr-1" />
              {(["modern", "classic", "minimal", "executive"] as TemplateId[]).map((tpl) => (
                <button
                  key={tpl}
                  type="button"
                  onClick={() => updateCurrentDoc((d) => ({ ...d, template: tpl }))}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold capitalize cursor-pointer ${
                    currentDoc.template === tpl
                      ? "bg-brand-600 text-white"
                      : "text-slate-600 hover:bg-brand-50"
                  }`}
                >
                  {tpl}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              {["#646ca6", "#3e4268", "#2b2e3e", "#96415a"].map((color) => (
                <button
                  key={color}
                  type="button"
                  aria-label={`Accent color ${color}`}
                  onClick={() => updateCurrentDoc((d) => ({ ...d, accentColor: color }))}
                  className={`w-5 h-5 rounded-full border-2 cursor-pointer ${
                    currentDoc.accentColor === color ? "border-slate-900 scale-110" : "border-white"
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          <ResumePreviewSheet doc={currentDoc} />
        </div>
      </div>
    </div>
  );
}

