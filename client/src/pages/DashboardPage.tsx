import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Flame,
  FolderKanban,
  HelpCircle,
  Radar as RadarIcon,
  Swords,
  Target,
  TrendingUp,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AnimatedCounter, CircularProgress } from '../components/CircularProgress';
import { Modal } from '../components/ConfirmDialog';
import { formatRelativeTime, PageTransition } from '../components/PageTransition';
import { useApp } from '../context/AppContext';
import { ROLE_TARGETS, SHORT_SKILL_LABELS, SKILL_CATEGORIES } from '../data/skills';

const tooltipStyle = {
  backgroundColor: 'var(--ss-elevated)',
  border: '1px solid var(--ss-border)',
  borderRadius: '12px',
  fontSize: '12px',
  color: 'var(--ss-text)',
};

export default function DashboardPage() {
  const {
    currentUser,
    userSkillScores,
    userArenaAttempts,
    userProjects,
    userRoadmapTasks,
    userActivities,
    userReadinessHistory,
    userWeeklyLearning,
    userStreak,
    readiness,
    skillGaps,
    achievements,
    toggleRoadmapTask,
  } = useApp();

  const [showFormula, setShowFormula] = useState(false);

  const greeting = useMemo(() => {
    const hr = new Date().getHours();
    if (hr < 12) return 'Good morning';
    if (hr < 17) return 'Good afternoon';
    return 'Good evening';
  }, []);

  const firstName = currentUser?.fullName?.split(' ')[0] || 'Developer';
  const targetRole = currentUser?.careerGoal ?? 'Full Stack Developer';
  const roleTargets = ROLE_TARGETS[targetRole];

  const assessedCount = SKILL_CATEGORIES.filter(
    (c) => typeof userSkillScores[c] === 'number'
  ).length;

  const radarData = useMemo(
    () =>
      SKILL_CATEGORIES.map((cat) => ({
        skill: SHORT_SKILL_LABELS[cat],
        current: userSkillScores[cat] ?? 0,
        target: roleTargets[cat],
      })),
    [userSkillScores, roleTargets]
  );

  const biggestGap = skillGaps[0];
  const completedTasks = userRoadmapTasks.filter((t) => t.status === 'completed').length;
  const roadmapPct =
    userRoadmapTasks.length > 0
      ? Math.round((completedTasks / userRoadmapTasks.length) * 100)
      : 0;
  const upcomingTasks = userRoadmapTasks.filter((t) => t.status === 'pending').slice(0, 4);
  const unlockedBadges = achievements.filter((a) => a.unlocked).slice(0, 3);

  const skillTrends = SKILL_CATEGORIES.map((cat) => {
    const current = userSkillScores[cat] ?? 0;
    const target = roleTargets[cat];
    return { cat, label: SHORT_SKILL_LABELS[cat], current, target };
  });

  return (
    <PageTransition>
      <div className="space-y-6">
        {/* Welcome Banner */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ss-text">
              {greeting}, {firstName}!
            </h1>
            <p className="mt-1 text-sm text-ss-muted">
              Your career journey is moving forward. Every metric below is calculated live from your activity.
            </p>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              to="/app/career-dna"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-ss-purple hover:bg-violet-500 text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              Take Assessment
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Hero Readiness + 4 Key KPIs */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="xl:col-span-7 ss-card rounded-2xl p-6 sm:p-7 flex flex-col sm:flex-row items-center gap-7"
          >
            <CircularProgress
              value={readiness.overall}
              size={168}
              strokeWidth={12}
              label="Readiness Score"
              sublabel={readiness.category}
            />
            <div className="flex-1 min-w-0 text-center sm:text-left">
              <div className="flex items-center justify-center sm:justify-start gap-2 text-xs text-ss-muted">
                <span>{targetRole}</span>
                <span aria-hidden="true">·</span>
                <span
                  className={
                    readiness.delta >= 0
                      ? 'text-emerald-600 dark:text-emerald-400 font-medium font-mono'
                      : 'text-rose-500 font-medium font-mono'
                  }
                >
                  {readiness.delta >= 0 ? `+${readiness.delta}` : readiness.delta} vs previous ({readiness.previousScore})
                </span>
              </div>
              <h2 className="mt-2 text-xl font-bold text-ss-text">
                {readiness.overall}/100 Career Readiness
              </h2>
              <p className="mt-1.5 text-sm text-ss-muted leading-relaxed">
                Weighted score combining role-aligned skills (45%), Project Vault quality (25%),
                roadmap execution (15%), and Placement Arena practice (15%).
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center sm:justify-start gap-3">
                <button
                  type="button"
                  onClick={() => setShowFormula(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-violet-600 dark:text-violet-400 hover:underline cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  How this score is calculated
                </button>
              </div>
            </div>
          </motion.div>

          {/* 4 Live Computed Stats */}
          <div className="xl:col-span-5 grid grid-cols-2 gap-4">
            {[
              {
                label: 'Skills assessed',
                value: assessedCount,
                suffix: `/${SKILL_CATEGORIES.length}`,
                sub: assessedCount === 8 ? 'All categories covered' : 'Take Career DNA to complete',
                icon: RadarIcon,
                tone: 'text-violet-500',
              },
              {
                label: 'Challenges completed',
                value: userArenaAttempts.length,
                suffix: '',
                sub:
                  userArenaAttempts.length > 0
                    ? `Best score ${Math.max(...userArenaAttempts.map((a) => a.score))}%`
                    : 'No arena quizzes yet',
                icon: Swords,
                tone: 'text-cyan-500',
              },
              {
                label: 'Projects added',
                value: userProjects.length,
                suffix: '',
                sub: `${userProjects.filter((p) => p.status === 'Completed').length} completed builds`,
                icon: FolderKanban,
                tone: 'text-emerald-500',
              },
              {
                label: 'Learning streak',
                value: userStreak,
                suffix: userStreak === 1 ? ' day' : ' days',
                sub: `${completedTasks}/${userRoadmapTasks.length} roadmap tasks done`,
                icon: Flame,
                tone: 'text-amber-500',
              },
            ].map((stat, i) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.05 }}
                  className="ss-card rounded-2xl p-5 flex flex-col justify-between hover:border-ss-muted/30 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-ss-muted">{stat.label}</span>
                    <Icon className={`w-4 h-4 ${stat.tone}`} />
                  </div>
                  <div className="mt-3">
                    <p className="text-2xl font-bold text-ss-text font-mono tabular-nums leading-none">
                      <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                    </p>
                    <p className="mt-1.5 text-[11px] text-ss-muted">{stat.sub}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Biggest Gap & Recommended Next Action */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="ss-card rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-amber-600 dark:text-amber-400">
                  Biggest skill gap
                </span>
                <Target className="w-4 h-4 text-amber-500" />
              </div>
              <h3 className="mt-2 text-lg font-bold text-ss-text">
                {biggestGap ? biggestGap.category : 'All target skills met'}
              </h3>
              {biggestGap && (
                <>
                  <p className="mt-1 text-xs font-mono text-ss-muted tabular-nums">
                    Current {biggestGap.current}% · Target {biggestGap.target}% · Gap {biggestGap.gap} pts · Priority: {biggestGap.priority}
                  </p>
                  <p className="mt-3 text-sm text-ss-muted leading-relaxed">
                    {biggestGap.recommendation}
                  </p>
                </>
              )}
            </div>
            <div className="mt-5">
              <Link
                to="/app/gap-analyzer"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-violet-600 dark:text-violet-400 hover:underline"
              >
                Open Gap Analyzer
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="ss-card rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-cyan-600 dark:text-cyan-400">
                  Recommended next action
                </span>
                <TrendingUp className="w-4 h-4 text-cyan-500" />
              </div>
              <h3 className="mt-2 text-lg font-bold text-ss-text">
                {upcomingTasks[0]
                  ? upcomingTasks[0].title
                  : 'Retake Career DNA to refresh targets'}
              </h3>
              <p className="mt-2 text-sm text-ss-muted leading-relaxed">
                {upcomingTasks[0]
                  ? `${upcomingTasks[0].category} · Week ${upcomingTasks[0].week} ${upcomingTasks[0].day} · ${upcomingTasks[0].estimatedMinutes} min estimated.`
                  : 'Your current roadmap is clear. Generate a fresh plan or practice in Placement Arena.'}
              </p>

              {/* Compact Roadmap Progress Bar */}
              <div className="mt-5">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-ss-muted">Active roadmap progress</span>
                  <span className="font-mono font-semibold text-ss-text tabular-nums">{roadmapPct}%</span>
                </div>
                <div className="h-2 rounded-full bg-ss-elevated overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${roadmapPct}%` }}
                    transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                    className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
                  />
                </div>
              </div>
            </div>
            <div className="mt-5 flex items-center gap-4">
              {upcomingTasks[0] ? (
                <button
                  type="button"
                  onClick={() => toggleRoadmapTask(upcomingTasks[0].id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-ss-purple hover:bg-violet-500 text-white text-xs font-semibold cursor-pointer transition-colors"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Mark complete
                </button>
              ) : null}
              <Link
                to="/app/roadmap"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-ss-muted hover:text-ss-text"
              >
                View roadmap
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Charts Row 1: Radar + Weekly Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 ss-card rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-semibold text-ss-text">Skill Radar</h3>
                <p className="text-xs text-ss-muted">Current scores vs. {targetRole} targets</p>
              </div>
              <div className="flex items-center gap-3 text-[11px] text-ss-muted">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-violet-500 inline-block" />
                  Current
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-cyan-400 inline-block" />
                  Target
                </span>
              </div>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData} outerRadius="74%">
                  <PolarGrid stroke="rgba(148,163,184,0.18)" />
                  <PolarAngleAxis dataKey="skill" tick={{ fill: '#94A3B8', fontSize: 11 }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Radar
                    name="Target"
                    dataKey="target"
                    stroke="#22D3EE"
                    fill="#22D3EE"
                    fillOpacity={0.08}
                    strokeDasharray="4 4"
                  />
                  <Radar
                    name="Current"
                    dataKey="current"
                    stroke="#8B5CF6"
                    strokeWidth={2}
                    fill="#8B5CF6"
                    fillOpacity={0.3}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-6 ss-card rounded-2xl p-6">
            <div className="mb-4">
              <h3 className="text-base font-semibold text-ss-text">Weekly Learning Activity</h3>
              <p className="text-xs text-ss-muted">Focused practice minutes logged per day</p>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={userWeeklyLearning} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
                  <XAxis dataKey="day" tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(139,92,246,0.08)' }} />
                  <Bar dataKey="minutes" name="Minutes" fill="#8B5CF6" radius={[6, 6, 0, 0]} maxBarSize={34} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Charts Row 2: Readiness History + Skill Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 ss-card rounded-2xl p-6">
            <div className="mb-4">
              <h3 className="text-base font-semibold text-ss-text">Readiness Score History</h3>
              <p className="text-xs text-ss-muted">Trajectory as you assess skills, finish tasks, and ship projects</p>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={userReadinessHistory} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="readinessGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22D3EE" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#22D3EE" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Area
                    type="monotone"
                    dataKey="score"
                    name="Readiness"
                    stroke="#22D3EE"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#readinessGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-5 ss-card rounded-2xl p-6">
            <div className="mb-4">
              <h3 className="text-base font-semibold text-ss-text">Skill Benchmarks</h3>
              <p className="text-xs text-ss-muted">Current score relative to target bar marker</p>
            </div>
            <div className="space-y-3.5">
              {skillTrends.map((row) => (
                <div key={row.cat}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-ss-text font-medium">{row.label}</span>
                    <span className="font-mono text-ss-muted tabular-nums">
                      {row.current}% / {row.target}%
                    </span>
                  </div>
                  <div className="relative h-2 rounded-full bg-ss-elevated overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${row.current}%` }}
                      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                      className={`h-full rounded-full ${
                        row.current >= row.target
                          ? 'bg-emerald-400'
                          : row.current >= row.target - 12
                            ? 'bg-cyan-400'
                            : 'bg-violet-500'
                      }`}
                    />
                    <span
                      style={{ left: `${row.target}%` }}
                      className="absolute top-0 bottom-0 w-0.5 bg-ss-text/50"
                      title={`Target: ${row.target}%`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Lists: Upcoming Tasks, Recent Activity, Latest Achievements */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Upcoming Learning Tasks */}
          <div className="ss-card rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-ss-text">Upcoming tasks</h3>
              <Link to="/app/roadmap" className="text-xs text-violet-500 hover:underline">
                All tasks
              </Link>
            </div>
            {upcomingTasks.length === 0 ? (
              <p className="text-xs text-ss-muted py-6 text-center">All roadmap tasks completed!</p>
            ) : (
              <div className="divide-y divide-ss-border">
                {upcomingTasks.map((task) => (
                  <div key={task.id} className="py-3 flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => toggleRoadmapTask(task.id)}
                      aria-label={`Mark ${task.title} complete`}
                      className="mt-0.5 text-ss-muted hover:text-emerald-400 transition-colors cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-ss-text leading-snug truncate">{task.title}</p>
                      <p className="text-[11px] text-ss-muted mt-0.5">
                        {task.category} · {task.estimatedMinutes}m · {task.priority}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Activity */}
          <div className="ss-card rounded-2xl p-6">
            <h3 className="text-base font-semibold text-ss-text mb-4">Recent activity</h3>
            {userActivities.length === 0 ? (
              <p className="text-xs text-ss-muted py-6 text-center">No recent events yet.</p>
            ) : (
              <div className="divide-y divide-ss-border">
                {userActivities.slice(0, 4).map((act) => (
                  <div key={act.id} className="py-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium text-ss-text truncate">{act.title}</p>
                      <span className="text-[10px] font-mono text-ss-muted shrink-0">
                        {formatRelativeTime(act.timestamp)}
                      </span>
                    </div>
                    <p className="text-xs text-ss-muted mt-0.5 line-clamp-1">{act.detail}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Latest Achievements */}
          <div className="ss-card rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-ss-text">Latest achievements</h3>
              <Link to="/app/achievements" className="text-xs text-violet-500 hover:underline">
                View all
              </Link>
            </div>
            {unlockedBadges.length === 0 ? (
              <p className="text-xs text-ss-muted py-6 text-center">
                Complete an assessment or task to unlock your first badge.
              </p>
            ) : (
              <div className="space-y-3">
                {unlockedBadges.map((badge) => (
                  <div
                    key={badge.id}
                    className="p-3.5 rounded-xl bg-ss-bg-secondary border border-ss-border flex items-center gap-3"
                  >
                    <div className="w-9 h-9 rounded-lg bg-violet-500/15 text-violet-400 flex items-center justify-center shrink-0">
                      <Award className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-ss-text truncate">{badge.title}</p>
                      <p className="text-[11px] text-ss-muted font-mono">
                        {badge.tier} · +{badge.points} pts
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Formula Transparency Modal */}
      <Modal
        open={showFormula}
        onClose={() => setShowFormula(false)}
        title="How Career Readiness is calculated"
        subtitle={`Transparent breakdown for your ${targetRole} target`}
      >
        <div className="space-y-4">
          {readiness.components.map((comp) => (
            <div key={comp.label} className="p-4 rounded-xl bg-ss-bg-secondary border border-ss-border">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-ss-text">{comp.label}</span>
                <span className="text-xs font-mono text-ss-muted tabular-nums">
                  {comp.score}% × {comp.weight}% = +{comp.weightedContribution.toFixed(1)} pts
                </span>
              </div>
              <p className="mt-1 text-xs text-ss-muted">{comp.detail}</p>
              <div className="mt-2.5 h-1.5 rounded-full bg-ss-elevated overflow-hidden">
                <div
                  style={{ width: `${comp.score}%` }}
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
                />
              </div>
            </div>
          ))}
          <div className="pt-3 border-t border-ss-border flex items-center justify-between">
            <span className="text-sm font-semibold text-ss-text">Total Readiness Score</span>
            <span className="text-lg font-bold font-mono text-violet-400 tabular-nums">
              {readiness.overall} / 100
            </span>
          </div>
        </div>
      </Modal>
    </PageTransition>
  );
}
