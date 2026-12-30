import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Play,
  RotateCcw,
  Timer,
  Trophy,
  XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { CodingInterviewSim } from '../components/CodingInterviewSim';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { formatDuration, formatRelativeTime, PageTransition } from '../components/PageTransition';
import { PageHeader } from '../components/UI';
import { useApp } from '../context/AppContext';
import { ARENA_CATEGORIES, ARENA_QUESTIONS } from '../data/arenaQuestions';
import { ArenaAttempt, ArenaCategory, ArenaQuestion, Difficulty } from '../types';

type ArenaMode = 'lobby' | 'playing' | 'review';
type ArenaSection = 'mcq' | 'coding';

export default function PlacementArenaPage() {
  const { userArenaAttempts, submitArenaAttempt } = useApp();

  const [section, setSection] = useState<ArenaSection>('mcq');
  const [mode, setMode] = useState<ArenaMode>('lobby');
  const [category, setCategory] = useState<ArenaCategory>('JavaScript');
  const [difficulty, setDifficulty] = useState<Difficulty | 'Mixed'>('Mixed');
  const [activeQuestions, setActiveQuestions] = useState<ArenaQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [timeLimit, setTimeLimit] = useState(300);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [latestAttempt, setLatestAttempt] = useState<ArenaAttempt | null>(null);

  const startSession = (cat: ArenaCategory, diff: Difficulty | 'Mixed') => {
    const byCat = ARENA_QUESTIONS.filter((q) => q.category === cat);
    const filtered = diff === 'Mixed' ? byCat : byCat.filter((q) => q.difficulty === diff);
    const pool = filtered.length >= 2 ? filtered : byCat;

    setCategory(cat);
    setDifficulty(diff);
    setActiveQuestions(pool);
    setCurrentIdx(0);
    setAnswers({});
    setSecondsElapsed(0);
    setTimeLimit(pool.length * 40);
    setMode('playing');
  };

  useEffect(() => {
    if (mode !== 'playing') return;
    const id = window.setInterval(() => setSecondsElapsed((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [mode]);

  const finishSession = () => {
    const attempt = submitArenaAttempt({
      category,
      difficulty,
      questions: activeQuestions,
      answers,
      durationSeconds: Math.max(1, secondsElapsed),
    });
    setLatestAttempt(attempt);
    setMode('review');
  };

  useEffect(() => {
    if (mode === 'playing' && secondsElapsed >= timeLimit && timeLimit > 0) {
      finishSession();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsElapsed, timeLimit, mode]);

  const personalBestByCategory = useMemo(() => {
    const map: Partial<Record<ArenaCategory, { best: number; attempts: number }>> = {};
    ARENA_CATEGORIES.forEach((c) => {
      const list = userArenaAttempts.filter((a) => a.category === c);
      if (list.length > 0) {
        map[c] = {
          best: Math.max(...list.map((a) => a.score)),
          attempts: list.length,
        };
      }
    });
    return map;
  }, [userArenaAttempts]);

  const activeQ = activeQuestions[currentIdx];
  const remaining = Math.max(0, timeLimit - secondsElapsed);
  const timerPct = timeLimit > 0 ? Math.max(0, (remaining / timeLimit) * 100) : 0;

  return (
    <PageTransition>
      <div className="space-y-6">
        <PageHeader
          eyebrow="Placement Arena"
          title="Practice Quizzes & Coding Interviews"
          description="Sharpen concept recall with 48 timed MCQs or run live JavaScript interview challenges with local sandboxed test cases."
          actions={
            section === 'mcq' && mode !== 'lobby' ? (
              <button
                type="button"
                onClick={() => setMode('lobby')}
                className="px-4 py-2 rounded-xl border border-ss-border text-sm font-medium text-ss-text hover:bg-ss-elevated cursor-pointer"
              >
                Back to Arena Lobby
              </button>
            ) : undefined
          }
        />

        {/* Section Switcher */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-ss-card border border-ss-border w-fit">
          <button
            type="button"
            onClick={() => setSection('mcq')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
              section === 'mcq' ? 'bg-ss-elevated text-ss-text' : 'text-ss-muted hover:text-ss-text'
            }`}
          >
            MCQ Practice
          </button>
          <button
            type="button"
            onClick={() => setSection('coding')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
              section === 'coding' ? 'bg-ss-elevated text-ss-text' : 'text-ss-muted hover:text-ss-text'
            }`}
          >
            Coding Interview Simulator
          </button>
        </div>

        {section === 'coding' && <CodingInterviewSim />}

        {section === 'mcq' && mode === 'lobby' && (
          <div className="space-y-6">
            {/* Configuration Panel */}
            <div className="ss-card rounded-2xl p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
                <div>
                  <h2 className="text-base font-semibold text-ss-text">Start a practice session</h2>
                  <p className="text-xs text-ss-muted">Select your category and difficulty level.</p>
                </div>
                <div className="flex items-center gap-1 p-1 rounded-xl bg-ss-bg-secondary border border-ss-border">
                  {(['Mixed', 'Easy', 'Medium', 'Hard'] as const).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDifficulty(d)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                        difficulty === d ? 'bg-ss-elevated text-ss-text' : 'text-ss-muted hover:text-ss-text'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {ARENA_CATEGORIES.map((cat) => {
                  const totalQ = ARENA_QUESTIONS.filter((q) => q.category === cat).length;
                  const matchingQ =
                    difficulty === 'Mixed'
                      ? totalQ
                      : ARENA_QUESTIONS.filter((q) => q.category === cat && q.difficulty === difficulty).length;
                  const stats = personalBestByCategory[cat];

                  return (
                    <div
                      key={cat}
                      className="p-5 rounded-xl bg-ss-bg-secondary border border-ss-border hover:border-violet-500/40 transition-colors flex flex-col justify-between"
                    >
                      <div>
                        <h3 className="text-sm font-semibold text-ss-text">{cat}</h3>
                        <p className="mt-1 text-xs text-ss-muted font-mono">
                          {matchingQ >= 2 ? `${matchingQ} questions` : `${totalQ} questions (mixed)`} · ~{Math.ceil((matchingQ >= 2 ? matchingQ : totalQ) * 0.65)}m
                        </p>
                        <p className="mt-2.5 text-xs text-ss-muted">
                          {stats
                            ? `Personal best: ${stats.best}% · ${stats.attempts} attempt${stats.attempts === 1 ? '' : 's'}`
                            : 'Not attempted yet'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => startSession(cat, difficulty)}
                        className="mt-4 w-full inline-flex items-center justify-center gap-2 py-2 rounded-lg bg-ss-purple hover:bg-violet-500 text-white text-xs font-semibold cursor-pointer transition-colors"
                      >
                        <Play className="w-3.5 h-3.5" />
                        Start Quiz
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Personal Progress & Attempt History */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7 ss-card rounded-2xl p-6">
                <h2 className="text-base font-semibold text-ss-text mb-4">Attempt History</h2>
                {userArenaAttempts.length === 0 ? (
                  <p className="text-sm text-ss-muted py-6 text-center">
                    Complete your first quiz above to start building your attempt log.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-ss-border text-xs text-ss-muted">
                          <th className="py-2 pr-4 font-medium">Topic</th>
                          <th className="py-2 pr-4 font-medium">Difficulty</th>
                          <th className="py-2 pr-4 font-medium">Score</th>
                          <th className="py-2 pr-4 font-medium">Time</th>
                          <th className="py-2 text-right font-medium">When</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-ss-border">
                        {userArenaAttempts.map((a) => (
                          <tr key={a.id}>
                            <td className="py-3 pr-4 font-medium text-ss-text">
                              {a.category}
                              {a.isSample ? (
                                <span className="ml-1.5 text-[11px] font-normal text-ss-muted">(Sample)</span>
                              ) : null}
                            </td>
                            <td className="py-3 pr-4 text-xs text-ss-muted">{a.difficulty}</td>
                            <td className="py-3 pr-4 font-mono font-semibold text-cyan-500 tabular-nums">
                              {a.score}% ({a.correctCount}/{a.totalQuestions})
                            </td>
                            <td className="py-3 pr-4 font-mono text-xs text-ss-muted tabular-nums">
                              {formatDuration(a.durationSeconds)}
                            </td>
                            <td className="py-3 text-right text-xs text-ss-muted">
                              {formatRelativeTime(a.completedAt)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="lg:col-span-5 ss-card rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-semibold text-ss-text">Personal Milestones</h2>
                  <Trophy className="w-4 h-4 text-amber-500" />
                </div>
                <p className="text-xs text-ss-muted mb-4">
                  Your best scores per category tracked locally (no fake global leaderboard).
                </p>
                <div className="space-y-3">
                  {ARENA_CATEGORIES.map((cat) => {
                    const best = personalBestByCategory[cat]?.best ?? 0;
                    return (
                      <div key={cat}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-ss-text truncate pr-2">{cat}</span>
                          <span className="font-mono text-ss-muted tabular-nums">
                            {best > 0 ? `${best}%` : '—'}
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-ss-elevated overflow-hidden">
                          <div
                            style={{ width: `${best}%` }}
                            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {section === 'mcq' && mode === 'playing' && activeQ && (
          <div className="max-w-3xl mx-auto space-y-5">
            {/* Timer Bar */}
            <div className="ss-card rounded-2xl p-5">
              <div className="flex items-center justify-between gap-4 text-xs mb-2.5">
                <span className="text-ss-muted">
                  {category} · {difficulty} · Question {currentIdx + 1} of {activeQuestions.length}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 font-mono font-semibold tabular-nums ${
                    remaining < 30 ? 'text-rose-500' : 'text-ss-text'
                  }`}
                >
                  <Timer className="w-4 h-4" />
                  {formatDuration(remaining)}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-ss-elevated overflow-hidden">
                <motion.div
                  animate={{ width: `${timerPct}%` }}
                  transition={{ duration: 0.4 }}
                  className={`h-full rounded-full ${remaining < 30 ? 'bg-rose-500' : 'bg-cyan-400'}`}
                />
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeQ.id}
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                transition={{ duration: 0.18 }}
                className="ss-card rounded-2xl p-6 sm:p-8"
              >
                <p className="text-xs font-medium text-violet-500">{activeQ.difficulty} difficulty</p>
                <h2 className="mt-2 text-lg sm:text-xl font-semibold text-ss-text leading-relaxed">
                  {activeQ.prompt}
                </h2>

                {activeQ.codeSnippet && (
                  <pre className="mt-4 p-4 rounded-xl bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto border border-slate-800">
                    <code>{activeQ.codeSnippet}</code>
                  </pre>
                )}

                <div className="mt-6 space-y-2.5">
                  {activeQ.options.map((opt, optIdx) => {
                    const selected = answers[activeQ.id] === optIdx;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [activeQ.id]: optIdx }))}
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

            {/* Quick question dots */}
            <div className="flex items-center justify-center flex-wrap gap-2">
              {activeQuestions.map((q, idx) => {
                const answered = typeof answers[q.id] === 'number';
                const current = idx === currentIdx;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    aria-label={`Jump to question ${idx + 1}`}
                    className={`w-8 h-8 rounded-lg text-xs font-mono font-medium cursor-pointer transition-colors ${
                      current
                        ? 'bg-ss-purple text-white'
                        : answered
                          ? 'bg-cyan-500/20 text-cyan-400'
                          : 'bg-ss-card border border-ss-border text-ss-muted'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                disabled={currentIdx === 0}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-ss-border text-sm text-ss-text disabled:opacity-40 cursor-pointer"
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
                  onClick={() => setConfirmSubmit(true)}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold cursor-pointer"
                >
                  Submit Quiz
                </button>
              )}
            </div>
          </div>
        )}

        {section === 'mcq' && mode === 'review' && latestAttempt && (
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className="ss-card rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6"
            >
              <div>
                <p className="text-xs font-medium text-cyan-500">{category} · {difficulty}</p>
                <h2 className="mt-1 text-3xl sm:text-4xl font-bold font-mono text-ss-text tabular-nums">
                  {latestAttempt.score}% Score
                </h2>
                <p className="mt-1.5 text-sm text-ss-muted">
                  {latestAttempt.correctCount} correct out of {latestAttempt.totalQuestions} · Completed in{' '}
                  <span className="font-mono">{formatDuration(latestAttempt.durationSeconds)}</span>
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => startSession(category, difficulty)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-ss-purple hover:bg-violet-500 text-white text-sm font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Retry Topic
                </button>
                <button
                  type="button"
                  onClick={() => setMode('lobby')}
                  className="px-4 py-2.5 rounded-xl border border-ss-border text-sm text-ss-text cursor-pointer"
                >
                  Choose Another
                </button>
              </div>
            </motion.div>

            {/* Detailed Answer Review */}
            <div className="space-y-4">
              <h3 className="text-base font-semibold text-ss-text">Answer Review & Explanations</h3>
              {activeQuestions.map((q, idx) => {
                const chosen = latestAttempt.answers[q.id];
                const isCorrect = chosen === q.correctIndex;
                return (
                  <div key={q.id} className="ss-card rounded-2xl p-5 sm:p-6">
                    <div className="flex items-start gap-3">
                      {isCorrect ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-mono text-ss-muted">
                          Question {idx + 1} · {isCorrect ? 'Correct' : 'Incorrect'}
                        </p>
                        <p className="mt-1 text-sm font-semibold text-ss-text">{q.prompt}</p>
                        <div className="mt-3 text-xs space-y-1">
                          <p className={isCorrect ? 'text-emerald-400' : 'text-rose-400'}>
                            Your answer:{' '}
                            {typeof chosen === 'number' ? q.options[chosen] : 'Not answered'}
                          </p>
                          {!isCorrect && (
                            <p className="text-emerald-400">
                              Correct answer: {q.options[q.correctIndex]}
                            </p>
                          )}
                        </div>
                        <p className="mt-3 text-xs text-ss-muted leading-relaxed p-3 rounded-xl bg-ss-bg-secondary border border-ss-border">
                          {q.explanation}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmSubmit}
        onClose={() => setConfirmSubmit(false)}
        onConfirm={finishSession}
        title="Submit quiz?"
        description={`You have answered ${Object.keys(answers).length} of ${activeQuestions.length} questions. Submit now to see your score and detailed explanations.`}
        confirmLabel="Submit Quiz"
      />
    </PageTransition>
  );
}
