export type SkillCategory =
  | 'HTML and CSS'
  | 'JavaScript'
  | 'React'
  | 'Backend Development'
  | 'Databases'
  | 'Data Structures and Algorithms'
  | 'Git and GitHub'
  | 'Problem Solving';

export type ArenaCategory =
  | 'JavaScript'
  | 'React'
  | 'HTML and CSS'
  | 'DSA'
  | 'Databases'
  | 'Computer Science Fundamentals';

export type CareerGoal =
  | 'Frontend Developer'
  | 'Backend Developer'
  | 'Full Stack Developer'
  | 'Software Engineer'
  | 'Data Analyst'
  | 'UI/UX Designer';

export type ExperienceLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type QuestionType = 'mcq' | 'true-false' | 'scenario';

export type TaskPriority = 'High' | 'Medium' | 'Low';

export type TaskStatus = 'pending' | 'completed';

export type ProjectStatus = 'Planned' | 'In Progress' | 'Completed';

export interface UserAccount {
  id: string;
  username: string;
  fullName: string;
  email: string;
  passwordHash: string;
  avatarUrl: string;
  role: string;
  college: string;
  graduationYear: string;
  location: string;
  bio: string;
  careerObjective: string;
  careerGoal: CareerGoal;
  experienceLevel: ExperienceLevel;
  preferredTechnologies: string[];
  dailyMinutes: number;
  onboardingCompleted: boolean;
  githubUrl: string;
  linkedinUrl: string;
  portfolioUrl: string;
  isDemo: boolean;
  createdAt: string;
}

export interface AssessmentQuestion {
  id: string;
  category: SkillCategory;
  type: QuestionType;
  difficulty: Difficulty;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface AssessmentAttempt {
  id: string;
  userId: string;
  category: SkillCategory | 'Comprehensive';
  completedAt: string;
  durationSeconds: number;
  answers: Record<string, number>;
  questionIds: string[];
  overallScore: number;
  categoryScores: Partial<Record<SkillCategory, number>>;
  correctCount: number;
  totalQuestions: number;
  isSample?: boolean;
}

export interface ArenaQuestion {
  id: string;
  category: ArenaCategory;
  difficulty: Difficulty;
  prompt: string;
  codeSnippet?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ArenaAttempt {
  id: string;
  userId: string;
  category: ArenaCategory;
  difficulty: Difficulty | 'Mixed';
  completedAt: string;
  durationSeconds: number;
  questionIds: string[];
  answers: Record<string, number>;
  correctCount: number;
  totalQuestions: number;
  score: number;
  isSample?: boolean;
}

export interface RoadmapTask {
  id: string;
  userId: string;
  week: number;
  day: string;
  title: string;
  description: string;
  category: SkillCategory;
  suggestedActivity: string;
  estimatedMinutes: number;
  priority: TaskPriority;
  difficulty: Difficulty;
  status: TaskStatus;
  completedAt?: string;
  isCustom?: boolean;
}

export interface ProjectItem {
  id: string;
  userId: string;
  name: string;
  description: string;
  category: string;
  technologies: string[];
  githubUrl: string;
  liveUrl: string;
  status: ProjectStatus;
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
  isSample?: boolean;
}

export interface ActivityEvent {
  id: string;
  userId: string;
  type: 'assessment' | 'roadmap' | 'project' | 'arena' | 'achievement' | 'profile';
  title: string;
  detail: string;
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  link?: string;
}

export interface ReadinessHistoryPoint {
  date: string;
  label: string;
  score: number;
}

export interface WeeklyLearningPoint {
  day: string;
  minutes: number;
  tasks: number;
}

export interface PublicProfilePrivacy {
  isPublic: boolean;
  showEmail: boolean;
  showReadinessScore: boolean;
  showSkills: boolean;
  showProjects: boolean;
  showChallenges: boolean;
  showAchievements: boolean;
  showRoadmapMilestones: boolean;
}

export interface NotificationPreferences {
  roadmapReminders: boolean;
  assessmentUpdates: boolean;
  achievementAlerts: boolean;
  weeklyDigest: boolean;
}

export interface UserSettings {
  theme: 'dark' | 'light';
  privacy: PublicProfilePrivacy;
  notifications: NotificationPreferences;
}

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  points: number;
  tier: 'Bronze' | 'Silver' | 'Gold';
  unlocked: boolean;
  progress: number;
  target: number;
  progressLabel: string;
  unlockedAt?: string;
}

export interface SkillGapItem {
  category: SkillCategory;
  current: number;
  target: number;
  gap: number;
  priority: 'Critical' | 'High' | 'Moderate' | 'Met';
  recommendation: string;
  actionItems: string[];
  assessed: boolean;
}

export interface ReadinessBreakdown {
  overall: number;
  category: 'Emerging' | 'Developing' | 'Interview Ready' | 'Strong Contender';
  previousScore: number;
  delta: number;
  components: {
    label: string;
    score: number;
    weight: number;
    weightedContribution: number;
    detail: string;
  }[];
}

export interface CodingTestCase {
  id: string;
  label: string;
  args: unknown[];
  expected: unknown;
  hidden?: boolean;
}

export interface CodingChallenge {
  id: string;
  title: string;
  difficulty: Difficulty;
  category: string;
  estimatedMinutes: number;
  functionName: string;
  prompt: string;
  constraints: string[];
  examples: { input: string; output: string; explanation?: string }[];
  starterCode: string;
  solutionHint: string;
  testCases: CodingTestCase[];
}

export interface CodingTestResult {
  testId: string;
  label: string;
  passed: boolean;
  hidden?: boolean;
  inputDisplay: string;
  expectedDisplay: string;
  actualDisplay: string;
  error?: string;
}

export interface CodingSubmission {
  id: string;
  userId: string;
  challengeId: string;
  challengeTitle: string;
  difficulty: Difficulty;
  code: string;
  passedCount: number;
  totalCount: number;
  allPassed: boolean;
  durationSeconds: number;
  submittedAt: string;
}

export interface ResumeExperienceItem {
  id: string;
  role: string;
  organization: string;
  period: string;
  highlights: string;
}

export interface ResumeDraft {
  template: 'executive' | 'minimal' | 'technical';
  headline: string;
  phone: string;
  summary: string;
  educationDegree: string;
  educationDetails: string;
  certifications: string;
  experiences: ResumeExperienceItem[];
  includeCareerDna: boolean;
  includeProjects: boolean;
  includeAchievements: boolean;
  includeArenaStats: boolean;
  includeRoadmapProgress: boolean;
  maxProjects: number;
}

export interface StoredAppState {
  users: UserAccount[];
  activeUserId: string | null;
  skillScores: Record<string, Partial<Record<SkillCategory, number>>>;
  assessmentAttempts: AssessmentAttempt[];
  arenaAttempts: ArenaAttempt[];
  codingSubmissions: CodingSubmission[];
  resumeDrafts: Record<string, ResumeDraft>;
  roadmapTasks: RoadmapTask[];
  projects: ProjectItem[];
  activities: ActivityEvent[];
  notifications: NotificationItem[];
  readinessHistory: Record<string, ReadinessHistoryPoint[]>;
  weeklyLearning: Record<string, WeeklyLearningPoint[]>;
  streakDays: Record<string, number>;
  lastActiveDate: Record<string, string>;
  settings: Record<string, UserSettings>;
  seededVersion: number;
}
