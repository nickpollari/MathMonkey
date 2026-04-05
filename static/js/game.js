'use strict';

const state = {
  score: 0,
  attempts: 0,
  streak: 0,
  currentToken: null,
  difficulty: 'easy',
  isWaiting: false,
};

// ===== DOM references =====
const problemDisplay  = document.getElementById('problem-display');
const answerForm      = document.getElementById('answer-form');
const answerInput     = document.getElementById('answer-input');
const feedbackPanel   = document.getElementById('feedback-panel');
const feedbackIcon    = document.getElementById('feedback-icon');
const feedbackMessage = document.getElementById('feedback-message');
const scoreEl         = document.getElementById('score');
const attemptsEl      = document.getElementById('attempts');
const streakEl        = document.getElementById('streak');
const difficultyBtns  = document.querySelectorAll('.difficulty-btn');
const monkeyWrapper   = document.getElementById('monkey-wrapper');
const confettiCanvas  = document.getElementById('confetti-canvas');
const confettiCtx     = confettiCanvas.getContext('2d');

// ===== Core flow =====

async function fetchNewProblem() {
  problemDisplay.textContent = '...';
  answerInput.value = '';
  hideFeedback();
  state.isWaiting = false;

  try {
    const res = await fetch(`/api/problem?difficulty=${state.difficulty}`);
    if (!res.ok) throw new Error('Failed to fetch problem');
    const data = await res.json();
    state.currentToken = data.token;
    problemDisplay.textContent = `${data.operand_a} ${data.operator} ${data.operand_b} = ?`;
    answerInput.focus();
  } catch (err) {
    problemDisplay.textContent = 'Error loading problem. Retrying...';
    setTimeout(fetchNewProblem, 2000);
  }
}

async function submitAnswer() {
  if (state.isWaiting || !state.currentToken) return;

  const raw = answerInput.value.trim();
  if (raw === '') return;

  const answer = parseInt(raw, 10);
  if (isNaN(answer)) return;

  state.isWaiting = true;

  try {
    const res = await fetch('/api/answer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answer, token: state.currentToken }),
    });

    if (!res.ok) {
      showFeedback(false, '⚠️', 'Something went wrong. Getting a new problem...');
      setTimeout(fetchNewProblem, 2000);
      return;
    }

    const data = await res.json();
    state.attempts += 1;

    if (data.correct) {
      state.score  += 1;
      state.streak += 1;
      updateScoreDisplay();
      showFeedback(true, '✅', data.message);

      const bigStreak = state.streak >= 5;
      setMonkeyState(bigStreak ? 'celebrate-big' : 'celebrate');
      launchCelebration(bigStreak);

      setTimeout(fetchNewProblem, 1100);
    } else {
      state.streak = 0;
      updateScoreDisplay();
      showFeedback(false, '❌', `${data.message} The answer was ${data.correct_answer}.`);

      // Phase 1: angry wind-up and throw
      setMonkeyState('angry');
      setTimeout(throwBanana, 250);           // banana releases at peak of wind-up

      // Phase 2: slump into sad
      setTimeout(() => setMonkeyState('sad'), 680);

      setTimeout(fetchNewProblem, 2000);
    }
  } catch (err) {
    showFeedback(false, '⚠️', 'Network error. Retrying...');
    setTimeout(fetchNewProblem, 2000);
  }
}

// ===== UI helpers =====

function updateScoreDisplay() {
  scoreEl.textContent    = state.score;
  attemptsEl.textContent = state.attempts;
  streakEl.textContent   = state.streak;
}

function showFeedback(correct, icon, message) {
  feedbackPanel.classList.remove('hidden', 'correct', 'wrong');
  void feedbackPanel.offsetWidth;
  feedbackPanel.classList.add(correct ? 'correct' : 'wrong');
  feedbackIcon.textContent    = icon;
  feedbackMessage.textContent = message;
}

function hideFeedback() {
  feedbackPanel.classList.add('hidden');
  feedbackPanel.classList.remove('correct', 'wrong');
}

// ===== Monkey =====

let idleVarietyTimer = null;

