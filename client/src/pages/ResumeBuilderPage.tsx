import { jsPDF } from 'jspdf';
import {
  CheckCircle2,
  Download,
  FileText,
  Plus,
  Printer,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { PageTransition } from '../components/PageTransition';
import { PageHeader } from '../components/UI';
import { useApp } from '../context/AppContext';
import { SKILL_CATEGORIES } from '../data/skills';
import { storageService } from '../services/storage';
import { ResumeDraft, ResumeExperienceItem } from '../types';

type EditorTab = 'details' | 'experience' | 'sections';

export default function ResumeBuilderPage() {
  const {
    currentUser,
    userSkillScores,
    userProjects,
    userArenaAttempts,
    userCodingSubmissions,
    userRoadmapTasks,
    readiness,
    achievements,
    userResumeDraft,
    updateResumeDraft,
  } = useApp();

  const [tab, setTab] = useState<EditorTab>('details');

  const draft = userResumeDraft;
  const unlockedBadges = useMemo(() => achievements.filter((a) => a.unlocked), [achievements]);
  const featuredProjects = useMemo(
    () => userProjects.slice(0, Math.max(1, draft.maxProjects)),
    [userProjects, draft.maxProjects]
  );
  const completedTasks = userRoadmapTasks.filter((t) => t.status === 'completed').length;
  const solvedCoding = new Set(
    userCodingSubmissions.filter((s) => s.allPassed).map((s) => s.challengeId)
  ).size;

  if (!currentUser) return null;

  const updateField = <K extends keyof ResumeDraft>(key: K, value: ResumeDraft[K]) => {
    updateResumeDraft({ [key]: value });
  };

  const addExperience = () => {
    const item: ResumeExperienceItem = {
      id: storageService.generateId('exp'),
      role: 'Software Engineering Intern',
      organization: 'Organization Name',
      period: 'Jun 2026 – Aug 2026',
      highlights: 'Delivered key feature in React and Node.js.\nCollaborated with team on testing and code reviews.',
    };
    updateField('experiences', [...draft.experiences, item]);
  };

  const updateExperience = (id: string, patch: Partial<ResumeExperienceItem>) => {
    updateField(
      'experiences',
      draft.experiences.map((exp) => (exp.id === id ? { ...exp, ...patch } : exp))
    );
  };

  const removeExperience = (id: string) => {
    updateField(
      'experiences',
      draft.experiences.filter((exp) => exp.id !== id)
    );
  };

  const handleDownloadPdf = () => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const margin = 44;
    const contentW = pageW - margin * 2;
    let y = 46;

    const accent: [number, number, number] =
      draft.template === 'executive'
        ? [109, 40, 217]
        : draft.template === 'technical'
          ? [14, 116, 144]
          : [30, 41, 59];

    const ensureSpace = (needed: number) => {
      if (y + needed > pageH - 42) {
        doc.addPage();
        y = 46;
      }
    };

    const drawSectionHeading = (title: string) => {
      ensureSpace(28);
      y += 8;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(...accent);
      doc.text(title.toUpperCase(), margin, y);
      y += 4;
      doc.setDrawColor(...accent);
      doc.setLineWidth(draft.template === 'minimal' ? 0.5 : 1);
      doc.line(margin, y, pageW - margin, y);
      y += 14;
    };

    // Header
    if (draft.template === 'executive') {
      doc.setFillColor(15, 23, 42);
      doc.rect(0, 0, pageW, 108, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.text(currentUser.fullName, margin, 44);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10.5);
      doc.setTextColor(196, 181, 253);
      doc.text(draft.headline || currentUser.careerGoal, margin, 62);
      doc.setFontSize(8.5);
      doc.setTextColor(203, 213, 225);
      const contactLine = [
        currentUser.email,
        draft.phone,
        currentUser.location,
        currentUser.githubUrl.replace(/^https?:\/\//, ''),
        currentUser.linkedinUrl.replace(/^https?:\/\//, ''),
      ]
        .filter(Boolean)
        .join('  ·  ');
      doc.text(doc.splitTextToSize(contactLine, contentW), margin, 82);
      y = 128;
    } else {
      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.text(currentUser.fullName, margin, y);
      y += 16;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10.5);
      doc.setTextColor(...accent);
      doc.text(draft.headline || currentUser.careerGoal, margin, y);
      y += 14;
      doc.setFontSize(8.5);
      doc.setTextColor(100, 116, 139);
      const contactLine = [
        currentUser.email,
        draft.phone,
        currentUser.location,
        currentUser.githubUrl.replace(/^https?:\/\//, ''),
        currentUser.linkedinUrl.replace(/^https?:\/\//, ''),
      ]
        .filter(Boolean)
        .join('  |  ');
      doc.text(doc.splitTextToSize(contactLine, contentW), margin, y);
      y += 14;
      doc.setDrawColor(203, 213, 225);
      doc.setLineWidth(0.75);
      doc.line(margin, y, pageW - margin, y);
      y += 16;
    }

    // Summary
    if (draft.summary.trim()) {
      drawSectionHeading('Professional Summary');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(51, 65, 85);
      const lines = doc.splitTextToSize(draft.summary.trim(), contentW);
      doc.text(lines, margin, y);
      y += lines.length * 13 + 8;
    }

    // Career DNA Skills
    if (draft.includeCareerDna) {
      drawSectionHeading('Technical Skills (Career DNA)');
      doc.setFontSize(9);
      doc.setTextColor(30, 41, 59);
      const skillPairs = SKILL_CATEGORIES.map((cat) => {
        const val = userSkillScores[cat];
        return `${cat}: ${typeof val === 'number' ? `${val}%` : 'In progress'}`;
      });
      const colW = contentW / 2;
      for (let i = 0; i < skillPairs.length; i += 2) {
        ensureSpace(16);
        doc.setFont('helvetica', 'normal');
        doc.text(`• ${skillPairs[i]}`, margin, y);
        if (skillPairs[i + 1]) {
          doc.text(`• ${skillPairs[i + 1]}`, margin + colW, y);
        }
        y += 13.5;
      }
      if (currentUser.preferredTechnologies.length > 0) {
        ensureSpace(18);
        y += 4;
        doc.setFont('helvetica', 'bold');
        doc.text('Core Stack: ', margin, y);
        const labelW = doc.getTextWidth('Core Stack: ');
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(71, 85, 105);
        const techLines = doc.splitTextToSize(
          currentUser.preferredTechnologies.join(', '),
          contentW - labelW
        );
        doc.text(techLines, margin + labelW, y);
        y += techLines.length * 13 + 4;
      }
      y += 4;
    }

    // Experience
    if (draft.experiences.length > 0) {
      drawSectionHeading('Experience & Leadership');
      draft.experiences.forEach((exp) => {
        ensureSpace(48);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(15, 23, 42);
        doc.text(`${exp.role} — ${exp.organization}`, margin, y);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(100, 116, 139);
        doc.text(exp.period, pageW - margin, y, { align: 'right' });
        y += 13;

        const bullets = exp.highlights
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean);
        doc.setFontSize(9);
        doc.setTextColor(51, 65, 85);
        bullets.forEach((b) => {
          const lines = doc.splitTextToSize(`• ${b}`, contentW - 8);
          ensureSpace(lines.length * 12.5);
          doc.text(lines, margin + 6, y);
          y += lines.length * 12.5;
        });
        y += 8;
      });
    }

    // Projects
    if (draft.includeProjects && featuredProjects.length > 0) {
      drawSectionHeading('Selected Projects (Project Vault)');
      featuredProjects.forEach((proj) => {
        ensureSpace(44);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(15, 23, 42);
        doc.text(proj.name, margin, y);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(100, 116, 139);
        doc.text(`${proj.status} · ${proj.technologies.slice(0, 4).join(', ')}`, pageW - margin, y, {
          align: 'right',
        });
        y += 13;
        doc.setFontSize(9);
        doc.setTextColor(51, 65, 85);
        const descLines = doc.splitTextToSize(proj.description, contentW - 8);
        doc.text(descLines, margin + 6, y);
        y += descLines.length * 12.5;
        const linkLine = [proj.githubUrl, proj.liveUrl].filter(Boolean).join('  |  ');
        if (linkLine) {
          doc.setFontSize(8);
          doc.setTextColor(...accent);
          doc.text(linkLine, margin + 6, y + 1);
          y += 12;
        }
        y += 7;
      });
    }

    // Education
    if (draft.educationDegree.trim() || draft.educationDetails.trim()) {
      drawSectionHeading('Education');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(15, 23, 42);
      doc.text(draft.educationDegree, margin, y);
      y += 13;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(71, 85, 105);
      const eduLines = doc.splitTextToSize(draft.educationDetails, contentW);
      doc.text(eduLines, margin, y);
      y += eduLines.length * 12.5 + 8;
    }

    // Achievements & Verified Local Metrics
    if (draft.includeAchievements && (unlockedBadges.length > 0 || draft.includeArenaStats)) {
      drawSectionHeading('Achievements & Readiness Summary');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(51, 65, 85);
      const lines: string[] = [];
      lines.push(`Career Readiness Score: ${readiness.overall}/100 (${readiness.category}) — ${currentUser.careerGoal}`);
      if (draft.includeArenaStats) {
        lines.push(
          `Placement Arena: ${userArenaAttempts.length} quiz sessions completed · ${solvedCoding} coding interview problem${solvedCoding === 1 ? '' : 's'} solved`
        );
      }
      if (draft.includeRoadmapProgress) {
        lines.push(
          `Learning Roadmap: ${completedTasks}/${userRoadmapTasks.length} personalized milestones completed`
        );
      }
      if (unlockedBadges.length > 0) {
        lines.push(`SkillSphere Badges: ${unlockedBadges.map((b) => b.title).join(', ')}`);
      }
      if (draft.certifications.trim()) {
        lines.push(`Certifications: ${draft.certifications.trim()}`);
      }
      lines.forEach((line) => {
        const wrapped = doc.splitTextToSize(`• ${line}`, contentW - 8);
        ensureSpace(wrapped.length * 12.5);
        doc.text(wrapped, margin + 6, y);
        y += wrapped.length * 12.5 + 2;
      });
    }

    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.text('Compiled locally with SkillSphere Resume Builder · Self-reported metrics', margin, pageH - 22);

    doc.save(`${currentUser.username || 'skillsphere'}-resume.pdf`);
    toast.success('Resume PDF downloaded');
  };

  const accentBorder =
    draft.template === 'executive'
      ? 'border-violet-700 text-violet-800'
      : draft.template === 'technical'
        ? 'border-cyan-700 text-cyan-800'
        : 'border-slate-700 text-slate-800';

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="no-print">
          <PageHeader
            eyebrow="Resume Builder"
            title="Compile Your PDF Resume"
            description="Automatically merges your Career DNA scores, Project Vault builds, Placement Arena progress, and achievements into a print-ready resume template."
            actions={
              <>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-ss-border text-sm font-medium text-ss-text hover:bg-ss-elevated cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  Print
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-ss-purple hover:bg-violet-500 text-white text-sm font-semibold cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Download PDF
                </button>
              </>
            }
          />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left Editor Panel */}
          <div className="xl:col-span-5 ss-card rounded-2xl p-5 sm:p-6 space-y-5 no-print">
            {/* Template Switcher */}
            <div>
              <p className="text-xs font-medium text-ss-muted mb-2">Template Style</p>
              <div className="grid grid-cols-3 gap-2 p-1 rounded-xl bg-ss-bg-secondary border border-ss-border">
                {(
                  [
                    { id: 'executive', label: 'Executive' },
                    { id: 'minimal', label: 'Minimal' },
                    { id: 'technical', label: 'Technical' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => updateField('template', t.id)}
                    className={`py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                      draft.template === t.id
                        ? 'bg-ss-elevated text-ss-text'
                        : 'text-ss-muted hover:text-ss-text'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Editor Tabs */}
            <div className="flex items-center gap-1 border-b border-ss-border">
              {(
                [
                  { id: 'details', label: 'Details' },
                  { id: 'experience', label: 'Experience' },
                  { id: 'sections', label: 'Sections' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`px-3.5 py-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
                    tab === item.id
                      ? 'border-ss-purple text-ss-text'
                      : 'border-transparent text-ss-muted hover:text-ss-text'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {tab === 'details' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-ss-text mb-1">Resume Headline</label>
                  <input
                    value={draft.headline}
                    onChange={(e) => updateField('headline', e.target.value)}
                    placeholder="e.g., Full Stack Developer · CS Undergraduate"
                    className="w-full px-3.5 py-2 rounded-xl bg-ss-bg-secondary border border-ss-border text-sm text-ss-text focus:border-ss-purple focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-ss-text mb-1">Phone number</label>
                  <input
                    value={draft.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    placeholder="+91 98000 00000"
                    className="w-full px-3.5 py-2 rounded-xl bg-ss-bg-secondary border border-ss-border text-sm text-ss-text focus:border-ss-purple focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-ss-text mb-1">Professional Summary</label>
                  <textarea
                    rows={4}
                    value={draft.summary}
                    onChange={(e) => updateField('summary', e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-ss-bg-secondary border border-ss-border text-sm text-ss-text resize-none focus:border-ss-purple focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-ss-text mb-1">Degree</label>
                  <input
                    value={draft.educationDegree}
                    onChange={(e) => updateField('educationDegree', e.target.value)}
                    placeholder="B.Tech in Computer Science"
                    className="w-full px-3.5 py-2 rounded-xl bg-ss-bg-secondary border border-ss-border text-sm text-ss-text"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-ss-text mb-1">Institution & GPA</label>
                  <input
                    value={draft.educationDetails}
                    onChange={(e) => updateField('educationDetails', e.target.value)}
                    placeholder="University · Class of 2027 · CGPA: 8.7/10"
                    className="w-full px-3.5 py-2 rounded-xl bg-ss-bg-secondary border border-ss-border text-sm text-ss-text"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-ss-text mb-1">Certifications</label>
                  <input
                    value={draft.certifications}
                    onChange={(e) => updateField('certifications', e.target.value)}
                    placeholder="Comma-separated certifications"
                    className="w-full px-3.5 py-2 rounded-xl bg-ss-bg-secondary border border-ss-border text-sm text-ss-text"
                  />
                </div>
              </div>
            )}

            {tab === 'experience' && (
              <div className="space-y-4">
                {draft.experiences.length === 0 ? (
                  <p className="text-xs text-ss-muted py-4 text-center">
                    No experience entries yet. Add internships, clubs, or freelance work.
                  </p>
                ) : (
                  draft.experiences.map((exp) => (
                    <div key={exp.id} className="p-4 rounded-xl bg-ss-bg-secondary border border-ss-border space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-ss-text">Entry</span>
                        <button
                          type="button"
                          onClick={() => removeExperience(exp.id)}
                          aria-label="Remove experience"
                          className="p-1 text-ss-muted hover:text-rose-500 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <input
                        value={exp.role}
                        onChange={(e) => updateExperience(exp.id, { role: e.target.value })}
                        placeholder="Role title"
                        className="w-full px-3 py-1.5 rounded-lg bg-ss-card border border-ss-border text-xs text-ss-text"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          value={exp.organization}
                          onChange={(e) => updateExperience(exp.id, { organization: e.target.value })}
                          placeholder="Organization"
                          className="w-full px-3 py-1.5 rounded-lg bg-ss-card border border-ss-border text-xs text-ss-text"
                        />
                        <input
                          value={exp.period}
                          onChange={(e) => updateExperience(exp.id, { period: e.target.value })}
                          placeholder="Period"
                          className="w-full px-3 py-1.5 rounded-lg bg-ss-card border border-ss-border text-xs text-ss-text"
                        />
                      </div>
                      <textarea
                        rows={3}
                        value={exp.highlights}
                        onChange={(e) => updateExperience(exp.id, { highlights: e.target.value })}
                        placeholder="One bullet per line"
                        className="w-full px-3 py-1.5 rounded-lg bg-ss-card border border-ss-border text-xs text-ss-text resize-none"
                      />
                    </div>
                  ))
                )}

                <button
                  type="button"
                  onClick={addExperience}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl border border-ss-border text-xs font-semibold text-ss-text hover:bg-ss-elevated cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Experience Entry
                </button>
              </div>
            )}

            {tab === 'sections' && (
              <div className="space-y-4">
                {(
                  [
                    { key: 'includeCareerDna', label: 'Include Career DNA skill profile' },
                    { key: 'includeProjects', label: 'Include Project Vault builds' },
                    { key: 'includeAchievements', label: 'Include unlocked achievements' },
                    { key: 'includeArenaStats', label: 'Include Placement Arena coding stats' },
                    { key: 'includeRoadmapProgress', label: 'Include roadmap milestone summary' },
                  ] as const
                ).map((item) => (
                  <label
                    key={item.key}
                    className="flex items-center justify-between gap-3 text-xs text-ss-text cursor-pointer"
                  >
                    <span>{item.label}</span>
                    <input
                      type="checkbox"
                      checked={draft[item.key]}
                      onChange={() => updateField(item.key, !draft[item.key])}
                      className="accent-violet-500 w-4 h-4 rounded cursor-pointer"
                    />
                  </label>
                ))}

                <div className="pt-3 border-t border-ss-border">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-ss-text font-medium">Projects included</span>
                    <span className="font-mono text-ss-muted tabular-nums">{draft.maxProjects}</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={6}
                    value={draft.maxProjects}
                    onChange={(e) => updateField('maxProjects', Number(e.target.value))}
                    className="w-full accent-violet-500 cursor-pointer"
                  />
                </div>

                <div className="p-3.5 rounded-xl bg-ss-bg-secondary border border-ss-border text-xs text-ss-muted flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    Resume updates live and saves automatically in browser storage. Clicking Download PDF generates a clean vector PDF.
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Right Live PDF-Style Resume Sheet */}
          <div className="xl:col-span-7 print-only-full">
            <div className="mb-2.5 flex items-center justify-between text-xs text-ss-muted no-print">
              <span className="inline-flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" />
                Live A4 preview · {draft.template} template
              </span>
              <span>Auto-synced from your profile</span>
            </div>

            <div className="bg-white text-slate-900 rounded-2xl shadow-2xl border border-slate-200 overflow-hidden print:rounded-none print:shadow-none print:border-0">
              {/* Resume Header */}
              {draft.template === 'executive' ? (
                <div className="bg-slate-950 text-white px-8 py-7">
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                    {currentUser.fullName}
                  </h2>
                  <p className="mt-1 text-sm text-violet-300 font-medium">
                    {draft.headline || currentUser.careerGoal}
                  </p>
                  <p className="mt-2.5 text-xs text-slate-300 flex flex-wrap gap-x-2 gap-y-1">
                    {[
                      currentUser.email,
                      draft.phone,
                      currentUser.location,
                      currentUser.githubUrl.replace(/^https?:\/\//, ''),
                      currentUser.linkedinUrl.replace(/^https?:\/\//, ''),
                    ]
                      .filter(Boolean)
                      .join('  ·  ')}
                  </p>
                </div>
              ) : (
                <div className="px-8 pt-8 pb-5 border-b border-slate-200">
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                    {currentUser.fullName}
                  </h2>
                  <p
                    className={`mt-1 text-sm font-semibold ${
                      draft.template === 'technical' ? 'text-cyan-700' : 'text-slate-600'
                    }`}
                  >
                    {draft.headline || currentUser.careerGoal}
                  </p>
                  <p className="mt-2 text-xs text-slate-500">
                    {[
                      currentUser.email,
                      draft.phone,
                      currentUser.location,
                      currentUser.githubUrl.replace(/^https?:\/\//, ''),
                      currentUser.linkedinUrl.replace(/^https?:\/\//, ''),
                    ]
                      .filter(Boolean)
                      .join('  |  ')}
                  </p>
                </div>
              )}

              {/* Resume Body */}
              <div className="px-8 py-7 space-y-6 text-slate-800">
                {draft.summary.trim() && (
                  <section>
                    <h3 className={`text-[11px] font-bold tracking-wider uppercase pb-1 border-b ${accentBorder}`}>
                      Professional Summary
                    </h3>
                    <p className="mt-2.5 text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                      {draft.summary}
                    </p>
                  </section>
                )}

                {draft.includeCareerDna && (
                  <section>
                    <h3 className={`text-[11px] font-bold tracking-wider uppercase pb-1 border-b ${accentBorder}`}>
                      Technical Skills · Career DNA
                    </h3>
                    <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
                      {SKILL_CATEGORIES.map((cat) => {
                        const score = userSkillScores[cat];
                        return (
                          <div key={cat} className="flex items-center justify-between text-xs gap-3">
                            <span className="text-slate-800 font-medium">{cat}</span>
                            <span className="font-mono text-slate-600 tabular-nums">
                              {typeof score === 'number' ? `${score}%` : '—'}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                    {currentUser.preferredTechnologies.length > 0 && (
                      <p className="mt-3 text-xs text-slate-600">
                        <span className="font-semibold text-slate-900">Technologies: </span>
                        {currentUser.preferredTechnologies.join(', ')}
                      </p>
                    )}
                  </section>
                )}

                {draft.experiences.length > 0 && (
                  <section>
                    <h3 className={`text-[11px] font-bold tracking-wider uppercase pb-1 border-b ${accentBorder}`}>
                      Experience & Leadership
                    </h3>
                    <div className="mt-3 space-y-3.5">
                      {draft.experiences.map((exp) => (
                        <div key={exp.id}>
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <p className="text-sm font-semibold text-slate-900">
                              {exp.role} <span className="font-normal text-slate-600">— {exp.organization}</span>
                            </p>
                            <span className="text-[11px] font-mono text-slate-500">{exp.period}</span>
                          </div>
                          <ul className="mt-1.5 list-disc pl-4 space-y-1 text-xs text-slate-700 leading-relaxed">
                            {exp.highlights
                              .split('\n')
                              .map((l) => l.trim())
                              .filter(Boolean)
                              .map((line, i) => (
                                <li key={i}>{line}</li>
                              ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {draft.includeProjects && featuredProjects.length > 0 && (
                  <section>
                    <h3 className={`text-[11px] font-bold tracking-wider uppercase pb-1 border-b ${accentBorder}`}>
                      Selected Projects · Project Vault
                    </h3>
                    <div className="mt-3 space-y-3">
                      {featuredProjects.map((p) => (
                        <div key={p.id}>
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <p className="text-sm font-semibold text-slate-900">{p.name}</p>
                            <span className="text-[11px] text-slate-500">
                              {p.status} · {p.technologies.slice(0, 4).join(', ')}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-slate-700 leading-relaxed">{p.description}</p>
                          {(p.githubUrl || p.liveUrl) && (
                            <p className="mt-1 text-[11px] text-violet-700 font-mono break-all">
                              {[p.githubUrl, p.liveUrl].filter(Boolean).join('  ·  ')}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {(draft.educationDegree || draft.educationDetails) && (
                  <section>
                    <h3 className={`text-[11px] font-bold tracking-wider uppercase pb-1 border-b ${accentBorder}`}>
                      Education
                    </h3>
                    <p className="mt-2.5 text-sm font-semibold text-slate-900">{draft.educationDegree}</p>
                    <p className="mt-0.5 text-xs text-slate-600">{draft.educationDetails}</p>
                  </section>
                )}

                {draft.includeAchievements && (
                  <section>
                    <h3 className={`text-[11px] font-bold tracking-wider uppercase pb-1 border-b ${accentBorder}`}>
                      Achievements & Readiness Metrics
                    </h3>
                    <ul className="mt-2.5 list-disc pl-4 space-y-1 text-xs text-slate-700">
                      <li>
                        Career Readiness Score: <strong className="font-mono">{readiness.overall}/100</strong> ({readiness.category})
                      </li>
                      {draft.includeArenaStats && (
                        <li>
                          Placement Arena: {userArenaAttempts.length} quizzes completed · {solvedCoding} coding problem{solvedCoding === 1 ? '' : 's'} solved
                        </li>
                      )}
                      {draft.includeRoadmapProgress && (
                        <li>
                          Personalized Roadmap: {completedTasks}/{userRoadmapTasks.length} milestones completed
                        </li>
                      )}
                      {unlockedBadges.length > 0 && (
                        <li>Badges earned: {unlockedBadges.map((b) => b.title).join(', ')}</li>
                      )}
                      {draft.certifications.trim() && <li>Certifications: {draft.certifications}</li>}
                    </ul>
                  </section>
                )}

                <p className="pt-3 border-t border-slate-200 text-[10px] text-slate-400">
                  Compiled locally with SkillSphere Resume Builder · Self-reported metrics
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
