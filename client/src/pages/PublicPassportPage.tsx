import { ArrowLeft, Award, ExternalLink, Github, Lock, Printer } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { CircularProgress } from '../components/CircularProgress';
import { SkillSphereLogo } from '../components/Logo';
import { ProjectThumbnail, UserAvatar } from '../components/UI';
import { useApp } from '../context/AppContext';
import { SKILL_CATEGORIES } from '../data/skills';

export default function PublicPassportPage() {
  const { username = '' } = useParams();
  const { getPublicProfileByUsername } = useApp();
  const profile = getPublicProfileByUsername(username);

  if (!profile) {
    return (
      <div className="min-h-screen bg-ss-bg flex flex-col items-center justify-center px-5 text-center">
        <SkillSphereLogo className="mb-6" />
        <h1 className="text-2xl font-bold text-ss-text">Profile not found</h1>
        <p className="mt-2 text-sm text-ss-muted max-w-md">
          No public Career Passport exists for <span className="font-mono text-ss-text">/p/{username}</span> in this browser’s local storage.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-ss-purple text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          Return to SkillSphere
        </Link>
      </div>
    );
  }

  const { user, settings, skillScores, projects, arenaAttempts, roadmapTasks, readiness, achievements } =
    profile;
  const privacy = settings.privacy;

  if (!privacy.isPublic) {
    return (
      <div className="min-h-screen bg-ss-bg flex flex-col items-center justify-center px-5 text-center">
        <div className="w-12 h-12 rounded-2xl bg-ss-card border border-ss-border flex items-center justify-center text-ss-muted mb-4">
          <Lock className="w-5 h-5" />
        </div>
        <h1 className="text-2xl font-bold text-ss-text">This Career Passport is private</h1>
        <p className="mt-2 text-sm text-ss-muted max-w-md">
          The owner has disabled public visibility for this profile.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-ss-border text-sm font-medium text-ss-text"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to SkillSphere
        </Link>
      </div>
    );
  }

  const unlockedBadges = achievements.filter((a) => a.unlocked);
  const completedTasks = roadmapTasks.filter((t) => t.status === 'completed').length;

  return (
    <div className="min-h-screen bg-ss-bg ss-radial-hero">
      <header className="no-print border-b border-ss-border glass-surface sticky top-0 z-20">
        <div className="max-w-4xl mx-auto px-5 h-16 flex items-center justify-between gap-4">
          <Link to="/">
            <SkillSphereLogo size="sm" />
          </Link>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-ss-border text-xs font-medium text-ss-text hover:bg-ss-elevated cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print
            </button>
            <Link
              to="/register"
              className="px-3.5 py-1.5 rounded-lg bg-ss-purple text-white text-xs font-semibold whitespace-nowrap"
            >
              Create yours
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-5 py-10 print-only-full">
        <div className="ss-card rounded-2xl p-7 sm:p-10 space-y-8 shadow-2xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-7 border-b border-ss-border">
            <div className="flex items-center gap-5">
              <UserAvatar src={user.avatarUrl} name={user.fullName} size="xl" />
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-ss-text">{user.fullName}</h1>
                <p className="text-sm text-violet-500 font-medium mt-0.5">{user.careerGoal}</p>
                <p className="mt-1 text-xs text-ss-muted">
                  {[user.college, user.graduationYear ? `Class of ${user.graduationYear}` : '', user.location]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
                {privacy.showEmail && (
                  <p className="mt-1 text-xs font-mono text-ss-muted">{user.email}</p>
                )}
              </div>
            </div>
            {privacy.showReadinessScore && (
              <CircularProgress value={readiness.overall} size={126} strokeWidth={10} label={readiness.category} />
            )}
          </div>

          <div>
            <h2 className="text-xs font-semibold text-ss-muted mb-2">Career Objective</h2>
            <p className="text-sm sm:text-base text-ss-text leading-relaxed">
              {user.careerObjective || user.bio}
            </p>
          </div>

          {privacy.showSkills && (
            <div>
              <h2 className="text-xs font-semibold text-ss-muted mb-4">Technical Skill Profile</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3.5">
                {SKILL_CATEGORIES.map((cat) => {
                  const val = skillScores[cat] ?? 0;
                  return (
                    <div key={cat}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-ss-text font-medium">{cat}</span>
                        <span className="font-mono text-ss-muted tabular-nums">
                          {typeof skillScores[cat] === 'number' ? `${val}%` : 'Unassessed'}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-ss-elevated overflow-hidden">
                        <div
                          style={{ width: `${val}%` }}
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
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 py-5 border-y border-ss-border">
              {privacy.showChallenges && (
                <>
                  <div>
                    <p className="text-2xl font-bold font-mono text-ss-text tabular-nums">
                      {arenaAttempts.length}
                    </p>
                    <p className="text-xs text-ss-muted">Challenges completed</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold font-mono text-ss-text tabular-nums">
                      {arenaAttempts.length
                        ? `${Math.max(...arenaAttempts.map((a) => a.score))}%`
                        : '—'}
                    </p>
                    <p className="text-xs text-ss-muted">Top Arena accuracy</p>
                  </div>
                </>
              )}
              {privacy.showRoadmapMilestones && (
                <div>
                  <p className="text-2xl font-bold font-mono text-ss-text tabular-nums">
                    {completedTasks}/{roadmapTasks.length}
                  </p>
                  <p className="text-xs text-ss-muted">Roadmap milestones</p>
                </div>
              )}
            </div>
          )}

          {privacy.showProjects && projects.length > 0 && (
            <div>
              <h2 className="text-xs font-semibold text-ss-muted mb-4">Project Portfolio</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {projects.map((p) => (
                  <div key={p.id} className="rounded-xl overflow-hidden border border-ss-border bg-ss-bg-secondary flex flex-col">
                    <ProjectThumbnail src={p.imageUrl} title={p.name} className="aspect-[16/9]" />
                    <div className="p-4 flex-1 flex flex-col">
                      <h3 className="text-sm font-semibold text-ss-text">{p.name}</h3>
                      <p className="mt-1 text-xs text-ss-muted line-clamp-2 flex-1">{p.description}</p>
                      <p className="mt-2.5 text-[11px] text-ss-muted">
                        {p.technologies.join(' · ')}
                      </p>
                      <div className="mt-3 pt-3 border-t border-ss-border flex items-center gap-3 text-xs">
                        {p.githubUrl && (
                          <a href={p.githubUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-ss-muted hover:text-ss-text">
                            <Github className="w-3.5 h-3.5" />
                            Code
                          </a>
                        )}
                        {p.liveUrl && (
                          <a href={p.liveUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-violet-400 hover:underline">
                            <ExternalLink className="w-3.5 h-3.5" />
                            Live
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {privacy.showAchievements && unlockedBadges.length > 0 && (
            <div>
              <h2 className="text-xs font-semibold text-ss-muted mb-3">Achievements</h2>
              <div className="flex flex-wrap gap-2.5">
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

          <p className="text-[11px] text-ss-muted pt-4 border-t border-ss-border">
            Generated locally via SkillSphere Career Passport · {user.isDemo ? 'Sample Demo Profile' : 'Self-reported data'}.
          </p>
        </div>
      </main>
    </div>
  );
}
