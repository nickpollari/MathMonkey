import React, { useMemo } from 'react';

// ═══════════════════════════════════════════════════════════════
//  Public types
// ═══════════════════════════════════════════════════════════════

export type MonkeyMode =
  | 'idle'
  | 'dance'
  | 'walk'
  | 'throw-banana'
  | 'throw-confetti'
  | 'throw-present'
  | 'throw-easter-egg'
  | 'celebrate';

export interface MathMonkeyAvatarProps {
  /** Width in px (height scales proportionally). Default 200. */
  size?: number;
  /** Current animation / expression mode. Default 'idle'. */
  mode?: MonkeyMode;
  /** Extra CSS class on the root <svg>. */
  className?: string;
  /** Click handler on the whole avatar. */
  onClick?: () => void;
  /** Mirror horizontally. Default false. */
  mirrored?: boolean;
}

// ═══════════════════════════════════════════════════════════════
//  Palette — single source of truth for every colour
// ═══════════════════════════════════════════════════════════════

const P = {
  fur:      '#5C2E12',
  paw:      '#D4A76A',
  furDk:    '#5C2E12',
  face:     '#D4A76A',
  cheek:    '#E8845A',
  cap:      '#CC2222',
  brim:     '#AA1818',
  brimUn:   '#881010',
  band:     '#991515',
  shirt:    '#D32F2F',
  star:     '#FFD700',
  eyeW:     '#fff',
  pupil:    '#1A0A00',
  nose:     '#3D1800',
  nostril:  '#1A0800',
  mouth:    '#3D1800',
  tongue:   '#C41230',
  brow:     '#3D1800',
  spkA:     '#FFD700',
  spkB:     '#FF69B4',
  spkC:     '#FF6B6B',
  spkD:     '#6BCB77',
  banana:   '#FFE135',
  banDk:    '#D4A017',
  gift:     '#FF4444',
  ribbon:   '#FFD700',
  eggA:     '#FF85A1',
  eggB:     '#CC5DE8',
  eggC:     '#6BCB77',
  eggD:     '#FFD93D',
  confetti: ['#FF6B6B', '#FFD93D', '#6BCB77', '#4D96FF', '#CC5DE8', '#FF922B'],
} as const;

// ═══════════════════════════════════════════════════════════════
//  Expression resolver — maps mode → visible parts
// ═══════════════════════════════════════════════════════════════

type Eyes = 'normal' | 'star';
type Mouth = 'happy' | 'open';
type Brows = 'normal' | 'angry';
type Arms = 'down' | 'up' | 'throw' | 'swing';

interface Expr {
  eyes: Eyes;
  mouth: Mouth;
  brows: Brows;
  arms: Arms;
  sparkles: boolean;
}

function expr(mode: MonkeyMode): Expr {
  const r = (eyes: Eyes, mouth: Mouth, brows: Brows, arms: Arms, sparkles: boolean): Expr =>
    ({ eyes, mouth, brows, arms, sparkles });
  switch (mode) {
    case 'idle':             return r('normal', 'happy',  'normal', 'down',  false);
    case 'walk':             return r('normal', 'happy',  'normal', 'swing', false);
    case 'dance':            return r('star',   'open',   'normal', 'up',    true);
    case 'celebrate':        return r('star',   'open',   'normal', 'up',    true);
    case 'throw-confetti':   return r('star',   'open',   'normal', 'up',    true);
    case 'throw-banana':     return r('normal', 'open',   'angry',  'throw', false);
    case 'throw-present':    return r('normal', 'happy',  'normal', 'throw', false);
    case 'throw-easter-egg': return r('normal', 'happy',  'normal', 'throw', false);
  }
}

// ═══════════════════════════════════════════════════════════════
//  CSS mode-class mapping
// ═══════════════════════════════════════════════════════════════

function modeCls(mode: MonkeyMode): string {
  switch (mode) {
    case 'idle':           return 'idle';
    case 'dance':          return 'dance';
    case 'walk':           return 'walk';
    case 'celebrate':      return 'celeb';
    case 'throw-confetti': return 'tconf';
    default:               return 'throw'; // banana / present / egg
  }
}

