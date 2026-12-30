import {
  ROLE_TARGETS,
  SKILL_CATEGORIES,
  SKILL_RECOMMENDATIONS,
} from '../data/skills';
import {
  AchievementDefinition,
  ArenaAttempt,
  AssessmentAttempt,
  AssessmentQuestion,
  CareerGoal,
  ProjectItem,
  ReadinessBreakdown,
  RoadmapTask,
  SkillCategory,
  SkillGapItem,
  TaskPriority,
  Difficulty,
} from '../types';
import { storageService } from './storage';

const clamp = (value: number, min = 0, max = 100): number =>
  Math.max(min, Math.min(max, Math.round(value)));

export function calculateAssessmentResult(
  questions: AssessmentQuestion[],
  answers: Record<string, number>
): {
  overallScore: number;
  correctCount: number;
  totalQuestions: number;
  categoryScores: Partial<Record<SkillCategory, number>>;
} {
  const safeTotal = questions.length;
  if (safeTotal === 0) {
    return { overallScore: 0, correctCount: 0, totalQuestions: 0, categoryScores: {} };
  }

  let correctCount = 0;
  const buckets: Partial<Record<SkillCategory, { right: number; total: number }>> = {};

  for (const q of questions) {
    const entry = buckets[q.category] ?? { right: 0, total: 0 };
    entry.total += 1;
    if (answers[q.id] === q.correctIndex) {
      correctCount += 1;
      entry.right += 1;
    }
    buckets[q.category] = entry;
  }

  const categoryScores: Partial<Record<SkillCategory, number>> = {};
  (Object.keys(buckets) as SkillCategory[]).forEach((cat) => {
    const item = buckets[cat];
    if (item && item.total > 0) {
      categoryScores[cat] = clamp((item.right / item.total) * 100);
    }
  });

  return {
    overallScore: clamp((correctCount / safeTotal) * 100),
    correctCount,
    totalQuestions: safeTotal,
    categoryScores,
  };
}

export function calculateProjectCompleteness(project: ProjectItem): {
  score: number;
  checks: { label: string; done: boolean }[];
} {
  const checks = [
    { label: 'Description provided', done: project.description.trim().length >= 25 },
    { label: 'Technologies listed', done: project.technologies.length >= 2 },
    { label: 'GitHub link added', done: /^https?:\/\/.+/.test(project.githubUrl.trim()) },
    { label: 'Live demo added', done: /^https?:\/\/.+/.test(project.liveUrl.trim()) },
    { label: 'Screenshot available', done: Boolean(project.imageUrl && project.imageUrl.trim().length > 0) },
  ];
  const doneCount = checks.filter((c) => c.done).length;
  return {
    score: clamp((doneCount / checks.length) * 100),
    checks,
  };
}

export function analyzeSkillGaps(
  skillScores: Partial<Record<SkillCategory, number>>,
  targetRole: CareerGoal
): SkillGapItem[] {
  const targets = ROLE_TARGETS[targetRole];

  return SKILL_CATEGORIES.map((category) => {
    const raw = skillScores[category];
    const assessed = typeof raw === 'number';
    const current = assessed ? clamp(raw) : 0;
    const target = targets[category];
    const gap = Math.max(0, target - current);

    let priority: SkillGapItem['priority'] = 'Met';
    if (!assessed || gap >= 20) priority = 'Critical';
    else if (gap >= 10) priority = 'High';
    else if (gap > 0) priority = 'Moderate';

    const rec = SKILL_RECOMMENDATIONS[category];
    const recommendation = !assessed
      ? `Complete the ${category} diagnostic to establish a baseline against your ${targetRole} target.`
      : current < 55
        ? rec.lowSummary
        : current < target
          ? rec.midSummary
          : rec.highSummary;

    return {
      category,
      current,
      target,
      gap,
      priority,
      recommendation,
      actionItems: rec.actions,
      assessed,
    };
  }).sort((a, b) => {
    if (a.assessed !== b.assessed) return a.assessed ? -1 : 1;
    return b.gap - a.gap;
  });
}

