import { motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  FolderKanban,
  Gauge,
  Globe2,
  Menu,
  Radar as RadarIcon,
  Swords,
  Target,
  X,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from 'recharts';
import { CircularProgress } from '../components/CircularProgress';
import { SkillSphereLogo } from '../components/Logo';
import { ProjectThumbnail, UserAvatar } from '../components/UI';
import { useApp } from '../context/AppContext';
import { AVATAR_DEMO_URL } from '../data/seedData';

const previewRadarData = [
  { skill: 'HTML/CSS', score: 86, target: 78 },
  { skill: 'JS', score: 78, target: 84 },
  { skill: 'React', score: 74, target: 82 },
  { skill: 'Backend', score: 62, target: 80 },
  { skill: 'DB', score: 58, target: 78 },
  { skill: 'DSA', score: 64, target: 72 },
  { skill: 'Git', score: 82, target: 80 },
  { skill: 'Logic', score: 76, target: 78 },
];

const featureShowcase = [
  {
    icon: RadarIcon,
    title: 'Career DNA Assessment',
    description:
      'Diagnose actual proficiency across eight core developer categories with scenario, MCQ, and true/false questions.',
    meta: '36 original questions',
    span: 'md:col-span-2',
  },
  {
    icon: Target,
    title: 'Career Gap Analyzer',
    description:
      'Compare assessed strengths against transparent targets for Frontend, Backend, Full Stack, SWE, and Data Analyst roles.',
    meta: 'Rule-based priorities',
    span: 'md:col-span-1',
  },
  {
    icon: Compass,
    title: 'Personalized Roadmap',
    description:
      'Generate a focused weekly study schedule scaled to your available minutes and top skill gaps.',
    meta: 'Milestone tracking',
    span: 'md:col-span-1',
  },
  {
    icon: FolderKanban,
    title: 'Project Vault',
    description:
      'Organize real builds with screenshots, links, and an honest completeness checklist.',
    meta: 'Portfolio scoring',
    span: 'md:col-span-2',
  },
  {
    icon: Swords,
    title: 'Placement Arena',
    description:
      'Practice timed technical quizzes with instant answer explanations and attempt history.',
    meta: '48 practice MCQs',
    span: 'md:col-span-1',
  },
  {
    icon: Globe2,
    title: 'Public Career Passport',
    description:
      'Share a clean public profile link with granular privacy toggles, print layout, and PDF export.',
    meta: 'Instant PDF export',
    span: 'md:col-span-2',
  },
];

const howItWorksSteps = [
  {
    num: '01',
    title: 'Set your target role',
    detail: 'Pick your career track, experience level, tech stack, and daily study time during onboarding.',
  },
  {
    num: '02',
    title: 'Measure your real baseline',
    detail: 'Complete Career DNA assessments so every chart and recommendation reflects actual answers.',
  },
  {
    num: '03',
    title: 'Close prioritized gaps',
    detail: 'Follow your weekly roadmap and sharpen recall through timed Placement Arena quizzes.',
  },
  {
    num: '04',
    title: 'Publish your proof',
    detail: 'Document completed builds in Project Vault and share your Career Passport link or PDF.',
  },
];

const roadmapPreview = [
  { day: 'Day 1', title: 'Normalize multi-entity e-commerce schema', cat: 'Databases', min: '45 min', done: true },
  { day: 'Day 2', title: 'Practice SQL joins and GROUP BY queries', cat: 'Databases', min: '50 min', done: true },
  { day: 'Day 3', title: 'Composite indexing and query plan review', cat: 'Databases', min: '45 min', done: false },
  { day: 'Day 4', title: 'Design REST status codes and error envelopes', cat: 'Backend', min: '40 min', done: true },
];

export default function LandingPage() {
  const { loginAsDemo, currentUser } = useApp();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const mockupY = useTransform(scrollYProgress, [0, 1], [0, 36]);

  const handleExploreDemo = () => {
    if (currentUser) {
      navigate('/app');
      return;
    }
    const res = loginAsDemo();
    if (res.ok) navigate('/app');
  };

  return (
    <div className="min-h-screen bg-ss-bg text-ss-text overflow-x-clip">
      {/* Clean 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 glass-surface border-x-0 border-t-0">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          <Link to="/" className="shrink-0">
            <SkillSphereLogo size="md" />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-ss-muted">
            <a href="#product" className="hover:text-ss-text transition-colors whitespace-nowrap shrink-0">
              Product
            </a>
            <a href="#features" className="hover:text-ss-text transition-colors whitespace-nowrap shrink-0">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-ss-text transition-colors whitespace-nowrap shrink-0">
              How it works
            </a>
            <Link to="/login" className="hover:text-ss-text transition-colors whitespace-nowrap shrink-0">
              Login
            </Link>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/register"
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-ss-purple hover:bg-violet-500 text-white transition-all shadow-lg shadow-violet-600/20 whitespace-nowrap shrink-0"
            >
              Get Started
              <ArrowRight className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label="Toggle menu"
              className="md:hidden p-2 rounded-lg text-ss-muted hover:text-ss-text hover:bg-ss-elevated transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden px-5 pb-5 pt-2 border-t border-ss-border bg-ss-bg-secondary flex flex-col gap-3">
            <a
              href="#product"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 text-sm font-medium text-ss-text"
            >
              Product
            </a>
            <a
              href="#features"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 text-sm font-medium text-ss-text"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 text-sm font-medium text-ss-text"
            >
              How it works
            </a>
            <Link to="/login" className="py-2 text-sm font-medium text-ss-text">
              Login
            </Link>
            <Link
              to="/register"
              className="mt-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg bg-ss-purple text-white"
            >
              Get Started
            </Link>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section ref={heroRef} className="relative pt-16 sm:pt-24 pb-20 sm:pb-28 ss-radial-hero">
        <div className="pointer-events-none absolute inset-0 ss-grid-bg [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />

        {/* Subtle ambient floating glows */}
        <motion.div
          animate={{ y: [0, -14, 0], opacity: [0.35, 0.55, 0.35] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute top-24 left-[8%] w-64 h-64 rounded-full bg-violet-600/15 blur-3xl"
        />
        <motion.div
          animate={{ y: [0, 16, 0], opacity: [0.25, 0.45, 0.25] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute top-40 right-[6%] w-72 h-72 rounded-full bg-cyan-500/12 blur-3xl"
        />

        <div className="relative max-w-7xl mx-auto px-5 sm:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl mx-auto text-center"
          >
            <p className="text-xs sm:text-sm font-medium text-violet-600 dark:text-violet-300 mb-5">
              Your personal career intelligence platform
            </p>

            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-ss-text text-balance leading-[1.06]">
              Stop Guessing.{' '}
              <span className="bg-gradient-to-r from-violet-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
                Start Growing.
              </span>
            </h1>

            <p className="mt-6 text-base sm:text-lg text-ss-muted leading-relaxed max-w-2xl mx-auto">
              Discover your strengths, identify your skill gaps and build a personalized roadmap
              to become the developer companies want to hire.
            </p>

            <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <Link
                to="/register"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-ss-purple hover:bg-violet-500 text-white text-sm font-semibold shadow-xl shadow-violet-600/25 transition-all hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
              >
                Build My Career Profile
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={handleExploreDemo}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl ss-elevated hover:border-ss-muted/40 text-ss-text text-sm font-semibold transition-all hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
              >
                Explore Dashboard
              </button>
            </div>

            <p className="mt-4 text-xs text-ss-muted">
              Runs locally in your browser · No API keys required · Instant sample workspace available
            </p>
          </motion.div>

          {/* Animated Dashboard Mockup */}
          <motion.div
            style={{ y: mockupY }}
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="mt-14 relative max-w-5xl mx-auto"
          >
            <div className="rounded-2xl ss-card shadow-2xl overflow-hidden">
              {/* Mock window bar */}
              <div className="px-5 py-3 border-b border-ss-border bg-ss-bg-secondary/70 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <SkillSphereLogo size="sm" />
                </div>
                <span className="text-xs text-ss-muted font-mono">Sample Demo Workspace · Full Stack Track</span>
              </div>

              <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-4 flex flex-col items-center lg:items-start text-center lg:text-left">
                  <CircularProgress value={74} size={156} strokeWidth={11} label="Readiness" sublabel="Interview Ready" />
                  <h3 className="mt-4 text-base font-semibold text-ss-text">Ananya Verma</h3>
                  <p className="text-xs text-ss-muted mt-0.5">
                    Full Stack Developer · 8/8 skills assessed
                  </p>
                  <div className="mt-4 pt-4 border-t border-ss-border w-full flex items-center justify-between text-xs">
                    <span className="text-ss-muted">Top priority gap</span>
                    <span className="font-semibold text-amber-500 font-mono">Databases (-20)</span>
                  </div>
                </div>

                <div className="lg:col-span-5 h-64">
                  <p className="text-xs font-medium text-ss-muted mb-2 text-center lg:text-left">
                    Career DNA vs. Full Stack target
                  </p>
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={previewRadarData} outerRadius="72%">
                      <PolarGrid stroke="rgba(148,163,184,0.18)" />
                      <PolarAngleAxis
                        dataKey="skill"
                        tick={{ fill: '#94A3B8', fontSize: 11 }}
                      />
                      <Radar
                        name="Target"
                        dataKey="target"
                        stroke="#22D3EE"
                        strokeOpacity={0.7}
                        fill="#22D3EE"
                        fillOpacity={0.08}
                        strokeDasharray="4 4"
                      />
                      <Radar
                        name="Current"
                        dataKey="score"
                        stroke="#8B5CF6"
                        strokeWidth={2}
                        fill="#8B5CF6"
                        fillOpacity={0.28}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>

                <div className="lg:col-span-3 flex flex-col gap-3">
                  {[
                    { label: 'Projects built', value: '4' },
                    { label: 'Arena accuracy', value: '73%' },
                    { label: 'Active streak', value: '7 days' },
                    { label: 'Roadmap done', value: '4 / 10' },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="px-4 py-3 rounded-xl bg-ss-bg-secondary/70 border border-ss-border flex items-center justify-between"
                    >
                      <span className="text-xs text-ss-muted">{stat.label}</span>
                      <span className="text-sm font-bold text-ss-text font-mono tabular-nums">
                        {stat.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Subtle floating proof cards on desktop */}
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
              className="hidden xl:flex items-center gap-3 px-4 py-3 rounded-xl ss-elevated shadow-xl absolute -left-8 bottom-10"
            >
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-ss-text">Gap recalculated</p>
                <p className="text-[11px] text-ss-muted">React +8 after assessment</p>
              </div>
            </motion.div>

            <motion.div
              animate={{ y: [0, 7, 0] }}
              transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut' }}
              className="hidden xl:flex items-center gap-3 px-4 py-3 rounded-xl ss-elevated shadow-xl absolute -right-8 top-14"
            >
              <Award className="w-5 h-5 text-violet-400 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-ss-text">Seven-Day Streak</p>
                <p className="text-[11px] text-ss-muted">Achievement unlocked</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Product Intro & Value Strip */}
      <section id="product" className="py-16 border-y border-ss-border bg-ss-bg-secondary/40">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium text-cyan-600 dark:text-cyan-400 mb-2">
              Built for deliberate student growth
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ss-text text-balance">
              One coherent workspace from first diagnostic to public portfolio
            </h2>
          </div>
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-6">
            {[
              { metric: '8', label: 'Skill domains tracked' },
              { metric: '84', label: 'Original practice questions' },
              { metric: '6', label: 'Target career roles' },
              { metric: '100%', label: 'Transparent local logic' },
            ].map((item) => (
              <div key={item.label}>
                <p className="text-2xl sm:text-3xl font-bold text-ss-text font-mono tabular-nums">
                  {item.metric}
                </p>
                <p className="mt-1 text-xs text-ss-muted leading-snug">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Six Feature Showcase Cards (Asymmetric Bento) */}
      <section id="features" className="py-20 sm:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-medium text-violet-600 dark:text-violet-400 mb-2">
              Platform capabilities
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-ss-text text-balance">
              Every module reads from the same live skill graph
            </h2>
            <p className="mt-3 text-base text-ss-muted leading-relaxed">
              Submit an assessment, finish a roadmap task, or ship a project — your readiness score,
              gap priorities, achievements, and public passport update instantly.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {featureShowcase.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <motion.div
                  key={feat.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                  className={`${feat.span} ss-card rounded-2xl p-6 sm:p-7 hover:border-violet-500/35 transition-colors flex flex-col justify-between`}
                >
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-violet-500/12 text-violet-600 dark:text-violet-300 flex items-center justify-center mb-5">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-semibold text-ss-text">{feat.title}</h3>
                    <p className="mt-2 text-sm text-ss-muted leading-relaxed max-w-xl">
                      {feat.description}
                    </p>
                  </div>
                  <p className="mt-6 text-xs font-mono text-ss-muted">{feat.meta}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 border-t border-ss-border bg-ss-bg-secondary/35">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-xl mb-12">
            <p className="text-xs font-medium text-cyan-600 dark:text-cyan-400 mb-2">
              How SkillSphere works
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-ss-text">
              A clear feedback loop you can sustain every week
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {howItWorksSteps.map((step, idx) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
                className="pt-5 border-t border-ss-border"
              >
                <span className="font-mono text-xs font-semibold text-violet-500">
                  {step.num}.
                </span>
                <h3 className="mt-2 text-base font-semibold text-ss-text">{step.title}</h3>
                <p className="mt-2 text-sm text-ss-muted leading-relaxed">{step.detail}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Visual Previews: Roadmap + Project Vault + Passport */}
      <section className="py-20 sm:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-20">
          {/* Readiness & Roadmap Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium text-violet-600 dark:text-violet-400 mb-2">
                Transparent scoring & planning
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ss-text text-balance">
                Know exactly how your Career Readiness Score is calculated
              </h2>
              <p className="mt-3 text-sm sm:text-base text-ss-muted leading-relaxed">
                No black-box magic. Your score combines role-aligned skill proficiency (45%),
                Project Vault completeness (25%), roadmap execution (15%), and Placement Arena
                accuracy (15%).
              </p>
              <div className="mt-6 space-y-3 text-sm">
                {[
                  { label: 'Role-Aligned Skills', pct: '45%' },
                  { label: 'Project Vault Quality', pct: '25%' },
                  { label: 'Roadmap Execution', pct: '15%' },
                  { label: 'Arena Challenge Score', pct: '15%' },
                ].map((row) => (
                  <div key={row.label} className="flex items-center justify-between py-2 border-b border-ss-border">
                    <span className="text-ss-text">{row.label}</span>
                    <span className="font-mono text-xs text-ss-muted tabular-nums">{row.pct}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 ss-card rounded-2xl p-6 sm:p-7">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-base font-semibold text-ss-text">Sample Week 1 Roadmap</h3>
                <span className="text-xs font-mono text-ss-muted tabular-nums">3 / 4 completed</span>
              </div>
              <div className="divide-y divide-ss-border">
                {roadmapPreview.map((item) => (
                  <div key={item.title} className="py-3.5 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${item.done ? 'text-emerald-400' : 'text-ss-muted/45'}`}
                      />
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-medium truncate ${
                            item.done ? 'text-ss-muted line-through' : 'text-ss-text'
                          }`}
                        >
                          {item.title}
                        </p>
                        <p className="text-xs text-ss-muted">
                          {item.day} · {item.cat} · {item.min}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Project Vault Preview */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-medium text-cyan-600 dark:text-cyan-400 mb-2">
                  Project Vault preview
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ss-text">
                  Document builds with real engineering evidence
                </h2>
              </div>
              <button
                type="button"
                onClick={handleExploreDemo}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-violet-600 dark:text-violet-400 hover:underline cursor-pointer shrink-0"
              >
                Open Project Vault
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[
                {
                  title: 'DevFlow Sprint Studio',
                  meta: 'Web Application · Completed · 100% checklist',
                  img: `${import.meta.env.BASE_URL}src/assets/images/project_devflow_1798651163209.jpg`,
                },
                {
                  title: 'FinPulse Budget Analytics',
                  meta: 'Analytics Dashboard · Completed · 100% checklist',
                  img: `${import.meta.env.BASE_URL}src/assets/images/project_finpulse_1798651163891.jpg`,
                },
                {
                  title: 'CodeAtlas Graph Explorer',
                  meta: 'Developer Tool · Completed · 100% checklist',
                  img: `${import.meta.env.BASE_URL}src/assets/images/project_code_atlas_1798651163971.jpg`,
                },
              ].map((p) => (
                <div key={p.title} className="group ss-card rounded-2xl overflow-hidden">
                  <ProjectThumbnail src={p.img} title={p.title} />
                  <div className="p-5">
                    <h3 className="text-base font-semibold text-ss-text">{p.title}</h3>
                    <p className="mt-1 text-xs text-ss-muted">{p.meta}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Career Passport Preview */}
          <div className="ss-card rounded-2xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <p className="text-xs font-medium text-violet-600 dark:text-violet-400 mb-2">
                Public Career Passport
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ss-text text-balance">
                Share a recruiter-ready snapshot at /p/yourname
              </h2>
              <p className="mt-3 text-sm sm:text-base text-ss-muted leading-relaxed max-w-xl">
                Control exactly which sections are visible, copy a clean link, print directly, or
                download a formatted PDF summary straight from your browser.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  to="/p/ananya"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-ss-elevated hover:border-ss-muted/40 text-sm font-semibold text-ss-text transition-colors"
                >
                  View sample passport
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-xl bg-ss-bg-secondary border border-ss-border p-5">
              <div className="flex items-center gap-4">
                <UserAvatar src={AVATAR_DEMO_URL} name="Ananya Verma" size="lg" />
                <div>
                  <p className="text-base font-semibold text-ss-text">Ananya Verma</p>
                  <p className="text-xs text-ss-muted">Full Stack Developer · /p/ananya</p>
                </div>
              </div>
              <div className="mt-5 pt-4 border-t border-ss-border grid grid-cols-3 gap-3 text-center">
                <div>
                  <p className="text-lg font-bold text-ss-text font-mono tabular-nums">74</p>
                  <p className="text-[11px] text-ss-muted">Readiness</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-ss-text font-mono tabular-nums">4</p>
                  <p className="text-[11px] text-ss-muted">Projects</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-ss-text font-mono tabular-nums">5</p>
                  <p className="text-[11px] text-ss-muted">Badges</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 border-t border-ss-border ss-radial-hero">
        <div className="max-w-3xl mx-auto px-5 sm:px-8 text-center">
          <Gauge className="w-8 h-8 text-violet-400 mx-auto mb-4" />
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-ss-text text-balance">
            Know Your Skills. Close Your Gaps. Build Your Future.
          </h2>
          <p className="mt-4 text-base text-ss-muted">
            Start with the seeded sample profile or register a fresh local account to run your
            first diagnostic.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <Link
              to="/register"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-ss-purple hover:bg-violet-500 text-white text-sm font-semibold shadow-xl shadow-violet-600/25 transition-all"
            >
              Build My Career Profile
              <ArrowRight className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={handleExploreDemo}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl ss-elevated text-ss-text text-sm font-semibold cursor-pointer"
            >
              Explore Demo Dashboard
            </button>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="py-10 border-t border-ss-border bg-ss-bg-secondary/50">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ss-muted">
          <SkillSphereLogo size="sm" />
          <div className="flex items-center gap-5">
            <a href="#features" className="hover:text-ss-text transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-ss-text transition-colors">How it works</a>
            <Link to="/p/ananya" className="hover:text-ss-text transition-colors">Sample Passport</Link>
            <Link to="/login" className="hover:text-ss-text transition-colors">Login</Link>
          </div>
          <p>© {new Date().getFullYear()} SkillSphere · Local frontend edition</p>
        </div>
      </footer>
    </div>
  );
}
