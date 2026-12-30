import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Circle,
  Pencil,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { ConfirmDialog, Modal } from '../components/ConfirmDialog';
import { PageTransition } from '../components/PageTransition';
import { EmptyState, PageHeader } from '../components/UI';
import { useApp } from '../context/AppContext';
import { SKILL_CATEGORIES } from '../data/skills';
import { Difficulty, RoadmapTask, SkillCategory, TaskPriority } from '../types';

export default function RoadmapPage() {
  const {
    currentUser,
    userRoadmapTasks,
    toggleRoadmapTask,
    addRoadmapTask,
    updateRoadmapTask,
    deleteRoadmapTask,
    regenerateRoadmap,
  } = useApp();

  const [weekFilter, setWeekFilter] = useState<'all' | number>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [celebrationMsg, setCelebrationMsg] = useState<string | null>(null);
  const [detailTask, setDetailTask] = useState<RoadmapTask | null>(null);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<RoadmapTask | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<RoadmapTask | null>(null);
  const [confirmRegen, setConfirmRegen] = useState(false);

  // Form fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<SkillCategory>('JavaScript');
  const [suggestedActivity, setSuggestedActivity] = useState('');
  const [week, setWeek] = useState(1);
  const [day, setDay] = useState('Day 1');
  const [estimatedMinutes, setEstimatedMinutes] = useState(45);
  const [priority, setPriority] = useState<TaskPriority>('Medium');
  const [difficulty, setDifficulty] = useState<Difficulty>('Medium');

  const weeks = useMemo(() => {
    const uniq = Array.from(new Set(userRoadmapTasks.map((t) => t.week))).sort((a, b) => a - b);
    return uniq.length ? uniq : [1, 2];
  }, [userRoadmapTasks]);

  const filteredTasks = useMemo(() => {
    return userRoadmapTasks
      .filter((t) => (weekFilter === 'all' ? true : t.week === weekFilter))
      .filter((t) => (statusFilter === 'all' ? true : t.status === statusFilter))
      .sort((a, b) => a.week - b.week || a.day.localeCompare(b.day));
  }, [userRoadmapTasks, weekFilter, statusFilter]);

  const completedCount = userRoadmapTasks.filter((t) => t.status === 'completed').length;
  const totalPct =
    userRoadmapTasks.length > 0
      ? Math.round((completedCount / userRoadmapTasks.length) * 100)
      : 0;

  const openAddModal = () => {
    setEditingTask(null);
    setTitle('');
    setDescription('');
    setCategory('JavaScript');
    setSuggestedActivity('');
    setWeek(1);
    setDay('Day 1');
    setEstimatedMinutes(45);
    setPriority('Medium');
    setDifficulty('Medium');
    setTaskModalOpen(true);
  };

  const openEditModal = (task: RoadmapTask) => {
    setEditingTask(task);
    setTitle(task.title);
    setDescription(task.description);
    setCategory(task.category);
    setSuggestedActivity(task.suggestedActivity);
    setWeek(task.week);
    setDay(task.day);
    setEstimatedMinutes(task.estimatedMinutes);
    setPriority(task.priority);
    setDifficulty(task.difficulty);
    setTaskModalOpen(true);
  };

  const handleSaveTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (editingTask) {
      updateRoadmapTask(editingTask.id, {
        title: title.trim(),
        description: description.trim() || title.trim(),
        category,
        suggestedActivity: suggestedActivity.trim() || description.trim() || title.trim(),
        week,
        day,
        estimatedMinutes: Math.max(10, Number(estimatedMinutes) || 30),
        priority,
        difficulty,
      });
    } else {
      addRoadmapTask({
        title: title.trim(),
        description: description.trim() || title.trim(),
        category,
        suggestedActivity: suggestedActivity.trim() || description.trim() || title.trim(),
        week,
        day,
        estimatedMinutes: Math.max(10, Number(estimatedMinutes) || 30),
        priority,
        difficulty,
      });
    }
    setTaskModalOpen(false);
  };

  const handleToggle = (task: RoadmapTask) => {
    const res = toggleRoadmapTask(task.id);
    if (res.milestoneReached) {
      setCelebrationMsg(`Milestone achieved — you finished every task in Week ${task.week}!`);
      window.setTimeout(() => setCelebrationMsg(null), 4500);
    }
  };

  return (
    <PageTransition>
      <div className="space-y-6">
        <PageHeader
          eyebrow="My Roadmap"
          title="Personalized Weekly Learning Plan"
          description={`Tailored to your ${currentUser?.careerGoal} goal, current gaps, and ${currentUser?.dailyMinutes ?? 45} min/day pace.`}
          actions={
            <>
              <button
                type="button"
                onClick={() => setConfirmRegen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-ss-border text-sm font-medium text-ss-text hover:bg-ss-elevated cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                Regenerate
              </button>
              <button
                type="button"
                onClick={openAddModal}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-ss-purple hover:bg-violet-500 text-white text-sm font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add Task
              </button>
            </>
          }
        />

        {/* Milestone Celebration Banner */}
        <AnimatePresence>
          {celebrationMsg && (
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              className="p-4 rounded-2xl bg-gradient-to-r from-violet-600/20 via-emerald-500/15 to-cyan-500/20 border border-emerald-500/35 flex items-center gap-3"
            >
              <Sparkles className="w-5 h-5 text-emerald-400 shrink-0" />
              <p className="text-sm font-semibold text-ss-text">{celebrationMsg}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Progress Overview */}
        <div className="ss-card rounded-2xl p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
            <div>
              <p className="text-sm font-semibold text-ss-text">Overall Roadmap Progress</p>
              <p className="text-xs text-ss-muted font-mono tabular-nums">
                {completedCount} of {userRoadmapTasks.length} tasks completed
              </p>
            </div>
            <span className="text-2xl font-bold font-mono text-ss-text tabular-nums">{totalPct}%</span>
          </div>
          <div className="h-2.5 rounded-full bg-ss-elevated overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${totalPct}%` }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
            />
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 rounded-xl bg-ss-bg-secondary border border-ss-border">
              <button
                type="button"
                onClick={() => setWeekFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                  weekFilter === 'all' ? 'bg-ss-elevated text-ss-text' : 'text-ss-muted hover:text-ss-text'
                }`}
              >
                All Weeks
              </button>
              {weeks.map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setWeekFilter(w)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                    weekFilter === w ? 'bg-ss-elevated text-ss-text' : 'text-ss-muted hover:text-ss-text'
                  }`}
                >
                  Week {w}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 p-1 rounded-xl bg-ss-bg-secondary border border-ss-border">
              {(['all', 'pending', 'completed'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatusFilter(s)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize cursor-pointer transition-colors ${
                    statusFilter === s ? 'bg-ss-elevated text-ss-text' : 'text-ss-muted hover:text-ss-text'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Timeline List */}
        {filteredTasks.length === 0 ? (
          <EmptyState
            icon={CheckCircle2}
            title="No matching roadmap tasks"
            description="Adjust your filters, add a custom study task, or regenerate a fresh roadmap based on your latest skill gaps."
            action={
              <button
                type="button"
                onClick={openAddModal}
                className="px-4 py-2 rounded-xl bg-ss-purple text-white text-sm font-semibold cursor-pointer"
              >
                Add Custom Task
              </button>
            }
          />
        ) : (
          <div className="relative pl-6 sm:pl-8 space-y-3.5 before:content-[''] before:absolute before:left-[9px] sm:before:left-[11px] before:top-3 before:bottom-3 before:w-px before:bg-ss-border">
            {filteredTasks.map((task, idx) => {
              const done = task.status === 'completed';
              return (
                <motion.div
                  key={task.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: Math.min(idx * 0.03, 0.25) }}
                  className="relative"
                >
                  <button
                    type="button"
                    onClick={() => handleToggle(task)}
                    aria-label={done ? `Undo ${task.title}` : `Complete ${task.title}`}
                    className={`absolute -left-6 sm:-left-8 top-5 w-5 h-5 rounded-full bg-ss-bg flex items-center justify-center cursor-pointer transition-colors ${
                      done ? 'text-emerald-400' : 'text-ss-muted hover:text-violet-400'
                    }`}
                  >
                    {done ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                  </button>

                  <div
                    className={`ss-card rounded-2xl p-5 transition-colors ${
                      done ? 'opacity-75' : 'hover:border-violet-500/35'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-ss-muted mb-1">
                          <span className="font-mono font-semibold text-violet-500">
                            Week {task.week} · {task.day}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{task.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono">{task.estimatedMinutes} min</span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              task.priority === 'High'
                                ? 'text-rose-500 font-medium'
                                : task.priority === 'Medium'
                                  ? 'text-amber-500 font-medium'
                                  : 'text-ss-muted'
                            }
                          >
                            {task.priority} priority
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => setDetailTask(task)}
                          className={`text-left text-base font-semibold hover:text-violet-400 transition-colors cursor-pointer ${
                            done ? 'line-through text-ss-muted' : 'text-ss-text'
                          }`}
                        >
                          {task.title}
                        </button>
                        <p className="mt-1 text-xs text-ss-muted line-clamp-2 leading-relaxed">
                          {task.suggestedActivity}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggle(task)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            done
                              ? 'border border-ss-border text-ss-muted hover:text-ss-text'
                              : 'bg-violet-500/15 text-violet-600 dark:text-violet-300 hover:bg-violet-500/25'
                          }`}
                        >
                          {done ? 'Undo' : 'Complete'}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(task)}
                          aria-label="Edit task"
                          className="p-2 rounded-lg text-ss-muted hover:text-ss-text hover:bg-ss-elevated cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(task)}
                          aria-label="Delete task"
                          className="p-2 rounded-lg text-ss-muted hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Task Details Modal */}
      <Modal
        open={Boolean(detailTask)}
        onClose={() => setDetailTask(null)}
        title={detailTask?.title ?? ''}
        subtitle={
          detailTask ? `Week ${detailTask.week} · ${detailTask.day} · ${detailTask.category}` : ''
        }
      >
        {detailTask && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-3 text-xs text-ss-muted font-mono">
              <span>Duration: {detailTask.estimatedMinutes} min</span>
              <span>·</span>
              <span>Priority: {detailTask.priority}</span>
              <span>·</span>
              <span>Difficulty: {detailTask.difficulty}</span>
            </div>
            <div>
              <h4 className="text-xs font-semibold text-ss-text mb-1">Why this matters</h4>
              <p className="text-sm text-ss-muted leading-relaxed">{detailTask.description}</p>
            </div>
            <div className="p-4 rounded-xl bg-ss-bg-secondary border border-ss-border">
              <h4 className="text-xs font-semibold text-cyan-500 mb-1">Suggested learning activity</h4>
              <p className="text-sm text-ss-text leading-relaxed">{detailTask.suggestedActivity}</p>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  handleToggle(detailTask);
                  setDetailTask(null);
                }}
                className="px-4 py-2 rounded-xl bg-ss-purple text-white text-sm font-semibold cursor-pointer"
              >
                {detailTask.status === 'completed' ? 'Mark Pending' : 'Mark Complete'}
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Add / Edit Task Modal */}
      <Modal
        open={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        title={editingTask ? 'Edit Roadmap Task' : 'Add Custom Roadmap Task'}
      >
        <form onSubmit={handleSaveTask} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-ss-text mb-1">Task title</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Practice dynamic programming grid problems"
              className="w-full px-3.5 py-2.5 rounded-xl bg-ss-bg-secondary border border-ss-border text-sm text-ss-text focus:border-ss-purple focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-ss-text mb-1">Skill category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as SkillCategory)}
                className="w-full px-3 py-2.5 rounded-xl bg-ss-bg-secondary border border-ss-border text-sm text-ss-text focus:border-ss-purple focus:outline-none"
              >
                {SKILL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-ss-text mb-1">Estimated minutes</label>
              <input
                type="number"
                min={10}
                max={240}
                value={estimatedMinutes}
                onChange={(e) => setEstimatedMinutes(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-ss-bg-secondary border border-ss-border text-sm text-ss-text focus:border-ss-purple focus:outline-none"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-ss-text mb-1">Week</label>
              <input
                type="number"
                min={1}
                max={12}
                value={week}
                onChange={(e) => setWeek(Math.max(1, Number(e.target.value)))}
                className="w-full px-3 py-2 rounded-xl bg-ss-bg-secondary border border-ss-border text-sm text-ss-text"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ss-text mb-1">Day</label>
              <input
                value={day}
                onChange={(e) => setDay(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-ss-bg-secondary border border-ss-border text-sm text-ss-text"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ss-text mb-1">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full px-2.5 py-2 rounded-xl bg-ss-bg-secondary border border-ss-border text-sm text-ss-text"
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-ss-text mb-1">Difficulty</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                className="w-full px-2.5 py-2 rounded-xl bg-ss-bg-secondary border border-ss-border text-sm text-ss-text"
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-ss-text mb-1">Suggested activity</label>
            <textarea
              rows={2}
              value={suggestedActivity}
              onChange={(e) => setSuggestedActivity(e.target.value)}
              placeholder="Specific hands-on exercise or resource plan"
              className="w-full px-3.5 py-2.5 rounded-xl bg-ss-bg-secondary border border-ss-border text-sm text-ss-text resize-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ss-text mb-1">Notes</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Why this helps close your target gap"
              className="w-full px-3.5 py-2.5 rounded-xl bg-ss-bg-secondary border border-ss-border text-sm text-ss-text resize-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setTaskModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-ss-border text-sm text-ss-text cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-ss-purple hover:bg-violet-500 text-white text-sm font-semibold cursor-pointer"
            >
              {editingTask ? 'Save Changes' : 'Add Task'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteRoadmapTask(deleteTarget.id)}
        title="Delete roadmap task?"
        description={`Remove "${deleteTarget?.title}" from your learning roadmap?`}
        confirmLabel="Delete"
        destructive
      />

      <ConfirmDialog
        open={confirmRegen}
        onClose={() => setConfirmRegen(false)}
        onConfirm={regenerateRoadmap}
        title="Regenerate roadmap?"
        description="This refreshes auto-generated tasks using your latest Career DNA skill gaps. Custom tasks you created will be preserved."
        confirmLabel="Regenerate"
      />
    </PageTransition>
  );
}