export function calculateCareerReadiness(params: {
  skillScores: Partial<Record<SkillCategory, number>>;
  targetRole: CareerGoal;
  projects: ProjectItem[];
  roadmapTasks: RoadmapTask[];
  arenaAttempts: ArenaAttempt[];
  previousScore?: number;
}): ReadinessBreakdown {
  const { skillScores, targetRole, projects, roadmapTasks, arenaAttempts, previousScore } = params;
  const targets = ROLE_TARGETS[targetRole];

  // 1. Role-aligned skill mastery (45% weight)
  let weightedSkillSum = 0;
  let totalWeight = 0;
  for (const cat of SKILL_CATEGORIES) {
    const target = targets[cat];
    const current = skillScores[cat] ?? 0;
    const ratio = target > 0 ? Math.min(1.1, current / target) : 1;
    const normalized = Math.min(100, ratio * 100);
    weightedSkillSum += normalized * target;
    totalWeight += target;
  }
  const skillAlignmentScore = totalWeight > 0 ? clamp(weightedSkillSum / totalWeight) : 0;

  // 2. Project portfolio completeness (25% weight)
  const portfolioScore =
    projects.length === 0
      ? 0
      : clamp(
          Math.min(
            100,
            (projects.reduce((acc, p) => acc + calculateProjectCompleteness(p).score, 0) /
              Math.max(1, projects.length)) *
              (0.6 + Math.min(0.4, projects.length * 0.1))
          )
        );

  // 3. Roadmap execution (15% weight)
  const completedTasks = roadmapTasks.filter((t) => t.status === 'completed').length;
  const roadmapScore =
    roadmapTasks.length === 0 ? 0 : clamp((completedTasks / roadmapTasks.length) * 100);

  // 4. Placement Arena practice (15% weight)
  const arenaScore =
    arenaAttempts.length === 0
      ? 0
      : clamp(
          arenaAttempts.reduce((acc, a) => acc + a.score, 0) / arenaAttempts.length * 0.8 +
            Math.min(20, arenaAttempts.length * 5)
        );

  const components = [
    {
      label: 'Role-Aligned Skills',
      score: skillAlignmentScore,
      weight: 45,
      weightedContribution: (skillAlignmentScore * 45) / 100,
      detail: `Assessed proficiency vs. ${targetRole} targets`,
    },
    {
      label: 'Project Vault Quality',
      score: portfolioScore,
      weight: 25,
      weightedContribution: (portfolioScore * 25) / 100,
      detail: `${projects.length} project${projects.length === 1 ? '' : 's'} with transparent completeness checklist`,
    },
    {
      label: 'Roadmap Execution',
      score: roadmapScore,
      weight: 15,
      weightedContribution: (roadmapScore * 15) / 100,
      detail: `${completedTasks}/${roadmapTasks.length} personalized tasks completed`,
    },
    {
      label: 'Arena Challenge Score',
      score: arenaScore,
      weight: 15,
      weightedContribution: (arenaScore * 15) / 100,
      detail: `${arenaAttempts.length} timed practice attempt${arenaAttempts.length === 1 ? '' : 's'}`,
    },
  ];

  const overall = clamp(components.reduce((acc, c) => acc + c.weightedContribution, 0));
  const prev = typeof previousScore === 'number' ? clamp(previousScore) : Math.max(0, overall - 3);

  let category: ReadinessBreakdown['category'] = 'Emerging';
  if (overall >= 85) category = 'Strong Contender';
  else if (overall >= 70) category = 'Interview Ready';
  else if (overall >= 45) category = 'Developing';

  return {
    overall,
    category,
    previousScore: prev,
    delta: overall - prev,
    components,
  };
}

export function generatePersonalizedRoadmap(params: {
  userId: string;
  careerGoal: CareerGoal;
  skillScores: Partial<Record<SkillCategory, number>>;
  dailyMinutes: number;
}): RoadmapTask[] {
  const { userId, careerGoal, skillScores, dailyMinutes } = params;
  const gaps = analyzeSkillGaps(skillScores, careerGoal);
  const focusSkills = gaps.slice(0, 4);
  const tasks: RoadmapTask[] = [];
  const durationBase = Math.max(25, Math.min(90, dailyMinutes));

  focusSkills.forEach((gapItem, idx) => {
    const week = idx < 2 ? 1 : 2;
    const priority: TaskPriority =
      gapItem.priority === 'Critical'
        ? 'High'
        : gapItem.priority === 'High'
          ? 'High'
          : gapItem.priority === 'Moderate'
            ? 'Medium'
            : 'Low';

    gapItem.actionItems.slice(0, 2).forEach((actionText, actionIdx) => {
      const dayNumber = (idx % 2) * 2 + actionIdx + 1;
      const difficulty: Difficulty =
        gapItem.current < 50 ? 'Easy' : gapItem.current < 72 ? 'Medium' : 'Hard';

      tasks.push({
        id: storageService.generateId('rm'),
        userId,
        week,
        day: `Day ${dayNumber}`,
        title: actionText.length > 58 ? `${actionText.slice(0, 55)}…` : actionText,
        description: gapItem.recommendation,
        category: gapItem.category,
        suggestedActivity: actionText,
        estimatedMinutes: clamp(Math.round(durationBase * (actionIdx === 0 ? 0.75 : 0.9)), 20, 90),
        priority,
        difficulty,
        status: 'pending',
      });
    });
  });

  // Add a review & synthesis task for Week 2 Day 5
  tasks.push({
    id: storageService.generateId('rm'),
    userId,
    week: 2,
    day: 'Day 5',
    title: `Retake Career DNA for ${careerGoal}`,
    description: 'Re-assess your top focus skills to verify measurable progress against your target role.',
    category: 'Problem Solving',
    suggestedActivity: 'Complete one timed Placement Arena session and one Career DNA retake.',
    estimatedMinutes: Math.min(60, durationBase),
    priority: 'Medium',
    difficulty: 'Medium',
    status: 'pending',
  });

  return tasks;
}