// ═══════════════════════════════════════════════════════════════
//  Scoped keyframes + mode rules
//  Every class / animation name starts with `$` (the unique prefix)
// ═══════════════════════════════════════════════════════════════

function buildCSS($: string): string {
  return `
/* ─── keyframes ───────────────────────────── */
@keyframes ${$}bob {
  0%, 100% { transform: translateY(0) rotate(0deg); }
  50%      { transform: translateY(-6px) rotate(0.8deg); }
}
@keyframes ${$}dance {
  0%   { transform: translateY(0)     rotate(0deg)   scale(1); }
  10%  { transform: translateY(-14px) rotate(-10deg) scale(1.08); }
  22%  { transform: translateY(-22px) rotate(12deg)  scale(1.14); }
  35%  { transform: translateY(-16px) rotate(-8deg)  scale(1.08); }
  48%  { transform: translateY(-28px) rotate(11deg)  scale(1.16); }
  60%  { transform: translateY(-18px) rotate(-9deg)  scale(1.10); }
  72%  { transform: translateY(-10px) rotate(6deg)   scale(1.05); }
  85%  { transform: translateY(-4px)  rotate(-2deg)  scale(1.02); }
  100% { transform: translateY(0)     rotate(0deg)   scale(1); }
}
@keyframes ${$}walkB {
  0%, 100% { transform: translateY(0); }
  25%, 75% { transform: translateY(-3px); }
}
@keyframes ${$}legL {
  0%, 100% { transform: rotate(0deg); }
  50%      { transform: rotate(25deg); }
}
@keyframes ${$}legR {
  0%, 100% { transform: rotate(0deg); }
  50%      { transform: rotate(-25deg); }
}
@keyframes ${$}aswL {
  0%, 100% { transform: rotate(0deg); }
  50%      { transform: rotate(-18deg); }
}
@keyframes ${$}aswR {
  0%, 100% { transform: rotate(0deg); }
  50%      { transform: rotate(18deg); }
}
@keyframes ${$}thrw {
  0%   { transform: translateX(0)     rotate(0deg); }
  18%  { transform: translateX(-10px) rotate(-7deg); }
  40%  { transform: translateX(-16px) rotate(-12deg); }
  62%  { transform: translateX(14px)  rotate(10deg); }
  78%  { transform: translateX(5px)   rotate(3deg); }
  100% { transform: translateX(0)     rotate(0deg); }
}
@keyframes ${$}proj {
  0%   { transform: translate(0,0)          rotate(0deg);  opacity: 0; }
  8%   { opacity: 1; }
  100% { transform: translate(-130px,-190px) rotate(540deg); opacity: 0; }
}
@keyframes ${$}jump {
  0%   { transform: translateY(0)     scale(1)    rotate(0deg); }
  12%  { transform: translateY(-15px) scale(1.06) rotate(-3deg); }
  30%  { transform: translateY(-48px) scale(1.18) rotate(5deg); }
  50%  { transform: translateY(-62px) scale(1.24) rotate(-4deg); }
  65%  { transform: translateY(-38px) scale(1.13) rotate(3deg); }
  80%  { transform: translateY(-12px) scale(1.04) rotate(-1deg); }
  92%  { transform: translateY(-2px)  scale(1.01) rotate(0deg); }
  100% { transform: translateY(0)     scale(1)    rotate(0deg); }
}
@keyframes ${$}spark {
  0%, 100% { opacity: 0; transform: scale(0.5); }
  50%      { opacity: 1; transform: scale(1.3); }
}
@keyframes ${$}c1 { 0%{transform:translate(0,0) rotate(0);opacity:0}8%{opacity:1}100%{transform:translate(-80px,-170px) rotate(400deg);opacity:0} }
@keyframes ${$}c2 { 0%{transform:translate(0,0) rotate(0);opacity:0}8%{opacity:1}100%{transform:translate(-30px,-200px) rotate(-300deg);opacity:0} }
@keyframes ${$}c3 { 0%{transform:translate(0,0) rotate(0);opacity:0}8%{opacity:1}100%{transform:translate(30px,-185px) rotate(350deg);opacity:0} }
@keyframes ${$}c4 { 0%{transform:translate(0,0) rotate(0);opacity:0}8%{opacity:1}100%{transform:translate(70px,-165px) rotate(-280deg);opacity:0} }
@keyframes ${$}c5 { 0%{transform:translate(0,0) rotate(0);opacity:0}8%{opacity:1}100%{transform:translate(-55px,-150px) rotate(320deg);opacity:0} }
@keyframes ${$}c6 { 0%{transform:translate(0,0) rotate(0);opacity:0}8%{opacity:1}100%{transform:translate(50px,-195px) rotate(-360deg);opacity:0} }

/* ─── base styles ─────────────────────────── */
.${$}mn { transform-origin: 110px 160px; }
.${$}sk,
.${$}pj,
.${$}cf { transform-box: fill-box; transform-origin: center; }

/* ─── idle ────────────────────────────────── */
.${$}idle .${$}mn { animation: ${$}bob 2.5s ease-in-out infinite; }

/* ─── dance ───────────────────────────────── */
.${$}dance .${$}mn { animation: ${$}dance 1.0s ease-out infinite; }

/* ─── walk ────────────────────────────────── */
.${$}walk .${$}mn { animation: ${$}walkB 0.7s ease-in-out infinite; }
.${$}walk .${$}ll { transform-origin: 90px 250px;  animation: ${$}legL 0.7s ease-in-out infinite; }
.${$}walk .${$}lr { transform-origin: 130px 250px; animation: ${$}legR 0.7s ease-in-out infinite 0.35s; }
.${$}walk .${$}al { transform-origin: 68px 196px;  animation: ${$}aswL 0.7s ease-in-out infinite 0.35s; }
.${$}walk .${$}ar { transform-origin: 152px 196px; animation: ${$}aswR 0.7s ease-in-out infinite; }

/* ─── throw (banana / present / egg) ──────── */
.${$}throw .${$}mn { animation: ${$}thrw 0.85s ease-out; }
.${$}throw .${$}pj { animation: ${$}proj 0.85s ease-out 0.35s forwards; opacity: 0; }

/* ─── celebrate ───────────────────────────── */
.${$}celeb .${$}mn { animation: ${$}jump 0.90s ease-out; }

/* ─── throw-confetti ──────────────────────── */
.${$}tconf .${$}mn { animation: ${$}jump 0.80s ease-out; }
.${$}tconf .${$}cf1 { animation: ${$}c1 0.80s ease-out 0.22s forwards; opacity: 0; }
.${$}tconf .${$}cf2 { animation: ${$}c2 0.80s ease-out 0.25s forwards; opacity: 0; }
.${$}tconf .${$}cf3 { animation: ${$}c3 0.80s ease-out 0.23s forwards; opacity: 0; }
.${$}tconf .${$}cf4 { animation: ${$}c4 0.80s ease-out 0.27s forwards; opacity: 0; }
.${$}tconf .${$}cf5 { animation: ${$}c5 0.80s ease-out 0.24s forwards; opacity: 0; }
.${$}tconf .${$}cf6 { animation: ${$}c6 0.80s ease-out 0.26s forwards; opacity: 0; }

/* ─── sparkles (shared by dance/celeb/tconf) */
.${$}celeb .${$}sk,
.${$}dance .${$}sk,
.${$}tconf .${$}sk {
  transform-box: fill-box;
  transform-origin: center;
  animation: ${$}spark 0.50s ease-in-out infinite;
}
`;
}

