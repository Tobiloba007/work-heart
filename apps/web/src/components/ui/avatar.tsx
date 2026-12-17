import { cn } from '@/lib/utils';

const TINTS = [
  'bg-[#dbeafe] text-[#1e40af]',
  'bg-[#fde8d7] text-[#9a3412]',
  'bg-[#e6f4ea] text-[#166534]',
  'bg-[#ede9fe] text-[#5b21b6]',
  'bg-[#fee2e2] text-[#991b1b]',
] as const;

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

function tintFor(name: string) {
  let hash = 0;
  for (const char of name) hash = (hash + char.charCodeAt(0)) % TINTS.length;
  return TINTS[hash];
}

export function Avatar({
  name,
  className,
  size = 'md',
}: {
  name: string;
  className?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}) {
  const sizes = {
    xs: 'size-6 text-[10px]',
    sm: 'size-8 text-[12px]',
    md: 'size-9 text-xs',
    lg: 'size-11 text-sm',
  } as const;

  return (
    <span
      title={name}
      className={cn(
        'grid shrink-0 place-items-center rounded-full font-semibold ring-2 ring-surface',
        tintFor(name),
        sizes[size],
        className,
      )}
      aria-hidden
    >
      {initials(name)}
    </span>
  );
}

export function AvatarStack({ names, extra }: { names: string[]; extra?: number }) {
  return (
    <span className="flex items-center -space-x-2">
      {names.map((name) => (
        <Avatar key={name} name={name} size="sm" />
      ))}
      {extra ? (
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-line/70 text-[12px] font-semibold text-muted ring-2 ring-surface">
          +{extra}
        </span>
      ) : null}
    </span>
  );
}
