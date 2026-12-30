import { jsPDF } from 'jspdf';
import {
  Award,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Printer,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { CircularProgress } from '../components/CircularProgress';
import { PageTransition } from '../components/PageTransition';
import { PageHeader, ProjectThumbnail, UserAvatar } from '../components/UI';
import { useApp } from '../context/AppContext';
import { SKILL_CATEGORIES } from '../data/skills';

export default function CareerPassportPage() {
  const {
    currentUser,
    currentSettings,
    updateSettings,
    userSkillScores,
    userProjects,
    userArenaAttempts,
    userRoadmapTasks,
    readiness,
    achievements,
  } = useApp();

  if (!currentUser) return null;

  const privacy = currentSettings.privacy;
  const publicPath = `/p/${currentUser.username}`;
  const fullUrl = `${window.location.origin}${publicPath}`;
  const unlockedBadges = achievements.filter((a) => a.unlocked);
  const completedTasks = userRoadmapTasks.filter((t) => t.status === 'completed').length;

  const togglePrivacy = (key: keyof typeof privacy) => {
    updateSettings({ privacy: { ...privacy, [key]: !privacy[key] } });
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(fullUrl);
      toast.success('Public profile link copied');
    } catch {
      toast.success(`Profile link: ${fullUrl}`);
    }
  };

  const handleDownloadPdf = () => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const pageW = doc.internal.pageSize.getWidth();
    let y = 52;

    doc.setFillColor(11, 16, 32);
    doc.rect(0, 0, pageW, 118, 'F');

    doc.setTextColor(248, 250, 252);
    doc.setFontSize(22);
    doc.text(currentUser.fullName, 44, 54);
    doc.setFontSize(11);
    doc.setTextColor(167, 139, 250);
    doc.text(`${currentUser.careerGoal} · ${currentUser.college || 'SkillSphere'}`, 44, 74);
    doc.setTextColor(148, 163, 184);
    doc.setFontSize(9);
    doc.text(`SkillSphere Career Passport · ${fullUrl}`, 44, 96);

    y = 148;
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(12);
    doc.text('Career Objective', 44, y);
    y += 16;
    doc.setFontSize(10);
    doc.setTextColor(71, 85, 105);
    const objLines = doc.splitTextToSize(
      currentUser.careerObjective || currentUser.bio || 'Aspiring software developer focused on continuous growth.',
      pageW - 88
    );
    doc.text(objLines, 44, y);
    y += objLines.length * 14 + 18;

    if (privacy.showReadinessScore) {
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(12);
      doc.text(`Career Readiness Score: ${readiness.overall}/100 (${readiness.category})`, 44, y);
      y += 24;
    }

    if (privacy.showSkills) {
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(12);
      doc.text('Technical Skill Profile', 44, y);
      y += 16;
      doc.setFontSize(9.5);
      doc.setTextColor(51, 65, 85);
      SKILL_CATEGORIES.forEach((cat) => {
        const val = userSkillScores[cat];
        doc.text(`${cat}: ${typeof val === 'number' ? `${val}%` : 'Unassessed'}`, 52, y);
        y += 14;
      });
      y += 14;
    }

    if (privacy.showProjects && userProjects.length > 0) {
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(12);
      doc.text('Project Portfolio', 44, y);
      y += 16;
      doc.setFontSize(9.5);
      userProjects.slice(0, 5).forEach((p) => {
        if (y > 740) {
          doc.addPage();
          y = 52;
        }
        doc.setTextColor(15, 23, 42);
        doc.text(`${p.name} (${p.status})`, 52, y);
        y += 12;
        doc.setTextColor(100, 116, 139);
        const desc = doc.splitTextToSize(`${p.description} [${p.technologies.join(', ')}]`, pageW - 104);
        doc.text(desc, 52, y);
        y += desc.length * 12 + 10;
      });
    }

    if (privacy.showAchievements && unlockedBadges.length > 0) {
      if (y > 720) {
        doc.addPage();
        y = 52;
      }
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(12);
      doc.text('Achievements', 44, y);
      y += 16;
      doc.setFontSize(9.5);
      doc.setTextColor(71, 85, 105);
      doc.text(unlockedBadges.map((b) => b.title).join(' · '), 52, y);
    }

    doc.save(`${currentUser.username}-career-passport.pdf`);
    toast.success('Career Passport PDF downloaded');
  };

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="no-print">
          <PageHeader
            eyebrow="Career Passport"
            title="Your Shareable Professional Profile"
            description="Preview what appears at your public URL, adjust privacy visibility, print cleanly, or export a formatted PDF resume snapshot."
            actions={
              <>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-ss-border text-xs font-semibold text-ss-text hover:bg-ss-elevated cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy link
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-ss-border text-xs font-semibold text-ss-text hover:bg-ss-elevated cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-ss-purple hover:bg-violet-500 text-white text-xs font-semibold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download PDF
                </button>
              </>
            }
          />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Privacy Controls */}
          <div className="xl:col-span-4 space-y-5 no-print">
            <div className="ss-card rounded-2xl p-6">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-semibold text-ss-text">Public URL & Visibility</h2>
                {privacy.isPublic ? (
                  <Eye className="w-4 h-4 text-emerald-400" />
                ) : (
                  <EyeOff className="w-4 h-4 text-ss-muted" />
                )}
              </div>

              <div className="p-3 rounded-xl bg-ss-bg-secondary border border-ss-border flex items-center justify-between gap-2 text-xs">
                <span className="font-mono text-ss-text truncate">{publicPath}</span>
                <Link
                  to={publicPath}
                  className="inline-flex items-center gap-1 text-violet-500 hover:underline shrink-0"
                >
                  Open
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </div>

              <div className="mt-5 space-y-3">
                {(
                  [
                    { key: 'isPublic', label: 'Enable public Career Passport' },
                    { key: 'showEmail', label: 'Display email address' },
                    { key: 'showReadinessScore', label: 'Show Career Readiness Score' },
                    { key: 'showSkills', label: 'Show assessed skills' },
                    { key: 'showProjects', label: 'Show Project Vault' },
                    { key: 'showChallenges', label: 'Show Placement Arena stats' },
                    { key: 'showAchievements', label: 'Show earned achievements' },
                    { key: 'showRoadmapMilestones', label: 'Show roadmap milestone count' },
                  ] as { key: keyof typeof privacy; label: string }[]
                ).map((item) => (
                  <label
                    key={item.key}
                    className="flex items-center justify-between gap-3 text-xs text-ss-text cursor-pointer"
                  >
                    <span>{item.label}</span>
                    <input
                      type="checkbox"
                      checked={privacy[item.key]}
                      onChange={() => togglePrivacy(item.key)}
                      className="accent-violet-500 w-4 h-4 rounded cursor-pointer"
                    />
                  </label>
                ))}
              </div>

              <Link
                to="/app/resume"
                className="mt-5 block w-full text-center py-2 rounded-xl bg-violet-500/12 text-violet-600 dark:text-violet-300 text-xs font-semibold hover:bg-violet-500/20 transition-colors"
              >
                Open Resume Builder
              </Link>
              <Link
                to="/app/settings"
                className="mt-2 block w-full text-center py-2 rounded-xl border border-ss-border text-xs font-semibold text-ss-text hover:bg-ss-elevated"
              >
                Edit Profile Details
              </Link>
            </div>
          </div>

          {/* Live Passport Preview */}
          <div className="xl:col-span-8 ss-card rounded-2xl p-6 sm:p-9 space-y-8 print-only-full">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-ss-border">
              <div className="flex items-center gap-5">
                <UserAvatar src={currentUser.avatarUrl} name={currentUser.fullName} size="xl" />
                <div>
                  <h2 className="text-2xl font-bold text-ss-text">{currentUser.fullName}</h2>
                  <p className="text-sm text-violet-500 font-medium">{currentUser.careerGoal}</p>
                  <p className="mt-1 text-xs text-ss-muted">
                    {[currentUser.college, currentUser.location].filter(Boolean).join(' · ')}
                  </p>
                  {privacy.showEmail && (
                    <p className="mt-1 text-xs font-mono text-ss-muted">{currentUser.email}</p>
                  )}
                </div>
              </div>
              {privacy.showReadinessScore && (
                <CircularProgress value={readiness.overall} size={118} strokeWidth={9} label={readiness.category} />
              )}
            </div>

            <div>
              <h3 className="text-xs font-semibold text-ss-muted mb-2">Career Objective</h3>
              <p className="text-sm text-ss-text leading-relaxed">
                {currentUser.careerObjective || currentUser.bio || 'No objective set yet.'}
              </p>
            </div>

            {privacy.showSkills && (
              <div>
                <h3 className="text-xs font-semibold text-ss-muted mb-3">Assessed Skills</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
                  {SKILL_CATEGORIES.map((cat) => {
                    const score = userSkillScores[cat] ?? 0;
                    return (
                      <div key={cat}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-ss-text">{cat}</span>
                          <span className="font-mono text-ss-muted tabular-nums">
                            {typeof userSkillScores[cat] === 'number' ? `${score}%` : '—'}
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-ss-elevated overflow-hidden">
                          <div
                            style={{ width: `${score}%` }}
                            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {(privacy.showChallenges || privacy.showRoadmapMilestones) && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2 border-t border-ss-border">
                {privacy.showChallenges && (
                  <>
                    <div>
                      <p className="text-xl font-bold font-mono text-ss-text tabular-nums">
                        {userArenaAttempts.length}
                      </p>
                      <p className="text-xs text-ss-muted">Challenges completed</p>
                    </div>
                    <div>
                      <p className="text-xl font-bold font-mono text-ss-text tabular-nums">
                        {userArenaAttempts.length
                          ? `${Math.max(...userArenaAttempts.map((a) => a.score))}%`
                          : '—'}
                      </p>
                      <p className="text-xs text-ss-muted">Best Arena score</p>
                    </div>
                  </>
                )}
                {privacy.showRoadmapMilestones && (
                  <div>
                    <p className="text-xl font-bold font-mono text-ss-text tabular-nums">
                      {completedTasks}/{userRoadmapTasks.length}
                    </p>
                    <p className="text-xs text-ss-muted">Roadmap milestones</p>
                  </div>
                )}
              </div>
            )}

            {privacy.showProjects && (
              <div>
                <h3 className="text-xs font-semibold text-ss-muted mb-3">Selected Projects</h3>
                {userProjects.length === 0 ? (
                  <p className="text-xs text-ss-muted py-4 px-4 rounded-xl bg-ss-bg-secondary border border-ss-border">
                    No projects added yet. Add builds in Project Vault to feature them on your passport.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {userProjects.map((p) => (
                      <div key={p.id} className="rounded-xl overflow-hidden border border-ss-border bg-ss-bg-secondary">
                        <ProjectThumbnail src={p.imageUrl} title={p.name} className="aspect-[16/9]" />
                        <div className="p-4">
                          <p className="text-sm font-semibold text-ss-text">{p.name}</p>
                          <p className="mt-1 text-xs text-ss-muted line-clamp-2">{p.description}</p>
                          <p className="mt-2 text-[11px] text-ss-muted">
                            {p.technologies.join(' · ')}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {privacy.showAchievements && unlockedBadges.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold text-ss-muted mb-3">Achievements</h3>
                <div className="flex flex-wrap gap-3">
                  {unlockedBadges.map((b) => (
                    <div
                      key={b.id}
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-ss-bg-secondary border border-ss-border text-xs"
                    >
                      <Award className="w-3.5 h-3.5 text-violet-400" />
                      <span className="font-medium text-ss-text">{b.title}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