// ═══════════════════════════════════════════════════════════════
//  Sub-components (pure SVG groups)
// ═══════════════════════════════════════════════════════════════

/* ── Tail ──────────────────────────────────────────────────── */
function Tail() {
  return (
    <g>
      <path
        d="M 156 224 C 186 214 198 184 192 160 C 188 142 176 136 168 142 C 160 148 164 162 174 162 C 182 162 184 152 178 148"
        stroke={P.fur} strokeWidth={8} fill="none" strokeLinecap="round"
      />
      <circle cx={178} cy={148} r={5} fill="#7A4525" />
    </g>
  );
}

/* ── Legs ──────────────────────────────────────────────────── */
function Legs({ $: p }: { $: string }) {
  return (
    <g>
      <g className={`${p}ll`}>
        <path d="M 86 246 Q 72 264 66 276" stroke={P.fur} strokeWidth={16} fill="none" strokeLinecap="round" />
        <ellipse cx={62} cy={282} rx={28} ry={11} fill={P.face} />
      </g>
      <g className={`${p}lr`}>
        <path d="M 134 246 Q 148 264 154 276" stroke={P.fur} strokeWidth={16} fill="none" strokeLinecap="round" />
        <ellipse cx={158} cy={282} rx={28} ry={11} fill={P.face} />
      </g>
    </g>
  );
}

