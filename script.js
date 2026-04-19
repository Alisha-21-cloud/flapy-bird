
/* ═══════════════════════════════════════════════════
   FLAPPY BIRD  ·  script.js
   Sections:
     1. Canvas setup & sizing
     2. Game constants
     3. Game state & variables
     4. Asset / sprite helpers
     5. Sound helpers (Web Audio API)
     6. Bird logic
     7. Pipe logic
     8. Background / scenery
     9. Collision detection
    10. Scoring
    11. Input handling
    12. Game-state transitions
    13. Rendering
    14. Game loop
    15. Bootstrap
═══════════════════════════════════════════════════ */

'use strict';

/* ─────────────────────────────────────────────────
   1.  CANVAS SETUP & SIZING
───────────────────────────────────────────────── */
const canvas  = document.getElementById('gameCanvas');
const ctx     = canvas.getContext('2d');

const BASE_W  = 360;   // logical game width  (portrait-style)
const BASE_H  = 640;   // logical game height

/** Resize canvas to fit viewport while keeping aspect ratio */
function resizeCanvas () {
  const maxH    = window.innerHeight  - 80;   // leave room for HUD + padding
  const maxW    = window.innerWidth   - 24;
  const scale   = Math.min(maxW / BASE_W, maxH / BASE_H);
  const w       = Math.round(BASE_W * scale);
  const h       = Math.round(BASE_H * scale);

  canvas.style.width  = w + 'px';
  canvas.style.height = h + 'px';
  // Physical pixels = logical pixels (no DPR scaling needed for pixel art)
  canvas.width  = BASE_W;
  canvas.height = BASE_H;
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

/* ─────────────────────────────────────────────────
   2.  GAME CONSTANTS
───────────────────────────────────────────────── */
const GRAVITY       = 0.28;   // pixels/frame² downward pull
const JUMP_FORCE    = -5.5;   // velocity applied on flap
const BASE_SPEED    = 1.8;    // pipe scroll speed (px/frame)
const SPEED_INC     = 0.08;   // speed added per 5 points
const PIPE_WIDTH    = 58;
const PIPE_GAP      = 155;    // vertical gap between top/bottom pipe
const PIPE_INTERVAL = 1700;   // ms between pipe spawns
const GROUND_H      = 80;     // height of ground strip
const BIRD_W        = 38;
const BIRD_H        = 28;
const BIRD_X        = 90;     // fixed horizontal position

/* ─────────────────────────────────────────────────
   3.  GAME STATE & VARIABLES
───────────────────────────────────────────────── */
const STATE = { START: 0, PLAYING: 1, PAUSED: 2, OVER: 3 };
let gameState = STATE.START;

// Bird
let bird = {};

// Pipes array  [{x, topH, passed}]
let pipes = [];
let lastPipeTime = 0;

// Score
let score    = 0;
let highScore = parseInt(localStorage.getItem('flappyHS') || '0', 10);

// Difficulty
let pipeSpeed = BASE_SPEED;

// Frame counter (for wing animation)
let frame = 0;

// Cloud positions for parallax background
let clouds = [
  { x: 60,  y: 60,  r: 22, s: 0.3 },
  { x: 180, y: 100, r: 18, s: 0.5 },
  { x: 290, y: 55,  r: 25, s: 0.4 },
  { x: 50,  y: 140, r: 15, s: 0.6 },
];

// Ground scroll offset
let groundX = 0;

// Flash overlay (on collision)
let flashAlpha = 0;

/* ─────────────────────────────────────────────────
   4.  ASSET / SPRITE HELPERS
   (All drawn procedurally – no external images)
───────────────────────────────────────────────── */

/**
 * Draw the bird at (bx, by) with rotation θ.
 * Wings flap based on frame counter.
 */
function drawBird (bx, by, theta) {
  ctx.save();
  ctx.translate(bx + BIRD_W / 2, by + BIRD_H / 2);
  ctx.rotate(theta);

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.beginPath();
  ctx.ellipse(2, BIRD_H / 2 + 2, BIRD_W / 2, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Body
  ctx.fillStyle = '#f5ca00';
  ctx.beginPath();
  ctx.ellipse(0, 0, BIRD_W / 2, BIRD_H / 2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Belly highlight
  ctx.fillStyle = '#fde96b';
  ctx.beginPath();
  ctx.ellipse(-3, 2, BIRD_W / 2 - 8, BIRD_H / 2 - 7, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // Wing (flap animation: sin wave)
  const wingY = Math.sin(frame * 0.25) * 6;
  ctx.fillStyle = '#e8a000';
  ctx.beginPath();
  ctx.ellipse(-4, wingY, 12, 7, -0.4, 0, Math.PI * 2);
  ctx.fill();

  // Eye white
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(9, -4, 7, 0, Math.PI * 2);
  ctx.fill();

  // Pupil
  ctx.fillStyle = '#111';
  ctx.beginPath();
  ctx.arc(11, -3, 3.5, 0, Math.PI * 2);
  ctx.fill();

  // Eye shine
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(12, -4.5, 1.2, 0, Math.PI * 2);
  ctx.fill();

  // Beak
  ctx.fillStyle = '#f07800';
  ctx.beginPath();
  ctx.moveTo(15,  0);
  ctx.lineTo(24,  3);
  ctx.lineTo(15,  6);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

/**
 * Draw a single pipe (top or bottom).
 * @param {number} x
 * @param {number} y       top-left y of the pipe body
 * @param {number} height  height of the pipe body
 * @param {boolean} isTop  true = flipped (top pipe)
 */
function drawPipe (x, y, height, isTop) {
  const capH = 22;
  const capW = PIPE_WIDTH + 10;
  const capX = x - 5;

  // Pipe body gradient
  const grad = ctx.createLinearGradient(x, 0, x + PIPE_WIDTH, 0);
  grad.addColorStop(0,   '#5ab82a');
  grad.addColorStop(0.3, '#73bf2e');
  grad.addColorStop(0.7, '#4ea820');
  grad.addColorStop(1,   '#3a7e18');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, PIPE_WIDTH, height);

  // Dark edge lines
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.fillRect(x, y, 4, height);
  ctx.fillRect(x + PIPE_WIDTH - 4, y, 4, height);

  // Pipe cap
  const capY = isTop ? y + height - capH : y;
  const capGrad = ctx.createLinearGradient(capX, 0, capX + capW, 0);
  capGrad.addColorStop(0,   '#68c831');
  capGrad.addColorStop(0.3, '#82d440');
  capGrad.addColorStop(0.7, '#5bba28');
  capGrad.addColorStop(1,   '#45901e');
  ctx.fillStyle = capGrad;

  // Rounded cap
  ctx.beginPath();
  const r = 4;
  if (isTop) {
    ctx.roundRect(capX, capY, capW, capH, [0, 0, r, r]);
  } else {
    ctx.roundRect(capX, capY, capW, capH, [r, r, 0, 0]);
  }
  ctx.fill();

  // Cap highlight
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(capX + 4, capY + 4, capW / 2 - 6, capH - 8);
}

/* ─────────────────────────────────────────────────
   5.  SOUND HELPERS  (Web Audio API – no files)
───────────────────────────────────────────────── */
let audioCtx = null;

function getAudio () {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioCtx;
}

function playTone (freq, type, duration, gainVal = 0.25) {
  try {
    const ac  = getAudio();
    const osc = ac.createOscillator();
    const g   = ac.createGain();
    osc.connect(g);
    g.connect(ac.destination);
    osc.type      = type;
    osc.frequency.setValueAtTime(freq, ac.currentTime);
    g.gain.setValueAtTime(gainVal, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + duration);
    osc.start();
    osc.stop(ac.currentTime + duration);
  } catch (_) {}
}

const sfx = {
  jump   : () => playTone(520,  'sine',     0.12, 0.22),
  score  : () => { playTone(880, 'sine', 0.08, 0.18); playTone(1100, 'sine', 0.15, 0.15); },
  die    : () => { playTone(200, 'sawtooth', 0.3, 0.3); playTone(120, 'sawtooth', 0.5, 0.25); },
};

/* ─────────────────────────────────────────────────
   6.  BIRD LOGIC
───────────────────────────────────────────────── */
function resetBird () {
  bird = {
    x   : BIRD_X,
    y   : BASE_H / 2 - BIRD_H / 2 - 40,
    vy  : 0,          // vertical velocity
    rot : 0,          // rotation in radians
  };
}

function updateBird () {
  bird.vy += GRAVITY;
  bird.y  += bird.vy;

  // Rotation: tilt up on jump, tilt down when falling
  const targetRot = Math.min(Math.max(bird.vy * 0.06, -0.45), 1.2);
  bird.rot += (targetRot - bird.rot) * 0.18;

  // Ceiling clamp (don't go above screen)
  if (bird.y < 0) {
    bird.y  = 0;
    bird.vy = 0;
  }
}

function flapBird () {
  bird.vy  = JUMP_FORCE;
  bird.rot = -0.45;
  sfx.jump();
}

/** Hitbox (slightly smaller than sprite for fairness) */
function getBirdHitbox () {
  const pad = 5;
  return {
    x : bird.x + pad,
    y : bird.y + pad,
    w : BIRD_W - pad * 2,
    h : BIRD_H - pad * 2,
  };
}

/* ─────────────────────────────────────────────────
   7.  PIPE LOGIC
───────────────────────────────────────────────── */
function spawnPipe () {
  const minTop = 60;
  const maxTop = BASE_H - GROUND_H - PIPE_GAP - 60;
  const topH   = Math.floor(Math.random() * (maxTop - minTop + 1)) + minTop;
  pipes.push({ x: BASE_W + 10, topH, passed: false });
}

function updatePipes (now) {
  // Spawn new pipe
  if (now - lastPipeTime > PIPE_INTERVAL) {
    spawnPipe();
    lastPipeTime = now;
  }

  // Move pipes
  pipes.forEach(p => { p.x -= pipeSpeed; });

  // Remove off-screen pipes
  pipes = pipes.filter(p => p.x + PIPE_WIDTH + 10 > 0);
}

function drawPipes () {
  pipes.forEach(p => {
    // Top pipe (flipped)
    drawPipe(p.x, 0, p.topH, true);
    // Bottom pipe
    const botY = p.topH + PIPE_GAP;
    drawPipe(p.x, botY, BASE_H - GROUND_H - botY, false);
  });
}

/* ─────────────────────────────────────────────────
   8.  BACKGROUND & SCENERY
───────────────────────────────────────────────── */
function drawBackground () {
  // Sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, BASE_H - GROUND_H);
  sky.addColorStop(0,   '#2d9cdb');
  sky.addColorStop(0.5, '#56ccf2');
  sky.addColorStop(1,   '#a8e6cf');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, BASE_W, BASE_H - GROUND_H);
}

function drawClouds () {
  clouds.forEach(c => {
    ctx.save();
    ctx.globalAlpha = 0.85;
    ctx.fillStyle   = '#fff';

    // Puff cluster
    ctx.beginPath();
    ctx.arc(c.x,        c.y,        c.r,       0, Math.PI * 2);
    ctx.arc(c.x + c.r,  c.y - c.r * 0.4, c.r * 0.75, 0, Math.PI * 2);
    ctx.arc(c.x - c.r,  c.y,        c.r * 0.65, 0, Math.PI * 2);
    ctx.arc(c.x + c.r * 1.6, c.y,  c.r * 0.6,  0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Slow parallax scroll
    c.x -= c.s;
    if (c.x + c.r * 3 < 0) c.x = BASE_W + c.r * 2;
  });
}

function drawGround () {
  const groundY = BASE_H - GROUND_H;

  // Dirt layer
  ctx.fillStyle = '#c8a050';
  ctx.fillRect(0, groundY + 24, BASE_W, GROUND_H - 24);

  // Grass strip
  ctx.fillStyle = '#73bf2e';
  ctx.fillRect(0, groundY, BASE_W, 24);

  // Darker grass top edge
  ctx.fillStyle = '#5aaa1a';
  ctx.fillRect(0, groundY, BASE_W, 5);

  // Scrolling ground dashes
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  for (let i = 0; i < BASE_W + 44; i += 44) {
    const dx = ((i - groundX) % (BASE_W + 44) + BASE_W + 44) % (BASE_W + 44) - 44;
    ctx.fillRect(dx, groundY + 10, 22, 5);
  }
}

/* ─────────────────────────────────────────────────
   9.  COLLISION DETECTION
───────────────────────────────────────────────── */
function checkCollisions () {
  const hb = getBirdHitbox();

  // Ground collision
  if (bird.y + BIRD_H >= BASE_H - GROUND_H) {
    return true;
  }

  // Pipe collisions (AABB)
  for (const p of pipes) {
    // Top pipe rect
    if (rectsOverlap(hb, { x: p.x, y: 0, w: PIPE_WIDTH, h: p.topH })) return true;
    // Bottom pipe rect
    const botY = p.topH + PIPE_GAP;
    if (rectsOverlap(hb, { x: p.x, y: botY, w: PIPE_WIDTH, h: BASE_H - botY })) return true;
  }

  return false;
}

function rectsOverlap (a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

/* ─────────────────────────────────────────────────
  10.  SCORING
───────────────────────────────────────────────── */
function updateScore () {
  pipes.forEach(p => {
    if (!p.passed && p.x + PIPE_WIDTH < bird.x) {
      p.passed = true;
      score++;
      sfx.score();
      updateHUD();

      // Increase difficulty every 5 points
      if (score % 5 === 0) {
        pipeSpeed = BASE_SPEED + Math.floor(score / 5) * SPEED_INC;
      }
    }
  });
}

function updateHUD () {
  document.getElementById('score-display').textContent    = score;
  document.getElementById('high-score-display').textContent = 'BEST: ' + highScore;
}

/* ─────────────────────────────────────────────────
  11.  INPUT HANDLING
───────────────────────────────────────────────── */
function handleInput () {
  if (gameState === STATE.START) {
    startGame();
  } else if (gameState === STATE.PLAYING) {
    flapBird();
  } else if (gameState === STATE.OVER) {
    restartGame();
  }
}

// Keyboard
document.addEventListener('keydown', e => {
  if (e.code === 'Space' || e.code === 'ArrowUp') {
    e.preventDefault();
    handleInput();
  }
  if ((e.code === 'Escape' || e.code === 'KeyP') && gameState === STATE.PLAYING) {
    togglePause();
  }
  if (e.code === 'Escape' && gameState === STATE.PAUSED) {
    togglePause();
  }
});

// Mouse
canvas.addEventListener('mousedown', e => {
  e.preventDefault();
  handleInput();
});

// Touch
canvas.addEventListener('touchstart', e => {
  e.preventDefault();
  handleInput();
}, { passive: false });

// Pause button
const pauseBtn = document.getElementById('pause-btn');
pauseBtn.addEventListener('click', e => {
  e.stopPropagation();
  if (gameState === STATE.PLAYING || gameState === STATE.PAUSED) togglePause();
});

/* ─────────────────────────────────────────────────
  12.  GAME-STATE TRANSITIONS
───────────────────────────────────────────────── */
function startGame () {
  gameState    = STATE.PLAYING;
  pipes        = [];
  score        = 0;
  pipeSpeed    = BASE_SPEED;
  lastPipeTime = performance.now() - PIPE_INTERVAL + 800; // first pipe soon
  groundX      = 0;
  flashAlpha   = 0;
  resetBird();
  updateHUD();
  pauseBtn.classList.add('active');
}

function restartGame () {
  startGame();
}

function triggerGameOver () {
  gameState = STATE.OVER;
  sfx.die();
  flashAlpha = 1;   // white flash

  if (score > highScore) {
    highScore = score;
    localStorage.setItem('flappyHS', highScore);
  }
  updateHUD();
  pauseBtn.classList.remove('active');
}

function togglePause () {
  if (gameState === STATE.PLAYING) {
    gameState = STATE.PAUSED;
    pauseBtn.textContent = '▶';
  } else if (gameState === STATE.PAUSED) {
    gameState = STATE.PLAYING;
    pauseBtn.textContent = '⏸';
    // Reset lastPipeTime so pipes don't burst on resume
    lastPipeTime = performance.now() - (PIPE_INTERVAL - 500);
    requestAnimationFrame(gameLoop);
  }
}

/* ─────────────────────────────────────────────────
  13.  RENDERING
───────────────────────────────────────────────── */

/** Draw semi-transparent overlay panel */
function drawPanel (text1, text2, text3 = '') {
  // Dark overlay
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(0, 0, BASE_W, BASE_H);

  const cx = BASE_W / 2;

  // Panel box
  const pw = 280, ph = text3 ? 160 : 130, px = cx - pw / 2, py = BASE_H / 2 - ph / 2 - 20;
  ctx.fillStyle = 'rgba(10,30,20,0.75)';
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.2)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, 12);
  ctx.stroke();

  // Title
  ctx.fillStyle   = '#f7c948';
  ctx.font        = '16px "Press Start 2P"';
  ctx.textAlign   = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(text1, cx, py + 22);

  // Subtitle
  ctx.fillStyle = '#fff';
  ctx.font      = '8px "Press Start 2P"';
  ctx.fillText(text2, cx, py + 58);

  if (text3) {
    ctx.fillStyle = '#a8e6cf';
    ctx.fillText(text3, cx, py + 80);
  }

  // Blink prompt
  if (Math.floor(performance.now() / 600) % 2 === 0) {
    ctx.fillStyle = '#f7c948';
    ctx.font      = '7px "Press Start 2P"';
    ctx.fillText('[ SPACE / TAP ]', cx, py + ph - 26);
  }
}

function drawStartScreen () {
  // Animated bird on start screen
  const bob = Math.sin(performance.now() * 0.003) * 8;
  drawBird(BASE_W / 2 - BIRD_W / 2, BASE_H / 2 - 120 + bob, Math.sin(performance.now() * 0.003) * 0.2);

  drawPanel('FLAPPY BIRD', 'SURVIVE THE PIPES!', 'BEST: ' + highScore);
}

function drawGameOverScreen () {
  drawPanel('GAME OVER', 'SCORE: ' + score, 'BEST: ' + highScore);
}

function drawPauseScreen () {
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(0, 0, BASE_W, BASE_H);

  ctx.fillStyle   = '#f7c948';
  ctx.font        = '18px "Press Start 2P"';
  ctx.textAlign   = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PAUSED', BASE_W / 2, BASE_H / 2);

  ctx.fillStyle = '#fff';
  ctx.font      = '8px "Press Start 2P"';
  ctx.fillText('PRESS P OR ESC', BASE_W / 2, BASE_H / 2 + 36);
}

/** In-game score shown on canvas (redundant with HUD but classic) */
function drawInGameScore () {
  ctx.fillStyle   = 'rgba(0,0,0,0.3)';
  ctx.font        = '24px "Press Start 2P"';
  ctx.textAlign   = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(score, BASE_W / 2 + 2, 22);

  ctx.fillStyle = '#fff';
  ctx.fillText(score, BASE_W / 2, 20);
}

/** Collision flash overlay */
function drawFlash () {
  if (flashAlpha <= 0) return;
  ctx.fillStyle = `rgba(255,255,255,${flashAlpha})`;
  ctx.fillRect(0, 0, BASE_W, BASE_H);
  flashAlpha = Math.max(0, flashAlpha - 0.05);
}

/* ─────────────────────────────────────────────────
  14.  GAME LOOP
───────────────────────────────────────────────── */
let lastTime = 0;

function gameLoop (now = 0) {
  if (gameState === STATE.PAUSED) return;   // loop frozen

  // Advance frame counter
  frame++;

  // ── Update ──────────────────────────
  if (gameState === STATE.PLAYING) {
    updateBird();
    updatePipes(now);
    updateScore();

    // Ground scroll
    groundX = (groundX + pipeSpeed) % 44;

    if (checkCollisions()) {
      // Snap bird to ground visually
      bird.y = Math.min(bird.y, BASE_H - GROUND_H - BIRD_H);
      triggerGameOver();
    }
  }

  // ── Render ──────────────────────────
  ctx.clearRect(0, 0, BASE_W, BASE_H);

  drawBackground();
  drawClouds();
  drawPipes();
  drawGround();

  // Bird (always visible except on start screen where we place it specially)
  if (gameState !== STATE.START) {
    drawBird(bird.x, bird.y, bird.rot);
  }

  // State overlays
  if (gameState === STATE.PLAYING) {
    drawInGameScore();
  } else if (gameState === STATE.START) {
    drawStartScreen();
  } else if (gameState === STATE.OVER) {
    drawGameOverScreen();
    drawFlash();
  } else if (gameState === STATE.PAUSED) {
    drawInGameScore();
    drawPauseScreen();
  }

  drawFlash();   // flash on top of everything

  requestAnimationFrame(gameLoop);
}

/* ─────────────────────────────────────────────────
  15.  BOOTSTRAP
───────────────────────────────────────────────── */
resetBird();
updateHUD();
requestAnimationFrame(gameLoop);