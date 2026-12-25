import type { ReactNode } from "react";

/** The pot stands at the bottom of a view box of 120 by 150, and the leaves grow from its rim. */
interface Drawing {
  name: string;
  art: ReactNode;
}

type Point = [x: number, y: number];

const ROOT: Point = [60, 106];
const LIGHT = '#5ba45f';
const LEAF = '#2f7d43';
const DARK = '#1c5b30';

/**
 * A part that droops when the plant is thirsty, by turning around the point where it is attached.
 * Both angles are in degrees: how it leans, and how much further it sinks when the plant is overdue.
 */
const leaf = (angle: number, sag: number, shape: ReactNode, at = ROOT) => (
  <g
    className="leaf"
    style={{ '--angle': `${angle}deg`, '--sag': `${sag}deg`, transformOrigin: `${at[0]}px ${at[1]}px` } as React.CSSProperties}
  >
    {shape}
  </g>
);

const roundPot = (color: string, rim: string) => (
  <>
    <path d="M34 104H86C86 132 78 148 70 150H50C42 148 34 132 34 104Z" fill={color} />
    <rect x="31" y="101" width="58" height="8" rx="4" fill={rim} />
  </>
);

const stripedPot = (color: string, stripe: string) => (
  <>
    <rect x="36" y="103" width="48" height="47" rx="6" fill={color} />
    <path d="M36 122H84V131H36Z" fill={stripe} />
  </>
);

const taperedPot = (color: string, rim: string) => (
  <>
    <path d="M37 108H83L77 150H43Z" fill={color} />
    <rect x="33" y="101" width="54" height="13" rx="3" fill={rim} />
  </>
);

const sword = (height: number, color: string) => (
  <path
    d={`M54 106C50 ${106 - height * 0.4} 54 ${106 - height * 0.8} 60 ${106 - height}C66 ${106 - height * 0.8} 70 ${106 - height * 0.4} 66 106Z`}
    fill={color} stroke="#c9d67a" strokeWidth="2.5"
  />
);

const lance = (height: number, color: string) => (
  <path
    d={`M60 106C46 ${106 - height * 0.35} 48 ${106 - height * 0.75} 60 ${106 - height}C72 ${106 - height * 0.75} 74 ${106 - height * 0.35} 60 106Z`}
    fill={color}
  />
);

const monsteraLeaf = (height: number, scale: number) => (
  <>
    <path d={`M60 106V${106 - height}`} stroke={DARK} strokeWidth="3" />
    <g transform={`translate(60 ${106 - height}) scale(${scale})`}>
      <path d="M0-20C26-20 27 4 17 14C10 21 3 18 0 12C-3 18-10 21-17 14C-27 4-26-20 0-20Z" fill={LEAF} />
      <path d="M0 12V-14" stroke={LIGHT} strokeWidth="2" />
      {/* The cuts have the color of the wall */}
      <path
        d="M-25-2L-9 1M-20-12L-8-6M-22 9L-9 8M25-2L9 1M20-12L8-6M22 9L9 8"
        stroke="#d9ead6" strokeWidth="3" strokeLinecap="round"
      />
    </g>
  </>
);

/** Its leaflets are the gaps between the dashes of a wide line. */
const frond = (dx: number, top: number, tip: number, color: string, wide = false) => {
  const d = wide
    ? `M60 106C${60 + dx * 0.1} ${top + 30} ${60 + dx * 0.5} ${top + 6} ${60 + dx} ${tip}`
    : `M60 106C${60 + dx * 0.15} ${top} ${60 + dx * 0.7} ${top - 4} ${60 + dx} ${tip}`;
  return leaf(0, dx * 0.6, <>
    <path d={d} stroke={color} strokeWidth={wide ? 24 : 13} strokeDasharray={wide ? '2.6 4.2' : '3.2 2.6'} />
    <path d={d} stroke={DARK} strokeWidth="2" />
  </>);
};

const petals = (angles: number[], rx: number, ry: number, y: number, color: string) =>
  angles.map(a => <ellipse key={a} cy={y} rx={rx} ry={ry} transform={`rotate(${a})`} fill={color} />);