export function evaluateAchievements(params: {
  skillScores: Partial<Record<SkillCategory, number>>;
  assessmentAttempts: AssessmentAttempt[];
  arenaAttempts: ArenaAttempt[];
  roadmapTasks: RoadmapTask[];
  projects: ProjectItem[];
  streakDays: number;
}): AchievementDefinition[] {
  const { skillScores, assessmentAttempts, arenaAttempts, roadmapTasks, projects, streakDays } =
    params;

  const assessedCount = Object.values(skillScores).filter((v) => typeof v === 'number').length;
  const completedTasks = roadmapTasks.filter((t) => t.status === 'completed').length;
  const bestArena = arenaAttempts.reduce((max, a) => Math.max(max, a.score), 0);
  const completeProjects = projects.filter((p) => p.status === 'Completed').length;

  return [
    {
      id: 'first-assessment',
      title: 'First Assessment',
      description: 'Complete your first Career DNA technical assessment.',
      points: 100,
      tier: 'Bronze',
      unlocked: assessmentAttempts.length >= 1,
      progress: Math.min(1, assessmentAttempts.length),
      target: 1,
      progressLabel: `${Math.min(1, assessmentAttempts.length)} / 1 attempt`,
      unlockedAt: assessmentAttempts[0]?.completedAt,
    },
    {
      id: 'skill-explorer',
      title: 'Skill Explorer',
      description: 'Assess proficiency across all 8 core skill categories.',
      points: 200,
      tier: 'Silver',
      unlocked: assessedCount >= 8,
      progress: assessedCount,
      target: 8,
      progressLabel: `${assessedCount} / 8 categories`,
    },
    {
      id: 'seven-day-streak',
      title: 'Seven-Day Streak',
      description: 'Stay active learning for 7 consecutive days.',
      points: 250,
      tier: 'Gold',
      unlocked: streakDays >= 7,
      progress: Math.min(7, streakDays),
      target: 7,
      progressLabel: `${Math.min(7, streakDays)} / 7 days`,
    },
    {
      id: 'project-builder',
      title: 'Project Builder',
      description: 'Add and complete at least 3 projects in your Project Vault.',
      points: 200,
      tier: 'Silver',
      unlocked: completeProjects >= 3,
      progress: Math.min(3, completeProjects),
      target: 3,
      progressLabel: `${Math.min(3, completeProjects)} / 3 completed`,
    },
    {
      id: 'challenge-champion',
      title: 'Challenge Champion',
      description: 'Score 80% or higher on a Placement Arena practice session.',
      points: 300,
      tier: 'Gold',
      unlocked: bestArena >= 80,
      progress: Math.min(80, bestArena),
      target: 80,
      progressLabel: `${bestArena}% / 80% best`,
    },
    {
      id: 'roadmap-finisher',
      title: 'Roadmap Finisher',
      description: 'Complete every task in your active learning roadmap.',
      points: 350,
      tier: 'Gold',
      unlocked: roadmapTasks.length > 0 && completedTasks >= roadmapTasks.length,
      progress: completedTasks,
      target: Math.max(1, roadmapTasks.length),
      progressLabel: `${completedTasks} / ${roadmapTasks.length} tasks`,
    },
    {
      id: 'consistent-solver',
      title: 'Consistent Solver',
      description: 'Submit 3 or more timed Placement Arena sessions.',
      points: 150,
      tier: 'Bronze',
      unlocked: arenaAttempts.length >= 3,
      progress: Math.min(3, arenaAttempts.length),
      target: 3,
      progressLabel: `${Math.min(3, arenaAttempts.length)} / 3 sessions`,
    },
    {
      id: 'milestone-maker',
      title: 'Milestone Maker',
      description: 'Complete at least 4 personalized roadmap tasks.',
      points: 150,
      tier: 'Silver',
      unlocked: completedTasks >= 4,
      progress: Math.min(4, completedTasks),
      target: 4,
      progressLabel: `${Math.min(4, completedTasks)} / 4 tasks`,
    },
  ];
}

export function slugifyUsername(name: string): string {
  return (
    name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '')
      .slice(0, 20) || 'student'
  );
}
