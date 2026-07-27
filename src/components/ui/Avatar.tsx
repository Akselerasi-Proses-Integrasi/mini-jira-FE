import type { UserRole } from '../../types';

const avatarColors = [
  'linear-gradient(135deg, #667eea, #764ba2)',
  'linear-gradient(135deg, #f093fb, #f5576c)',
  'linear-gradient(135deg, #4facfe, #00f2fe)',
  'linear-gradient(135deg, #43e97b, #38f9d7)',
  'linear-gradient(135deg, #fa709a, #fee140)',
  'linear-gradient(135deg, #a18cd1, #fbc2eb)',
  'linear-gradient(135deg, #fccb90, #d57eeb)',
  'linear-gradient(135deg, #8ec5fc, #e0c3fc)',
];

function getColorIndex(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash) % avatarColors.length;
}

interface AvatarProps {
  name: string;
  src?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export default function Avatar({ name, src, size = 'md', className = '' }: AvatarProps) {
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  const bg = avatarColors[getColorIndex(name)];

  return (
    <div
      className={`avatar avatar--${size} ${className}`}
      style={{ background: src ? undefined : bg }}
      title={name}
    >
      {src ? <img src={src} alt={name} /> : initials}
    </div>
  );
}

interface AvatarStackProps {
  names: string[];
  max?: number;
}

export function AvatarStack({ names, max = 3 }: AvatarStackProps) {
  const visible = names.slice(0, max);
  const remaining = names.length - max;

  return (
    <div className="avatar-stack">
      {visible.map((name) => (
        <Avatar key={name} name={name} size="sm" />
      ))}
      {remaining > 0 && <div className="avatar-stack__count">+{remaining}</div>}
    </div>
  );
}