function setMonkeyState(type) {
  if (idleVarietyTimer) {
    clearTimeout(idleVarietyTimer);
    idleVarietyTimer = null;
  }
  monkeyWrapper.classList.remove(
    'monkey-celebrate', 'monkey-celebrate-big',
    'monkey-sad', 'monkey-angry', 'monkey-thinking',
    'monkey-walk'
  );
  void monkeyWrapper.offsetWidth; // restart animation
  if (type !== 'idle') {
    monkeyWrapper.classList.add(`monkey-${type}`);
  }
}

// After action animations finish, return to idle bob and schedule idle variety
monkeyWrapper.addEventListener('animationend', (e) => {
  const actionAnims = ['monkey-jump', 'monkey-dance', 'monkey-sad-shake', 'monkey-throw'];
  if (actionAnims.includes(e.animationName)) {
    monkeyWrapper.classList.remove(
      'monkey-celebrate', 'monkey-celebrate-big',
      'monkey-sad', 'monkey-angry',
      'monkey-walk'
    );
    scheduleIdleVariety();
  }
  if (e.animationName === 'monkey-think') {
    monkeyWrapper.classList.remove('monkey-thinking');
  }
});

// Occasionally do a thinking head-tilt or walk while waiting for user input
function scheduleIdleVariety() {
  idleVarietyTimer = setTimeout(() => {
    if (!state.isWaiting) {
      if (Math.random() < 0.3) {
        // Walk variety: waddle for a few cycles then return to idle
        monkeyWrapper.classList.add('monkey-walk');
        idleVarietyTimer = setTimeout(() => {
          monkeyWrapper.classList.remove('monkey-walk');
          scheduleIdleVariety();
        }, 2100);
      } else {
        monkeyWrapper.classList.add('monkey-thinking');
      }
    }
  }, 2500 + Math.random() * 4500);
}

// ===== Canvas Particles (confetti + bananas) =====

const CONFETTI_COLORS = [
  '#FF6B6B', '#FFD93D', '#6BCB77', '#4D96FF',
  '#FF922B', '#CC5DE8', '#FF85A1', '#00D4AA',
];

// ===== Holiday Calendar =====

const HOLIDAY_THEMES = {
  'new-years':        { name: "New Year's",        emojis: ['🎆', '🥂', '🎉', '🎊', '🍾'], colors: ['#FFD700', '#C0C0C0', '#FFFFFF', '#4D96FF'] },
  'valentines':       { name: "Valentine's Day",   emojis: ['❤️', '💕', '🌹', '💝', '💘'], colors: ['#FF6B6B', '#FF85A1', '#CC5DE8', '#FF922B'] },
  'st-patricks':      { name: "St. Patrick's Day", emojis: ['☘️', '🍀', '🌈', '💚', '🪙'], colors: ['#6BCB77', '#00D4AA', '#FFD93D', '#228B22'] },
  'easter':           { name: 'Easter',            emojis: ['🥚', '🐣', '🐰', '🌷', '🐥'], colors: ['#FF85A1', '#CC5DE8', '#6BCB77', '#FFD93D'] },
  'mothers-day':      { name: "Mother's Day",      emojis: ['🌸', '💐', '🌺', '💝', '🌹'], colors: ['#FF85A1', '#CC5DE8', '#FF6B6B', '#FF922B'] },
  'fathers-day':      { name: "Father's Day",      emojis: ['👔', '🏆', '⭐', '🎁', '🧢'], colors: ['#4D96FF', '#FFD93D', '#6BCB77', '#FF922B'] },
  'independence-day': { name: 'Independence Day',  emojis: ['🎆', '🗽', '✨', '🧨', '🎇'], colors: ['#FF6B6B', '#FFFFFF', '#4D96FF'] },
  'halloween':        { name: 'Halloween',         emojis: ['🎃', '👻', '🦇', '🕷️', '🧙'], colors: ['#FF922B', '#CC5DE8', '#000000', '#6BCB77'] },
  'thanksgiving':     { name: 'Thanksgiving',      emojis: ['🦃', '🍂', '🥧', '🌽', '🍁'], colors: ['#FF922B', '#FFD93D', '#8B4513', '#6BCB77'] },
  'christmas':        { name: 'Christmas',         emojis: ['🎁', '🎄', '⭐', '🎅', '🦌'], colors: ['#FF6B6B', '#6BCB77', '#FFD93D', '#FFFFFF'] },
  'rosh-hashanah':    { name: 'Rosh Hashanah',     emojis: ['🍎', '🍯', '🔔', '📜', '🕎'], colors: ['#FFD700', '#FF922B', '#FFFFFF', '#4D96FF'] },
  'yom-kippur':       { name: 'Yom Kippur',        emojis: ['🕯️', '📖', '✡️', '🕊️', '🙏'], colors: ['#FFFFFF', '#C0C0C0', '#FFD700', '#4D96FF'] },
  'sukkot':           { name: 'Sukkot',            emojis: ['🌿', '🍋', '🌴', '🍎', '🍂'], colors: ['#6BCB77', '#FFD93D', '#FF922B', '#00D4AA'] },
  'hanukkah':         { name: 'Hanukkah',          emojis: ['🕎', '🪔', '✡️', '🎁', '🥯'], colors: ['#4D96FF', '#FFD700', '#FFFFFF', '#C0C0C0'] },
  'purim':            { name: 'Purim',             emojis: ['🎭', '👑', '🍪', '🎉', '🪘'], colors: ['#CC5DE8', '#FFD93D', '#FF6B6B', '#4D96FF'] },
  'passover':         { name: 'Passover',          emojis: ['🍷', '🫓', '🌿', '✡️', '🌺'], colors: ['#CC5DE8', '#FFD93D', '#6BCB77', '#FF6B6B'] },
  'shavuot':          { name: 'Shavuot',           emojis: ['📜', '🌾', '🥛', '🧀', '🌸'], colors: ['#FFFFFF', '#FFD93D', '#6BCB77', '#FF85A1'] },
  'tu-bishvat':       { name: 'Tu BiShvat',        emojis: ['🌳', '🌿', '🍇', '🌸', '🌱'], colors: ['#6BCB77', '#00D4AA', '#CC5DE8', '#FF85A1'] },
  'lag-baomer':       { name: "Lag BaOmer",        emojis: ['🔥', '🏹', '🎯', '⭐', '🌅'], colors: ['#FF922B', '#FF6B6B', '#FFD93D', '#4D96FF'] },
};