/* ── Body & Shirt ─────────────────────────────────────────── */
function Body() {
  return (
    <g>
      {/* Ears — big and prominent, slightly below head center */}
      <circle cx={36} cy={94} r={26} fill={P.fur} />
      <circle cx={36} cy={94} r={16} fill={P.face} />
      <circle cx={184} cy={94} r={26} fill={P.fur} />
      <circle cx={184} cy={94} r={16} fill={P.face} />

      {/* Torso — compact, narrower than head */}
      <ellipse cx={110} cy={214} rx={38} ry={34} fill={P.fur} />

      {/* Red shirt with single large star + sleeve caps */}
      <ellipse cx={110} cy={208} rx={33} ry={28} fill={P.shirt} />
      <text x={110} y={218} fontSize={28} fill={P.star} textAnchor="middle" fontFamily="serif">&#9733;</text>
      <ellipse cx={72} cy={197} rx={10} ry={7} fill="#C62828" />
      <ellipse cx={148} cy={197} rx={10} ry={7} fill="#C62828" />

      {/* Belly — tan patch below shirt */}
      <ellipse cx={110} cy={234} rx={22} ry={11} fill={P.face} />

      {/* Neck */}
      <ellipse cx={110} cy={170} rx={12} ry={14} fill={P.fur} />
    </g>
  );
}

/* ── Arms (various poses, behind head) ────────────────────── */
function ArmsDown() {
  return (
    <g>
      <path d="M 68 196 Q 44 214 38 230" stroke={P.fur} strokeWidth={14} fill="none" strokeLinecap="round" />
      <circle cx={36} cy={232} r={11} fill={P.paw} />
      <path d="M 152 196 Q 176 214 182 230" stroke={P.fur} strokeWidth={14} fill="none" strokeLinecap="round" />
      <circle cx={184} cy={232} r={11} fill={P.paw} />
    </g>
  );
}

function ArmsUp() {
  return (
    <g>
      <path d="M 66 190 Q 38 162 20 138" stroke={P.fur} strokeWidth={14} fill="none" strokeLinecap="round" />
      <circle cx={17} cy={135} r={11} fill={P.paw} />
      <path d="M 154 190 Q 182 162 200 138" stroke={P.fur} strokeWidth={14} fill="none" strokeLinecap="round" />
      <circle cx={203} cy={135} r={11} fill={P.paw} />
    </g>
  );
}

function ArmsSwing({ $: p }: { $: string }) {
  return (
    <g>
      <g className={`${p}al`}>
        <path d="M 68 196 Q 44 214 38 230" stroke={P.fur} strokeWidth={14} fill="none" strokeLinecap="round" />
        <circle cx={36} cy={232} r={11} fill={P.paw} />
      </g>
      <g className={`${p}ar`}>
        <path d="M 152 196 Q 176 214 182 230" stroke={P.fur} strokeWidth={14} fill="none" strokeLinecap="round" />
        <circle cx={184} cy={232} r={11} fill={P.paw} />
      </g>
    </g>
  );
}

