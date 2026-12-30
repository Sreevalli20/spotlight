import { useState } from 'react';
import { FolderCode } from 'lucide-react';

export function UserAvatar({
  src,
  name,
  size = 'md',
  className = '',
}: {
  src?: string;
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('') || 'S';

  const dims =
    size === 'sm'
      ? 'w-8 h-8 text-xs'
      : size === 'lg'
        ? 'w-14 h-14 text-lg'
        : size === 'xl'
          ? 'w-20 h-20 text-2xl'
          : 'w-9 h-9 text-sm';

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${dims} rounded-full object-cover object-top border border-ss-border shrink-0 ${className}`}
      />
    );
  }

  return (
    <div
      className={`${dims} rounded-full bg-gradient-to-br from-violet-600 to-cyan-500 text-white font-semibold flex items-center justify-center shrink-0 border border-white/10 ${className}`}
      aria-label={name}
    >
      {initials}
    </div>
  );
}

export function ProjectThumbnail({
  src,
  title,
  className = 'aspect-[4/3]',
}: {
  src?: string;
  title: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      <div className={`relative overflow-hidden bg-ss-elevated ${className}`}>
        <img
          src={src}
          alt={title}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent" />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-violet-950/80 via-slate-900 to-cyan-950/70 text-slate-200 ${className}`}
    >
      <FolderCode className="w-8 h-8 text-violet-300" />
      <span className="text-xs font-medium px-4 text-center line-clamp-1">{title}</span>
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-ss-border">
      <div className="min-w-0">
        {eyebrow && (
          <p className="text-xs font-medium text-violet-600 dark:text-violet-400 mb-1.5">
            {eyebrow}
          </p>
        )}
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ss-text text-balance">
          {title}
        </h1>
        {description && (
          <p className="mt-1.5 text-sm text-ss-muted max-w-2xl leading-relaxed">{description}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2.5 shrink-0 flex-wrap">{actions}</div>}
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="ss-card rounded-2xl p-10 flex flex-col items-center justify-center text-center">
      <div className="w-12 h-12 rounded-xl bg-ss-elevated flex items-center justify-center text-ss-muted mb-4">
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="text-base font-semibold text-ss-text">{title}</h3>
      <p className="mt-1.5 text-sm text-ss-muted max-w-md leading-relaxed">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
