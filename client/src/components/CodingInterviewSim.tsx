import {
  CheckCircle2,
  Code2,
  Lightbulb,
  Loader2,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Send,
  Timer,
  XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { formatDuration, formatRelativeTime } from './PageTransition';
import { useApp } from '../context/AppContext';
import { CODING_CHALLENGES } from '../data/codingChallenges';
import { CodeRunOutcome, executeChallengeLocally } from '../services/codeRunner';
import { CodingChallenge } from '../types';

export function CodingInterviewSim() {
  const { userCodingSubmissions, saveCodingSubmission } = useApp();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [codeByChallenge, setCodeByChallenge] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    CODING_CHALLENGES.forEach((c) => {
      initial[c.id] = c.starterCode;
    });
    return initial;
  });
  const [running, setRunning] = useState(false);
  const [runOutcome, setRunOutcome] = useState<CodeRunOutcome | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [activeTab, setActiveTab] = useState<'prompt' | 'results'>('prompt');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(true);

  const activeChallenge: CodingChallenge | null = useMemo(
    () => CODING_CHALLENGES.find((c) => c.id === selectedId) ?? null,
    [selectedId]
  );

  useEffect(() => {
    if (!activeChallenge || !timerRunning) return;
    const id = window.setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [activeChallenge, timerRunning]);

  const solvedIds = useMemo(() => {
    return new Set(userCodingSubmissions.filter((s) => s.allPassed).map((s) => s.challengeId));
  }, [userCodingSubmissions]);

  const openChallenge = (challenge: CodingChallenge) => {
    setSelectedId(challenge.id);
    setRunOutcome(null);
    setShowHint(false);
    setActiveTab('prompt');
    setElapsedSeconds(0);
    setTimerRunning(true);
  };

  const handleRunTests = async (submitAfter = false) => {
    if (!activeChallenge || running) return;
    setRunning(true);
    const code = codeByChallenge[activeChallenge.id] ?? activeChallenge.starterCode;
    const outcome = await executeChallengeLocally(activeChallenge, code);
    setRunOutcome(outcome);
    setActiveTab('results');
    setRunning(false);

    if (submitAfter) {
      const passedCount = outcome.results.filter((r) => r.passed).length;
      const totalCount = activeChallenge.testCases.length;
      saveCodingSubmission({
        challengeId: activeChallenge.id,
        challengeTitle: activeChallenge.title,
        difficulty: activeChallenge.difficulty,
        code,
        passedCount,
        totalCount,
        allPassed: !outcome.runtimeError && passedCount === totalCount,
        durationSeconds: Math.max(1, elapsedSeconds),
      });
    }
  };

  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab' && activeChallenge) {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const current = codeByChallenge[activeChallenge.id] ?? '';
      const updated = `${current.slice(0, start)}  ${current.slice(end)}`;
      setCodeByChallenge((prev) => ({ ...prev, [activeChallenge.id]: updated }));
      window.requestAnimationFrame(() => {
        target.selectionStart = start + 2;
        target.selectionEnd = start + 2;
      });
    }
  };

  const difficultyTone = (diff: string) => {
    if (diff === 'Easy') return 'text-emerald-500';
    if (diff === 'Medium') return 'text-amber-500';
    return 'text-rose-500';
  };

  if (!activeChallenge) {
    return (
      <div className="space-y-6">
        <div className="ss-card rounded-2xl p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="text-base font-semibold text-ss-text">Coding Interview Problems</h2>
              <p className="text-xs text-ss-muted">
                Write JavaScript solutions evaluated locally inside a sandboxed browser worker with instant test-case diffs and time tracking.
              </p>
            </div>
            <span className="text-xs font-mono text-ss-muted tabular-nums shrink-0">
              {solvedIds.size} / {CODING_CHALLENGES.length} solved
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {CODING_CHALLENGES.map((challenge) => {
              const solved = solvedIds.has(challenge.id);
              const attempts = userCodingSubmissions.filter((s) => s.challengeId === challenge.id).length;
              return (
                <div
                  key={challenge.id}
                  className="p-5 rounded-xl bg-ss-bg-secondary border border-ss-border hover:border-violet-500/40 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-ss-text">{challenge.title}</h3>
                      {solved && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-label="Solved" />
                      )}
                    </div>
                    <p className="mt-1 text-xs text-ss-muted">
                      <span className={`font-medium ${difficultyTone(challenge.difficulty)}`}>
                        {challenge.difficulty}
                      </span>{' '}
                      · {challenge.category} · ~{challenge.estimatedMinutes}m
                    </p>
                    <p className="mt-2.5 text-xs text-ss-muted line-clamp-2 leading-relaxed">
                      {challenge.prompt}
                    </p>
                    <p className="mt-3 text-[11px] font-mono text-ss-muted">
                      {challenge.testCases.length} test cases · {attempts} submission{attempts === 1 ? '' : 's'}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => openChallenge(challenge)}
                    className="mt-4 w-full inline-flex items-center justify-center gap-2 py-2 rounded-lg bg-ss-purple hover:bg-violet-500 text-white text-xs font-semibold cursor-pointer transition-colors"
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    {solved ? 'Practice Again' : 'Start Simulation'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Submission History */}
        <div className="ss-card rounded-2xl p-6">
          <h2 className="text-base font-semibold text-ss-text mb-4">Recent Coding Submissions</h2>
          {userCodingSubmissions.length === 0 ? (
            <p className="text-sm text-ss-muted py-6 text-center">
              Run and submit a problem above to log your interview simulation history.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-ss-border text-xs text-ss-muted">
                    <th className="py-2 pr-4 font-medium">Problem</th>
                    <th className="py-2 pr-4 font-medium">Difficulty</th>
                    <th className="py-2 pr-4 font-medium">Result</th>
                    <th className="py-2 pr-4 font-medium">Time</th>
                    <th className="py-2 text-right font-medium">Submitted</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ss-border">
                  {userCodingSubmissions.map((sub) => (
                    <tr key={sub.id}>
                      <td className="py-3 pr-4 font-medium text-ss-text">{sub.challengeTitle}</td>
                      <td className={`py-3 pr-4 text-xs font-medium ${difficultyTone(sub.difficulty)}`}>
                        {sub.difficulty}
                      </td>
                      <td className="py-3 pr-4 font-mono text-xs tabular-nums">
                        <span className={sub.allPassed ? 'text-emerald-400 font-semibold' : 'text-amber-400'}>
                          {sub.passedCount}/{sub.totalCount} passed
                        </span>
                      </td>
                      <td className="py-3 pr-4 font-mono text-xs text-ss-muted tabular-nums">
                        {formatDuration(sub.durationSeconds)}
                      </td>
                      <td className="py-3 text-right text-xs text-ss-muted">
                        {formatRelativeTime(sub.submittedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  }

  const currentCode = codeByChallenge[activeChallenge.id] ?? activeChallenge.starterCode;
  const passedCount = runOutcome ? runOutcome.results.filter((r) => r.passed).length : 0;

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="ss-card rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setSelectedId(null)}
            className="text-xs font-medium text-ss-muted hover:text-ss-text cursor-pointer"
          >
            ← All problems
          </button>
          <span className="text-ss-border">|</span>
          <h2 className="text-sm font-semibold text-ss-text truncate">{activeChallenge.title}</h2>
          <span className={`text-xs font-medium ${difficultyTone(activeChallenge.difficulty)}`}>
            {activeChallenge.difficulty}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-ss-bg-secondary border border-ss-border text-xs font-mono tabular-nums">
            <Timer className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-ss-text">{formatDuration(elapsedSeconds)}</span>
            <button
              type="button"
              onClick={() => setTimerRunning((r) => !r)}
              aria-label={timerRunning ? 'Pause timer' : 'Resume timer'}
              className="text-ss-muted hover:text-ss-text cursor-pointer"
            >
              {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              setCodeByChallenge((prev) => ({
                ...prev,
                [activeChallenge.id]: activeChallenge.starterCode,
              }));
              setRunOutcome(null);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-ss-border text-xs font-medium text-ss-muted hover:text-ss-text cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Split IDE View */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* Left: Prompt / Test Results */}
        <div className="xl:col-span-5 ss-card rounded-2xl p-5 flex flex-col max-h-[680px] overflow-hidden">
          <div className="flex items-center gap-1 border-b border-ss-border mb-4 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('prompt')}
              className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
                activeTab === 'prompt'
                  ? 'border-ss-purple text-ss-text'
                  : 'border-transparent text-ss-muted hover:text-ss-text'
              }`}
            >
              Problem
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('results')}
              className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
                activeTab === 'results'
                  ? 'border-cyan-400 text-ss-text'
                  : 'border-transparent text-ss-muted hover:text-ss-text'
              }`}
            >
              Test Results{runOutcome ? ` (${passedCount}/${activeChallenge.testCases.length})` : ''}
            </button>
          </div>

          <div className="overflow-y-auto flex-1 space-y-4 pr-1">
            {activeTab === 'prompt' ? (
              <>
                <p className="text-sm text-ss-text leading-relaxed">{activeChallenge.prompt}</p>

                <div>
                  <h3 className="text-xs font-semibold text-ss-muted mb-2">Examples</h3>
                  <div className="space-y-2.5">
                    {activeChallenge.examples.map((ex, i) => (
                      <div key={i} className="p-3 rounded-xl bg-ss-bg-secondary border border-ss-border text-xs font-mono space-y-1">
                        <p className="text-ss-muted">
                          <span className="text-ss-text font-semibold">Input:</span> {ex.input}
                        </p>
                        <p className="text-ss-muted">
                          <span className="text-emerald-400 font-semibold">Output:</span> {ex.output}
                        </p>
                        {ex.explanation && (
                          <p className="font-sans text-[11px] text-ss-muted pt-1">{ex.explanation}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-ss-muted mb-1.5">Constraints</h3>
                  <ul className="list-disc pl-4 space-y-1 text-xs text-ss-muted">
                    {activeChallenge.constraints.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => setShowHint((h) => !h)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-500 hover:underline cursor-pointer"
                  >
                    <Lightbulb className="w-3.5 h-3.5" />
                    {showHint ? 'Hide hint' : 'Show interview hint'}
                  </button>
                  {showHint && (
                    <p className="mt-2 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-ss-text leading-relaxed">
                      {activeChallenge.solutionHint}
                    </p>
                  )}
                </div>
              </>
            ) : !runOutcome ? (
              <p className="text-xs text-ss-muted py-12 text-center">
                Click <strong className="text-ss-text">Run Tests</strong> to execute your function locally against all test cases.
              </p>
            ) : (
              <div className="space-y-3">
                {runOutcome.runtimeError ? (
                  <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs text-rose-400 font-mono whitespace-pre-wrap">
                    {runOutcome.runtimeError}
                  </div>
                ) : (
                  <div
                    className={`p-3.5 rounded-xl border text-xs flex items-center justify-between ${
                      passedCount === activeChallenge.testCases.length
                        ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400'
                        : 'bg-amber-500/10 border-amber-500/25 text-amber-400'
                    }`}
                  >
                    <span className="font-semibold">
                      {passedCount === activeChallenge.testCases.length
                        ? 'All test cases passed'
                        : `${passedCount} of ${activeChallenge.testCases.length} passed`}
                    </span>
                    <span className="font-mono tabular-nums">{runOutcome.elapsedMs}ms</span>
                  </div>
                )}

                {runOutcome.results.map((res) => (
                  <div
                    key={res.testId}
                    className="p-3 rounded-xl bg-ss-bg-secondary border border-ss-border text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-ss-text">
                        {res.passed ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5 text-rose-400" />
                        )}
                        {res.label}
                        {res.hidden ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-normal text-ss-muted">
                            <Lock className="w-3 h-3" /> Hidden
                          </span>
                        ) : null}
                      </span>
                      <span className={res.passed ? 'text-emerald-400 font-mono' : 'text-rose-400 font-mono'}>
                        {res.passed ? 'PASS' : 'FAIL'}
                      </span>
                    </div>

                    {!res.hidden && (
                      <div className="font-mono text-[11px] space-y-0.5 text-ss-muted pt-1">
                        <p className="break-all">args: {res.inputDisplay}</p>
                        <p className="break-all">expected: {res.expectedDisplay}</p>
                        <p className={`break-all ${res.passed ? 'text-emerald-400' : 'text-rose-400'}`}>
                          actual: {res.actualDisplay}
                        </p>
                      </div>
                    )}
                    {res.error && (
                      <p className="font-mono text-[11px] text-rose-400">{res.error}</p>
                    )}
                  </div>
                ))}

                {runOutcome.logs.length > 0 && (
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] font-mono text-slate-300">
                    <p className="text-slate-500 mb-1">Console output</p>
                    {runOutcome.logs.map((line, idx) => (
                      <p key={idx}>{line}</p>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right: Code Editor */}
        <div className="xl:col-span-7 ss-card rounded-2xl overflow-hidden flex flex-col min-h-[460px]">
          <div className="px-4 py-2.5 bg-ss-bg-secondary border-b border-ss-border flex items-center justify-between text-xs">
            <span className="font-mono text-ss-muted">
              JavaScript · function {activeChallenge.functionName}(…)
            </span>
            <span className="text-[11px] text-ss-muted">Runs locally in isolated worker</span>
          </div>

          <textarea
            value={currentCode}
            onChange={(e) =>
              setCodeByChallenge((prev) => ({
                ...prev,
                [activeChallenge.id]: e.target.value,
              }))
            }
            onKeyDown={handleEditorKeyDown}
            spellCheck={false}
            aria-label="Code editor"
            className="flex-1 w-full p-5 bg-slate-950 text-slate-100 font-mono text-[13px] leading-relaxed resize-none focus:outline-none min-h-[340px]"
          />

          <div className="px-4 py-3 bg-ss-bg-secondary border-t border-ss-border flex flex-wrap items-center justify-between gap-3">
            <span className="text-[11px] text-ss-muted">
              Tip: Press Tab to indent · 2s execution safeguard enabled
            </span>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={running}
                onClick={() => handleRunTests(false)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-ss-border text-xs font-semibold text-ss-text hover:bg-ss-elevated disabled:opacity-50 cursor-pointer"
              >
                {running ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                Run Tests
              </button>
              <button
                type="button"
                disabled={running}
                onClick={() => handleRunTests(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                Submit Solution
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