function ArmThrowBehind() {
  return (
    <g>
      <path d="M 68 196 Q 44 214 38 230" stroke={P.fur} strokeWidth={14} fill="none" strokeLinecap="round" />
      <circle cx={36} cy={232} r={11} fill={P.paw} />
    </g>
  );
}

function ArmThrowFront() {
  return (
    <g>
      <path d="M 154 186 Q 186 156 198 126" stroke={P.fur} strokeWidth={14} fill="none" strokeLinecap="round" />
      <circle cx={200} cy={123} r={11} fill={P.paw} />
    </g>
  );
}

/* ── Head (head + face + cap) ─────────────────────────────── */
function Head() {
  return (
    <g>
      {/* Skull — large round head */}
      <circle cx={110} cy={90} r={60} fill={P.fur} />

      {/* Face — mask/shield shape: wide at cheeks, tapers to chin */}
      <path d="M 66 82 C 66 70 84 66 110 66 C 136 66 154 70 154 82 C 158 98 160 112 154 130 C 148 146 132 154 110 154 C 88 154 72 146 66 130 C 60 112 62 98 66 82 Z" fill={P.face} />

      {/* Rosy cheeks */}
      <ellipse cx={68}  cy={118} rx={10} ry={7} fill={P.cheek} opacity={0.28} />
      <ellipse cx={152} cy={118} rx={10} ry={7} fill={P.cheek} opacity={0.28} />

      {/* Cap — proportional brim, white shine highlight */}
      <path d="M 50 72 Q 54 24 110 20 Q 166 24 170 72 Z" fill={P.cap} />
      <ellipse cx={110} cy={74} rx={66} ry={13} fill={P.brimUn} />
      <ellipse cx={110} cy={71} rx={64} ry={10} fill={P.brim} />
      <path d="M 50 72 Q 110 83 170 72" stroke={P.band} strokeWidth={3} fill="none" />
      <ellipse cx={130} cy={42} rx={14} ry={9} fill="white" opacity={0.38} transform="rotate(-15 130 42)" />
      {/* Subtle shadow under brim for depth */}
      <ellipse cx={110} cy={80} rx={56} ry={7} fill="#3D1800" opacity={0.10} />
    </g>
  );
}

/* ── Eyes ──────────────────────────────────────────────────── */
function NormalEyes() {
  return (
    <g>
      <ellipse cx={90}  cy={100} rx={16} ry={15} fill={P.eyeW} />
      <circle  cx={93}  cy={103} r={8}  fill={P.pupil} />
      <circle  cx={97}  cy={95}  r={4}  fill={P.eyeW} />
      <ellipse cx={130} cy={100} rx={16} ry={15} fill={P.eyeW} />
      <circle  cx={127} cy={103} r={8}  fill={P.pupil} />
      <circle  cx={123} cy={95}  r={4}  fill={P.eyeW} />
    </g>
  );
}

function StarEyes() {
  return (
    <g>
      <ellipse cx={90}  cy={100} rx={16} ry={15} fill={P.star} />
      <text x={90}  y={108} textAnchor="middle" fontSize={20} fill="white" fontFamily="serif">&#9733;</text>
      <ellipse cx={130} cy={100} rx={16} ry={15} fill={P.star} />
      <text x={130} y={108} textAnchor="middle" fontSize={20} fill="white" fontFamily="serif">&#9733;</text>
    </g>
  );
}

/* ── Eyebrows ─────────────────────────────────────────────── */
function NormalBrows() {
  return (
    <g>
      <path d="M 76 86 Q 90 80 104 86"   stroke={P.brow} strokeWidth={2.5} fill="none" strokeLinecap="round" />
      <path d="M 116 86 Q 130 80 144 86" stroke={P.brow} strokeWidth={2.5} fill="none" strokeLinecap="round" />
    </g>
  );
}