const azaleaFlower = (x: number, y: number, scale: number, color: string) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    {petals([0, 72, 144, 216, 288], 4.6, 6.5, -6, color)}
    <circle r="2.6" fill="#a81e54" />
  </g>
);

const tuft = (x: number, y: number) => (
  <g transform={`translate(${x} ${y})`}>
    {petals([-95, 95], 3.6, 8, -8, DARK)}
    {petals([-55, 20, 55], 3.6, 8, -8, LEAF)}
    {petals([-18], 3.6, 8, -8, LIGHT)}
  </g>
);

const azaleaBranch = (d: string, sag: number, at: Point, tip: Point, flower: Point, scale: number, color: string) =>
  leaf(0, sag, <>
    <path d={d} stroke="#7a4b30" strokeWidth="3" strokeLinecap="round" />
    {tuft(...tip)}
    {azaleaFlower(...flower, scale, color)}
  </>, at);

const basilStem = (height: number) => {
  const top = 106 - height;
  return (
    <>
      <path d={`M60 106V${top}`} stroke={DARK} strokeWidth="2.5" />
      {[0, 1, 2].map(i => {
        const y = top + 4 + i * 17;
        const r = 8 + i * 1.6;
        return (
          <g key={i}>
            <ellipse cx={60 - r} cy={y} rx={r} ry={r * 0.62} transform={`rotate(24 ${60 - r} ${y})`} fill={LIGHT} />
            <ellipse cx={60 + r} cy={y} rx={r} ry={r * 0.62} transform={`rotate(-24 ${60 + r} ${y})`} fill={LEAF} />
          </g>
        );
      })}
      <ellipse cx="60" cy={top - 3} rx="6" ry="9" fill="#7dbb6f" />
    </>
  );
};

const pothosLeaf = (x: number, y: number, angle: number, color: string) => (
  <path
    transform={`translate(${x} ${y}) rotate(${angle})`}
    d="M0-5C-4-12-14-9-12 0C-10 8-3 11 0 16C3 11 10 8 12 0C14-9 4-12 0-5Z" fill={color}
  />
);

const pothosVine = (d: string) => <path d={d} stroke={LIGHT} strokeWidth="2.5" />;

const lilyFlower = (height: number) => {
  const top = 106 - height;
  return (
    <>
      <path d={`M60 106V${top + 16}`} stroke={LIGHT} strokeWidth="2.5" />
      <path d={`M60 ${top + 22}C46 ${top + 14} 50 ${top} 60 ${top - 10}C70 ${top} 72 ${top + 14} 60 ${top + 22}Z`} fill="#fff" />
      <path d={`M60 ${top + 17}V${top + 2}`} stroke="#e9b949" strokeWidth="4" strokeLinecap="round" />
    </>
  );
};

const orchidFlower = (x: number, y: number) => (
  <g transform={`translate(${x} ${y})`}>
    {petals([-80, -30, 30, 80, 180], 6, 7.5, -7, '#fbf3fa')}
    <circle cy="1" r="3.6" fill="#c44fa0" />
  </g>
);

const ficusLeaf = (y: number, angle: number, color: string) =>
  leaf(angle, angle * 0.8, <g transform={`translate(60 ${y})`}>
    <path d="M0 0C-13-8-13-26 0-36C13-26 13-8 0 0Z" fill={color} />
    <path d="M0-2V-32" stroke="#8fc48e" strokeWidth="1.5" />
  </g>, [60, y]);

const aloeLeaf = (angle: number, height: number, color: string) => leaf(angle, angle * 0.6, <>
  <path
    d={`M52 108C53 ${108 - height * 0.5} 57 ${108 - height * 0.8} 60 ${108 - height}C63 ${108 - height * 0.8} 67 ${108 - height * 0.5} 68 108Z`}
    fill={color}
  />
  <path
    d={`M60 ${108 - height * 0.35}V${108 - height * 0.8}`}
    stroke="#cfe8d6" strokeWidth="2" strokeDasharray="1.5 6" strokeLinecap="round"
  />
</>);

