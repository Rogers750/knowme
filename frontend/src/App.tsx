import { useState, ReactNode } from "react";
import Chat from "./components/Chat";
import SunCanvas from "./components/SunCanvas";
import Reveal from "./components/Reveal";
import LightCanvas from "./components/LightCanvas";

// ─── Data ────────────────────────────────────────────────────────────────────

// Horizon height in the hero, as a fraction of its height (from the bottom).
const HERO_HORIZON = 0.3;

const navLinks = ["Experience", "Skills", "Projects", "About", "Contact"];

const stats = [
  { value: "$300K+", label: "Infrastructure saved" },
  { value: "100M+", label: "Events / day" },
  { value: "3.5+", label: "Years in fintech" },
  { value: "3", label: "Top fintechs" },
];

const experience = [
  {
    company: "Dezerv",
    url: "https://dezerv.in",
    role: "Senior Software Engineer — Data & ML",
    period: "Mar 2025 – Present",
    tagline: "Bypassed $360K enterprise quote · 49% Snowflake cost cut",
    highlights: [
      {
        text: "Multi-window CNN + LSTM churn model (4 horizons); SHAP feature importance; next-best-action nudge engine",
        metric: "+17% retention",
      },
      {
        text: "Follow-up prediction on sales transcripts — K-Means clustering + LLM intent extraction + multi-modal features",
        metric: "+26% follow-ups",
      },
      {
        text: "Kafka + Debezium + ClickHouse ingestion pipeline; ClickHouse as unified vector store for RAG & Agentic AI (AWS Bedrock)",
        metric: "10 min → 500 ms",
      },
      {
        text: "Snowflake query profiling & cost attribution across 400+ queries, eliminating unnecessary multi-cluster acceleration",
        metric: "$5.5K → $2.8K/mo",
      },
      {
        text: "Org-wide PII tokenisation with Skyflow; AWS Lambda external function for on-demand detokenisation",
        metric: "2 wks → 1 day",
      },
    ],
  },
  {
    company: "CoinDCX",
    url: "https://coindcx.com",
    role: "Software Engineer — Data Engineering",
    period: "Mar 2024 – Mar 2025",
    tagline: "~$110K/yr saved · Best Performer of the Quarter 2024",
    highlights: [
      {
        text: "Replaced Confluent managed Kafka with self-managed AWS MSK; built Lambda-architecture ingestion (Bronze + Silver) with DMS, MSK, PySpark — evolving-schema handling, auditing, Slack alerting",
        metric: "$110K/yr",
      },
      {
        text: "Led Databricks → Azure Fabric migration; migrated medallion-architecture pipelines with full data lineage continuity",
        metric: "$100K target",
      },
      {
        text: "'Lake Trade' monolith → microservices in < 1 month; sole owner for 20+ Gold-layer models serving Data Science, Analytics, CEO office",
        metric: "< 1 month",
      },
    ],
  },
  {
    company: "Jumbotail",
    url: "https://jumbotail.com",
    role: "Software Engineer — Data Engineering",
    period: "Nov 2022 – Mar 2024",
    tagline: "98% compute cut · Best Performer of the Year 2023",
    highlights: [
      {
        text: "Spark Structured Streaming CDC system with checkpointed exactly-once delivery guarantees",
        metric: "100M+ events/day",
      },
      {
        text: "Deployed Trino as query engine; built custom Scala autoscaling service",
        metric: "$36K → $25K/yr",
      },
      {
        text: "Parquet partition pruning + predicate pushdown — cut PySpark compute by 98%",
        metric: "$16.8K saved/yr",
      },
      {
        text: "Python + Metabase API backend with JWT auth and intelligent response caching",
        metric: "1,000+ B2B clients",
      },
    ],
  },
  {
    company: "Alephs360",
    url: "#",
    role: "Co-Founder & Product Lead",
    period: "Jun 2020 – Mar 2021",
    tagline: "Seed stage · 12-person team",
    highlights: [
      {
        text: "Raised seed funding; built and managed a 12-member cross-functional team from the ground up",
        metric: "₹5 Lakhs+ raised",
      },
      {
        text: "Owned the full product roadmap, feature specs, user onboarding strategy, and end-to-end UI/UX design",
        metric: "",
      },
    ],
  },
];