function AngryBrows() {
  return (
    <g>
      <path d="M 76 84 Q 90 92 104 86"   stroke={P.brow} strokeWidth={3} fill="none" strokeLinecap="round" />
      <path d="M 116 86 Q 130 92 144 84" stroke={P.brow} strokeWidth={3} fill="none" strokeLinecap="round" />
    </g>
  );
}

/* ── Nose ──────────────────────────────────────────────────── */
function Nose() {
  return (
    <g>
      <ellipse cx={110} cy={120} rx={7} ry={4} fill={P.nose} />
      <circle cx={106} cy={119} r={2} fill={P.nostril} />
      <circle cx={114} cy={119} r={2} fill={P.nostril} />
    </g>
  );
}

/* ── Mouth ─────────────────────────────────────────────────── */
function HappyMouth() {
  return (
    <path d="M 76 130 Q 110 158 144 130" stroke={P.mouth} strokeWidth={3.5} fill="none" strokeLinecap="round" />
  );
}

function OpenMouth() {
  return (
    <g>
      <ellipse cx={110} cy={140} rx={26} ry={18} fill={P.mouth} />
      <ellipse cx={110} cy={142} rx={20} ry={14} fill={P.tongue} />
    </g>
  );
}

/* ── Sparkles ─────────────────────────────────────────────── */
function Sparkles({ $: p }: { $: string }) {
  const sparks = [
    { x: 28,  y: 76,  sz: 16, fill: P.spkA, ch: '\u2726', delay: '0s' },
    { x: 170, y: 70,  sz: 18, fill: P.spkA, ch: '\u2605', delay: '0.10s' },
    { x: 178, y: 102, sz: 12, fill: P.spkB, ch: '\u2726', delay: '0.20s' },
    { x: 20,  y: 108, sz: 14, fill: P.spkB, ch: '\u2605', delay: '0.30s' },
    { x: 96,  y: 29,  sz: 10, fill: P.spkC, ch: '\u2726', delay: '0.15s' },
    { x: 119, y: 29,  sz: 9,  fill: P.spkD, ch: '\u2726', delay: '0.25s' },
  ];
  return (
    <g>
      {sparks.map((s, i) => (
        <text
          key={i}
          className={`${p}sk`}
          x={s.x} y={s.y} fontSize={s.sz} fill={s.fill}
          fontFamily="serif"
          style={{ animationDelay: s.delay }}
        >
          {s.ch}
        </text>
      ))}
    </g>
  );
}

/* ── Projectiles ──────────────────────────────────────────── */

function BananaProjectile({ $: p }: { $: string }) {
  return (
    <g transform="translate(200 123)">
      <g className={`${p}pj`}>
        <path
          d="M -4 6 Q -8 0 -4 -8 Q 2 -12 8 -6 Q 10 -2 6 4 Q 2 8 -4 6 Z"
          fill={P.banana} stroke={P.banDk} strokeWidth={0.8}
        />
        <path d="M -2 -7 Q 0 -10 2 -8" stroke={P.banDk} strokeWidth={0.8} fill="none" />
      </g>
    </g>
  );
}

function PresentProjectile({ $: p }: { $: string }) {
  return (
    <g transform="translate(200 123)">
      <g className={`${p}pj`}>
        <rect x={-9} y={-7} width={18} height={14} rx={2} fill={P.gift} />
        <line x1={-9} y1={0} x2={9} y2={0} stroke={P.ribbon} strokeWidth={2.5} />
        <line x1={0} y1={-7} x2={0} y2={7} stroke={P.ribbon} strokeWidth={2.5} />
        <path d="M 0 -7 Q -5 -14 -9 -7" stroke={P.ribbon} strokeWidth={1.5} fill="none" />
        <path d="M 0 -7 Q 5 -14 9 -7"   stroke={P.ribbon} strokeWidth={1.5} fill="none" />
      </g>
    </g>
  );
}