const NEUTRAL: Drawing = {
  name: 'Plant',
  art: <>
    {leaf(-38, 40, lance(56, DARK))}
    {leaf(38, 40, lance(56, LEAF))}
    {leaf(0, 14, lance(72, LIGHT))}
    {taperedPot('#f7f9f4', '#dde5d8')}
  </>
};

/** The API stores the keys, so they must not change. */
export const DRAWINGS: Record<string, Drawing> = {
  'snake-plant': {
    name: 'Snake plant',
    art: <>
      {leaf(-26, -32, sword(62, DARK))}
      {leaf(22, 28, sword(66, DARK))}
      {leaf(-12, -17, sword(82, LEAF))}
      {leaf(9, 14, sword(94, LEAF))}
      {leaf(-1, -5, sword(74, LIGHT))}
      {stripedPot('#f7f9f4', '#dde5d8')}
    </>
  },
  monstera: {
    name: 'Monstera',
    art: <>
      {leaf(-42, -40, monsteraLeaf(58, 0.86))}
      {leaf(40, 40, monsteraLeaf(60, 0.9))}
      {leaf(-3, -18, monsteraLeaf(76, 1.05))}
      {taperedPot('#1f5f39', '#174a2c')}
    </>
  },
  fern: {
    name: 'Fern',
    art: <>
      {frond(-50, 38, 72, LEAF)}
      {frond(50, 40, 74, LEAF)}
      {frond(-34, 22, 56, LIGHT)}
      {frond(34, 20, 54, LIGHT)}
      {frond(-12, 18, 52, LEAF)}
      {frond(14, 14, 48, LEAF)}
      {roundPot('#f0b84c', '#d69e33')}
    </>
  },
  azalea: {
    name: 'Azalea',
    art: <>
      <path d="M60 106C60 86 58 80 60 70" stroke="#7a4b30" strokeWidth="3" strokeLinecap="round" />
      {azaleaBranch('M60 88C48 80 36 78 26 72', -28, [60, 88], [26, 74], [20, 64], 0.8, '#f0709b')}
      {azaleaBranch('M60 78C70 66 78 58 84 40', 32, [60, 78], [84, 44], [70, 46], 0.9, '#f0709b')}
      {azaleaBranch('M60 70C54 58 48 52 44 40', -32, [60, 70], [44, 44], [36, 34], 1.05, '#e5447f')}
      {azaleaBranch('M60 72C78 74 84 74 94 76', 28, [60, 72], [94, 80], [92, 64], 1.35, '#e5447f')}
      {taperedPot('#f1c9be', '#26312b')}
    </>
  },
  basil: {
    name: 'Basil',
    art: <>
      {leaf(-24, -34, basilStem(52))}
      {leaf(24, 34, basilStem(54))}
      {leaf(0, 14, basilStem(70))}
      {taperedPot('#e98b5c', '#cf7446')}
    </>
  },
  pothos: {
    name: 'Pothos',
    art: <>
      {roundPot('#f7f9f4', '#dde5d8')}
      {leaf(0, 9, <>
        {pothosVine('M50 102C30 84 20 100 22 140')}
        {pothosLeaf(30, 94, 35, LIGHT)}
        {pothosLeaf(21, 114, 8, LEAF)}
        {pothosLeaf(23, 136, -8, LIGHT)}
      </>, [50, 102])}
      {leaf(0, -9, <>
        {pothosVine('M70 102C92 86 100 104 97 128')}
        {pothosLeaf(93, 98, -25, LEAF)}
        {pothosLeaf(98, 121, -6, LIGHT)}
      </>, [70, 102])}
      {leaf(0, 30, <>
        {pothosVine('M60 102C58 84 62 78 66 72')}
        {pothosLeaf(66, 66, 10, LIGHT)}
        {pothosLeaf(76, 84, 30, LEAF)}
      </>, [60, 102])}
      {leaf(0, -30, pothosLeaf(48, 82, -30, LEAF), [58, 100])}
      {pothosLeaf(60, 96, 0, DARK)}
    </>
  },
  'peace-lily': {
    name: 'Peace lily',
    art: <>
      {leaf(-46, -34, lance(56, DARK))}
      {leaf(46, 34, lance(56, DARK))}
      {leaf(-12, -34, lilyFlower(84))}
      {leaf(20, 34, lilyFlower(74))}
      {leaf(-24, -34, lance(66, LEAF))}
      {leaf(28, 32, lance(60, LEAF))}
      {leaf(3, 12, lance(58, LIGHT))}
      {stripedPot('#3e7fa8', '#316a8e')}
    </>
  },
  orchid: {
    name: 'Orchid',
    art: <>
      {leaf(-66, -22, lance(46, DARK))}
      {leaf(66, 22, lance(46, DARK))}
      {leaf(-34, -30, lance(34, LEAF))}
      {leaf(36, 30, lance(34, LEAF))}
      {leaf(0, 24, <>
        {leaf(0, -34, <>
          <path d="M62 70C52 48 42 42 26 44" stroke="#5e7f3a" strokeWidth="2.5" />
          {orchidFlower(28, 47)}
          {orchidFlower(44, 46)}
        </>, [62, 70])}
        <path d="M60 106C58 60 60 30 94 24" stroke="#5e7f3a" strokeWidth="2.5" />
        {orchidFlower(94, 28)}
        {orchidFlower(75, 31)}
        {orchidFlower(63, 46)}
      </>)}
      {stripedPot('#3e7fa8', '#316a8e')}
    </>
  },
  ficus: {
    name: 'Ficus',
    art: <>
      <path d="M60 106V26" stroke="#6b4a34" strokeWidth="3.5" />
      {ficusLeaf(96, -62, DARK)}
      {ficusLeaf(90, 60, LEAF)}
      {ficusLeaf(76, -54, LEAF)}
      {ficusLeaf(68, 54, DARK)}
      {ficusLeaf(54, -42, DARK)}
      {ficusLeaf(46, 42, LEAF)}
      {ficusLeaf(34, -8, LEAF)}
      {taperedPot('#f7f9f4', '#dde5d8')}
    </>
  },
  palm: {
    name: 'Palm',
    art: <>
      {frond(-48, 30, 66, LEAF, true)}
      {frond(48, 28, 66, LIGHT, true)}
      {frond(-34, 8, 40, LEAF, true)}
      {frond(34, 6, 38, LIGHT, true)}
      {frond(-8, 0, 20, LEAF, true)}
      {taperedPot('#1f5f39', '#174a2c')}
    </>
  },
  aloe: {
    name: 'Aloe',
    art: <>
      {aloeLeaf(-62, 56, '#357a5c')}
      {aloeLeaf(62, 56, '#357a5c')}
      {aloeLeaf(-38, 68, '#4e9a78')}
      {aloeLeaf(38, 68, '#4e9a78')}
      {aloeLeaf(-15, 76, '#6db592')}
      {aloeLeaf(16, 74, '#6db592')}
      {aloeLeaf(0, 62, '#4e9a78')}
      {taperedPot('#f0b84c', '#d69e33')}
    </>
  },
  cactus: {
    name: 'Cactus',
    art: <>
      {leaf(0, 12, <>
        <rect x="46" y="32" width="28" height="80" rx="14" fill={LEAF} />
        <path
          d="M50 82H38a6 6 0 0 1-6-6V64M70 70H82a6 6 0 0 0 6-6V54"
          stroke={LEAF} strokeWidth="12" strokeLinecap="round"
        />
        <path d="M55 44V100M65 44V100" stroke={LIGHT} strokeWidth="2" strokeDasharray="4 5" />
        <circle cx="60" cy="31" r="6" fill="#f08fa0" />
      </>)}
      {taperedPot('#e98b5c', '#cf7446')}
    </>
  }
};

/** The neutral plant is for plants without an illustration, and for keys that this version doesn't know. */
export const drawingOf = (key: string | null) => key && Object.hasOwn(DRAWINGS, key) ? DRAWINGS[key] : NEUTRAL;
