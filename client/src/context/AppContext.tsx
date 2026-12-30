import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
  DEFAULT_SETTINGS,
  DEMO_EMAIL,
  DEMO_PASSWORD,
  DEMO_USER_ID,
} from '../data/seedData';
import {
  AchievementDefinition,
  ActivityEvent,
  ArenaAttempt,
  ArenaCategory,
  ArenaQuestion,
  AssessmentAttempt,
  AssessmentQuestion,
  CareerGoal,
  CodingSubmission,
  Difficulty,
  ExperienceLevel,
  NotificationItem,
  ProjectItem,
  ReadinessBreakdown,
  ReadinessHistoryPoint,
  ResumeDraft,
  RoadmapTask,
  SkillCategory,
  SkillGapItem,
  StoredAppState,
  UserAccount,
  UserSettings,
  WeeklyLearningPoint,
} from '../types';
import { authService, AuthResult } from '../services/authService';
import {
  analyzeSkillGaps,
  calculateAssessmentResult,
  calculateCareerReadiness,
  evaluateAchievements,
  generatePersonalizedRoadmap,
} from '../services/calculations';
import { storageService } from '../services/storage';

interface OnboardingPayload {
  college: string;
  graduationYear: string;
  location: string;
  bio: string;
  careerGoal: CareerGoal;
  experienceLevel: ExperienceLevel;
  preferredTechnologies: string[];
  dailyMinutes: number;
  initialSkillScores: Partial<Record<SkillCategory, number>>;
}

interface AppContextValue {
  state: StoredAppState;
  currentUser: UserAccount | null;
  currentSettings: UserSettings;
  userSkillScores: Partial<Record<SkillCategory, number>>;
  userAssessments: AssessmentAttempt[];
  userArenaAttempts: ArenaAttempt[];
  userCodingSubmissions: CodingSubmission[];
  userResumeDraft: ResumeDraft;
  userRoadmapTasks: RoadmapTask[];
  userProjects: ProjectItem[];
  userActivities: ActivityEvent[];
  userReadinessHistory: ReadinessHistoryPoint[];
  userWeeklyLearning: WeeklyLearningPoint[];
  userStreak: number;
  readiness: ReadinessBreakdown;
  skillGaps: SkillGapItem[];
  achievements: AchievementDefinition[];
  unreadNotificationsCount: number;
  notifications: NotificationItem[];

  // Auth
  login: (email: string, password: string) => AuthResult;
  loginAsDemo: () => AuthResult;
  register: (fullName: string, email: string, password: string) => AuthResult;
  logout: () => void;

  // Profile & Onboarding
  completeOnboarding: (payload: OnboardingPayload) => void;
  updateProfile: (patch: Partial<UserAccount>) => void;
  updateSettings: (patch: Partial<UserSettings>) => void;
  toggleTheme: () => void;

  // Assessments
  submitAssessment: (params: {
    category: SkillCategory | 'Comprehensive';
    questions: AssessmentQuestion[];
    answers: Record<string, number>;
    durationSeconds: number;
  }) => AssessmentAttempt;

  // Roadmap
  toggleRoadmapTask: (taskId: string) => { completed: boolean; milestoneReached: boolean };
  addRoadmapTask: (task: Omit<RoadmapTask, 'id' | 'userId' | 'status' | 'completedAt'>) => void;
  updateRoadmapTask: (taskId: string, patch: Partial<RoadmapTask>) => void;
  deleteRoadmapTask: (taskId: string) => void;
  regenerateRoadmap: () => void;