// Jewish holiday Gregorian dates by year: [month (1-based), day, duration in days]
const JEWISH_HOLIDAY_DATES = {
  2024: {
    'tu-bishvat': [1, 25, 1], 'purim': [3, 24, 1], 'passover': [4, 23, 8],
    'lag-baomer': [5, 26, 1], 'shavuot': [6, 12, 2], 'rosh-hashanah': [10, 3, 2],
    'yom-kippur': [10, 12, 1], 'sukkot': [10, 17, 7], 'hanukkah': [12, 26, 8],
  },
  2025: {
    'tu-bishvat': [2, 12, 1], 'purim': [3, 14, 1], 'passover': [4, 13, 8],
    'lag-baomer': [5, 16, 1], 'shavuot': [6, 2, 2], 'rosh-hashanah': [9, 23, 2],
    'yom-kippur': [10, 2, 1], 'sukkot': [10, 7, 7], 'hanukkah': [12, 15, 8],
  },
  2026: {
    'tu-bishvat': [2, 1, 1], 'purim': [3, 3, 1], 'passover': [4, 2, 8],
    'lag-baomer': [5, 5, 1], 'shavuot': [5, 22, 2], 'rosh-hashanah': [9, 12, 2],
    'yom-kippur': [9, 21, 1], 'sukkot': [9, 26, 7], 'hanukkah': [12, 5, 8],
  },
  2027: {
    'tu-bishvat': [1, 22, 1], 'purim': [3, 23, 1], 'passover': [4, 22, 8],
    'lag-baomer': [5, 25, 1], 'shavuot': [6, 11, 2], 'rosh-hashanah': [10, 2, 2],
    'yom-kippur': [10, 11, 1], 'sukkot': [10, 16, 7], 'hanukkah': [12, 25, 8],
  },
  2028: {
    'tu-bishvat': [2, 10, 1], 'purim': [3, 12, 1], 'passover': [4, 11, 8],
    'lag-baomer': [5, 14, 1], 'shavuot': [5, 31, 2], 'rosh-hashanah': [9, 21, 2],
    'yom-kippur': [9, 30, 1], 'sukkot': [10, 5, 7], 'hanukkah': [12, 13, 8],
  },
  2029: {
    'tu-bishvat': [1, 30, 1], 'purim': [3, 1, 1], 'passover': [3, 31, 8],
    'lag-baomer': [5, 3, 1], 'shavuot': [5, 20, 2], 'rosh-hashanah': [9, 10, 2],
    'yom-kippur': [9, 19, 1], 'sukkot': [9, 24, 7], 'hanukkah': [12, 2, 8],
  },
  2030: {
    'tu-bishvat': [1, 19, 1], 'purim': [3, 19, 1], 'passover': [4, 18, 8],
    'lag-baomer': [5, 21, 1], 'shavuot': [6, 7, 2], 'rosh-hashanah': [9, 28, 2],
    'yom-kippur': [10, 7, 1], 'sukkot': [10, 12, 7], 'hanukkah': [12, 22, 8],
  },
};

