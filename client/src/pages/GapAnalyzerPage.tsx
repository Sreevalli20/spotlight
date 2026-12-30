import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Target } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PageTransition } from '../components/PageTransition';
import { PageHeader } from '../components/UI';
import { useApp } from '../context/AppContext';
import { CAREER_GOALS, SHORT_SKILL_LABELS } from '../data/skills';
import { analyzeSkillGaps } from '../services/calculations';
import { CareerGoal, SkillCategory } from '../types';

export default function GapAnalyzerPage() {
  const { currentUser, userSkillScores, updateProfile } = useApp();
  const [selectedRole, setSelectedRole] = useState<CareerGoal>(
    currentUser?.careerGoal ?? 'Full Stack Developer'
  );
  const [selectedSkill, setSelectedSkill] = useState<SkillCategory | null>(null);

  const gaps = useMemo(
    () => analyzeSkillGaps(userSkillScores, selectedRole),
    [userSkillScores, selectedRole]
  );

  const activeSkillItem =
    gaps.find((g) => g.category === selectedSkill) ?? gaps[0];

  const chartData = useMemo(
    () =>
      gaps.map((g) => ({
        skill: SHORT_SKILL_LABELS[g.category],
        Current: g.current,
        Target: g.target,
      })),
    [gaps]
  );

  const biggestGaps = gaps.filter((g) => g.gap > 0).slice(0, 3);
  const strongestSkills = [...gaps].sort((a, b) => b.current - a.current).slice(0, 3);

  const priorityTone = (priority: string) => {
    if (priority === 'Critical') return 'text-rose-500';
    if (priority === 'High') return 'text-amber-500';
    if (priority === 'Moderate') return 'text-cyan-500';
    return 'text-emerald-500';
  };

  return (
    <PageTransition>
      <div className="space-y-6">
        <PageHeader
          eyebrow="Gap Analyzer"
          title="Compare Skills Against Target Roles"
          description="Select a career path to inspect transparent proficiency thresholds, prioritized gaps, and tailored rule-based improvement suggestions."
          actions={
            selectedRole !== currentUser?.careerGoal ? (
              <button
                type="button"
                onClick={() => updateProfile({ careerGoal: selectedRole, role: `Aspiring ${selectedRole}` })}
                className="px-4 py-2 rounded-xl bg-ss-purple hover:bg-violet-500 text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
              >
                Set as my career goal
              </button>
            ) : undefined
          }
        />

        {/* Role Selector */}
        <div className="flex flex-wrap gap-2">
          {CAREER_GOALS.map((role) => {
            const active = selectedRole === role.id;
            return (
              <button
                key={role.id}
                type="button"
                onClick={() => setSelectedRole(role.id)}
                className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-violet-500/15 border-ss-purple text-ss-text'
                    : 'bg-ss-card border-ss-border text-ss-muted hover:text-ss-text'
                }`}
              >
                {role.id}
              </button>
            );
          })}
        </div>

        {/* Comparison Chart */}
        <div className="ss-card rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="text-base font-semibold text-ss-text">
                Current vs. Target Proficiency — {selectedRole}
              </h2>
              <p className="text-xs text-ss-muted">
                All benchmarks are transparent local target rules you can inspect and change anytime.
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-ss-muted">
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
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
                <XAxis dataKey="skill" tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--ss-elevated)',
                    border: '1px solid var(--ss-border)',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="Current" fill="#8B5CF6" radius={[5, 5, 0, 0]} maxBarSize={24} />
                <Bar dataKey="Target" fill="#22D3EE" fillOpacity={0.65} radius={[5, 5, 0, 0]} maxBarSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Interactive Skill Table + Recommendation Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 ss-card rounded-2xl p-6">
            <h2 className="text-base font-semibold text-ss-text mb-4">
              Skill-by-skill breakdown
            </h2>
            <div className="space-y-2.5">
              {gaps.map((item) => {
                const selected = activeSkillItem?.category === item.category;
                return (
                  <button
                    key={item.category}
                    type="button"
                    onClick={() => setSelectedSkill(item.category)}
                    className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer ${
                      selected
                        ? 'border-ss-purple bg-violet-500/10'
                        : 'border-ss-border bg-ss-bg-secondary/60 hover:border-ss-muted/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm font-semibold text-ss-text">{item.category}</span>
                      <span className={`text-xs font-medium ${priorityTone(item.priority)}`}>
                        {item.priority}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs font-mono text-ss-muted tabular-nums">
                      <span>Current: {item.assessed ? `${item.current}%` : 'Unassessed'}</span>
                      <span>Target: {item.target}%</span>
                      <span>{item.gap > 0 ? `Gap: -${item.gap}` : 'Target met'}</span>
                    </div>
                    <div className="mt-2 relative h-2 rounded-full bg-ss-elevated overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${item.current}%` }}
                        transition={{ duration: 0.55 }}
                        className={`h-full rounded-full ${
                          item.gap === 0 ? 'bg-emerald-400' : item.gap >= 20 ? 'bg-rose-400' : 'bg-violet-500'
                        }`}
                      />
                      <span
                        style={{ left: `${item.target}%` }}
                        className="absolute top-0 bottom-0 w-0.5 bg-cyan-400"
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            {activeSkillItem && (
              <div className="ss-card rounded-2xl p-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-violet-500">Recommended improvements</span>
                  <Target className="w-4 h-4 text-violet-400" />
                </div>
                <h3 className="mt-2 text-lg font-bold text-ss-text">{activeSkillItem.category}</h3>
                <p className="mt-1 text-xs font-mono text-ss-muted tabular-nums">
                  {activeSkillItem.current}% current · {activeSkillItem.target}% target · {activeSkillItem.gap} pts gap
                </p>
                <p className="mt-3 text-sm text-ss-muted leading-relaxed">
                  {activeSkillItem.recommendation}
                </p>

                <div className="mt-5 space-y-2.5">
                  <p className="text-xs font-semibold text-ss-text">Suggested next steps</p>
                  {activeSkillItem.actionItems.map((act) => (
                    <div key={act} className="flex items-start gap-2.5 text-xs text-ss-muted leading-relaxed">
                      <CheckCircle2 className="w-4 h-4 text-cyan-500 shrink-0 mt-0.5" />
                      <span>{act}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    to="/app/roadmap"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-ss-purple hover:bg-violet-500 text-white text-xs font-semibold"
                  >
                    Open roadmap
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    to="/app/career-dna"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-ss-border text-xs font-medium text-ss-text hover:bg-ss-elevated"
                  >
                    Re-assess skill
                  </Link>
                </div>
              </div>
            )}

            <div className="ss-card rounded-2xl p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <h4 className="text-xs font-semibold text-amber-500 mb-2">Biggest gaps</h4>
                {biggestGaps.length === 0 ? (
                  <p className="text-xs text-ss-muted">No remaining gaps for this role!</p>
                ) : (
                  <ul className="space-y-2 text-xs">
                    {biggestGaps.map((g) => (
                      <li key={g.category} className="flex justify-between gap-2">
                        <span className="text-ss-text truncate">{SHORT_SKILL_LABELS[g.category]}</span>
                        <span className="font-mono text-rose-400 tabular-nums">-{g.gap}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div>
                <h4 className="text-xs font-semibold text-emerald-500 mb-2">Strongest skills</h4>
                <ul className="space-y-2 text-xs">
                  {strongestSkills.map((g) => (
                    <li key={g.category} className="flex justify-between gap-2">
                      <span className="text-ss-text truncate">{SHORT_SKILL_LABELS[g.category]}</span>
                      <span className="font-mono text-emerald-400 tabular-nums">{g.current}%</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
