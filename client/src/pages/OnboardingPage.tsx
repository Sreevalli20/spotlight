import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, Clock, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SkillSphereLogo } from '../components/Logo';
import { useApp } from '../context/AppContext';
import { ASSESSMENT_QUESTIONS } from '../data/assessmentQuestions';
import { CAREER_GOALS, SKILL_CATEGORIES, TECHNOLOGY_OPTIONS } from '../data/skills';
import { CareerGoal, ExperienceLevel, SkillCategory } from '../types';

const TOTAL_STEPS = 6;

export default function OnboardingPage() {
  const { currentUser, completeOnboarding } = useApp();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [college, setCollege] = useState(currentUser?.college || '');
  const [graduationYear, setGraduationYear] = useState(currentUser?.graduationYear || '2027');
  const [location, setLocation] = useState(currentUser?.location || '');
  const [bio, setBio] = useState(currentUser?.bio || '');
  const [careerGoal, setCareerGoal] = useState<CareerGoal>(
    currentUser?.careerGoal || 'Full Stack Developer'
  );
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>(
    currentUser?.experienceLevel || 'Intermediate'
  );
  const [preferredTechnologies, setPreferredTechnologies] = useState<string[]>(
    currentUser?.preferredTechnologies?.length
      ? currentUser.preferredTechnologies
      : ['HTML5', 'CSS3', 'JavaScript', 'React']
  );
  const [dailyMinutes, setDailyMinutes] = useState<number>(currentUser?.dailyMinutes || 60);
  const [quickAnswers, setQuickAnswers] = useState<Record<string, number>>({});

  // Pick 1 representative question from each of the 8 skill categories
  const quickQuestions = useMemo(() => {
    return SKILL_CATEGORIES.map((cat) =>
      ASSESSMENT_QUESTIONS.find((q) => q.category === cat)
    ).filter(Boolean) as typeof ASSESSMENT_QUESTIONS;
  }, []);

  const toggleTech = (tech: string) => {
    setPreferredTechnologies((prev) =>
      prev.includes(tech) ? prev.filter((t) => t !== tech) : [...prev, tech]
    );
  };

  const handleFinish = () => {
    const initialSkillScores: Partial<Record<SkillCategory, number>> = {};
    const expBase = experienceLevel === 'Advanced' ? 68 : experienceLevel === 'Intermediate' ? 54 : 38;

    quickQuestions.forEach((q) => {
      const answered = quickAnswers[q.id];
      if (typeof answered === 'number') {
        initialSkillScores[q.category] = answered === q.correctIndex ? Math.min(90, expBase + 22) : Math.max(28, expBase - 12);
      } else {
        initialSkillScores[q.category] = expBase;
      }
    });

    completeOnboarding({
      college: college.trim() || 'Independent Learner',
      graduationYear: graduationYear.trim() || '2027',
      location: location.trim(),
      bio: bio.trim(),
      careerGoal,
      experienceLevel,
      preferredTechnologies: preferredTechnologies.length ? preferredTechnologies : ['JavaScript'],
      dailyMinutes,
      initialSkillScores,
    });
    navigate('/app', { replace: true });
  };

  const progressPct = (step / TOTAL_STEPS) * 100;

  return (
    <div className="min-h-screen bg-ss-bg ss-radial-hero flex flex-col">
      <header className="px-6 py-5 max-w-4xl w-full mx-auto flex items-center justify-between">
        <SkillSphereLogo size="sm" />
        <span className="text-xs font-mono text-ss-muted tabular-nums">
          Step {step} of {TOTAL_STEPS}
        </span>
      </header>

      <div className="max-w-4xl w-full mx-auto px-6">
        <div className="h-1.5 rounded-full bg-ss-elevated overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-violet-500 to-cyan-400 rounded-full"
            initial={false}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>
      </div>

      <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-10">
        <div className="ss-card rounded-2xl p-6 sm:p-10 shadow-2xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            >
              {step === 1 && (
                <div>
                  <p className="text-xs font-medium text-violet-500 mb-2">Welcome to SkillSphere</p>
                  <h1 className="text-2xl sm:text-3xl font-bold text-ss-text">
                    Let’s set up your profile, {currentUser?.fullName?.split(' ')[0] || 'developer'}
                  </h1>
                  <p className="mt-2 text-sm text-ss-muted">
                    These details personalize your dashboard and optional public Career Passport.
                  </p>

                  <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-ss-text mb-1.5">
                        College / University
                      </label>
                      <input
                        type="text"
                        value={college}
                        onChange={(e) => setCollege(e.target.value)}
                        placeholder="e.g., NIT Warangal"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-ss-bg-secondary border border-ss-border text-sm text-ss-text focus:border-ss-purple focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-ss-text mb-1.5">
                        Graduation year
                      </label>
                      <input
                        type="text"
                        value={graduationYear}
                        onChange={(e) => setGraduationYear(e.target.value)}
                        placeholder="2027"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-ss-bg-secondary border border-ss-border text-sm text-ss-text focus:border-ss-purple focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-ss-text mb-1.5">
                        Location
                      </label>
                      <input
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="City, Country"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-ss-bg-secondary border border-ss-border text-sm text-ss-text focus:border-ss-purple focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-ss-text mb-1.5">
                        Short bio
                      </label>
                      <textarea
                        rows={3}
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        placeholder="What are you excited to build next?"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-ss-bg-secondary border border-ss-border text-sm text-ss-text focus:border-ss-purple focus:outline-none resize-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div>
                  <p className="text-xs font-medium text-violet-500 mb-2">Target career path</p>
                  <h1 className="text-2xl sm:text-3xl font-bold text-ss-text">
                    Which role are you aiming for?
                  </h1>
                  <p className="mt-2 text-sm text-ss-muted">
                    SkillSphere compares your assessments against transparent benchmarks for this role.
                  </p>

                  <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {CAREER_GOALS.map((goal) => {
                      const active = careerGoal === goal.id;
                      return (
                        <button
                          key={goal.id}
                          type="button"
                          onClick={() => setCareerGoal(goal.id)}
                          className={`text-left p-5 rounded-xl border transition-all cursor-pointer ${
                            active
                              ? 'border-ss-purple bg-violet-500/10'
                              : 'border-ss-border bg-ss-bg-secondary hover:border-ss-muted/40'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-base font-semibold text-ss-text">{goal.id}</span>
                            {active && <Check className="w-4 h-4 text-violet-400" />}
                          </div>
                          <p className="mt-1.5 text-xs text-ss-muted leading-relaxed">{goal.tagline}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 3 && (
                <div>
                  <p className="text-xs font-medium text-violet-500 mb-2">Current experience</p>
                  <h1 className="text-2xl sm:text-3xl font-bold text-ss-text">
                    Where are you starting today?
                  </h1>
                  <p className="mt-2 text-sm text-ss-muted">
                    This calibrates task difficulty inside your initial roadmap.
                  </p>

                  <div className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {(
                      [
                        {
                          id: 'Beginner',
                          desc: 'Learning core syntax, HTML/CSS layouts, and first mini projects.',
                        },
                        {
                          id: 'Intermediate',
                          desc: 'Comfortable building apps with frameworks, APIs, and Git.',
                        },
                        {
                          id: 'Advanced',
                          desc: 'Focused on architecture, DSA speed, and production polish.',
                        },
                      ] as { id: ExperienceLevel; desc: string }[]
                    ).map((lvl) => {
                      const active = experienceLevel === lvl.id;
                      return (
                        <button
                          key={lvl.id}
                          type="button"
                          onClick={() => setExperienceLevel(lvl.id)}
                          className={`text-left p-5 rounded-xl border transition-all cursor-pointer ${
                            active
                              ? 'border-ss-purple bg-violet-500/10'
                              : 'border-ss-border bg-ss-bg-secondary hover:border-ss-muted/40'
                          }`}
                        >
                          <span className="text-base font-semibold text-ss-text">{lvl.id}</span>
                          <p className="mt-2 text-xs text-ss-muted leading-relaxed">{lvl.desc}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 4 && (
                <div>
                  <p className="text-xs font-medium text-violet-500 mb-2">Preferred stack</p>
                  <h1 className="text-2xl sm:text-3xl font-bold text-ss-text">
                    Select technologies you use or want to learn
                  </h1>
                  <p className="mt-2 text-sm text-ss-muted">
                    Choose as many as apply ({preferredTechnologies.length} selected).
                  </p>

                  <div className="mt-7 flex flex-wrap gap-2.5">
                    {TECHNOLOGY_OPTIONS.map((tech) => {
                      const active = preferredTechnologies.includes(tech);
                      return (
                        <button
                          key={tech}
                          type="button"
                          onClick={() => toggleTech(tech)}
                          className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all cursor-pointer ${
                            active
                              ? 'border-ss-purple bg-violet-500/15 text-ss-text'
                              : 'border-ss-border bg-ss-bg-secondary text-ss-muted hover:text-ss-text'
                          }`}
                        >
                          {tech}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 5 && (
                <div>
                  <p className="text-xs font-medium text-violet-500 mb-2">Daily commitment</p>
                  <h1 className="text-2xl sm:text-3xl font-bold text-ss-text">
                    How much time can you dedicate each day?
                  </h1>
                  <p className="mt-2 text-sm text-ss-muted">
                    Realistic pacing keeps your learning streak sustainable through exams.
                  </p>

                  <div className="mt-7 grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[
                      { min: 30, label: 'Light & steady' },
                      { min: 45, label: 'Balanced pace' },
                      { min: 60, label: 'Placement prep' },
                      { min: 90, label: 'Intensive sprint' },
                    ].map((opt) => {
                      const active = dailyMinutes === opt.min;
                      return (
                        <button
                          key={opt.min}
                          type="button"
                          onClick={() => setDailyMinutes(opt.min)}
                          className={`p-5 rounded-xl border text-center transition-all cursor-pointer ${
                            active
                              ? 'border-ss-purple bg-violet-500/12'
                              : 'border-ss-border bg-ss-bg-secondary hover:border-ss-muted/40'
                          }`}
                        >
                          <Clock className={`w-5 h-5 mx-auto mb-2 ${active ? 'text-violet-400' : 'text-ss-muted'}`} />
                          <p className="text-lg font-bold text-ss-text font-mono tabular-nums">
                            {opt.min}m
                          </p>
                          <p className="text-xs text-ss-muted mt-1">{opt.label}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 6 && (
                <div>
                  <p className="text-xs font-medium text-violet-500 mb-2">Quick baseline diagnostic</p>
                  <h1 className="text-2xl sm:text-3xl font-bold text-ss-text">
                    Initial 8-question skill snapshot
                  </h1>
                  <p className="mt-2 text-sm text-ss-muted">
                    Answer what you know — skipped questions default to your selected experience level. You can take full Career DNA assessments anytime.
                  </p>

                  <div className="mt-6 space-y-5 max-h-[52vh] overflow-y-auto pr-1">
                    {quickQuestions.map((q, idx) => (
                      <div key={q.id} className="p-4 rounded-xl bg-ss-bg-secondary border border-ss-border">
                        <p className="text-xs font-mono text-ss-muted mb-1">
                          {idx + 1}. {q.category}
                        </p>
                        <p className="text-sm font-medium text-ss-text">{q.prompt}</p>
                        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {q.options.map((opt, optIdx) => {
                            const selected = quickAnswers[q.id] === optIdx;
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() =>
                                  setQuickAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                                }
                                className={`text-left px-3 py-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                                  selected
                                    ? 'border-ss-purple bg-violet-500/15 text-ss-text font-medium'
                                    : 'border-ss-border hover:border-ss-muted/40 text-ss-muted'
                                }`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Footer controls */}
          <div className="mt-8 pt-6 border-t border-ss-border flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              disabled={step === 1}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-ss-border text-sm font-medium text-ss-text hover:bg-ss-elevated transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>

            {step < TOTAL_STEPS ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(TOTAL_STEPS, s + 1))}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-ss-purple hover:bg-violet-500 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Continue
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-ss-purple hover:bg-violet-500 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                Launch Dashboard
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