// Easter Sunday via the Anonymous Gregorian algorithm (computus)
function computeEaster(year) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31); // 1-indexed
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return [month, day];
}

// Nth weekday in a month → day-of-month (weekday: 0=Sun … 6=Sat)
function nthWeekdayOfMonth(year, month0, weekday, n) {
  const first = new Date(year, month0, 1);
  let diff = weekday - first.getDay();
  if (diff < 0) diff += 7;
  return 1 + diff + (n - 1) * 7;
}

function getHolidaysForYear(year) {
  const list = [];
  function add(theme, m1, day, dur) {
    list.push({ theme, year, month: m1 - 1, day, duration: dur || 1 });
  }

  // Fixed-date holidays
  add('new-years', 1, 1);
  add('valentines', 2, 14);
  add('st-patricks', 3, 17);
  add('independence-day', 7, 4);
  add('halloween', 10, 31);
  add('christmas', 12, 25);
  add('new-years', 12, 31);

  // Computed Western holidays
  const [eM, eD] = computeEaster(year);
  add('easter', eM, eD);
  add('mothers-day', 5, nthWeekdayOfMonth(year, 4, 0, 2));
  add('fathers-day', 6, nthWeekdayOfMonth(year, 5, 0, 3));
  add('thanksgiving', 11, nthWeekdayOfMonth(year, 10, 4, 4));

  // Jewish holidays from lookup
  const jh = JEWISH_HOLIDAY_DATES[year];
  if (jh) {
    for (const [theme, [m, d, dur]] of Object.entries(jh)) {
      add(theme, m, d, dur);
    }
  }

  return list;
}

// Detect active holiday once on page load (±3 day window around each holiday)
const activeHoliday = (function detectActiveHoliday() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const year = today.getFullYear();
  const BUFFER = 3;

  const allHolidays = [
    ...getHolidaysForYear(year - 1),
    ...getHolidaysForYear(year),
    ...getHolidaysForYear(year + 1),
  ];

  let closest = null;
  let closestDist = Infinity;

  for (const h of allHolidays) {
    const start = new Date(h.year, h.month, h.day);
    const windowStart = new Date(start);
    windowStart.setDate(windowStart.getDate() - BUFFER);
    const windowEnd = new Date(start);
    windowEnd.setDate(windowEnd.getDate() + (h.duration - 1) + BUFFER);

    if (today >= windowStart && today <= windowEnd) {
      const mid = new Date(start);
      mid.setDate(mid.getDate() + Math.floor((h.duration - 1) / 2));
      const dist = Math.abs(today.getTime() - mid.getTime());
      if (dist < closestDist) {
        closest = h.theme;
        closestDist = dist;
      }
    }
  }

  return closest ? HOLIDAY_THEMES[closest] : null;
})();

let canvasParticles = [];
let canvasFrame     = null;
let canvasTimeout   = null;

