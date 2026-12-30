import {
  CheckCircle2,
  Circle,
  ExternalLink,
  FolderKanban,
  Github,
  ImagePlus,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { ConfirmDialog, Modal } from '../components/ConfirmDialog';
import { PageTransition } from '../components/PageTransition';
import { EmptyState, PageHeader, ProjectThumbnail } from '../components/UI';
import { useApp } from '../context/AppContext';
import { calculateProjectCompleteness } from '../services/calculations';
import { ProjectItem, ProjectStatus } from '../types';

const PRESET_IMAGES = [
  { label: 'Dev Workspace', url: `${import.meta.env.BASE_URL}src/assets/images/project_devflow_1798651163209.jpg` },
  { label: 'Analytics View', url: `${import.meta.env.BASE_URL}src/assets/images/project_finpulse_1798651163891.jpg` },
  { label: 'Library Grid', url: `${import.meta.env.BASE_URL}src/assets/images/project_campus_hub_1798651164886.jpg` },
  { label: 'Graph Node UI', url: `${import.meta.env.BASE_URL}src/assets/images/project_code_atlas_1798651163971.jpg` },
];

export default function ProjectVaultPage() {
  const { userProjects, addProject, updateProject, deleteProject } = useApp();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ProjectStatus>('All');
  const [detailProject, setDetailProject] = useState<ProjectItem | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ProjectItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProjectItem | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Web Application');
  const [techInput, setTechInput] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [status, setStatus] = useState<ProjectStatus>('In Progress');
  const [imageUrl, setImageUrl] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return userProjects
      .filter((p) => (statusFilter === 'All' ? true : p.status === statusFilter))
      .filter(
        (p) =>
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.technologies.some((t) => t.toLowerCase().includes(q))
      );
  }, [userProjects, search, statusFilter]);

  const openAdd = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setCategory('Web Application');
    setTechInput('React, TypeScript, Tailwind CSS');
    setGithubUrl('');
    setLiveUrl('');
    setStatus('In Progress');
    setImageUrl('');
    setFormOpen(true);
  };

  const openEdit = (p: ProjectItem) => {
    setEditing(p);
    setName(p.name);
    setDescription(p.description);
    setCategory(p.category);
    setTechInput(p.technologies.join(', '));
    setGithubUrl(p.githubUrl);
    setLiveUrl(p.liveUrl);
    setStatus(p.status);
    setImageUrl(p.imageUrl);
    setFormOpen(true);
  };

  const handleLocalImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const technologies = techInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (editing) {
      updateProject(editing.id, {
        name: name.trim(),
        description: description.trim(),
        category: category.trim() || 'Web Application',
        technologies,
        githubUrl: githubUrl.trim(),
        liveUrl: liveUrl.trim(),
        status,
        imageUrl,
      });
    } else {
      addProject({
        name: name.trim(),
        description: description.trim(),
        category: category.trim() || 'Web Application',
        technologies,
        githubUrl: githubUrl.trim(),
        liveUrl: liveUrl.trim(),
        status,
        imageUrl,
      });
    }
    setFormOpen(false);
  };

  const avgCompleteness = useMemo(() => {
    if (!userProjects.length) return 0;
    const sum = userProjects.reduce((acc, p) => acc + calculateProjectCompleteness(p).score, 0);
    return Math.round(sum / userProjects.length);
  }, [userProjects]);

  return (
    <PageTransition>
      <div className="space-y-6">
        <PageHeader
          eyebrow="Project Vault"
          title="Build & Organize Your Portfolio"
          description="Track projects with self-reported completeness checklists. SkillSphere does not claim external verification of links or repositories."
          actions={
            <button
              type="button"
              onClick={openAdd}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-ss-purple hover:bg-violet-500 text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Add Project
            </button>
          }
        />

        {/* Summary & Controls */}
        <div className="ss-card rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-6 text-xs">
            <div>
              <span className="text-ss-muted">Total projects</span>
              <p className="text-lg font-bold text-ss-text font-mono tabular-nums">{userProjects.length}</p>
            </div>
            <div>
              <span className="text-ss-muted">Completed</span>
              <p className="text-lg font-bold text-emerald-500 font-mono tabular-nums">
                {userProjects.filter((p) => p.status === 'Completed').length}
              </p>
            </div>
            <div>
              <span className="text-ss-muted">Avg completeness</span>
              <p className="text-lg font-bold text-violet-500 font-mono tabular-nums">{avgCompleteness}%</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-ss-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search projects or stack…"
                className="w-full sm:w-56 pl-9 pr-3 py-2 rounded-xl bg-ss-bg-secondary border border-ss-border text-xs text-ss-text focus:border-ss-purple focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1 p-1 rounded-xl bg-ss-bg-secondary border border-ss-border">
              {(['All', 'Completed', 'In Progress', 'Planned'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer whitespace-nowrap transition-colors ${
                    statusFilter === st ? 'bg-ss-elevated text-ss-text' : 'text-ss-muted hover:text-ss-text'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Project Cards Grid */}
        {filtered.length === 0 ? (
          <EmptyState
            icon={FolderKanban}
            title="No projects match your view"
            description="Add your first project with description, tech stack, repository link, and screenshot to build a stronger Career Passport."
            action={
              <button
                type="button"
                onClick={openAdd}
                className="px-4 py-2 rounded-xl bg-ss-purple text-white text-sm font-semibold cursor-pointer"
              >
                Add Project
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filtered.map((project) => {
              const comp = calculateProjectCompleteness(project);
              return (
                <article
                  key={project.id}
                  className="group ss-card rounded-2xl overflow-hidden flex flex-col hover:border-violet-500/35 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => setDetailProject(project)}
                    className="text-left w-full cursor-pointer"
                  >
                    <ProjectThumbnail src={project.imageUrl} title={project.name} />
                  </button>

                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setDetailProject(project)}
                        className="text-left text-base font-semibold text-ss-text hover:text-violet-400 transition-colors cursor-pointer"
                      >
                        {project.name}
                      </button>
                      <span className="text-xs font-mono text-ss-muted tabular-nums shrink-0">
                        {comp.score}%
                      </span>
                    </div>

                    <p className="mt-1 text-xs text-ss-muted">
                      {project.category} · {project.status}
                      {project.isSample ? ' · Sample' : ''}
                    </p>

                    <p className="mt-2.5 text-sm text-ss-muted line-clamp-2 leading-relaxed flex-1">
                      {project.description || 'No description added yet.'}
                    </p>

                    <p className="mt-3 text-xs text-ss-text/80 truncate">
                      {project.technologies.join(' · ') || 'No technologies listed'}
                    </p>

                    {/* Completeness bar */}
                    <div className="mt-3 h-1.5 rounded-full bg-ss-elevated overflow-hidden">
                      <div
                        style={{ width: `${comp.score}%` }}
                        className={`h-full rounded-full ${
                          comp.score === 100 ? 'bg-emerald-400' : 'bg-violet-500'
                        }`}
                      />
                    </div>

                    <div className="mt-4 pt-3 border-t border-ss-border flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <select
                          aria-label={`Change status for ${project.name}`}
                          value={project.status}
                          onChange={(e) =>
                            updateProject(project.id, { status: e.target.value as ProjectStatus })
                          }
                          className="text-xs bg-ss-bg-secondary border border-ss-border rounded-lg px-2 py-1 text-ss-text cursor-pointer"
                        >
                          <option value="Planned">Planned</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </div>

                      <div className="flex items-center gap-1">
                        {project.githubUrl && (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noreferrer"
                            aria-label="Open GitHub repository"
                            className="p-1.5 rounded-lg text-ss-muted hover:text-ss-text hover:bg-ss-elevated"
                          >
                            <Github className="w-4 h-4" />
                          </a>
                        )}
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            aria-label="Open live deployment"
                            className="p-1.5 rounded-lg text-ss-muted hover:text-ss-text hover:bg-ss-elevated"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => openEdit(project)}
                          aria-label="Edit project"
                          className="p-1.5 rounded-lg text-ss-muted hover:text-ss-text hover:bg-ss-elevated cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(project)}
                          aria-label="Delete project"
                          className="p-1.5 rounded-lg text-ss-muted hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Details Modal with Transparency Checklist */}
      <Modal
        open={Boolean(detailProject)}
        onClose={() => setDetailProject(null)}
        title={detailProject?.name ?? ''}
        subtitle={detailProject ? `${detailProject.category} · ${detailProject.status}` : ''}
        maxWidth="max-w-2xl"
      >
        {detailProject && (() => {
          const comp = calculateProjectCompleteness(detailProject);
          return (
            <div className="space-y-5">
              <div className="rounded-xl overflow-hidden border border-ss-border">
                <ProjectThumbnail src={detailProject.imageUrl} title={detailProject.name} className="aspect-[16/9]" />
              </div>

              <p className="text-sm text-ss-muted leading-relaxed">{detailProject.description}</p>

              <p className="text-xs text-ss-text font-medium">
                Stack: <span className="font-normal text-ss-muted">{detailProject.technologies.join(' · ') || 'None listed'}</span>
              </p>

              <div className="p-4 rounded-xl bg-ss-bg-secondary border border-ss-border">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-ss-text">
                    Project Completeness Checklist
                  </span>
                  <span className="text-xs font-mono font-bold text-violet-500 tabular-nums">
                    {comp.score}%
                  </span>
                </div>
                <div className="space-y-2">
                  {comp.checks.map((c) => (
                    <div key={c.label} className="flex items-center gap-2.5 text-xs">
                      {c.done ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-ss-muted shrink-0" />
                      )}
                      <span className={c.done ? 'text-ss-text' : 'text-ss-muted'}>{c.label}</span>
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-[11px] text-ss-muted">
                  Checklist tracks documentation completeness only; links are not externally verified.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex items-center gap-2">
                  {detailProject.githubUrl && (
                    <a
                      href={detailProject.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-ss-border text-xs font-medium text-ss-text hover:bg-ss-elevated"
                    >
                      <Github className="w-3.5 h-3.5" />
                      GitHub
                    </a>
                  )}
                  {detailProject.liveUrl && (
                    <a
                      href={detailProject.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-ss-purple text-white text-xs font-semibold"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Live Demo
                    </a>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const p = detailProject;
                    setDetailProject(null);
                    openEdit(p);
                  }}
                  className="px-4 py-2 rounded-xl border border-ss-border text-xs font-medium text-ss-text hover:bg-ss-elevated cursor-pointer"
                >
                  Edit Project
                </button>
              </div>
            </div>
          );
        })()}
      </Modal>

      {/* Add / Edit Project Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit Project' : 'Add New Project'}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-ss-text mb-1">Project name</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., StudySync Task Board"
              className="w-full px-3.5 py-2.5 rounded-xl bg-ss-bg-secondary border border-ss-border text-sm text-ss-text focus:border-ss-purple focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ss-text mb-1">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What problem does it solve and what did you engineer?"
              className="w-full px-3.5 py-2.5 rounded-xl bg-ss-bg-secondary border border-ss-border text-sm text-ss-text resize-none focus:border-ss-purple focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-ss-text mb-1">Category</label>
              <input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Web Application"
                className="w-full px-3.5 py-2.5 rounded-xl bg-ss-bg-secondary border border-ss-border text-sm text-ss-text"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ss-text mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                className="w-full px-3 py-2.5 rounded-xl bg-ss-bg-secondary border border-ss-border text-sm text-ss-text"
              >
                <option value="Planned">Planned</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-ss-text mb-1">
              Technologies (comma-separated)
            </label>
            <input
              value={techInput}
              onChange={(e) => setTechInput(e.target.value)}
              placeholder="React, Node.js, PostgreSQL"
              className="w-full px-3.5 py-2.5 rounded-xl bg-ss-bg-secondary border border-ss-border text-sm text-ss-text"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-ss-text mb-1">GitHub URL</label>
              <input
                type="url"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-ss-bg-secondary border border-ss-border text-sm text-ss-text"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ss-text mb-1">Live deployment URL</label>
              <input
                type="url"
                value={liveUrl}
                onChange={(e) => setLiveUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-ss-bg-secondary border border-ss-border text-sm text-ss-text"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-ss-text mb-2">
              Project cover image (choose preset or upload local image)
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {PRESET_IMAGES.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setImageUrl(preset.url)}
                  className={`px-3 py-1.5 rounded-lg border text-xs cursor-pointer transition-colors ${
                    imageUrl === preset.url
                      ? 'border-ss-purple bg-violet-500/15 text-ss-text'
                      : 'border-ss-border text-ss-muted hover:text-ss-text'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-ss-border text-xs text-ss-text hover:bg-ss-elevated cursor-pointer">
                <ImagePlus className="w-3.5 h-3.5" />
                Upload
                <input type="file" accept="image/*" onChange={handleLocalImage} className="hidden" />
              </label>
            </div>
            {imageUrl && (
              <div className="h-28 rounded-xl overflow-hidden border border-ss-border">
                <ProjectThumbnail src={imageUrl} title={name || 'Preview'} className="h-full w-full" />
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 rounded-xl border border-ss-border text-sm text-ss-text cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-ss-purple hover:bg-violet-500 text-white text-sm font-semibold cursor-pointer"
            >
              {editing ? 'Save Changes' : 'Add Project'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteProject(deleteTarget.id)}
        title="Delete project?"
        description={`Remove "${deleteTarget?.name}" from your Project Vault?`}
        confirmLabel="Delete"
        destructive
      />
    </PageTransition>
  );
}