const skillGroups = [
  {
    label: "Languages",
    items: ["Python", "PySpark", "SQL", "Scala", "Java", "JavaScript", "React"],
  },
  {
    label: "Data Engineering",
    items: [
      "Apache Spark",
      "Apache Kafka",
      "Debezium",
      "Kafka Connect",
      "ClickHouse",
      "Snowflake",
      "Databricks",
      "Trino",
      "DeltaLake",
      "Parquet",
      "CDC",
      "ETL / ELT",
      "Data Modelling",
      "Data Warehousing",
    ],
  },
  {
    label: "ML & AI",
    items: [
      "MLOps",
      "SageMaker",
      "CNN / LSTM",
      "SHAP",
      "K-Means",
      "LLMs",
      "RAG",
      "Agentic AI",
      "ClickHouse Vectors",
      "Milvus",
      "Pinecone",
      "AWS Bedrock",
      "Feature Engineering",
    ],
  },
  {
    label: "AWS Cloud",
    items: [
      "Lambda",
      "S3",
      "EMR",
      "Glue",
      "Athena",
      "SageMaker",
      "DMS",
      "MSK",
      "EC2",
      "EventBridge",
      "CloudWatch",
      "CloudFormation",
      "Cost Explorer",
    ],
  },
  {
    label: "Tools & Infra",
    items: [
      "Docker",
      "Argo Workflows",
      "Skyflow",
      "PagerDuty",
      "Tableau",
      "Superset",
      "Metabase",
      "Cube.js",
      "REST",
      "JWT",
      "Git",
    ],
  },
];

const personalProjects = [
  {
    name: "Meshtheorem",
    tagline: "Virtual try-on & shoppable wardrobe",
    description:
      "Built a mobile app where users upload a photo and try on clothes virtually using AI-powered VITON (Virtual Try-On). The app overlays garments onto the user's body in real time, and each item worn becomes a tappable link — redirecting to the exact product page to shop it directly.",
    stack: ["React Native (Expo)", "FastAPI", "Supabase", "Fashn AI", "Python"],
    highlights: [
      "AI-powered automatic virtual try-on using Fashn AI's VITON model",
      "Tap any garment in the image to get direct shopping links",
      "Supabase for auth, storage, and real-time garment catalogue",
      "FastAPI backend handling image processing and Fashn AI orchestration",
    ],
    status: "Live",
  },
  {
    name: "PDF Cutter",
    tagline: "Trim any PDF to an exact page range",
    description:
      "A clean web tool where you open any PDF, preview it inline, specify a start and end page, and instantly download a new PDF containing only that range — no accounts, no uploads to third-party servers, processed entirely in-browser.",
    stack: ["React", "PDF.js", "pdf-lib", "Vite"],
    highlights: [
      "In-browser PDF rendering and preview with PDF.js",
      "Client-side page extraction using pdf-lib — file never leaves your device",
      "Instant download of the trimmed PDF",
      "Handles large PDFs without page-count limits",
    ],
    status: "Live",
  },
  {
    name: "Path18",
    tagline: "AI health report interpreter",
    description:
      "Upload any medical lab report (blood work, lipid panel, thyroid, etc.) and Path18 extracts every health metric, explains what each one means in plain language, flags values outside normal range, and gives a clear summary of your overall health picture.",
    stack: ["React", "FastAPI", "LLM (GPT / Claude)", "PDF parsing", "Python"],
    highlights: [
      "Parses uploaded medical PDFs and extracts all numeric health markers",
      "LLM explains each metric in plain English — no medical jargon",
      "Flags out-of-range values with severity indicators",
      "Full plain-language health summary at the top of the report",
    ],
    status: "Live",
  },
];

const offTheClock = [
  {
    title: "Bass lover",
    text: "Loves good sound and sound hardware: headphones, earphones and music systems.",
  },
  {
    title: "On repeat",
    text: "Haryanvi romantic songs, like Bairan, for the last 3–4 months.",
  },
  {
    title: "Slow mornings",
    text: "A great breakfast, slow music, great vibes. Sunrise over sunset, sunny days over cloudy ones — even as a night owl.",
  },
  {
    title: "Table tennis",
    text: "The new sport, and getting good at it. Loves to conquer a niche and go deep.",
  },
];

const awards = [
  { award: "Best Performer of the Quarter", where: "CoinDCX", year: "2024" },
  { award: "Best Performer of the Year", where: "Jumbotail", year: "2023" },
  { award: "Best Performer of the Quarter", where: "Jumbotail", year: "2023" },
];