function startCanvasLoop() {
  if (canvasFrame)   cancelAnimationFrame(canvasFrame);
  if (canvasTimeout) clearTimeout(canvasTimeout);

  confettiCanvas.width  = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
  confettiCanvas.style.display = 'block';

  function drawFrame() {
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    let alive = 0;

    for (const p of canvasParticles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.rotation = (p.rotation || 0) + (p.rotSpeed || 0);

      // Fade out in the lower quarter
      if (p.y > confettiCanvas.height * 0.75) {
        p.opacity = Math.max(0, p.opacity - (p.fadeRate || 0.025));
      }
      // Emoji particles: fade if they fly off the sides
      if (p.emoji && (p.x < -80 || p.x > confettiCanvas.width + 80)) {
        p.opacity = Math.max(0, p.opacity - 0.06);
      }

      if (p.y < confettiCanvas.height + 60 && p.opacity > 0) alive++;
      if (p.opacity <= 0) continue;

      confettiCtx.save();
      confettiCtx.globalAlpha = p.opacity;

      if (p.emoji) {
        confettiCtx.translate(p.x, p.y);
        confettiCtx.rotate((p.rotation * Math.PI) / 180);
        confettiCtx.font = `${p.size}px serif`;
        confettiCtx.textAlign    = 'center';
        confettiCtx.textBaseline = 'middle';
        confettiCtx.fillText(p.emoji, 0, 0);
      } else if (p.isCircle) {
        confettiCtx.beginPath();
        confettiCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        confettiCtx.fillStyle = p.color;
        confettiCtx.fill();
      } else {
        confettiCtx.translate(p.x + p.w / 2, p.y + p.h / 2);
        confettiCtx.rotate((p.rotation * Math.PI) / 180);
        confettiCtx.fillStyle = p.color;
        confettiCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }

      confettiCtx.restore();
    }

    if (alive > 0) {
      canvasFrame = requestAnimationFrame(drawFrame);
    } else {
      confettiCanvas.style.display = 'none';
      canvasFrame = null;
      canvasParticles = [];
    }
  }

  canvasFrame = requestAnimationFrame(drawFrame);

  // Hard cap: 5 s
  canvasTimeout = setTimeout(() => {
    cancelAnimationFrame(canvasFrame);
    confettiCanvas.style.display = 'none';
    canvasFrame = null;
    canvasParticles = [];
  }, 5000);
}

// Add confetti pieces to canvasParticles.
// startX/startY = null → random across top of screen (falling rain).
// opts: { vy, vxBias, vxSpread, gravity, fadeRate }
// colors: optional palette override (defaults to CONFETTI_COLORS)
function addConfettiParticles(startX, startY, count, opts, colors) {
  const palette = colors || CONFETTI_COLORS;
  const W = window.innerWidth;
  for (let i = 0; i < count; i++) {
    const isCircle = Math.random() < 0.25;
    canvasParticles.push({
      x: startX !== null ? startX + (Math.random() - 0.5) * 22 : Math.random() * W,
      y: startY !== null ? startY + (Math.random() - 0.5) * 12 : -(Math.random() * 400 + 10),
      w: isCircle ? 0 : (Math.random() * 12 + 5),
      h: isCircle ? 0 : (Math.random() * 7  + 4),
      r: isCircle ? (Math.random() * 7  + 3) : 0,
      isCircle,
      color:    palette[Math.floor(Math.random() * palette.length)],
      rotation: Math.random() * 360,
      rotSpeed: (Math.random() - 0.5) * 10,
      vx:       (opts.vxBias || 0) + (Math.random() - 0.5) * (opts.vxSpread || 4),
      vy:       opts.vy !== undefined ? opts.vy + (Math.random() - 0.5) * 3 : (Math.random() * 3.5 + 1.5),
      gravity:  opts.gravity  || 0.07,
      opacity:  1,
      fadeRate: opts.fadeRate || 0.025,
    });
  }
}

// Add holiday-themed emoji particles (same physics model as confetti)
function addEmojiParticles(startX, startY, count, opts, emojis) {
  const W = window.innerWidth;
  for (let i = 0; i < count; i++) {
    canvasParticles.push({
      emoji:    emojis[Math.floor(Math.random() * emojis.length)],
      x:        startX !== null ? startX + (Math.random() - 0.5) * 22 : Math.random() * W,
      y:        startY !== null ? startY + (Math.random() - 0.5) * 12 : -(Math.random() * 400 + 10),
      rotation: Math.random() * 360,
      rotSpeed: (Math.random() - 0.5) * 10,
      vx:       (opts.vxBias || 0) + (Math.random() - 0.5) * (opts.vxSpread || 4),
      vy:       opts.vy !== undefined ? opts.vy + (Math.random() - 0.5) * 3 : (Math.random() * 3.5 + 1.5),
      gravity:  opts.gravity || 0.07,
      size:     14 + Math.random() * 12,
      opacity:  1,
      fadeRate: opts.fadeRate || 0.025,
    });
  }
}

