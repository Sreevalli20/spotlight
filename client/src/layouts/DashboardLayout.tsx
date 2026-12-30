import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  Bell,
  Compass,
  FileText,
  FolderKanban,
  Globe2,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Radar,
  Search,
  Settings,
  Sun,
  Swords,
  Target,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { SkillSphereLogo } from '../components/Logo';
import { formatRelativeTime } from '../components/PageTransition';
import { UserAvatar } from '../components/UI';
import { useApp } from '../context/AppContext';
import { SKILL_CATEGORIES } from '../data/skills';

const mainNavItems = [
  { to: '/app', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/app/career-dna', label: 'Career DNA', icon: Radar },
  { to: '/app/gap-analyzer', label: 'Gap Analyzer', icon: Target },
  { to: '/app/roadmap', label: 'My Roadmap', icon: Compass },
  { to: '/app/projects', label: 'Project Vault', icon: FolderKanban },
  { to: '/app/arena', label: 'Placement Arena', icon: Swords },
  { to: '/app/resume', label: 'Resume Builder', icon: FileText },
  { to: '/app/passport', label: 'Career Passport', icon: Globe2 },
];

const bottomNavItems = [
  { to: '/app/achievements', label: 'Achievements', icon: Award },
  { to: '/app/settings', label: 'Settings', icon: Settings },
];

export default function DashboardLayout() {
  const {
    currentUser,
    currentSettings,
    toggleTheme,
    logout,
    notifications,
    unreadNotificationsCount,
    markAllNotificationsRead,
    markNotificationRead,
    userProjects,
    userRoadmapTasks,
  } = useApp();

  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSidebarOpen(false);
    setNotifOpen(false);
    setProfileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileMenuOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const pages = [...mainNavItems, ...bottomNavItems]
      .filter((item) => !q || item.label.toLowerCase().includes(q))
      .map((item) => ({ type: 'Page', title: item.label, subtitle: item.to, to: item.to }));

    if (!q) return pages.slice(0, 6);

    const skills = SKILL_CATEGORIES.filter((s) => s.toLowerCase().includes(q)).map((s) => ({
      type: 'Skill',
      title: s,
      subtitle: 'Inspect gap and recommendations',
      to: '/app/gap-analyzer',
    }));

    const projects = userProjects
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.technologies.some((t) => t.toLowerCase().includes(q))
      )
      .slice(0, 3)
      .map((p) => ({
        type: 'Project',
        title: p.name,
        subtitle: `${p.category} · ${p.status}`,
        to: '/app/projects',
      }));

    const tasks = userRoadmapTasks
      .filter((t) => t.title.toLowerCase().includes(q) || t.category.toLowerCase().includes(q))
      .slice(0, 3)
      .map((t) => ({
        type: 'Roadmap',
        title: t.title,
        subtitle: `Week ${t.week} · ${t.day}`,
        to: '/app/roadmap',
      }));

    return [...pages, ...skills, ...projects, ...tasks].slice(0, 8);
  }, [searchQuery, userProjects, userRoadmapTasks]);

  const greeting = useMemo(() => {
    const hr = new Date().getHours();
    if (hr < 12) return 'Good morning';
    if (hr < 17) return 'Good afternoon';
    return 'Good evening';
  }, []);

  const firstName = currentUser?.fullName?.split(' ')[0] || 'Developer';

  const handleSignOut = () => {
    logout();
    navigate('/');
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="h-16 px-5 flex items-center justify-between border-b border-ss-border shrink-0">
        <Link to="/app" className="shrink-0">
          <SkillSphereLogo size="sm" />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close navigation"
          className="lg:hidden p-1.5 rounded-lg text-ss-muted hover:text-ss-text"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Primary navigation">
        {mainNavItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-violet-500/14 text-violet-700 dark:text-violet-300'
                    : 'text-ss-muted hover:text-ss-text hover:bg-ss-elevated/70'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="px-3 py-3 border-t border-ss-border space-y-1">
        {bottomNavItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-violet-500/14 text-violet-700 dark:text-violet-300'
                    : 'text-ss-muted hover:text-ss-text hover:bg-ss-elevated/70'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}

        <div className="mt-2 pt-3 border-t border-ss-border px-2 flex items-center gap-3">
          <UserAvatar src={currentUser?.avatarUrl} name={currentUser?.fullName || 'User'} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-ss-text truncate">{currentUser?.fullName}</p>
            <p className="text-[11px] text-ss-muted truncate">{currentUser?.careerGoal}</p>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            aria-label="Sign out"
            title="Sign out"
            className="p-1.5 rounded-lg text-ss-muted hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-ss-bg text-ss-text flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 bg-ss-bg-secondary border-r border-ss-border sticky top-0 h-screen no-print">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: -272 }}
              animate={{ x: 0 }}
              exit={{ x: -272 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-68 max-w-[82vw] bg-ss-bg-secondary border-r border-ss-border h-full"
            >
              {renderSidebarContent()}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-30 h-16 glass-surface border-x-0 border-t-0 px-4 sm:px-7 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-2 rounded-lg text-ss-muted hover:text-ss-text hover:bg-ss-elevated cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0 hidden sm:block">
              <p className="text-sm font-semibold text-ss-text truncate">
                {greeting}, {firstName}
              </p>
              <p className="text-[11px] text-ss-muted truncate">
                {currentUser?.careerGoal}
                {currentUser?.isDemo ? ' · Sample demo workspace' : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Search button */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-ss-bg-secondary border border-ss-border text-xs text-ss-muted hover:text-ss-text hover:border-ss-muted/40 transition-colors cursor-pointer"
              aria-label="Search workspace"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden md:inline whitespace-nowrap">Search…</span>
              <kbd className="hidden md:inline font-mono text-[10px] text-ss-muted/80 ml-1">⌘K</kbd>
            </button>

            {/* Theme toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={currentSettings.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2 rounded-xl border border-ss-border bg-ss-bg-secondary text-ss-muted hover:text-ss-text transition-colors cursor-pointer"
            >
              {currentSettings.theme === 'dark' ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            {/* Notifications popover */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label="Notifications"
                className="relative p-2 rounded-xl border border-ss-border bg-ss-bg-secondary text-ss-muted hover:text-ss-text transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadNotificationsCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-ss-purple text-white text-[10px] font-bold flex items-center justify-center font-mono">
                    {unreadNotificationsCount}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.98 }}
                    transition={{ duration: 0.16 }}
                    className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-2xl ss-card shadow-2xl overflow-hidden"
                  >
                    <div className="px-4 py-3 border-b border-ss-border flex items-center justify-between">
                      <span className="text-xs font-semibold text-ss-text">Notifications</span>
                      {unreadNotificationsCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllNotificationsRead}
                          className="text-[11px] text-violet-500 hover:underline cursor-pointer"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-ss-border">
                      {notifications.length === 0 ? (
                        <p className="p-4 text-xs text-ss-muted text-center">No notifications yet.</p>
                      ) : (
                        notifications.slice(0, 6).map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => {
                              markNotificationRead(n.id);
                              setNotifOpen(false);
                              if (n.link) navigate(n.link);
                            }}
                            className={`w-full text-left px-4 py-3 hover:bg-ss-elevated/60 transition-colors cursor-pointer ${
                              !n.read ? 'bg-violet-500/5' : ''
                            }`}
                          >
                            <p className="text-xs font-semibold text-ss-text">{n.title}</p>
                            <p className="text-[11px] text-ss-muted mt-0.5 leading-snug">{n.message}</p>
                            <p className="text-[10px] text-ss-muted/80 mt-1 font-mono">
                              {formatRelativeTime(n.timestamp)}
                            </p>
                          </button>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Profile dropdown */}
            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((o) => !o)}
                aria-label="Account menu"
                className="flex items-center gap-2 rounded-full cursor-pointer"
              >
                <UserAvatar src={currentUser?.avatarUrl} name={currentUser?.fullName || 'User'} size="sm" />
              </button>

              <AnimatePresence>
                {profileMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.98 }}
                    transition={{ duration: 0.16 }}
                    className="absolute right-0 mt-2 w-56 rounded-2xl ss-card shadow-2xl p-2"
                  >
                    <div className="px-3 py-2 border-b border-ss-border mb-1">
                      <p className="text-xs font-semibold text-ss-text truncate">{currentUser?.fullName}</p>
                      <p className="text-[11px] text-ss-muted truncate">{currentUser?.email}</p>
                    </div>
                    <Link
                      to="/app/passport"
                      className="block px-3 py-2 rounded-lg text-xs font-medium text-ss-text hover:bg-ss-elevated"
                    >
                      Career Passport
                    </Link>
                    <Link
                      to="/app/achievements"
                      className="block px-3 py-2 rounded-lg text-xs font-medium text-ss-text hover:bg-ss-elevated"
                    >
                      Achievements
                    </Link>
                    <Link
                      to="/app/settings"
                      className="block px-3 py-2 rounded-lg text-xs font-medium text-ss-text hover:bg-ss-elevated"
                    >
                      Settings
                    </Link>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                    >
                      Sign out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-7 py-6 sm:py-8">
          <Outlet />
        </main>
      </div>

      {/* Global Search Modal */}
      <AnimatePresence>
        {searchOpen && (
          <div className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSearchOpen(false)}
              className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: -6 }}
              transition={{ duration: 0.16 }}
              className="relative z-10 w-full max-w-lg rounded-2xl ss-card shadow-2xl overflow-hidden"
            >
              <div className="flex items-center gap-3 px-4 py-3.5 border-b border-ss-border">
                <Search className="w-4 h-4 text-ss-muted shrink-0" />
                <input
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Jump to pages, skills, projects, or roadmap tasks…"
                  className="flex-1 bg-transparent text-sm text-ss-text placeholder:text-ss-muted focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="text-xs font-mono text-ss-muted hover:text-ss-text cursor-pointer"
                >
                  ESC
                </button>
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-ss-border">
                {searchResults.length === 0 ? (
                  <p className="p-6 text-center text-sm text-ss-muted">No matching items found.</p>
                ) : (
                  searchResults.map((res, idx) => (
                    <button
                      key={`${res.type}-${res.title}-${idx}`}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        setSearchQuery('');
                        navigate(res.to);
                      }}
                      className="w-full text-left px-4 py-3 flex items-center justify-between hover:bg-ss-elevated/70 transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-ss-text truncate">{res.title}</p>
                        <p className="text-xs text-ss-muted truncate">{res.subtitle}</p>
                      </div>
                      <span className="text-[11px] font-mono text-ss-muted shrink-0 ml-3">
                        {res.type}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
