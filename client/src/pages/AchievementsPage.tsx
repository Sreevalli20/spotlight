import { motion } from 'framer-motion';
import { Award, Flame, Lock, Trophy } from 'lucide-react';
import { useState } from 'react';
import { AnimatedCounter } from '../components/CircularProgress';
import { PageTransition } from '../components/PageTransition';
import { PageHeader } from '../components/UI';
import { useApp } from '../context/AppContext';

export default function AchievementsPage() {
  const { achievements, userStreak } = useApp();
  const [filter, setFilter] = useState<'all' | 'unlocked' | 'locked'>('all');

  const unlocked = achievements.filter((a) => a.unlocked);
  const totalPoints = unlocked.reduce((sum, a) => sum + a.points, 0);
  const visible = achievements.filter((a) =>
    filter === 'all' ? true : filter === 'unlocked' ? a.unlocked : !a.unlocked
  );

  const tierTone = (tier: string) => {
    if (tier === 'Gold') return 'text-amber-500';
    if (tier === 'Silver') return 'text-cyan-400';
    return 'text-violet-400';
  };

  return (
    <PageTransition>
      <div className="space-y-6">
        <PageHeader
          eyebrow="Achievements"
          title="Milestones & Earned Badges"
          description="Every badge unlocks automatically from real assessments, roadmap tasks, projects, and Placement Arena performance."
        />

        {/* Summary Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="ss-card rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-ss-muted">Total points</p>
              <p className="mt-1 text-2xl font-bold font-mono text-ss-text tabular-nums">
                <AnimatedCounter value={totalPoints} />
              </p>
            </div>
            <Trophy className="w-6 h-6 text-amber-500" />
          </div>

          <div className="ss-card rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-ss-muted">Badges unlocked</p>
              <p className="mt-1 text-2xl font-bold font-mono text-ss-text tabular-nums">
                {unlocked.length} / {achievements.length}
              </p>
            </div>
            <Award className="w-6 h-6 text-violet-400" />
          </div>

          <div className="ss-card rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-ss-muted">Active streak</p>
              <p className="mt-1 text-2xl font-bold font-mono text-ss-text tabular-nums">
                {userStreak} {userStreak === 1 ? 'day' : 'days'}
              </p>
            </div>
            <Flame className="w-6 h-6 text-rose-400" />
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-ss-card border border-ss-border w-fit">
          {(['all', 'unlocked', 'locked'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-4 py-1.5 rounded-lg text-xs font-medium capitalize cursor-pointer transition-colors ${
                filter === tab ? 'bg-ss-elevated text-ss-text' : 'text-ss-muted hover:text-ss-text'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Badge Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {visible.map((badge, idx) => {
            const pct = Math.min(100, Math.round((badge.progress / Math.max(1, badge.target)) * 100));
            return (
              <motion.div
                key={badge.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: idx * 0.04 }}
                className={`ss-card rounded-2xl p-5 flex flex-col justify-between ${
                  badge.unlocked ? 'border-violet-500/35' : 'opacity-80'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        badge.unlocked
                          ? 'bg-violet-500/15 text-violet-400'
                          : 'bg-ss-elevated text-ss-muted'
                      }`}
                    >
                      {badge.unlocked ? <Award className="w-5 h-5" /> : <Lock className="w-4 h-4" />}
                    </div>
                    <span className={`text-xs font-mono font-semibold ${tierTone(badge.tier)}`}>
                      {badge.tier} · +{badge.points}
                    </span>
                  </div>

                  <h3 className="text-sm font-semibold text-ss-text">{badge.title}</h3>
                  <p className="mt-1.5 text-xs text-ss-muted leading-relaxed">{badge.description}</p>
                </div>

                <div className="mt-5">
                  <div className="flex items-center justify-between text-[11px] font-mono text-ss-muted mb-1.5 tabular-nums">
                    <span>{badge.unlocked ? 'Unlocked' : 'In progress'}</span>
                    <span>{badge.progressLabel}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-ss-elevated overflow-hidden">
                    <div
                      style={{ width: `${pct}%` }}
                      className={`h-full rounded-full ${
                        badge.unlocked ? 'bg-emerald-400' : 'bg-violet-500'
                      }`}
                    />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </PageTransition>
  );
}
