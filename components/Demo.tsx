import React, { useState } from 'react';
import MathMonkeyAvatar, { type MonkeyMode } from './MathMonkeyAvatar';

// ─── All available modes ────────────────────────────────────
const MODES: MonkeyMode[] = [
  'idle',
  'dance',
  'walk',
  'throw-banana',
  'throw-confetti',
  'throw-present',
  'throw-easter-egg',
  'celebrate',
];

const LABELS: Record<MonkeyMode, string> = {
  'idle':             'Idle',
  'dance':            'Dance',
  'walk':             'Walk',
  'throw-banana':     'Throw Banana',
  'throw-confetti':   'Throw Confetti',
  'throw-present':    'Throw Present',
  'throw-easter-egg': 'Throw Egg',
  'celebrate':        'Celebrate',
};

const ICONS: Record<MonkeyMode, string> = {
  'idle':             '\uD83D\uDE0A',
  'dance':            '\uD83D\uDC83',
  'walk':             '\uD83D\uDEB6',
  'throw-banana':     '\uD83C\uDF4C',
  'throw-confetti':   '\uD83C\uDF8A',
  'throw-present':    '\uD83C\uDF81',
  'throw-easter-egg': '\uD83E\uDD5A',
  'celebrate':        '\uD83C\uDF89',
};

// ─── Demo page ──────────────────────────────────────────────
export default function Demo() {
  const [mode, setMode]       = useState<MonkeyMode>('idle');
  const [size, setSize]       = useState(220);
  const [mirrored, setMirror] = useState(false);
  const [animKey, setAnimKey] = useState(0);

  const pick = (m: MonkeyMode) => {
    setMode(m);
    setAnimKey(k => k + 1); // forces animation restart
  };

  return (
    <div style={S.page}>
      <h1 style={S.title}>MathMonkey Avatar</h1>

      {/* ── Avatar stage ── */}
      <div style={S.stage}>
        <MathMonkeyAvatar
          key={animKey}
          size={size}
          mode={mode}
          mirrored={mirrored}
          onClick={() => setAnimKey(k => k + 1)}
        />
      </div>

      {/* ── Mode selector ── */}
      <div style={S.row}>
        {MODES.map(m => (
          <button
            key={m}
            onClick={() => pick(m)}
            style={{
              ...S.btn,
              ...(mode === m ? S.btnOn : {}),
            }}
          >
            <span style={{ fontSize: 18 }}>{ICONS[m]}</span>{' '}
            {LABELS[m]}
          </button>
        ))}
      </div>

      {/* ── Controls ── */}
      <div style={S.controls}>
        <label style={S.label}>
          Size: {size}px
          <input
            type="range"
            min={80}
            max={400}
            value={size}
            onChange={e => setSize(+e.target.value)}
            style={{ marginLeft: 8, accentColor: '#D32F2F' }}
          />
        </label>
        <label style={S.label}>
          <input
            type="checkbox"
            checked={mirrored}
            onChange={e => setMirror(e.target.checked)}
            style={{ accentColor: '#D32F2F' }}
          />
          Mirror
        </label>
      </div>

      <p style={S.hint}>Click the monkey to replay the current animation.</p>
    </div>
  );
}

// ─── Styles ─────────────────────────────────────────────────
const S: Record<string, React.CSSProperties> = {
  page: {
    fontFamily: "'Nunito', system-ui, sans-serif",
    textAlign: 'center',
    padding: '2rem 1rem',
    background: 'linear-gradient(145deg, #FFF176, #FFB74D)',
    minHeight: '100vh',
    boxSizing: 'border-box',
  },
  title: {
    fontFamily: "'Fredoka One', 'Nunito', sans-serif",
    fontSize: '2.2rem',
    color: '#5C2710',
    margin: '0 0 0.5rem',
  },
  stage: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 340,
    margin: '0.5rem 0 1rem',
  },
  row: {
    display: 'flex',
    gap: 8,
    justifyContent: 'center',
    flexWrap: 'wrap' as const,
    marginBottom: '1rem',
  },
  btn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 4,
    padding: '8px 14px',
    borderRadius: 10,
    border: '2px solid #e0c9a8',
    background: '#fffaf0',
    color: '#5C2710',
    cursor: 'pointer',
    fontSize: 14,
    fontWeight: 700,
    fontFamily: "'Nunito', system-ui, sans-serif",
    transition: 'all 0.15s',
  },
  btnOn: {
    border: '2px solid #5C2710',
    background: '#5C2710',
    color: '#FFD700',
  },
  controls: {
    display: 'flex',
    gap: '2rem',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: '0.5rem',
  },
  label: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    fontSize: 14,
    fontWeight: 600,
    color: '#5C2710',
  },
  hint: {
    fontSize: 13,
    color: '#8B4513',
    opacity: 0.6,
    marginTop: 8,
  },
};
