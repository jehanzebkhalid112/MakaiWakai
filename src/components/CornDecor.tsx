import type { CSSProperties } from 'react';

export function Kernel({ className = '', color = '#FFD84D', style }: { className?: string; color?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 42 54" className={className} style={style} aria-hidden="true">
      <ellipse cx="21" cy="27" rx="15" ry="22" fill={color} stroke="#401A0A" strokeWidth="2.5" />
      <ellipse cx="20" cy="22" rx="7" ry="11" fill="#FFF8DC" opacity="0.55" />
    </svg>
  );
}

export function WaveDivider({ fill = '#FFF1C9', flip = false }: { fill?: string; flip?: boolean }) {
  return (
    <div className={`pointer-events-none relative h-12 w-full overflow-hidden leading-none ${flip ? 'rotate-180' : ''}`} aria-hidden="true">
      <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="h-full w-full">
        <path d="M0,40 C180,0 360,80 540,45 C720,10 900,70 1080,40 C1260,10 1350,55 1440,35 L1440,80 L0,80 Z" fill={fill} />
      </svg>
    </div>
  );
}

export function CheeseDrop({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 40" className={className} aria-hidden="true">
      <path d="M12 1C12 1 2 18 2 27a10 10 0 0 0 20 0C22 18 12 1 12 1Z" fill="#FFB800" stroke="#401A0A" strokeWidth="2" />
      <path d="M9 18c0 0-4 6-4 10" stroke="#FFF1C9" strokeWidth="2.5" strokeLinecap="round" fill="none" />
    </svg>
  );
}
