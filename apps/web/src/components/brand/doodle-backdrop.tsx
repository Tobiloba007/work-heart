import { cn } from '@/lib/utils';

/**
 * Scattered line-art stationery behind the auth screens.
 * Purely decorative: fixed positions, no randomness, hidden from assistive tech.
 */

const SHAPES = {
  laptop: 'M5 6h14v9H5zM3 18h18',
  coffee: 'M5 8h10v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM15 9h2a2 2 0 0 1 0 4h-2M4 21h13',
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  envelope: 'M3 6h18v12H3zM3 7l9 6 9-6',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2',
  bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3 11v2h6v-2a6 6 0 0 0-3-11z',
  clip: 'M8 12l6-6a3 3 0 0 1 4 4l-8 8a5 5 0 0 1-7-7l7-7',
  briefcase: 'M3 8h18v11H3zM9 8V5h6v3M3 13h18',
  document: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6',
  pen: 'M4 20l4-1L18 9l-3-3L5 16zM14 6l3 3',
  target: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  plane: 'M3 12l18-8-8 18-2-8z',
  chart: 'M4 20V11M10 20V5M16 20v-6M2 20h20',
  plus: 'M12 5v14M5 12h14',
  squiggle: 'M3 12c2-4 4-4 6 0s4 4 6 0 4-4 6 0',
  ring: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z',
  dot: 'M12 10.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z',
  star: 'M12 4l2.2 5.1 5.5.5-4.2 3.6 1.3 5.4L12 15.7 7.2 18.6l1.3-5.4-4.2-3.6 5.5-.5z',
} as const;

type Shape = keyof typeof SHAPES;

const DOODLES: Array<{
  shape: Shape;
  x: number;
  y: number;
  scale?: number;
  rotate?: number;
  tone?: 'blue' | 'tan';
}> = [
  { shape: 'laptop', x: 18, y: 26, scale: 1.5, rotate: -8 },
  { shape: 'coffee', x: 96, y: 12, scale: 1.2, rotate: 6, tone: 'tan' },
  { shape: 'calendar', x: 168, y: 30, scale: 1.3, rotate: -4 },
  { shape: 'envelope', x: 246, y: 14, scale: 1.4, rotate: 8 },
  { shape: 'clock', x: 320, y: 34, scale: 1.2, rotate: -6 },
  { shape: 'bulb', x: 372, y: 8, scale: 1.1, rotate: 10, tone: 'tan' },
  { shape: 'clip', x: 40, y: 96, scale: 1.2, rotate: 14 },
  { shape: 'briefcase', x: 128, y: 88, scale: 1.4, rotate: -10, tone: 'tan' },
  { shape: 'document', x: 214, y: 104, scale: 1.2, rotate: 6 },
  { shape: 'pen', x: 292, y: 82, scale: 1.3, rotate: -14 },
  { shape: 'target', x: 356, y: 110, scale: 1.2, rotate: 0, tone: 'tan' },
  { shape: 'plane', x: 12, y: 168, scale: 1.3, rotate: 12 },
  { shape: 'chart', x: 88, y: 186, scale: 1.2, rotate: -6, tone: 'tan' },
  { shape: 'plus', x: 160, y: 158, scale: 0.9, rotate: 0 },
  { shape: 'ring', x: 232, y: 190, scale: 1.1, rotate: 0, tone: 'tan' },
  { shape: 'coffee', x: 306, y: 172, scale: 1.3, rotate: -8 },
  { shape: 'laptop', x: 372, y: 196, scale: 1.2, rotate: 10, tone: 'tan' },
  { shape: 'squiggle', x: 26, y: 244, scale: 1.4, rotate: 0 },
  { shape: 'calendar', x: 104, y: 262, scale: 1.2, rotate: 8, tone: 'tan' },
  { shape: 'envelope', x: 178, y: 240, scale: 1.3, rotate: -10 },
  { shape: 'bulb', x: 252, y: 268, scale: 1.2, rotate: 6, tone: 'tan' },
  { shape: 'clip', x: 330, y: 250, scale: 1.1, rotate: -12 },
  { shape: 'document', x: 384, y: 286, scale: 1.2, rotate: 8 },
  { shape: 'briefcase', x: 44, y: 322, scale: 1.3, rotate: -6, tone: 'tan' },
  { shape: 'clock', x: 122, y: 344, scale: 1.2, rotate: 10 },
  { shape: 'pen', x: 196, y: 320, scale: 1.2, rotate: -8, tone: 'tan' },
  { shape: 'target', x: 268, y: 350, scale: 1.1, rotate: 0 },
  { shape: 'plane', x: 340, y: 330, scale: 1.2, rotate: -14, tone: 'tan' },
  { shape: 'plus', x: 392, y: 366, scale: 0.9, rotate: 0 },
  { shape: 'chart', x: 16, y: 386, scale: 1.1, rotate: 6, tone: 'tan' },
  { shape: 'ring', x: 150, y: 392, scale: 1, rotate: 0 },
  { shape: 'squiggle', x: 300, y: 392, scale: 1.2, rotate: 0, tone: 'tan' },
];