// Fixed star positions for the night sky in the contact section.
const stars = Array.from({ length: 48 }, (_, i) => ({
  left: (i * 37.3 + 11) % 100,
  top: (i * 53.7 + 7) % 70,
  size: i % 4 === 0 ? 2 : 1,
  delay: (i * 0.37) % 3.2,
}));

// ─── Small inline components ─────────────────────────────────────────────────

function ArrowRight({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
}

function ExternalLinkIcon({ size = 13 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  );
}

function SectionHead({
  time,
  eyebrow,
  title,
  dark = false,
}: {
  time: string;
  eyebrow: string;
  title: ReactNode;
  dark?: boolean;
}) {
  return (
    <Reveal className="mb-14">
      <p
        className={`text-xs font-mono tracking-wide uppercase mb-4 ${
          dark ? "text-paper/55" : "text-ink-dim"
        }`}
      >
        <span className="text-sun">{time}</span> · {eyebrow}
      </p>
      <h2 className="font-display text-5xl sm:text-6xl font-semibold tracking-tight">
        {title}
      </h2>
    </Reveal>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────

export default function App() {
  const [chatOpen, setChatOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="min-h-screen bg-paper text-ink font-sans">
      {/* ── Navigation ─────────────────────────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-30 bg-paper/70 backdrop-blur-md border-b border-ink/10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <a
            href="#hero"
            className="font-display font-semibold text-ink text-xl tracking-tight"
          >
            SR<span className="text-sun">.</span>
          </a>

          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link}
                href={`#${link.toLowerCase()}`}
                className="text-sm text-ink-dim hover:text-ink transition-colors"
              >
                {link}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setChatOpen(true)}
              className="hidden md:flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-full bg-ink text-paper hover:bg-ink/85 transition-colors"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sun opacity-60" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-sun" />
              </span>
              Chat with AI
            </button>

            <button
              className="md:hidden text-ink-dim hover:text-ink p-1"
              onClick={() => setMobileNavOpen((v) => !v)}
              aria-label="Menu"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                {mobileNavOpen ? (
                  <>
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </>
                ) : (
                  <>
                    <line x1="3" y1="6" x2="21" y2="6" />
                    <line x1="3" y1="12" x2="21" y2="12" />
                    <line x1="3" y1="18" x2="21" y2="18" />
                  </>
                )}
              </svg>
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <div className="md:hidden border-t border-ink/10 bg-paper/95 px-6 py-4 flex flex-col gap-4">
            {navLinks.map((link) => (
              <a
                key={link}
                href={`#${link.toLowerCase()}`}
                onClick={() => setMobileNavOpen(false)}
                className="text-sm text-ink-dim hover:text-ink transition-colors"
              >
                {link}
              </a>
            ))}
            <button
              onClick={() => {
                setMobileNavOpen(false);
                setChatOpen(true);
              }}
              className="text-sm font-medium text-sun text-left"
            >
              Chat with AI →
            </button>
          </div>
        )}
      </nav>

      {/* ── Hero ───────────────────────────────────────────────────────── */}
      <section
        id="hero"
        className="relative min-h-[100svh] flex flex-col overflow-hidden bg-paper text-ink"
      >
        {/* Shown only if WebGL is not available */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_72%_62%,#ffb27a_0%,#fbf5ec_42%)]" />
        <SunCanvas horizon={HERO_HORIZON} />

        <div className="relative flex-1 max-w-6xl w-full mx-auto px-6 pt-32 pb-10">
          <div className="flex items-center gap-2 mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-[#2f9e44]" />
            <span className="text-xs text-ink-dim font-mono">
              Available · Bangalore, India
            </span>
          </div>

          <h1 className="font-display text-6xl sm:text-7xl lg:text-8xl font-semibold tracking-tight leading-[0.95] mb-8">
            Sagar Singh
            <br />
            <em className="font-normal italic text-sun">Rawal</em>
          </h1>

          <p className="text-lg sm:text-xl text-ink max-w-md leading-relaxed mb-3">
            Senior Data &amp; ML Engineer. Real-time pipelines, MLOps, and
            Agentic AI at scale.
          </p>
          <p className="text-sm text-ink-dim max-w-md leading-relaxed mb-10">
            3.5+ years at Dezerv, CoinDCX, and Jumbotail — building systems
            that process hundreds of millions of events daily and deliver
            measurable business outcomes.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="mailto:sagarsinghraw77@gmail.com"
              className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-ink text-paper font-medium text-sm hover:bg-ink/85 transition-colors"
            >
              Get in touch <ArrowRight />
            </a>
            <a
              href="https://linkedin.com/in/sagraw77"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-ink/20 text-ink font-medium text-sm hover:border-ink/50 transition-colors"
            >
              LinkedIn <ExternalLinkIcon />
            </a>
            <button
              onClick={() => setChatOpen(true)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-sun text-paper font-medium text-sm hover:bg-sun/90 transition-colors"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-paper opacity-60" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-paper" />
              </span>
              Ask my AI
            </button>
          </div>
        </div>

        {/* Stats sit on the water, below the horizon */}
        <div className="relative max-w-6xl w-full mx-auto px-6 pb-8">
          <p className="text-xs font-mono text-ink-dim mb-4 sm:text-right">
            Night owl. Still a sunrise person.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-ink/15">
            {stats.map((s) => (
              <div key={s.label} className="pt-4 pr-4">
                <p className="font-display text-3xl font-semibold text-ink mb-1">
                  {s.value}
                </p>
                <p className="text-xs font-mono text-ink-dim">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Morning light and leaf shadows over the day sections */}
      <LightCanvas />

      {/* ── Experience · morning ───────────────────────────────────────── */}
      <section
        id="experience"
        className="py-28 px-6"
        style={{ background: "linear-gradient(#f1e2d2, #fbf5ec 240px)" }}
      >
        <div className="max-w-6xl mx-auto">
          <SectionHead time="09:00" eyebrow="Work history" title="Experience" />

          <div>
            {experience.map((job) => (
              <Reveal key={job.company}>
                <article className="grid md:grid-cols-[240px_1fr] gap-6 md:gap-12 py-12 border-t border-ink/10">
                  <div>
                    <p className="text-xs font-mono text-ink-dim mb-3">{job.period}</p>
                    <h3 className="font-display text-4xl font-semibold tracking-tight mb-2">
                      {job.url !== "#" ? (
                        <a
                          href={job.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-baseline gap-2 hover:text-sun transition-colors"
                        >
                          {job.company}
                          <ExternalLinkIcon size={14} />
                        </a>
                      ) : (
                        job.company
                      )}
                    </h3>
                    <p className="text-sm text-ink-dim leading-relaxed">{job.role}</p>
                  </div>

                  <div>
                    <p className="font-display italic text-xl text-sun mb-6">
                      {job.tagline}
                    </p>
                    <ul>
                      {job.highlights.map((h) => (
                        <li
                          key={h.text}
                          className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-8 py-3.5 border-b border-ink/[0.06] last:border-0"
                        >
                          <span className="text-[15px] text-ink/80 leading-relaxed">
                            {h.text}
                          </span>
                          {h.metric && (
                            <span className="font-display text-lg font-semibold text-ink whitespace-nowrap">
                              {h.metric}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Skills · midday ────────────────────────────────────────────── */}
      <section
        id="skills"
        className="py-28 px-6"
        style={{ background: "linear-gradient(#fbf5ec, #fffbf4)" }}
      >
        <div className="max-w-6xl mx-auto">
          <SectionHead time="12:00" eyebrow="Tech stack" title="Skills" />

          {skillGroups.map((group) => (
            <Reveal key={group.label}>
              <div className="grid md:grid-cols-[240px_1fr] gap-3 md:gap-12 py-8 border-t border-ink/10">
                <p className="text-xs font-mono uppercase tracking-wide text-ink-dim pt-2">
                  {group.label}{" "}
                  <span className="text-ink/30">({group.items.length})</span>
                </p>
                <p className="font-display text-2xl sm:text-3xl leading-snug text-ink">
                  {group.items.map((skill, i) => (
                    <span key={skill}>
                      <span className="whitespace-nowrap">
                        <span className="hover:text-sun transition-colors cursor-default">
                          {skill}
                        </span>
                        {i < group.items.length - 1 && (
                          <span className="text-sun/50 ml-2.5">·</span>
                        )}
                      </span>{" "}
                    </span>
                  ))}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── Personal Projects · afternoon ──────────────────────────────── */}
      <section
        id="projects"
        className="py-28 px-6"
        style={{ background: "linear-gradient(#fffbf4, #f8ead9)" }}
      >
        <div className="max-w-6xl mx-auto">
          <SectionHead
            time="16:00"
            eyebrow="Side work"
            title={
              <>
                Personal <em className="font-normal italic text-sun">Projects</em>
              </>
            }
          />

          <div className="grid md:grid-cols-3 gap-5">
            {personalProjects.map((project, idx) => (
              <Reveal key={project.name} delay={idx * 120} className="h-full">
                <div className="h-full bg-[#fffdf9] border border-ink/10 rounded-2xl p-7 flex flex-col hover:-translate-y-1 hover:shadow-[0_18px_40px_-18px_rgba(120,60,20,0.35)] transition-all duration-300">
                  <div className="flex items-center justify-between mb-6">
                    <span className="font-mono text-xs text-ink-dim">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="flex items-center gap-1.5 text-[11px] font-mono text-ink-dim">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2f9e44]" />
                      {project.status}
                    </span>
                  </div>

                  <h3 className="font-display text-3xl font-semibold tracking-tight mb-1">
                    {project.name}
                  </h3>
                  <p className="font-display italic text-sun mb-4">{project.tagline}</p>

                  <p className="text-sm text-ink/75 leading-relaxed mb-5">
                    {project.description}
                  </p>

                  <ul className="space-y-2 mb-6 flex-1">
                    {project.highlights.map((h) => (
                      <li key={h} className="flex gap-2.5 text-[13px] text-ink-dim leading-relaxed">
                        <span className="text-sun flex-shrink-0">—</span>
                        {h}
                      </li>
                    ))}
                  </ul>

                  <p className="pt-4 border-t border-ink/10 text-[11px] font-mono text-ink-dim leading-relaxed">
                    {project.stack.join(" / ")}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── About · golden hour ────────────────────────────────────────── */}
      <section
        id="about"
        className="py-28 px-6"
        style={{ background: "linear-gradient(#f8ead9, #efcfb0)" }}
      >
        <div className="max-w-6xl mx-auto">
          <SectionHead time="18:30" eyebrow="Background" title="About" />

          <div className="grid md:grid-cols-3 gap-5 mb-5">
            <Reveal className="h-full">
              <div className="h-full bg-[#fffaf3]/70 border border-ink/10 rounded-2xl p-7">
                <p className="text-xs font-mono uppercase tracking-wide text-sun mb-4">
                  Education
                </p>
                <p className="font-display text-2xl font-semibold mb-1">NIT Kurukshetra</p>
                <p className="text-sm text-ink-dim mb-1">B.Tech · 2017 – 2021</p>
                <p className="text-sm font-mono text-ink">GPA 8.0 / 10.0</p>
              </div>
            </Reveal>

            <Reveal className="h-full" delay={120}>
              <div className="h-full bg-[#fffaf3]/70 border border-ink/10 rounded-2xl p-7">
                <p className="text-xs font-mono uppercase tracking-wide text-sun mb-4">
                  Cricket
                </p>
                <p className="font-display text-2xl font-semibold mb-3">Played Nationals</p>
                <ul className="space-y-1.5 text-sm text-ink-dim">
                  <li>U-14 — Bengal</li>
                  <li>U-16 — Uttar Pradesh</li>
                  <li>Now: leather-ball tournaments with United Bengaluru Bulls</li>
                </ul>
              </div>
            </Reveal>

            <Reveal className="h-full" delay={240}>
              <div className="h-full bg-[#fffaf3]/70 border border-ink/10 rounded-2xl p-7">
                <p className="text-xs font-mono uppercase tracking-wide text-sun mb-4">
                  Writing
                </p>
                <p className="font-display text-2xl font-semibold mb-1">Technical Author</p>
                <p className="text-sm text-ink-dim leading-relaxed">
                  Data Engineering series on Medium — published under CoinDCX's
                  engineering blog
                </p>
              </div>
            </Reveal>
          </div>

          <Reveal>
            <div className="border-t border-ink/15 pt-10 mt-12 mb-12">
              <p className="text-xs font-mono uppercase tracking-wide text-ink-dim mb-8">
                Off the clock
              </p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {offTheClock.map((item) => (
                  <div key={item.title}>
                    <p className="font-display text-xl font-semibold mb-2">{item.title}</p>
                    <p className="text-sm text-ink/70 leading-relaxed">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal>
            <div className="border-t border-ink/15 pt-10">
              <p className="text-xs font-mono uppercase tracking-wide text-ink-dim mb-6">
                Recognition
              </p>
              <div className="grid sm:grid-cols-3 gap-6">
                {awards.map((a) => (
                  <div key={a.award + a.where + a.year} className="flex items-start gap-3">
                    <span className="mt-1.5 w-2.5 h-2.5 rounded-full bg-sun flex-shrink-0 shadow-[0_0_12px_rgba(232,89,12,0.6)]" />
                    <div>
                      <p className="text-sm font-medium text-ink">{a.award}</p>
                      <p className="text-xs font-mono text-ink-dim mt-0.5">
                        {a.where} · {a.year}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── Contact · night ────────────────────────────────────────────── */}
      <section
        id="contact"
        className="relative overflow-hidden px-6 pt-48 pb-24 text-paper"
        style={{
          background:
            "linear-gradient(#efcfb0 0, #c06a3d 80px, #3b2217 200px, #15100d 100%)",
        }}
      >
        {/* Stars and moon */}
        <div aria-hidden="true" className="absolute inset-x-0 top-[180px] bottom-0">
          {stars.map((s, i) => (
            <span
              key={i}
              className="star absolute rounded-full bg-paper"
              style={{
                left: `${s.left}%`,
                top: `${s.top}%`,
                width: s.size,
                height: s.size,
                animationDelay: `${s.delay}s`,
              }}
            />
          ))}
          <span
            className="absolute right-[10%] top-0 w-14 h-14 rounded-full"
            style={{ boxShadow: "14px 10px 0 0 #f4e6cf" }}
          />
        </div>

        <div className="relative max-w-6xl mx-auto">
          <SectionHead time="23:00" eyebrow="Let's talk" title="Contact" dark />

          <div className="grid md:grid-cols-2 gap-12">
            <Reveal>
              <p className="text-lg text-paper/80 leading-relaxed mb-10 max-w-md">
                Open to senior IC roles in data engineering, MLOps, and AI
                infrastructure. Reach out directly or use the chat on this page.
              </p>

              <a
                href="mailto:sagarsinghraw77@gmail.com"
                className="block font-display text-2xl sm:text-4xl font-semibold tracking-tight hover:text-sun transition-colors mb-8 break-all sm:break-normal"
              >
                sagarsinghraw77@gmail.com
              </a>

              <div className="space-y-3 font-mono text-sm text-paper/60">
                <a
                  href="https://linkedin.com/in/sagraw77"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 hover:text-paper transition-colors"
                >
                  linkedin.com/in/sagraw77 <ExternalLinkIcon size={12} />
                </a>
                <p>+91 89797 42667</p>
              </div>
            </Reveal>

            <Reveal delay={150}>
              <button
                onClick={() => setChatOpen(true)}
                className="w-full text-left rounded-2xl border border-paper/15 bg-[#1f1612]/80 backdrop-blur-sm p-8 hover:border-sun/60 transition-colors"
              >
                <div className="flex items-center gap-2 mb-5">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sun opacity-60" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-sun" />
                  </span>
                  <p className="text-xs font-mono text-sun uppercase tracking-wide">
                    Live AI
                  </p>
                </div>
                <h3 className="font-display text-3xl font-semibold mb-3">
                  Chat with Sagar's AI
                </h3>
                <p className="text-sm text-paper/65 leading-relaxed mb-8">
                  Get instant answers about his background, tech stack,
                  achievements, and whether he'd be a fit for your team.
                  Powered by DeepSeek.
                </p>
                <span className="flex items-center gap-2 text-sm font-medium text-sun">
                  Start a conversation <ArrowRight />
                </span>
              </button>
            </Reveal>
          </div>
        </div>

        {/* ── Footer ───────────────────────────────────────────────────── */}
        <footer className="relative max-w-6xl mx-auto mt-28 pt-8 border-t border-paper/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-paper/45 font-mono">
            © 2026 Sagar Singh Rawal · Bangalore, India
          </p>
          <p className="text-xs text-paper/45 font-mono">sagarsinghraw77@gmail.com</p>
        </footer>
      </section>

      {/* ── Floating chat button ──────────────────────────────────────── */}
      {!chatOpen && (
        <button
          onClick={() => setChatOpen(true)}
          className="fixed bottom-6 right-6 z-40 rounded-full bg-sun flex items-center justify-center hover:scale-105 active:scale-95 transition-transform"
          style={{
            width: 52,
            height: 52,
            boxShadow: "0 10px 28px rgba(232,89,12,0.4)",
          }}
          aria-label="Open chat"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#fbf5ec"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
          </svg>
        </button>
      )}

      {/* ── Chat panel ─────────────────────────────────────────────────── */}
      <Chat isOpen={chatOpen} onClose={() => setChatOpen(false)} />
    </div>
  );
}
