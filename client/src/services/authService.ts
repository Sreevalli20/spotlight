import { createSimpleHash } from '../data/seedData';
import { StoredAppState, UserAccount } from '../types';
import { slugifyUsername } from './calculations';
import { storageService } from './storage';

export interface AuthResult {
  ok: boolean;
  error?: string;
  user?: UserAccount;
}

export const authService = {
  findUserByEmail(state: StoredAppState, email: string): UserAccount | undefined {
    const normalized = email.trim().toLowerCase();
    return state.users.find((u) => u.email.toLowerCase() === normalized);
  },

  validateLogin(state: StoredAppState, email: string, password: string): AuthResult {
    const user = this.findUserByEmail(state, email);
    if (!user) {
      return { ok: false, error: 'No account found with this email in local demo storage.' };
    }
    if (user.passwordHash !== createSimpleHash(password)) {
      return { ok: false, error: 'Incorrect password. Please try again.' };
    }
    return { ok: true, user };
  },

  createAccount(
    state: StoredAppState,
    fullName: string,
    email: string,
    password: string
  ): AuthResult {
    const normalizedEmail = email.trim().toLowerCase();
    if (this.findUserByEmail(state, normalizedEmail)) {
      return { ok: false, error: 'An account with this email already exists.' };
    }

    const baseUsername = slugifyUsername(fullName.split(' ')[0] || fullName);
    let username = baseUsername;
    let suffix = 1;
    while (state.users.some((u) => u.username === username)) {
      suffix += 1;
      username = `${baseUsername}${suffix}`;
    }

    const user: UserAccount = {
      id: storageService.generateId('user'),
      username,
      fullName: fullName.trim(),
      email: normalizedEmail,
      passwordHash: createSimpleHash(password),
      avatarUrl: '',
      role: 'Aspiring Developer',
      college: '',
      graduationYear: '2027',
      location: '',
      bio: '',
      careerObjective: '',
      careerGoal: 'Full Stack Developer',
      experienceLevel: 'Beginner',
      preferredTechnologies: ['HTML5', 'CSS3', 'JavaScript'],
      dailyMinutes: 45,
      onboardingCompleted: false,
      githubUrl: '',
      linkedinUrl: '',
      portfolioUrl: '',
      isDemo: false,
      createdAt: new Date().toISOString(),
    };

    return { ok: true, user };
  },
};