  // Projects
  addProject: (project: Omit<ProjectItem, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => ProjectItem;
  updateProject: (projectId: string, patch: Partial<ProjectItem>) => void;
  deleteProject: (projectId: string) => void;

  // Placement Arena
  submitArenaAttempt: (params: {
    category: ArenaCategory;
    difficulty: Difficulty | 'Mixed';
    questions: ArenaQuestion[];
    answers: Record<string, number>;
    durationSeconds: number;
  }) => ArenaAttempt;
  saveCodingSubmission: (submission: Omit<CodingSubmission, 'id' | 'userId' | 'submittedAt'>) => CodingSubmission;

  // Resume Builder
  updateResumeDraft: (patch: Partial<ResumeDraft>) => void;

  // Notifications & Reset
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  resetDemoData: () => void;
  getPublicProfileByUsername: (username: string) => {
    user: UserAccount;
    settings: UserSettings;
    skillScores: Partial<Record<SkillCategory, number>>;
    projects: ProjectItem[];
    arenaAttempts: ArenaAttempt[];
    roadmapTasks: RoadmapTask[];
    readiness: ReadinessBreakdown;
    achievements: AchievementDefinition[];
  } | null;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StoredAppState>(() => storageService.load());

  useEffect(() => {
    storageService.save(state);
  }, [state]);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.activeUserId) ?? null,
    [state.users, state.activeUserId]
  );

  const currentSettings = useMemo<UserSettings>(() => {
    if (!currentUser) return DEFAULT_SETTINGS;
    return state.settings[currentUser.id] ?? DEFAULT_SETTINGS;
  }, [currentUser, state.settings]);

  // Keep <html class="dark"> in sync with active theme preference
  useEffect(() => {
    const root = document.documentElement;
    if (currentSettings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [currentSettings.theme]);

  const userId = currentUser?.id ?? '';

  const userSkillScores = useMemo(
    () => (userId ? state.skillScores[userId] ?? {} : {}),
    [state.skillScores, userId]
  );

  const userAssessments = useMemo(
    () =>
      userId
        ? state.assessmentAttempts
            .filter((a) => a.userId === userId)
            .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime())
        : [],
    [state.assessmentAttempts, userId]
  );

  const userArenaAttempts = useMemo(
    () =>
      userId
        ? state.arenaAttempts
            .filter((a) => a.userId === userId)
            .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime())
        : [],
    [state.arenaAttempts, userId]
  );

  const userCodingSubmissions = useMemo(
    () =>
      userId
        ? (state.codingSubmissions ?? [])
            .filter((c) => c.userId === userId)
            .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
        : [],
    [state.codingSubmissions, userId]
  );

  const userResumeDraft = useMemo<ResumeDraft>(() => {
    const saved = userId ? state.resumeDrafts?.[userId] : undefined;
    if (saved) return saved;
    return {
      template: 'executive',
      headline: currentUser ? `${currentUser.careerGoal}` : 'Aspiring Software Developer',
      phone: '',
      summary:
        currentUser?.careerObjective ||
        currentUser?.bio ||
        'Motivated developer focused on shipping clean, maintainable web applications and strengthening core computer science fundamentals.',
      educationDegree: 'B.Tech / B.S. in Computer Science',
      educationDetails: [
        currentUser?.college || 'University',
        currentUser?.graduationYear ? `Class of ${currentUser.graduationYear}` : '',
      ]
        .filter(Boolean)
        .join(' · '),
      certifications: '',
      experiences: [],
      includeCareerDna: true,
      includeProjects: true,
      includeAchievements: true,
      includeArenaStats: true,
      includeRoadmapProgress: true,
      maxProjects: 4,
    };
  }, [state.resumeDrafts, userId, currentUser]);

  const userRoadmapTasks = useMemo(
    () => (userId ? state.roadmapTasks.filter((t) => t.userId === userId) : []),
    [state.roadmapTasks, userId]
  );

  const userProjects = useMemo(
    () =>
      userId
        ? state.projects
            .filter((p) => p.userId === userId)
            .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
        : [],
    [state.projects, userId]
  );

  const userActivities = useMemo(
    () =>
      userId
        ? state.activities
            .filter((a) => a.userId === userId)
            .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        : [],
    [state.activities, userId]
  );

  const userReadinessHistory = useMemo(
    () => (userId ? state.readinessHistory[userId] ?? [] : []),
    [state.readinessHistory, userId]
  );

  const userWeeklyLearning = useMemo(
    () =>
      userId
        ? state.weeklyLearning[userId] ?? [
            { day: 'Mon', minutes: 0, tasks: 0 },
            { day: 'Tue', minutes: 0, tasks: 0 },
            { day: 'Wed', minutes: 0, tasks: 0 },
            { day: 'Thu', minutes: 0, tasks: 0 },
            { day: 'Fri', minutes: 0, tasks: 0 },
            { day: 'Sat', minutes: 0, tasks: 0 },
            { day: 'Sun', minutes: 0, tasks: 0 },
          ]
        : [],
    [state.weeklyLearning, userId]
  );

  const userStreak = userId ? state.streakDays[userId] ?? 0 : 0;

  const previousReadiness =
    userReadinessHistory.length >= 2
      ? userReadinessHistory[userReadinessHistory.length - 2].score
      : undefined;

  const readiness = useMemo(
    () =>
      calculateCareerReadiness({
        skillScores: userSkillScores,
        targetRole: currentUser?.careerGoal ?? 'Full Stack Developer',
        projects: userProjects,
        roadmapTasks: userRoadmapTasks,
        arenaAttempts: userArenaAttempts,
        previousScore: previousReadiness,
      }),
    [userSkillScores, currentUser?.careerGoal, userProjects, userRoadmapTasks, userArenaAttempts, previousReadiness]
  );

  const skillGaps = useMemo(
    () => analyzeSkillGaps(userSkillScores, currentUser?.careerGoal ?? 'Full Stack Developer'),
    [userSkillScores, currentUser?.careerGoal]
  );

  const achievements = useMemo(
    () =>
      evaluateAchievements({
        skillScores: userSkillScores,
        assessmentAttempts: userAssessments,
        arenaAttempts: userArenaAttempts,
        roadmapTasks: userRoadmapTasks,
        projects: userProjects,
        streakDays: userStreak,
      }),
    [userSkillScores, userAssessments, userArenaAttempts, userRoadmapTasks, userProjects, userStreak]
  );

  const unreadNotificationsCount = state.notifications.filter((n) => !n.read).length;

  const bumpWeeklyLearning = (
    prevWeekly: WeeklyLearningPoint[],
    addMinutes: number,
    addTasks: number
  ): WeeklyLearningPoint[] => {
    const dayMap = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const todayName = dayMap[new Date().getDay()];
    return prevWeekly.map((pt) =>
      pt.day === todayName
        ? { ...pt, minutes: pt.minutes + addMinutes, tasks: pt.tasks + addTasks }
        : pt
    );
  };

  const bumpStreak = (
    prevStreak: Record<string, number>,
    prevLastDate: Record<string, string>,
    targetId: string
  ) => {
    const today = new Date().toISOString().slice(0, 10);
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    const last = prevLastDate[targetId];
    let nextCount = prevStreak[targetId] ?? 0;
    if (last === today) {
      nextCount = Math.max(1, nextCount);
    } else if (last === yesterday) {
      nextCount += 1;
    } else {
      nextCount = 1;
    }
    return {
      streakDays: { ...prevStreak, [targetId]: nextCount },
      lastActiveDate: { ...prevLastDate, [targetId]: today },
    };
  };

  const appendReadinessPoint = (
    history: ReadinessHistoryPoint[],
    score: number
  ): ReadinessHistoryPoint[] => {
    const now = new Date().toISOString();
    const updated = [...history];
    if (updated.length > 0 && updated[updated.length - 1].label === 'Now') {
      updated[updated.length - 1] = { date: now, label: 'Now', score };
      return updated;
    }
    return [...updated.slice(-6), { date: now, label: 'Now', score }];
  };

  const login = useCallback(
    (email: string, password: string): AuthResult => {
      const res = authService.validateLogin(state, email, password);
      if (res.ok && res.user) {
        setState((prev) => ({ ...prev, activeUserId: res.user!.id }));
        toast.success(`Welcome back, ${res.user.fullName.split(' ')[0]}!`);
      }
      return res;
    },
    [state]
  );

  const loginAsDemo = useCallback((): AuthResult => {
    const res = authService.validateLogin(state, DEMO_EMAIL, DEMO_PASSWORD);
    if (res.ok && res.user) {
      setState((prev) => ({ ...prev, activeUserId: res.user!.id }));
      toast.success('Signed into demo workspace');
    } else {
      // Fallback: ensure demo user is available if deleted/corrupted
      const reset = storageService.reset();
      const demo = reset.users.find((u) => u.id === DEMO_USER_ID);
      if (demo) {
        setState({ ...reset, activeUserId: demo.id });
        toast.success('Signed into demo workspace');
        return { ok: true, user: demo };
      }
    }
    return res;
  }, [state]);

  const register = useCallback(
    (fullName: string, email: string, password: string): AuthResult => {
      const res = authService.createAccount(state, fullName, email, password);
      if (res.ok && res.user) {
        const created = res.user;
        setState((prev) => ({
          ...prev,
          users: [...prev.users, created],
          activeUserId: created.id,
          skillScores: { ...prev.skillScores, [created.id]: {} },
          settings: { ...prev.settings, [created.id]: DEFAULT_SETTINGS },
          streakDays: { ...prev.streakDays, [created.id]: 1 },
          lastActiveDate: {
            ...prev.lastActiveDate,
            [created.id]: new Date().toISOString().slice(0, 10),
          },
          readinessHistory: {
            ...prev.readinessHistory,
            [created.id]: [{ date: new Date().toISOString(), label: 'Start', score: 0 }],
          },
          weeklyLearning: {
            ...prev.weeklyLearning,
            [created.id]: [
              { day: 'Mon', minutes: 0, tasks: 0 },
              { day: 'Tue', minutes: 0, tasks: 0 },
              { day: 'Wed', minutes: 0, tasks: 0 },
              { day: 'Thu', minutes: 0, tasks: 0 },
              { day: 'Fri', minutes: 0, tasks: 0 },
              { day: 'Sat', minutes: 0, tasks: 0 },
              { day: 'Sun', minutes: 0, tasks: 0 },
            ],
          },
          activities: [
            {
              id: storageService.generateId('act'),
              userId: created.id,
              type: 'profile',
              title: 'Created SkillSphere account',
              detail: 'Local frontend demo profile initialized.',
              timestamp: new Date().toISOString(),
            },
            ...prev.activities,
          ],
        }));
        toast.success('Account created! Let’s personalize your career profile.');
      }
      return res;
    },
    [state]
  );

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, activeUserId: null }));
    toast.success('Signed out');
  }, []);

  const completeOnboarding = useCallback((payload: OnboardingPayload) => {
    setState((prev) => {
      if (!prev.activeUserId) return prev;
      const uid = prev.activeUserId;
      const updatedUsers = prev.users.map((u) =>
        u.id === uid
          ? {
              ...u,
              college: payload.college,
              graduationYear: payload.graduationYear,
              location: payload.location,
              bio: payload.bio || u.bio,
              role: `Aspiring ${payload.careerGoal}`,
              careerGoal: payload.careerGoal,
              experienceLevel: payload.experienceLevel,
              preferredTechnologies: payload.preferredTechnologies,
              dailyMinutes: payload.dailyMinutes,
              careerObjective:
                u.careerObjective ||
                `Building production-ready skills and projects to land a ${payload.careerGoal} role.`,
              onboardingCompleted: true,
            }
          : u
      );

      const mergedSkills = {
        ...(prev.skillScores[uid] ?? {}),
        ...payload.initialSkillScores,
      };

      const generated = generatePersonalizedRoadmap({
        userId: uid,
        careerGoal: payload.careerGoal,
        skillScores: mergedSkills,
        dailyMinutes: payload.dailyMinutes,
      });

      const otherTasks = prev.roadmapTasks.filter((t) => t.userId !== uid);

      const nextReadiness = calculateCareerReadiness({
        skillScores: mergedSkills,
        targetRole: payload.careerGoal,
        projects: prev.projects.filter((p) => p.userId === uid),
        roadmapTasks: generated,
        arenaAttempts: prev.arenaAttempts.filter((a) => a.userId === uid),
      }).overall;

      return {
        ...prev,
        users: updatedUsers,
        skillScores: { ...prev.skillScores, [uid]: mergedSkills },
        roadmapTasks: [...generated, ...otherTasks],
        readinessHistory: {
          ...prev.readinessHistory,
          [uid]: appendReadinessPoint(prev.readinessHistory[uid] ?? [], nextReadiness),
        },
        activities: [
          {
            id: storageService.generateId('act'),
            userId: uid,
            type: 'profile',
            title: 'Completed career onboarding',
            detail: `Goal set to ${payload.careerGoal} · ${payload.dailyMinutes} min/day plan generated.`,
            timestamp: new Date().toISOString(),
          },
          ...prev.activities,
        ],
      };
    });
    toast.success('Profile ready! Your personalized roadmap is live.');
  }, []);

  const updateProfile = useCallback((patch: Partial<UserAccount>) => {
    setState((prev) => {
      if (!prev.activeUserId) return prev;
      const uid = prev.activeUserId;
      return {
        ...prev,
        users: prev.users.map((u) => (u.id === uid ? { ...u, ...patch } : u)),
      };
    });
    toast.success('Profile updated');
  }, []);

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setState((prev) => {
      if (!prev.activeUserId) return prev;
      const uid = prev.activeUserId;
      const existing = prev.settings[uid] ?? DEFAULT_SETTINGS;
      return {
        ...prev,
        settings: {
          ...prev.settings,
          [uid]: {
            theme: patch.theme ?? existing.theme,
            privacy: { ...existing.privacy, ...(patch.privacy ?? {}) },
            notifications: { ...existing.notifications, ...(patch.notifications ?? {}) },
          },
        },
      };
    });
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => {
      const uid = prev.activeUserId;
      if (!uid) return prev;
      const existing = prev.settings[uid] ?? DEFAULT_SETTINGS;
      const nextTheme = existing.theme === 'dark' ? 'light' : 'dark';
      return {
        ...prev,
        settings: {
          ...prev.settings,
          [uid]: { ...existing, theme: nextTheme },
        },
      };
    });
  }, []);

  const submitAssessment = useCallback(
    ({
      category,
      questions,
      answers,
      durationSeconds,
    }: {
      category: SkillCategory | 'Comprehensive';
      questions: AssessmentQuestion[];
      answers: Record<string, number>;
      durationSeconds: number;
    }): AssessmentAttempt => {
      const calc = calculateAssessmentResult(questions, answers);
      const attempt: AssessmentAttempt = {
        id: storageService.generateId('att'),
        userId: userId || DEMO_USER_ID,
        category,
        completedAt: new Date().toISOString(),
        durationSeconds,
        answers,
        questionIds: questions.map((q) => q.id),
        overallScore: calc.overallScore,
        categoryScores: calc.categoryScores,
        correctCount: calc.correctCount,
        totalQuestions: calc.totalQuestions,
      };

      setState((prev) => {
        const uid = prev.activeUserId;
        if (!uid) return prev;
        const user = prev.users.find((u) => u.id === uid);
        const mergedSkills = { ...(prev.skillScores[uid] ?? {}), ...calc.categoryScores };
        const nextReadiness = calculateCareerReadiness({
          skillScores: mergedSkills,
          targetRole: user?.careerGoal ?? 'Full Stack Developer',
          projects: prev.projects.filter((p) => p.userId === uid),
          roadmapTasks: prev.roadmapTasks.filter((t) => t.userId === uid),
          arenaAttempts: prev.arenaAttempts.filter((a) => a.userId === uid),
        }).overall;

        const streakUpdate = bumpStreak(prev.streakDays, prev.lastActiveDate, uid);
        const minutesAdded = Math.max(5, Math.round(durationSeconds / 60));

        return {
          ...prev,
          skillScores: { ...prev.skillScores, [uid]: mergedSkills },
          assessmentAttempts: [attempt, ...prev.assessmentAttempts],
          readinessHistory: {
            ...prev.readinessHistory,
            [uid]: appendReadinessPoint(prev.readinessHistory[uid] ?? [], nextReadiness),
          },
          weeklyLearning: {
            ...prev.weeklyLearning,
            [uid]: bumpWeeklyLearning(prev.weeklyLearning[uid] ?? [], minutesAdded, 1),
          },
          ...streakUpdate,
          activities: [
            {
              id: storageService.generateId('act'),
              userId: uid,
              type: 'assessment',
              title: `Completed ${category} Assessment`,
              detail: `Scored ${calc.overallScore}% (${calc.correctCount}/${calc.totalQuestions} correct).`,
              timestamp: attempt.completedAt,
            },
            ...prev.activities,
          ],
          notifications: [
            {
              id: storageService.generateId('notif'),
              title: 'Skill scores updated',
              message: `${category} assessment recorded at ${calc.overallScore}%.`,
              timestamp: attempt.completedAt,
              read: false,
              link: '/app/gap-analyzer',
            },
            ...prev.notifications,
          ],
        };
      });

      toast.success(`Assessment scored: ${calc.overallScore}%`);
      return attempt;
    },
    [userId]
  );

  const toggleRoadmapTask = useCallback(
    (taskId: string) => {
      const uid = state.activeUserId;
      if (!uid) return { completed: false, milestoneReached: false };
      const target = state.roadmapTasks.find((t) => t.id === taskId && t.userId === uid);
      if (!target) return { completed: false, milestoneReached: false };

      const completed = target.status !== 'completed';
      const nextStatus: RoadmapTask['status'] = completed ? 'completed' : 'pending';
      const projectedWeekTasks = state.roadmapTasks
        .filter((t) => t.userId === uid && t.week === target.week)
        .map((t) => (t.id === taskId ? { ...t, status: nextStatus } : t));
      const milestoneReached =
        completed &&
        projectedWeekTasks.length > 0 &&
        projectedWeekTasks.every((t) => t.status === 'completed');

      setState((prev) => {
        const currentUid = prev.activeUserId;
        if (!currentUid) return prev;
        const currentTarget = prev.roadmapTasks.find(
          (t) => t.id === taskId && t.userId === currentUid
        );
        if (!currentTarget) return prev;

        const updatedTasks = prev.roadmapTasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                status: nextStatus,
                completedAt: completed ? new Date().toISOString() : undefined,
              }
            : t
        );

        const user = prev.users.find((u) => u.id === currentUid);
        const nextReadiness = calculateCareerReadiness({
          skillScores: prev.skillScores[currentUid] ?? {},
          targetRole: user?.careerGoal ?? 'Full Stack Developer',
          projects: prev.projects.filter((p) => p.userId === currentUid),
          roadmapTasks: updatedTasks.filter((t) => t.userId === currentUid),
          arenaAttempts: prev.arenaAttempts.filter((a) => a.userId === currentUid),
        }).overall;

        const streakUpdate = completed
          ? bumpStreak(prev.streakDays, prev.lastActiveDate, currentUid)
          : { streakDays: prev.streakDays, lastActiveDate: prev.lastActiveDate };

        return {
          ...prev,
          roadmapTasks: updatedTasks,
          readinessHistory: {
            ...prev.readinessHistory,
            [currentUid]: appendReadinessPoint(
              prev.readinessHistory[currentUid] ?? [],
              nextReadiness
            ),
          },
          weeklyLearning: {
            ...prev.weeklyLearning,
            [currentUid]: completed
              ? bumpWeeklyLearning(
                  prev.weeklyLearning[currentUid] ?? [],
                  currentTarget.estimatedMinutes,
                  1
                )
              : prev.weeklyLearning[currentUid] ?? [],
          },
          ...streakUpdate,
          activities: completed
            ? [
                {
                  id: storageService.generateId('act'),
                  userId: currentUid,
                  type: 'roadmap',
                  title: `Completed "${currentTarget.title}"`,
                  detail: `Week ${currentTarget.week} · ${currentTarget.day} · ${currentTarget.estimatedMinutes} min`,
                  timestamp: new Date().toISOString(),
                },
                ...prev.activities,
              ]
            : prev.activities,
        };
      });

      if (completed) {
        toast.success(
          milestoneReached
            ? 'Week milestone completed! Outstanding momentum.'
            : 'Task marked complete'
        );
      } else {
        toast('Task moved back to pending');
      }

      return { completed, milestoneReached };
    },
    [state.activeUserId, state.roadmapTasks]
  );

  const addRoadmapTask = useCallback(
    (task: Omit<RoadmapTask, 'id' | 'userId' | 'status' | 'completedAt'>) => {
      setState((prev) => {
        const uid = prev.activeUserId;
        if (!uid) return prev;
        const created: RoadmapTask = {
          ...task,
          id: storageService.generateId('rm'),
          userId: uid,
          status: 'pending',
          isCustom: true,
        };
        return {
          ...prev,
          roadmapTasks: [created, ...prev.roadmapTasks],
        };
      });
      toast.success('Custom task added to roadmap');
    },
    []
  );

  const updateRoadmapTask = useCallback((taskId: string, patch: Partial<RoadmapTask>) => {
    setState((prev) => ({
      ...prev,
      roadmapTasks: prev.roadmapTasks.map((t) => (t.id === taskId ? { ...t, ...patch } : t)),
    }));
    toast.success('Task updated');
  }, []);

  const deleteRoadmapTask = useCallback((taskId: string) => {
    setState((prev) => ({
      ...prev,
      roadmapTasks: prev.roadmapTasks.filter((t) => t.id !== taskId),
    }));
    toast.success('Task removed');
  }, []);

  const regenerateRoadmap = useCallback(() => {
    setState((prev) => {
      const uid = prev.activeUserId;
      if (!uid) return prev;
      const user = prev.users.find((u) => u.id === uid);
      if (!user) return prev;
      const customTasks = prev.roadmapTasks.filter((t) => t.userId === uid && t.isCustom);
      const others = prev.roadmapTasks.filter((t) => t.userId !== uid);
      const fresh = generatePersonalizedRoadmap({
        userId: uid,
        careerGoal: user.careerGoal,
        skillScores: prev.skillScores[uid] ?? {},
        dailyMinutes: user.dailyMinutes,
      });
      return {
        ...prev,
        roadmapTasks: [...fresh, ...customTasks, ...others],
        activities: [
          {
            id: storageService.generateId('act'),
            userId: uid,
            type: 'roadmap',
            title: 'Regenerated learning roadmap',
            detail: `Tailored to current ${user.careerGoal} skill gaps.`,
            timestamp: new Date().toISOString(),
          },
          ...prev.activities,
        ],
      };
    });
    toast.success('Roadmap refreshed from your latest skill gaps');
  }, []);

  const addProject = useCallback(
    (project: Omit<ProjectItem, 'id' | 'userId' | 'createdAt' | 'updatedAt'>): ProjectItem => {
      const now = new Date().toISOString();
      const created: ProjectItem = {
        ...project,
        id: storageService.generateId('proj'),
        userId: userId || DEMO_USER_ID,
        createdAt: now,
        updatedAt: now,
      };
      setState((prev) => {
        const uid = prev.activeUserId;
        if (!uid) return prev;
        const user = prev.users.find((u) => u.id === uid);
        const nextProjects = [{ ...created, userId: uid }, ...prev.projects];
        const nextReadiness = calculateCareerReadiness({
          skillScores: prev.skillScores[uid] ?? {},
          targetRole: user?.careerGoal ?? 'Full Stack Developer',
          projects: nextProjects.filter((p) => p.userId === uid),
          roadmapTasks: prev.roadmapTasks.filter((t) => t.userId === uid),
          arenaAttempts: prev.arenaAttempts.filter((a) => a.userId === uid),
        }).overall;

        return {
          ...prev,
          projects: nextProjects,
          readinessHistory: {
            ...prev.readinessHistory,
            [uid]: appendReadinessPoint(prev.readinessHistory[uid] ?? [], nextReadiness),
          },
          activities: [
            {
              id: storageService.generateId('act'),
              userId: uid,
              type: 'project',
              title: `Added project "${created.name}"`,
              detail: `${created.category} · ${created.status}`,
              timestamp: now,
            },
            ...prev.activities,
          ],
        };
      });
      toast.success(`"${created.name}" added to Project Vault`);
      return created;
    },
    [userId]
  );

  const updateProject = useCallback((projectId: string, patch: Partial<ProjectItem>) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p
      ),
    }));
    toast.success('Project updated');
  }, []);

  const deleteProject = useCallback((projectId: string) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== projectId),
    }));
    toast.success('Project deleted');
  }, []);

  const submitArenaAttempt = useCallback(
    ({
      category,
      difficulty,
      questions,
      answers,
      durationSeconds,
    }: {
      category: ArenaCategory;
      difficulty: Difficulty | 'Mixed';
      questions: ArenaQuestion[];
      answers: Record<string, number>;
      durationSeconds: number;
    }): ArenaAttempt => {
      const correctCount = questions.filter((q) => answers[q.id] === q.correctIndex).length;
      const totalQuestions = questions.length;
      const score = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

      const attempt: ArenaAttempt = {
        id: storageService.generateId('arena'),
        userId: userId || DEMO_USER_ID,
        category,
        difficulty,
        completedAt: new Date().toISOString(),
        durationSeconds,
        questionIds: questions.map((q) => q.id),
        answers,
        correctCount,
        totalQuestions,
        score,
      };

      setState((prev) => {
        const uid = prev.activeUserId;
        if (!uid) return prev;
        const user = prev.users.find((u) => u.id === uid);
        const nextArena = [attempt, ...prev.arenaAttempts];
        const nextReadiness = calculateCareerReadiness({
          skillScores: prev.skillScores[uid] ?? {},
          targetRole: user?.careerGoal ?? 'Full Stack Developer',
          projects: prev.projects.filter((p) => p.userId === uid),
          roadmapTasks: prev.roadmapTasks.filter((t) => t.userId === uid),
          arenaAttempts: nextArena.filter((a) => a.userId === uid),
        }).overall;

        const streakUpdate = bumpStreak(prev.streakDays, prev.lastActiveDate, uid);
        return {
          ...prev,
          arenaAttempts: nextArena,
          readinessHistory: {
            ...prev.readinessHistory,
            [uid]: appendReadinessPoint(prev.readinessHistory[uid] ?? [], nextReadiness),
          },
          weeklyLearning: {
            ...prev.weeklyLearning,
            [uid]: bumpWeeklyLearning(
              prev.weeklyLearning[uid] ?? [],
              Math.max(5, Math.round(durationSeconds / 60)),
              1
            ),
          },
          ...streakUpdate,
          activities: [
            {
              id: storageService.generateId('act'),
              userId: uid,
              type: 'arena',
              title: `Finished ${category} Arena Quiz`,
              detail: `Scored ${score}% (${correctCount}/${totalQuestions}) on ${difficulty}.`,
              timestamp: attempt.completedAt,
            },
            ...prev.activities,
          ],
        };
      });

      toast.success(`Challenge finished: ${score}%`);
      return attempt;
    },
    [userId]
  );

  const saveCodingSubmission = useCallback(
    (payload: Omit<CodingSubmission, 'id' | 'userId' | 'submittedAt'>): CodingSubmission => {
      const entry: CodingSubmission = {
        ...payload,
        id: storageService.generateId('cs'),
        userId: userId || DEMO_USER_ID,
        submittedAt: new Date().toISOString(),
      };
      setState((prev) => {
        const uid = prev.activeUserId;
        if (!uid) return prev;
        const streakUpdate = bumpStreak(prev.streakDays, prev.lastActiveDate, uid);
        return {
          ...prev,
          codingSubmissions: [{ ...entry, userId: uid }, ...(prev.codingSubmissions ?? [])],
          weeklyLearning: {
            ...prev.weeklyLearning,
            [uid]: bumpWeeklyLearning(
              prev.weeklyLearning[uid] ?? [],
              Math.max(5, Math.round(payload.durationSeconds / 60)),
              payload.allPassed ? 1 : 0
            ),
          },
          ...streakUpdate,
          activities: [
            {
              id: storageService.generateId('act'),
              userId: uid,
              type: 'arena',
              title: payload.allPassed
                ? `Solved "${payload.challengeTitle}"`
                : `Attempted "${payload.challengeTitle}"`,
              detail: `Passed ${payload.passedCount}/${payload.totalCount} test cases in ${Math.max(1, Math.round(payload.durationSeconds / 60))}m.`,
              timestamp: entry.submittedAt,
            },
            ...prev.activities,
          ],
        };
      });

      if (payload.allPassed) {
        toast.success(`All ${payload.totalCount} test cases passed!`);
      } else {
        toast(`Saved attempt: ${payload.passedCount}/${payload.totalCount} tests passed`);
      }
      return entry;
    },
    [userId]
  );

  const updateResumeDraft = useCallback((patch: Partial<ResumeDraft>) => {
    setState((prev) => {
      const uid = prev.activeUserId;
      if (!uid) return prev;
      const base = prev.resumeDrafts?.[uid] ?? {
        template: 'executive' as const,
        headline: '',
        phone: '',
        summary: '',
        educationDegree: '',
        educationDetails: '',
        certifications: '',
        experiences: [],
        includeCareerDna: true,
        includeProjects: true,
        includeAchievements: true,
        includeArenaStats: true,
        includeRoadmapProgress: true,
        maxProjects: 4,
      };
      return {
        ...prev,
        resumeDrafts: {
          ...(prev.resumeDrafts ?? {}),
          [uid]: { ...base, ...patch },
        },
      };
    });
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    const reset = storageService.reset();
    setState(reset);
    toast.success('Local demo data restored to initial state');
  }, []);

  const getPublicProfileByUsername = useCallback(
    (username: string) => {
      const normalized = username.trim().toLowerCase();
      const user = state.users.find((u) => u.username.toLowerCase() === normalized);
      if (!user) return null;
      const settings = state.settings[user.id] ?? DEFAULT_SETTINGS;
      const skillScores = state.skillScores[user.id] ?? {};
      const projects = state.projects.filter((p) => p.userId === user.id);
      const arenaAttempts = state.arenaAttempts.filter((a) => a.userId === user.id);
      const roadmapTasks = state.roadmapTasks.filter((t) => t.userId === user.id);
      const assessmentAttempts = state.assessmentAttempts.filter((a) => a.userId === user.id);
      const streak = state.streakDays[user.id] ?? 0;

      const readinessCalc = calculateCareerReadiness({
        skillScores,
        targetRole: user.careerGoal,
        projects,
        roadmapTasks,
        arenaAttempts,
      });

      const ach = evaluateAchievements({
        skillScores,
        assessmentAttempts,
        arenaAttempts,
        roadmapTasks,
        projects,
        streakDays: streak,
      });

      return {
        user,
        settings,
        skillScores,
        projects,
        arenaAttempts,
        roadmapTasks,
        readiness: readinessCalc,
        achievements: ach,
      };
    },
    [state]
  );

  const value: AppContextValue = {
    state,
    currentUser,
    currentSettings,
    userSkillScores,
    userAssessments,
    userArenaAttempts,
    userCodingSubmissions,
    userResumeDraft,
    userRoadmapTasks,
    userProjects,
    userActivities,
    userReadinessHistory,
    userWeeklyLearning,
    userStreak,
    readiness,
    skillGaps,
    achievements,
    unreadNotificationsCount,
    notifications: state.notifications,
    login,
    loginAsDemo,
    register,
    logout,
    completeOnboarding,
    updateProfile,
    updateSettings,
    toggleTheme,
    submitAssessment,
    toggleRoadmapTask,
    addRoadmapTask,
    updateRoadmapTask,
    deleteRoadmapTask,
    regenerateRoadmap,
    addProject,
    updateProject,
    deleteProject,
    submitArenaAttempt,
    saveCodingSubmission,
    updateResumeDraft,
    markAllNotificationsRead,
    markNotificationRead,
    resetDemoData,
    getPublicProfileByUsername,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