function EasterEggProjectile({ $: p }: { $: string }) {
  return (
    <g transform="translate(200 123)">
      <g className={`${p}pj`}>
        <ellipse cx={0} cy={0} rx={7} ry={10} fill={P.eggA} />
        <path d="M -7 -2 Q 0 2 7 -2"  stroke={P.eggB} strokeWidth={1.8} fill="none" />
        <path d="M -6 3 Q 0 7 6 3"     stroke={P.eggC} strokeWidth={1.5} fill="none" />
        <circle cx={-2} cy={-5} r={1.5} fill={P.eggD} />
        <circle cx={3}  cy={-5} r={1}   fill={P.eggD} />
        <circle cx={0}  cy={7}  r={1.2} fill={P.eggD} />
      </g>
    </g>
  );
}

function ConfettiProjectiles({ $: p }: { $: string }) {
  return (
    <g>
      {P.confetti.map((color, i) => (
        <g key={i} transform={`translate(${55 + i * 22} 143)`}>
          <rect
            className={`${p}cf ${p}cf${i + 1}`}
            x={-4} y={-4} width={8} height={8} rx={1}
            fill={color}
          />
        </g>
      ))}
    </g>
  );
}

// ═══════════════════════════════════════════════════════════════
//  Main component
// ═══════════════════════════════════════════════════════════════

const MathMonkeyAvatar: React.FC<MathMonkeyAvatarProps> = ({
  size = 200,
  mode = 'idle',
  className = '',
  onClick,
  mirrored = false,
}) => {
  // Unique prefix for scoped CSS — stable per component instance
  const $ = useMemo(() => `mm${Math.random().toString(36).slice(2, 7)}_`, []);
  const css = useMemo(() => buildCSS($), [$]);
  const e = expr(mode);
  const mc = modeCls(mode);

  return (
    <svg
      viewBox="0 0 220 300"
      width={size}
      height={size * (300 / 220)}
      className={className}
      onClick={onClick}
      xmlns="http://www.w3.org/2000/svg"
      aria-label="MathMonkey avatar"
      style={{
        transform: mirrored ? 'scaleX(-1)' : undefined,
        cursor: onClick ? 'pointer' : undefined,
        overflow: 'visible',
      }}
    >
      <style>{css}</style>

      {/* Outer group carries the mode class; inner group carries the animation */}
      <g className={`${$}${mc}`}>
        <g className={`${$}mn`}>

          {/* ── Layer 1: Tail ── */}
          <Tail />

          {/* ── Layer 2: Legs ── */}
          <Legs $={$} />

          {/* ── Layer 3: Body + Shirt + Ears ── */}
          <Body />

          {/* ── Layer 4: Arms behind head ── */}
          {e.arms === 'down'  && <ArmsDown />}
          {e.arms === 'up'    && <ArmsUp />}
          {e.arms === 'swing' && <ArmsSwing $={$} />}
          {e.arms === 'throw' && <ArmThrowBehind />}

          {/* ── Layer 5: Head + Cap ── */}
          <Head />

          {/* ── Layer 6: Face details ── */}
          {e.eyes === 'normal' ? <NormalEyes /> : <StarEyes />}
          {e.brows === 'normal' ? <NormalBrows /> : <AngryBrows />}
          <Nose />
          {e.mouth === 'happy' ? <HappyMouth /> : <OpenMouth />}

          {/* ── Layer 7: Throw arm in front of head ── */}
          {e.arms === 'throw' && <ArmThrowFront />}

          {/* ── Layer 8: Effects ── */}
          {e.sparkles && <Sparkles $={$} />}

          {/* ── Layer 9: Projectiles ── */}
          {mode === 'throw-banana'      && <BananaProjectile $={$} />}
          {mode === 'throw-present'     && <PresentProjectile $={$} />}
          {mode === 'throw-easter-egg'  && <EasterEggProjectile $={$} />}
          {mode === 'throw-confetti'    && <ConfettiProjectiles $={$} />}

        </g>
      </g>
    </svg>
  );
};

export default MathMonkeyAvatar;
