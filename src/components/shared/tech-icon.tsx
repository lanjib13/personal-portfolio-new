import { Code2, Database, Globe, Smartphone, Sparkles, Workflow } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TechIconProps {
  name: string;
  className?: string;
}

export function TechIcon({ name, className }: TechIconProps) {
  const key = name.toLowerCase();
  const baseClass = cn('h-8 w-8 shrink-0', className);

  // JavaScript
  if (key.includes('javascript') || key === 'js') {
    return (
      <svg viewBox="0 0 32 32" className={baseClass} aria-hidden="true">
        <rect width="32" height="32" rx="7" fill="#F7DF1E" />
        <path
          d="M17.4 23.8c.6.9 1.3 1.6 2.6 1.6 1.1 0 1.8-.5 1.8-1.3 0-.9-.7-1.2-2-1.8l-.7-.3c-2-.9-3.3-1.9-3.3-4.2 0-2.1 1.6-3.7 4-3.7 1.7 0 3 .6 3.9 2.2l-2.1 1.4c-.5-.8-1-1.2-1.8-1.2-.8 0-1.3.5-1.3 1.2 0 .8.5 1.2 1.7 1.7l.7.3c2.3 1 3.7 2 3.7 4.3 0 2.5-2 3.9-4.6 3.9-2.6 0-4.2-1.2-5-2.8l2.4-1.6zm-8.6.2c.4.8.8 1.4 1.7 1.4.9 0 1.4-.3 1.4-1.7v-9.4h2.7v9.5c0 2.8-1.6 4.1-4 4.1-2.2 0-3.4-1.1-4.1-2.5l2.3-1.4z"
          fill="#111111"
        />
      </svg>
    );
  }

  // TypeScript
  if (key.includes('typescript') || key === 'ts') {
    return (
      <svg viewBox="0 0 32 32" className={baseClass} aria-hidden="true">
        <rect width="32" height="32" rx="7" fill="#3178C6" />
        <path
          d="M15 16.5h-2.9V26H9.4v-9.5H6.5v-2.2H15v2.2zm9.6 6.2c0 2.2-1.7 3.5-4.3 3.5-1.9 0-3.3-.6-4.2-1.5l1.4-2c.8.7 1.7 1.1 2.7 1.1 1 0 1.6-.4 1.6-1 0-.6-.5-.9-1.8-1.4l-.8-.3c-1.8-.7-2.8-1.6-2.8-3.4 0-2 1.6-3.4 4-3.4 1.6 0 2.9.4 3.8 1.3l-1.3 1.9c-.7-.5-1.5-.8-2.4-.8-.9 0-1.4.4-1.4.9 0 .6.4.9 1.6 1.3l.8.3c2 .8 3.1 1.7 3.1 3.5z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  // Python
  if (key.includes('python')) {
    return (
      <svg viewBox="0 0 32 32" className={baseClass} aria-hidden="true">
        <path
          d="M15.9 4C11.7 4 12 5.8 12 5.8v2h4v.7h-5.6S7 8.1 7 12.6c0 4.5 3 4.3 3 4.3h1.8v-2.1s-.1-3 3-3h4.9s2.7.1 2.7-2.6V6.6S22.8 4 15.9 4zm-2 1.6a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8z"
          fill="#3776AB"
        />
        <path
          d="M16.1 28c4.2 0 3.9-1.8 3.9-1.8v-2h-4v-.7h5.6s3.4.4 3.4-4.1c0-4.5-3-4.3-3-4.3h-1.8v2.1s.1 3-3 3h-4.9s-2.7-.1-2.7 2.6v2.6S9.2 28 16.1 28zm2-1.6a.9.9 0 1 1 0-1.8.9.9 0 0 1 0 1.8z"
          fill="#FFD43B"
        />
      </svg>
    );
  }

  // Next.js
  if (key.includes('next')) {
    return (
      <svg viewBox="0 0 32 32" className={baseClass} aria-hidden="true">
        <circle cx="16" cy="16" r="14" fill="#111111" />
        <path d="M11.5 21.5v-11h2.2l8.5 12.3-1.7 1.2-7.1-10.3v7.8h-1.9z" fill="#FFFFFF" />
        <rect x="19" y="10.5" width="2" height="7" fill="#FFFFFF" />
      </svg>
    );
  }

  // React
  if (key.includes('react')) {
    return (
      <svg viewBox="0 0 32 32" className={baseClass} aria-hidden="true">
        <circle cx="16" cy="16" r="2.4" fill="#0EA5E9" />
        <g fill="none" stroke="#0EA5E9" strokeWidth="1.6">
          <ellipse cx="16" cy="16" rx="12" ry="4.6" />
          <ellipse cx="16" cy="16" rx="12" ry="4.6" transform="rotate(60 16 16)" />
          <ellipse cx="16" cy="16" rx="12" ry="4.6" transform="rotate(120 16 16)" />
        </g>
      </svg>
    );
  }

  // Tailwind CSS
  if (key.includes('tailwind')) {
    return (
      <svg viewBox="0 0 32 32" className={baseClass} aria-hidden="true">
        <path
          d="M16 8c-3.7 0-6 1.9-6.9 5.6 1.4-1.9 3-2.6 4.8-2.1 1 .3 1.8 1 2.6 1.9 1.4 1.4 3 3 6.5 3 3.7 0 6-1.9 6.9-5.6-1.4 1.9-3 2.6-4.8 2.1-1-.3-1.8-1-2.6-1.9C21.1 9.6 19.5 8 16 8zm-6.9 8.4c-3.7 0-6 1.9-6.9 5.6 1.4-1.9 3-2.6 4.8-2.1 1 .3 1.8 1 2.6 1.9 1.4 1.4 3 3 6.5 3 3.7 0 6-1.9 6.9-5.6-1.4 1.9-3 2.6-4.8 2.1-1-.3-1.8-1-2.6-1.9-1.4-1.4-3-3-6.5-3z"
          fill="#06B6D4"
        />
      </svg>
    );
  }

  // Node.js
  if (key.includes('node')) {
    return (
      <svg viewBox="0 0 32 32" className={baseClass} aria-hidden="true">
        <path
          d="M16 3 27 9.4v13.2L16 29 5 22.6V9.4L16 3z"
          fill="#3C873A"
        />
        <path
          d="M16 9.5c3.4 0 5.5 1.8 5.5 4.4h-2.5c0-1.3-1.2-2.2-3-2.2-1.9 0-3.1.9-3.1 2.1 0 1.1.8 1.7 2.9 2.1l1.7.3c3 .6 4.4 1.9 4.4 4.1 0 2.7-2.3 4.5-5.8 4.5-3.6 0-5.8-1.7-6-4.5h2.6c.2 1.4 1.4 2.3 3.4 2.3 2 0 3.2-.9 3.2-2.1 0-1.1-.7-1.7-2.8-2.1l-1.7-.3c-2.9-.6-4.4-1.9-4.4-4.1 0-2.6 2.2-4.6 5.6-4.6z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  // Express.js
  if (key.includes('express')) {
    return (
      <svg viewBox="0 0 32 32" className={baseClass} aria-hidden="true">
        <rect width="32" height="32" rx="7" fill="#18181B" />
        <text
          x="16"
          y="20.5"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="12.5"
          fontWeight="700"
          fontFamily="ui-monospace, SFMono-Regular, monospace"
        >
          ex
        </text>
      </svg>
    );
  }

  // PostgreSQL
  if (key.includes('postgres')) {
    return (
      <svg viewBox="0 0 32 32" className={baseClass} aria-hidden="true">
        <ellipse cx="16" cy="14" rx="10" ry="8.5" fill="#336791" />
        <path
          d="M11 19.5c0 4 2.2 8.5 5 8.5s4.5-3.5 4.5-6.5"
          fill="none"
          stroke="#336791"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="12.5" cy="12" r="1.4" fill="#FFFFFF" />
        <circle cx="19.5" cy="12" r="1.4" fill="#FFFFFF" />
        <path d="M16 14.5v10" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }

  // Prisma
  if (key.includes('prisma')) {
    return (
      <svg viewBox="0 0 32 32" className={baseClass} aria-hidden="true">
        <path
          d="M16.6 3.6 6.2 21.8c-.4.7.1 1.6.9 1.8l8.9 4.7c.5.2 1.1.2 1.5-.1l8.4-5.7c.6-.4.8-1.2.4-1.8L18.1 3.6c-.4-.7-1.2-.7-1.5 0zm.4 5.2 5.6 11.4-5.6 3.8V8.8z"
          fill="#2D3748"
        />
      </svg>
    );
  }

  // Supabase
  if (key.includes('supabase')) {
    return (
      <svg viewBox="0 0 32 32" className={baseClass} aria-hidden="true">
        <path
          d="M18.2 27.3c-.7.9-2.2.4-2.2-.8V17h9.4c1.3 0 2 1.5 1.1 2.5l-8.3 7.8z"
          fill="#3ECF8E"
        />
        <path
          d="M13.8 4.7c.7-.9 2.2-.4 2.2.8V15H6.6c-1.3 0-2-1.5-1.1-2.5l8.3-7.8z"
          fill="#24B47E"
        />
      </svg>
    );
  }

  // Redis
  if (key.includes('redis')) {
    return (
      <svg viewBox="0 0 32 32" className={baseClass} aria-hidden="true">
        <path d="M16 6 27 10.5 16 15 5 10.5 16 6z" fill="#DC382D" />
        <path d="M5 15.5 16 20l11-4.5-11-4.5-11 4.5z" fill="#B91C1C" opacity="0.85" />
        <path d="M5 20.5 16 25l11-4.5-11-4.5-11 4.5z" fill="#991B1B" />
      </svg>
    );
  }

  // Docker
  if (key.includes('docker')) {
    return (
      <svg viewBox="0 0 32 32" className={baseClass} aria-hidden="true">
        <path
          d="M4 17.5h22c-.4 5.2-4.6 8.5-10.5 8.5C9.5 26 5.2 22.8 4 17.5z"
          fill="#2496ED"
        />
        <rect x="7" y="13" width="3.5" height="3" fill="#2496ED" />
        <rect x="11.5" y="13" width="3.5" height="3" fill="#2496ED" />
        <rect x="16" y="13" width="3.5" height="3" fill="#2496ED" />
        <rect x="11.5" y="9" width="3.5" height="3" fill="#2496ED" />
        <rect x="16" y="9" width="3.5" height="3" fill="#2496ED" />
        <path d="M25.5 14c1.2-.2 2.3.4 2.8 1.5-.8.8-1.9 1.1-3 .9" fill="#2496ED" />
      </svg>
    );
  }

  // Git / GitHub
  if (key.includes('git')) {
    return (
      <svg viewBox="0 0 32 32" className={baseClass} aria-hidden="true">
        <rect width="32" height="32" rx="7" fill="#F05032" />
        <circle cx="11.5" cy="10.5" r="2.2" fill="#FFFFFF" />
        <circle cx="20.5" cy="15" r="2.2" fill="#FFFFFF" />
        <circle cx="11.5" cy="21.5" r="2.2" fill="#FFFFFF" />
        <path
          d="M11.5 12.7v6.6M13 11.7l6 2.5"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  // Figma
  if (key.includes('figma')) {
    return (
      <svg viewBox="0 0 32 32" className={baseClass} aria-hidden="true">
        <path d="M11.5 5H16v7h-4.5a3.5 3.5 0 1 1 0-7z" fill="#F24E1E" />
        <path d="M16 5h4.5a3.5 3.5 0 1 1 0 7H16V5z" fill="#FF7262" />
        <path d="M11.5 12H16v7h-4.5a3.5 3.5 0 1 1 0-7z" fill="#A259FF" />
        <circle cx="19.5" cy="15.5" r="3.5" fill="#1ABCFE" />
        <path d="M11.5 19H16v3.5a3.5 3.5 0 1 1-4.5-3.5z" fill="#0ACF83" />
      </svg>
    );
  }

  // HTML
  if (key.includes('html')) {
    return (
      <svg viewBox="0 0 32 32" className={baseClass} aria-hidden="true">
        <path d="M6 5h20l-1.8 19.8L16 27l-8.2-2.2L6 5z" fill="#E34F26" />
        <path d="M10.5 10.5h11l-.4 3H13.6l.3 3h6.8l-.6 6-4.1 1.1-4.1-1.1-.3-3.1h2.9l.1 1.3 1.4.4 1.4-.4.2-2.2h-6.6l-.6-9z" fill="#FFFFFF" />
      </svg>
    );
  }

  // CSS
  if (key === 'css' || key.includes('css3')) {
    return (
      <svg viewBox="0 0 32 32" className={baseClass} aria-hidden="true">
        <path d="M6 5h20l-1.8 19.8L16 27l-8.2-2.2L6 5z" fill="#1572B6" />
        <path d="M10.5 10.5h11l-.4 3H13.6l.3 3h6.8l-.6 6-4.1 1.1-4.1-1.1-.3-3.1h2.9l.1 1.3 1.4.4 1.4-.4.2-2.2h-6.6l-.6-9z" fill="#FFFFFF" />
      </svg>
    );
  }

  // GraphQL
  if (key.includes('graphql')) {
    return (
      <svg viewBox="0 0 32 32" className={baseClass} aria-hidden="true">
        <polygon
          points="16,5 25.5,10.5 25.5,21.5 16,27 6.5,21.5 6.5,10.5"
          fill="none"
          stroke="#E10098"
          strokeWidth="2"
        />
        <polygon points="16,6 24.5,21 7.5,21" fill="none" stroke="#E10098" strokeWidth="1.6" />
        <circle cx="16" cy="5" r="2.2" fill="#E10098" />
        <circle cx="25.5" cy="10.5" r="2.2" fill="#E10098" />
        <circle cx="25.5" cy="21.5" r="2.2" fill="#E10098" />
        <circle cx="16" cy="27" r="2.2" fill="#E10098" />
        <circle cx="6.5" cy="21.5" r="2.2" fill="#E10098" />
        <circle cx="6.5" cy="10.5" r="2.2" fill="#E10098" />
      </svg>
    );
  }

  // MongoDB
  if (key.includes('mongo')) {
    return (
      <svg viewBox="0 0 32 32" className={baseClass} aria-hidden="true">
        <path
          d="M16 4s5.5 6.3 5.5 13.5c0 5-3.2 8.2-5 9.6v1.9h-1v-1.9c-1.8-1.4-5-4.6-5-9.6C10.5 10.3 16 4 16 4z"
          fill="#47A248"
        />
      </svg>
    );
  }

  // Vue
  if (key.includes('vue')) {
    return (
      <svg viewBox="0 0 32 32" className={baseClass} aria-hidden="true">
        <path d="M3 6h5.5L16 19 23.5 6H29L16 28 3 6z" fill="#41B883" />
        <path d="M8.5 6h4.8L16 11l2.7-5h4.8L16 19 8.5 6z" fill="#35495E" />
      </svg>
    );
  }

  // Go
  if (key === 'go' || key.includes('golang')) {
    return (
      <svg viewBox="0 0 32 32" className={baseClass} aria-hidden="true">
        <rect width="32" height="32" rx="7" fill="#00ADD8" />
        <text
          x="16"
          y="20.5"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="13"
          fontWeight="800"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
        >
          GO
        </text>
      </svg>
    );
  }

  // Expo
  if (key.includes('expo')) {
    return (
      <svg viewBox="0 0 32 32" className={baseClass} aria-hidden="true">
        <rect width="32" height="32" rx="7" fill="#000020" />
        <path
          d="M16 7.5c.7 0 1.2.4 1.6 1.1l6.2 13.1c.3.7 0 1.4-.7 1.7-.7.3-1.4 0-1.7-.7l-5.4-11.5-5.4 11.5c-.3.7-1 1-1.7.7-.7-.3-1-1-.7-1.7l6.2-13.1c.4-.7.9-1.1 1.6-1.1z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  // Mobile Development
  if (key.includes('mobile')) {
    return (
      <span
        className={cn(
          'inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#B45309]',
          className
        )}
        aria-hidden="true"
      >
        <Smartphone className="h-4 w-4" />
      </span>
    );
  }

  // Web / Responsive / Frontend / Backend
  if (key.includes('web') || key.includes('responsive')) {
    return (
      <span
        className={cn(
          'inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#1D4ED8]',
          className
        )}
        aria-hidden="true"
      >
        <Globe className="h-4 w-4" />
      </span>
    );
  }

  // SQL / MySQL / Database
  if (key === 'sql' || key.includes('mysql') || key.includes('database')) {
    return (
      <span
        className={cn(
          'inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#3730A3]',
          className
        )}
        aria-hidden="true"
      >
        <Database className="h-4 w-4" />
      </span>
    );
  }

  // Motion / Parallax / Animation UI
  if (key.includes('motion') || key.includes('parallax') || key.includes('framer')) {
    return (
      <span
        className={cn(
          'inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#FFF1E6] text-accent',
          className
        )}
        aria-hidden="true"
      >
        <Sparkles className="h-4 w-4" />
      </span>
    );
  }

  // REST / OpenAPI / API / CI/CD
  if (key.includes('rest') || key.includes('openapi') || key.includes('api')) {
    return (
      <span
        className={cn(
          'inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#047857]',
          className
        )}
        aria-hidden="true"
      >
        <Workflow className="h-4 w-4" />
      </span>
    );
  }

  return (
    <span
      className={cn(
        'inline-flex h-8 w-8 items-center justify-center rounded-xl bg-surface text-text',
        className
      )}
      aria-hidden="true"
    >
      <Code2 className="h-4 w-4" />
    </span>
  );
}