/**
 * Same artwork, drawn denser and smaller: the base set is repeated twice with
 * offset positions so the panel reads as a fine pattern instead of a few large
 * doodles.
 */
const LAYOUT: typeof DOODLES = [
  ...DOODLES,
  ...DOODLES.map((doodle, index) => ({
    ...doodle,
    x: (doodle.x + 41 + (index % 3) * 9) % 400,
    y: (doodle.y + 53 + (index % 2) * 11) % 400,
    rotate: (doodle.rotate ?? 0) + 18,
  })),
  ...DOODLES.map((doodle) => ({
    ...doodle,
    x: (doodle.x + 83) % 400,
    y: (doodle.y + 21) % 400,
    rotate: (doodle.rotate ?? 0) - 12,
  })),
];

const DOODLE_SCALE = 0.55;

/**
 * Small marks — pluses, rings, squiggles, dots, stars — that break up the mobile
 * screen so it reads as a scattered sketchbook rather than a few large icons.
 */
const ACCENTS: Shape[] = ['plus', 'ring', 'squiggle', 'dot', 'star'];

/**
 * The mobile screen is tall and narrow, so it gets its own spread: smaller,
 * varied shapes scattered over a portrait canvas, with an accent mark between
 * every couple of drawings.
 */
const MOBILE_LAYOUT: typeof DOODLES = (() => {
  // Seeded PRNG (mulberry32): deterministic, so server and client render the
  // same scatter, but random enough that no band or gap forms anywhere.
  let seed = 0x9e3779b9;
  const random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  return Array.from({ length: 120 }, (_, index) => {
    const doodle = DOODLES[index % DOODLES.length];
    const accent = index % 3 === 0;

    return {
      shape: accent ? ACCENTS[index % ACCENTS.length] : doodle.shape,
      tone: accent ? (index % 2 === 0 ? 'tan' : 'blue') : doodle.tone,
      x: 6 + random() * 188,
      y: 6 + random() * 688,
      scale: accent ? 0.9 : (doodle.scale ?? 1) * (0.55 + random() * 0.4),
      rotate: (doodle.rotate ?? 0) + (random() * 28 - 14),
    };
  });
})();

const VIEWBOX = { panel: '0 0 400 400', screen: '0 0 200 700' } as const;

export function DoodleBackdrop({
  className,
  variant = 'panel',
}: {
  className?: string;
  variant?: 'panel' | 'screen';
}) {
  const isScreen = variant === 'screen';
  const layout = isScreen ? MOBILE_LAYOUT : LAYOUT;
  const scaleFactor = isScreen ? 0.7 : DOODLE_SCALE;

  return (
    <svg
      viewBox={VIEWBOX[variant]}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      className={cn('pointer-events-none absolute inset-0 size-full', className)}
    >
      {layout.map(({ shape, x, y, scale = 1, rotate = 0, tone = 'blue' }, index) => (
        <g
          key={`${shape}-${index}`}
          transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale * scaleFactor})`}
          fill="none"
          stroke={tone === 'tan' ? 'var(--doodle-tan)' : 'var(--doodle-blue)'}
          strokeWidth={1.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.45}
        >
          <path d={SHAPES[shape]} />
        </g>
      ))}
    </svg>
  );
}
