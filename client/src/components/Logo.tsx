interface LogoProps {
  className?: string;
  showWordmark?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function SkillSphereLogo({ className = '', showWordmark = true, size = 'md' }: LogoProps) {
  const iconSize = size === 'sm' ? 24 : size === 'lg' ? 36 : 28;
  const textSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-xl' : 'text-lg';

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="ss-brand-grad" x1="4" y1="4" x2="32" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#22D3EE" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="32" height="32" rx="9" fill="url(#ss-brand-grad)" fillOpacity="0.16" />
        <rect x="2.5" y="2.5" width="31" height="31" rx="8.5" stroke="url(#ss-brand-grad)" strokeOpacity="0.45" />
        <circle cx="18" cy="18" r="7.5" stroke="url(#ss-brand-grad)" strokeWidth="2.1" />
        <ellipse
          cx="18"
          cy="18"
          rx="11"
          ry="4.6"
          transform="rotate(-32 18 18)"
          stroke="#A78BFA"
          strokeWidth="1.6"
          strokeOpacity="0.88"
        />
        <circle cx="24.2" cy="13.2" r="2.1" fill="#22D3EE" />
        <circle cx="18" cy="18" r="2.1" fill="#F8FAFC" />
      </svg>
      {showWordmark && (
        <span className={`${textSize} font-bold tracking-tight text-ss-text leading-none`}>
          SkillSphere
        </span>
      )}
    </span>
  );
}
