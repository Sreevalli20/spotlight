import { LogOut, Moon, RotateCcw, Save, Sun } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { PageTransition } from '../components/PageTransition';
import { PageHeader, UserAvatar } from '../components/UI';
import { useApp } from '../context/AppContext';
import { CAREER_GOALS, TECHNOLOGY_OPTIONS } from '../data/skills';
import { CareerGoal } from '../types';

export default function SettingsPage() {
  const {
    currentUser,
    currentSettings,
    updateProfile,
    updateSettings,
    resetDemoData,
    logout,
  } = useApp();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(currentUser?.fullName ?? '');
  const [college, setCollege] = useState(currentUser?.college ?? '');
  const [graduationYear, setGraduationYear] = useState(currentUser?.graduationYear ?? '');
  const [location, setLocation] = useState(currentUser?.location ?? '');
  const [bio, setBio] = useState(currentUser?.bio ?? '');
  const [careerObjective, setCareerObjective] = useState(currentUser?.careerObjective ?? '');
  const [careerGoal, setCareerGoal] = useState<CareerGoal>(
    currentUser?.careerGoal ?? 'Full Stack Developer'
  );
  const [dailyMinutes, setDailyMinutes] = useState(currentUser?.dailyMinutes ?? 60);
  const [preferredTechnologies, setPreferredTechnologies] = useState<string[]>(
    currentUser?.preferredTechnologies ?? []
  );
  const [githubUrl, setGithubUrl] = useState(currentUser?.githubUrl ?? '');
  const [linkedinUrl, setLinkedinUrl] = useState(currentUser?.linkedinUrl ?? '');

  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);

  if (!currentUser) return null;

  const toggleTech = (tech: string) => {
    setPreferredTechnologies((prev) =>
      prev.includes(tech) ? prev.filter((t) => t !== tech) : [...prev, tech]
    );
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      toast.error('Full name cannot be empty.');
      return;
    }
    updateProfile({
      fullName: fullName.trim(),
      college: college.trim(),
      graduationYear: graduationYear.trim(),
      location: location.trim(),
      bio: bio.trim(),
      careerObjective: careerObjective.trim(),
      careerGoal,
      role: `Aspiring ${careerGoal}`,
      dailyMinutes: Math.max(15, Math.min(240, Number(dailyMinutes) || 45)),
      preferredTechnologies,
      githubUrl: githubUrl.trim(),
      linkedinUrl: linkedinUrl.trim(),
    });
  };

  return (
    <PageTransition>
      <div className="space-y-6 max-w-4xl">
        <PageHeader
          eyebrow="Settings"
          title="Profile, Preferences & Privacy"
          description="Customize your career target, preferred stack, theme, notifications, and local demo workspace."
        />

        {/* Profile Form */}
        <form onSubmit={handleSaveProfile} className="ss-card rounded-2xl p-6 sm:p-7 space-y-5">
          <div className="flex items-center gap-4 pb-5 border-b border-ss-border">
            <UserAvatar src={currentUser.avatarUrl} name={currentUser.fullName} size="lg" />
            <div>
              <h2 className="text-base font-semibold text-ss-text">{currentUser.fullName}</h2>
              <p className="text-xs text-ss-muted font-mono">
                {currentUser.email} · @{currentUser.username}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-ss-text mb-1.5">Full name</label>
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-ss-bg-secondary border border-ss-border text-sm text-ss-text focus:border-ss-purple focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ss-text mb-1.5">Target career goal</label>
              <select
                value={careerGoal}
                onChange={(e) => setCareerGoal(e.target.value as CareerGoal)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-ss-bg-secondary border border-ss-border text-sm text-ss-text focus:border-ss-purple focus:outline-none"
              >
                {CAREER_GOALS.map((g) => (
                  <option key={g.id} value={g.id}>{g.id}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-ss-text mb-1.5">College / University</label>
              <input
                value={college}
                onChange={(e) => setCollege(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-ss-bg-secondary border border-ss-border text-sm text-ss-text focus:border-ss-purple focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-ss-text mb-1.5">Graduation year</label>
                <input
                  value={graduationYear}
                  onChange={(e) => setGraduationYear(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-ss-bg-secondary border border-ss-border text-sm text-ss-text"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ss-text mb-1.5">Daily minutes</label>
                <input
                  type="number"
                  min={15}
                  max={240}
                  value={dailyMinutes}
                  onChange={(e) => setDailyMinutes(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl bg-ss-bg-secondary border border-ss-border text-sm text-ss-text"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-ss-text mb-1.5">Location</label>
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-ss-bg-secondary border border-ss-border text-sm text-ss-text"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ss-text mb-1.5">GitHub URL</label>
              <input
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-ss-bg-secondary border border-ss-border text-sm text-ss-text"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-ss-text mb-1.5">LinkedIn URL</label>
              <input
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                placeholder="https://linkedin.com/in/..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-ss-bg-secondary border border-ss-border text-sm text-ss-text"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-ss-text mb-1.5">Career objective</label>
              <textarea
                rows={2}
                value={careerObjective}
                onChange={(e) => setCareerObjective(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-ss-bg-secondary border border-ss-border text-sm text-ss-text resize-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-ss-text mb-1.5">Bio</label>
              <textarea
                rows={2}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-ss-bg-secondary border border-ss-border text-sm text-ss-text resize-none"
              />
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-ss-text mb-2">Preferred technologies</p>
            <div className="flex flex-wrap gap-2">
              {TECHNOLOGY_OPTIONS.map((tech) => {
                const active = preferredTechnologies.includes(tech);
                return (
                  <button
                    key={tech}
                    type="button"
                    onClick={() => toggleTech(tech)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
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

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-ss-purple hover:bg-violet-500 text-white text-sm font-semibold cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Save Profile
            </button>
          </div>
        </form>

        {/* Appearance & Notifications */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="ss-card rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-ss-text">Appearance & Privacy</h2>
            <div className="flex items-center gap-2 p-1 rounded-xl bg-ss-bg-secondary border border-ss-border">
              <button
                type="button"
                onClick={() => updateSettings({ theme: 'dark' })}
                className={`flex-1 inline-flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  currentSettings.theme === 'dark'
                    ? 'bg-ss-elevated text-ss-text'
                    : 'text-ss-muted hover:text-ss-text'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                Dark
              </button>
              <button
                type="button"
                onClick={() => updateSettings({ theme: 'light' })}
                className={`flex-1 inline-flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  currentSettings.theme === 'light'
                    ? 'bg-ss-elevated text-ss-text'
                    : 'text-ss-muted hover:text-ss-text'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                Light
              </button>
            </div>

            <label className="flex items-center justify-between gap-3 text-xs text-ss-text pt-2 cursor-pointer">
              <span>Allow public Career Passport (/p/{currentUser.username})</span>
              <input
                type="checkbox"
                checked={currentSettings.privacy.isPublic}
                onChange={() =>
                  updateSettings({
                    privacy: {
                      ...currentSettings.privacy,
                      isPublic: !currentSettings.privacy.isPublic,
                    },
                  })
                }
                className="accent-violet-500 w-4 h-4 rounded cursor-pointer"
              />
            </label>
          </div>

          <div className="ss-card rounded-2xl p-6 space-y-3">
            <h2 className="text-base font-semibold text-ss-text">Notification Preferences</h2>
            {(
              [
                { key: 'roadmapReminders', label: 'Daily roadmap task reminders' },
                { key: 'assessmentUpdates', label: 'Skill score update alerts' },
                { key: 'achievementAlerts', label: 'Achievement unlock banners' },
                { key: 'weeklyDigest', label: 'Weekly summary preferences' },
              ] as const
            ).map((pref) => (
              <label
                key={pref.key}
                className="flex items-center justify-between gap-3 text-xs text-ss-text cursor-pointer"
              >
                <span>{pref.label}</span>
                <input
                  type="checkbox"
                  checked={currentSettings.notifications[pref.key]}
                  onChange={() =>
                    updateSettings({
                      notifications: {
                        ...currentSettings.notifications,
                        [pref.key]: !currentSettings.notifications[pref.key],
                      },
                    })
                  }
                  className="accent-violet-500 w-4 h-4 rounded cursor-pointer"
                />
              </label>
            ))}
          </div>
        </div>

        {/* Account & Demo Data Actions */}
        <div className="ss-card rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-ss-text">Workspace & Session</h2>
            <p className="text-xs text-ss-muted mt-0.5">
              All SkillSphere data is stored locally in your browser. Resetting restores the original sample workspace.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-amber-500/40 text-amber-500 text-xs font-semibold hover:bg-amber-500/10 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Demo Data
            </button>
            <button
              type="button"
              onClick={() => setConfirmLogout(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={() => {
          resetDemoData();
          navigate('/');
        }}
        title="Clear and reset local demo data?"
        description="This deletes custom local accounts, projects, assessments, and roadmap edits in this browser, restoring the initial SkillSphere sample data."
        confirmLabel="Reset Data"
        destructive
      />

      <ConfirmDialog
        open={confirmLogout}
        onClose={() => setConfirmLogout(false)}
        onConfirm={() => {
          logout();
          navigate('/');
        }}
        title="Sign out of SkillSphere?"
        description="Your local progress remains saved in this browser and will be ready when you sign back in."
        confirmLabel="Sign Out"
      />
    </PageTransition>
  );
}