// Monkey throws confetti (or holiday-themed items) from raised hands + full-screen rain
function launchCelebration(big) {
  canvasParticles = [];
  confettiCanvas.width  = window.innerWidth;
  confettiCanvas.height = window.innerHeight;

  const rect = monkeyWrapper.getBoundingClientRect();
  // Raised arm hand positions in SVG: left≈(17,135), right≈(203,135) in 220×300 viewBox
  const lx = rect.left + (17  / 220) * rect.width;
  const ly = rect.top  + (135 / 300) * rect.height;
  const rx = rect.left + (203 / 220) * rect.width;
  const ry = rect.top  + (135 / 300) * rect.height;

  const handCount   = big ? 70 : 45;
  const screenCount = big ? 210 : 130;

  const handOptsL = { vy: -14, vxBias: -3, vxSpread: 10, gravity: 0.14, fadeRate: 0.019 };
  const handOptsR = { vy: -14, vxBias:  3, vxSpread: 10, gravity: 0.14, fadeRate: 0.019 };

  if (activeHoliday) {
    // Holiday mode: mix of themed emoji particles + holiday-colored confetti
    const emojiHand   = Math.ceil(handCount * 0.55);
    const confHand    = handCount - emojiHand;
    const emojiScreen = Math.ceil(screenCount * 0.45);
    const confScreen  = screenCount - emojiScreen;

    addEmojiParticles(lx, ly, emojiHand, handOptsL, activeHoliday.emojis);
    addEmojiParticles(rx, ry, emojiHand, handOptsR, activeHoliday.emojis);
    addConfettiParticles(lx, ly, confHand, handOptsL, activeHoliday.colors);
    addConfettiParticles(rx, ry, confHand, handOptsR, activeHoliday.colors);

    setTimeout(() => {
      addEmojiParticles(null, null, emojiScreen, {}, activeHoliday.emojis);
      addConfettiParticles(null, null, confScreen, {}, activeHoliday.colors);
    }, 150);
  } else {
    // Standard confetti
    addConfettiParticles(lx, ly, handCount, handOptsL);
    addConfettiParticles(rx, ry, handCount, handOptsR);
    setTimeout(() => addConfettiParticles(null, null, screenCount, {}), 150);
  }

  startCanvasLoop();
}

// Monkey hurls bananas upward toward the problem card
function throwBanana() {
  const rect = monkeyWrapper.getBoundingClientRect();
  // Throw arm hand in SVG: ≈(200, 123) in 220×300 viewBox
  const hx = rect.left + (200 / 220) * rect.width;
  const hy = rect.top  + (123 / 300) * rect.height;

  canvasParticles = [];
  confettiCanvas.width  = window.innerWidth;
  confettiCanvas.height = window.innerHeight;

  const count = 2 + Math.floor(Math.random() * 2);
  for (let i = 0; i < count; i++) {
    canvasParticles.push({
      emoji:    '🍌',
      x:        hx + (Math.random() - 0.5) * 16,
      y:        hy + (Math.random() - 0.5) * 12,
      vx:       -(4 + Math.random() * 4) - i * 0.5,
      vy:       -(11 + Math.random() * 4),  // strong upward arc toward problem card
      gravity:  0.22,
      rotation: Math.random() * 360,
      rotSpeed: (Math.random() - 0.5) * 22,
      size:     26 + Math.random() * 10,
      opacity:  1,
      fadeRate: 0.03,
    });
  }

  startCanvasLoop();
}

// ===== Event listeners =====

answerForm.addEventListener('submit', (e) => {
  e.preventDefault();
  submitAnswer();
});

difficultyBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    if (btn.dataset.difficulty === state.difficulty) return;
    difficultyBtns.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.difficulty = btn.dataset.difficulty;
    state.streak = 0;
    updateScoreDisplay();

    // Brief walk while transitioning to new difficulty
    setMonkeyState('walk');
    setTimeout(() => {
      setMonkeyState('idle');
      fetchNewProblem();
      scheduleIdleVariety();
    }, 700);
  });
});

// ===== Init =====
fetchNewProblem();
