import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Play,
  RotateCcw,
  Timer,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { formatDuration, formatRelativeTime, PageTransition } from '../components/PageTransition';
import { PageHeader } from '../components/UI';
import { useApp } from '../context/AppContext';
import { ASSESSMENT_QUESTIONS } from '../data/assessmentQuestions';
import { PROFICIENCY_LEVEL, SHORT_SKILL_LABELS, SKILL_CATEGORIES } from '../data/skills';
import { AssessmentAttempt, AssessmentQuestion, SkillCategory } from '../types';

type Mode = 'hub' | 'quiz' | 'result';

export default function CareerDnaPage() {
  const { userSkillScores, userAssessments, submitAssessment } = useApp();

  const [mode, setMode] = useState<Mode>('hub');
  const [selectedCategory, setSelectedCategory] = useState<SkillCategory | 'Comprehensive'>('Comprehensive');
  const [timerEnabled, setTimerEnabled] = useState(true);
  const [activeQuestions, setActiveQuestions] = useState<AssessmentQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [timeLimitSeconds, setTimeLimitSeconds] = useState(0);
  const [latestAttempt, setLatestAttempt] = useState<AssessmentAttempt | null>(null);
  const [confirmExit, setConfirmExit] = useState(false);

  const startAssessment = (cat: SkillCategory | 'Comprehensive') => {
    const pool =
      cat === 'Comprehensive'
        ? SKILL_CATEGORIES.flatMap((c) => ASSESSMENT_QUESTIONS.filter((q) => q.category === c).slice(0, 2))
        : ASSESSMENT_QUESTIONS.filter((q) => q.category === cat);

    setSelectedCategory(cat);
    setActiveQuestions(pool);
    setCurrentIdx(0);
    setAnswers({});
    setSecondsElapsed(0);
    setTimeLimitSeconds(pool.length * 45);
    setMode('quiz');
  };

  useEffect(() => {
    if (mode !== 'quiz') return;
    const id = window.setInterval(() => {
      setSecondsElapsed((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [mode]);

  const finishAssessment = () => {
    const result = submitAssessment({
      category: selectedCategory,
      questions: activeQuestions,
      answers,
      durationSeconds: Math.max(1, secondsElapsed),
    });
    setLatestAttempt(result);
    setMode('result');
  };

  // Auto-submit when timer expires
  useEffect(() => {
    if (mode === 'quiz' && timerEnabled && timeLimitSeconds > 0 && secondsElapsed >= timeLimitSeconds) {
      finishAssessment();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsElapsed, mode, timerEnabled, timeLimitSeconds]);

  const radarData = useMemo(
    () =>
      SKILL_CATEGORIES.map((cat) => ({
        skill: SHORT_SKILL_LABELS[cat],
        score: userSkillScores[cat] ?? 0,
      })),
    [userSkillScores]
  );

  const sortedSkills = useMemo(() => {
    return SKILL_CATEGORIES.map((cat) => ({
      cat,
      score: userSkillScores[cat] ?? 0,
      assessed: typeof userSkillScores[cat] === 'number',
    })).sort((a, b) => b.score - a.score);
  }, [userSkillScores]);

  const currentQuestion = activeQuestions[currentIdx];
  const answeredCount = activeQuestions.filter((q) => typeof answers[q.id] === 'number').length;
  const remaining = Math.max(0, timeLimitSeconds - secondsElapsed);

  return (
    <PageTransition>
      <div className="space-y-6">
        <PageHeader
          eyebrow="Career DNA"
          title="Skill Assessment & Diagnostics"
          description="Take focused or comprehensive assessments across 8 core developer areas. Every score is calculated strictly from your submitted answers."
          actions={
            mode === 'quiz' ? (
              <button
                type="button"
                onClick={() => setConfirmExit(true)}
                className="px-4 py-2 rounded-xl border border-ss-border text-sm font-medium text-ss-muted hover:text-ss-text cursor-pointer"
              >
                Exit Quiz
              </button>
            ) : mode === 'result' ? (
              <button
                type="button"
                onClick={() => setMode('hub')}
                className="px-4 py-2 rounded-xl border border-ss-border text-sm font-medium text-ss-text hover:bg-ss-elevated cursor-pointer"
              >
                Back to Career DNA
              </button>
            ) : undefined
          }
        />

        {mode === 'hub' && (
          <div className="space-y-6">
            {/* Comprehensive Diagnostic Hero + Radar */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7 ss-card rounded-2xl p-6 sm:p-7 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-medium text-violet-500">Recommended diagnostic</p>
                  <h2 className="mt-1.5 text-xl font-bold text-ss-text">
                    Comprehensive Career DNA Scan
                  </h2>
                  <p className="mt-2 text-sm text-ss-muted leading-relaxed">
                    16 curated questions spanning all 8 skill categories — mixing multiple-choice,
                    true/false, and real engineering scenarios.
                  </p>

                  <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-ss-muted">
                    <span>16 questions</span>
                    <span aria-hidden="true">·</span>
                    <span>8 categories</span>
                    <span aria-hidden="true">·</span>
                    <span>~12 min suggested</span>
                  </div>
                </div>

                <div className="mt-6 pt-5 border-t border-ss-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <label className="inline-flex items-center gap-2.5 text-xs text-ss-text cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={timerEnabled}
                      onChange={(e) => setTimerEnabled(e.target.checked)}
                      className="rounded accent-violet-500 w-4 h-4"
                    />
                    <span>Enable optional countdown timer</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => startAssessment('Comprehensive')}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-ss-purple hover:bg-violet-500 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Play className="w-4 h-4" />
                    Start Full Scan
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 ss-card rounded-2xl p-6">
                <h3 className="text-sm font-semibold text-ss-text mb-2">Current Skill Profile</h3>
                <div className="h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={radarData} outerRadius="72%">
                      <PolarGrid stroke="rgba(148,163,184,0.18)" />
                      <PolarAngleAxis dataKey="skill" tick={{ fill: '#94A3B8', fontSize: 11 }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--ss-elevated)',
                          border: '1px solid var(--ss-border)',
                          borderRadius: '10px',
                          fontSize: '12px',
                        }}
                      />
                      <Radar
                        name="Proficiency"
                        dataKey="score"
                        stroke="#8B5CF6"
                        strokeWidth={2}
                        fill="#8B5CF6"
                        fillOpacity={0.32}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Category Cards */}
            <div>
              <h2 className="text-base font-semibold text-ss-text mb-3">
                Assess by individual category
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {SKILL_CATEGORIES.map((cat) => {
                  const score = userSkillScores[cat];
                  const assessed = typeof score === 'number';
                  const qCount = ASSESSMENT_QUESTIONS.filter((q) => q.category === cat).length;
                  const level = PROFICIENCY_LEVEL(score ?? 0);

                  return (
                    <div
                      key={cat}
                      className="ss-card rounded-2xl p-5 flex flex-col justify-between hover:border-violet-500/35 transition-colors"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-semibold text-ss-text leading-snug">{cat}</h3>
                          <span className="text-sm font-mono font-bold text-ss-text tabular-nums shrink-0">
                            {assessed ? `${score}%` : '—'}
                          </span>
                        </div>
                        <p className={`mt-1 text-xs font-medium ${level.colorClass}`}>
                          {level.label} · {qCount} questions
                        </p>
                        <div className="mt-3 h-1.5 rounded-full bg-ss-elevated overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${score ?? 0}%` }}
                            transition={{ duration: 0.55 }}
                            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
                          />
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => startAssessment(cat)}
                        className="mt-4 w-full py-2 rounded-lg bg-ss-bg-secondary border border-ss-border text-xs font-semibold text-ss-text hover:border-violet-500/50 transition-colors cursor-pointer"
                      >
                        {assessed ? 'Retake category' : 'Start assessment'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Attempt History */}
            <div className="ss-card rounded-2xl p-6">
              <h2 className="text-base font-semibold text-ss-text mb-4">Attempt History</h2>
              {userAssessments.length === 0 ? (
                <p className="text-sm text-ss-muted py-6 text-center">
                  No assessment attempts recorded yet. Start a scan above to establish your baseline.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-ss-border text-xs text-ss-muted">
                        <th className="py-2.5 pr-4 font-medium">Assessment</th>
                        <th className="py-2.5 pr-4 font-medium">Score</th>
                        <th className="py-2.5 pr-4 font-medium">Accuracy</th>
                        <th className="py-2.5 pr-4 font-medium">Duration</th>
                        <th className="py-2.5 font-medium text-right">Completed</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-ss-border">
                      {userAssessments.map((att) => (
                        <tr key={att.id} className="hover:bg-ss-elevated/40">
                          <td className="py-3 pr-4 font-medium text-ss-text">
                            {att.category}
                            {att.isSample ? (
                              <span className="ml-2 text-[11px] font-normal text-ss-muted">
                                (Sample)
                              </span>
                            ) : null}
                          </td>
                          <td className="py-3 pr-4 font-mono font-semibold text-violet-500 tabular-nums">
                            {att.overallScore}%
                          </td>
                          <td className="py-3 pr-4 font-mono text-xs text-ss-muted tabular-nums">
                            {att.correctCount}/{att.totalQuestions}
                          </td>
                          <td className="py-3 pr-4 font-mono text-xs text-ss-muted tabular-nums">
                            {formatDuration(att.durationSeconds)}
                          </td>
                          <td className="py-3 text-right text-xs text-ss-muted">
                            {formatRelativeTime(att.completedAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {mode === 'quiz' && currentQuestion && (
          <div className="max-w-3xl mx-auto space-y-5">
            {/* Progress & Timer */}
            <div className="ss-card rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs text-ss-muted">
                  {selectedCategory} · Question {currentIdx + 1} of {activeQuestions.length}
                </p>
                <div className="mt-2 w-48 sm:w-64 h-1.5 rounded-full bg-ss-elevated overflow-hidden">
                  <div
                    style={{ width: `${((currentIdx + 1) / activeQuestions.length) * 100}%` }}
                    className="h-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-all duration-300"
                  />
                </div>
              </div>
              <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
                <span className="text-ss-muted">{answeredCount}/{activeQuestions.length} answered</span>
                <span className="inline-flex items-center gap-1.5 text-ss-text">
                  {timerEnabled ? <Timer className="w-4 h-4 text-cyan-500" /> : <Clock className="w-4 h-4 text-ss-muted" />}
                  {timerEnabled ? formatDuration(remaining) : formatDuration(secondsElapsed)}
                </span>
              </div>
            </div>

            {/* Question Card */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentQuestion.id}
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                transition={{ duration: 0.2 }}
                className="ss-card rounded-2xl p-6 sm:p-8"
              >
                <p className="text-xs text-violet-500 font-medium">
                  {currentQuestion.category} · {currentQuestion.difficulty} ·{' '}
                  {currentQuestion.type === 'true-false'
                    ? 'True / False'
                    : currentQuestion.type === 'scenario'
                      ? 'Scenario'
                      : 'Multiple choice'}
                </p>
                <h2 className="mt-3 text-lg sm:text-xl font-semibold text-ss-text leading-relaxed">
                  {currentQuestion.prompt}
                </h2>

                <div className="mt-6 space-y-3">
                  {currentQuestion.options.map((opt, optIdx) => {
                    const selected = answers[currentQuestion.id] === optIdx;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optIdx }))
                        }
                        className={`w-full text-left px-4 py-3.5 rounded-xl border text-sm transition-all cursor-pointer flex items-center gap-3 ${
                          selected
                            ? 'border-ss-purple bg-violet-500/14 text-ss-text font-medium'
                            : 'border-ss-border bg-ss-bg-secondary text-ss-text hover:border-ss-muted/40'
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-lg font-mono text-xs flex items-center justify-center shrink-0 ${
                            selected ? 'bg-ss-purple text-white' : 'bg-ss-elevated text-ss-muted'
                          }`}
                        >
                          {String.fromCharCode(65 + optIdx)}
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Navigation */}
            <div className="flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                disabled={currentIdx === 0}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-ss-border text-sm font-medium text-ss-text disabled:opacity-40 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Previous
              </button>

              {currentIdx < activeQuestions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => Math.min(activeQuestions.length - 1, i + 1))}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-ss-purple hover:bg-violet-500 text-white text-sm font-semibold cursor-pointer"
                >
                  Next
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={finishAssessment}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Submit Assessment
                </button>
              )}
            </div>
          </div>
        )}

        {mode === 'result' && latestAttempt && (
          <div className="space-y-6">
            <div className="ss-card rounded-2xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6">
                <p className="text-xs font-medium text-emerald-500">Assessment complete</p>
                <h2 className="mt-1 text-3xl sm:text-4xl font-bold text-ss-text font-mono tabular-nums">
                  {latestAttempt.overallScore}%
                </h2>
                <p className="mt-2 text-sm text-ss-muted">
                  You answered <span className="text-ss-text font-semibold">{latestAttempt.correctCount}</span> out of{' '}
                  <span className="text-ss-text font-semibold">{latestAttempt.totalQuestions}</span> questions accurately in{' '}
                  <span className="font-mono">{formatDuration(latestAttempt.durationSeconds)}</span>.
                </p>

                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-ss-bg-secondary border border-ss-border">
                    <p className="text-xs font-medium text-emerald-500 mb-1.5">Top strengths</p>
                    {sortedSkills.slice(0, 3).map((s) => (
                      <div key={s.cat} className="flex justify-between text-xs py-1">
                        <span className="text-ss-text truncate pr-2">{SHORT_SKILL_LABELS[s.cat]}</span>
                        <span className="font-mono text-ss-muted tabular-nums">{s.score}%</span>
                      </div>
                    ))}
                  </div>
                  <div className="p-4 rounded-xl bg-ss-bg-secondary border border-ss-border">
                    <p className="text-xs font-medium text-amber-500 mb-1.5">Focus areas</p>
                    {[...sortedSkills].reverse().slice(0, 3).map((s) => (
                      <div key={s.cat} className="flex justify-between text-xs py-1">
                        <span className="text-ss-text truncate pr-2">{SHORT_SKILL_LABELS[s.cat]}</span>
                        <span className="font-mono text-ss-muted tabular-nums">{s.score}%</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => startAssessment(latestAttempt.category)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-ss-purple hover:bg-violet-500 text-white text-sm font-semibold cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Retake assessment
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('hub')}
                    className="px-4 py-2.5 rounded-xl border border-ss-border text-sm font-medium text-ss-text hover:bg-ss-elevated cursor-pointer"
                  >
                    Explore categories
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData} outerRadius="74%">
                    <PolarGrid stroke="rgba(148,163,184,0.18)" />
                    <PolarAngleAxis dataKey="skill" tick={{ fill: '#94A3B8', fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--ss-elevated)',
                        border: '1px solid var(--ss-border)',
                        borderRadius: '10px',
                        fontSize: '12px',
                      }}
                    />
                    <Radar
                      name="Updated score"
                      dataKey="score"
                      stroke="#22D3EE"
                      strokeWidth={2}
                      fill="#22D3EE"
                      fillOpacity={0.28}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmExit}
        onClose={() => setConfirmExit(false)}
        onConfirm={() => setMode('hub')}
        title="Exit assessment?"
        description="Your current progress in this attempt will be discarded."
        confirmLabel="Exit"
        destructive
      />
    </PageTransition>
  );
}
