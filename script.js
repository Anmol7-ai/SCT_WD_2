// Accurate time tracking: compute elapsed using Date.now() and accumulated offsets.
// This avoids drift from setInterval alone and stays precise even if the tab lags.

const hoursEl   = document.getElementById('hours');
const minutesEl = document.getElementById('minutes');
const secondsEl = document.getElementById('seconds');
const millisEl  = document.getElementById('millis');

const startBtn     = document.getElementById('startBtn');
const pauseBtn     = document.getElementById('pauseBtn');
const resetBtn     = document.getElementById('resetBtn');
const lapBtn       = document.getElementById('lapBtn');
const clearLapsBtn = document.getElementById('clearLapsBtn');
const lapList      = document.getElementById('lapList');

let running = false;
let startTs = 0;        // Timestamp when (re)started
let elapsed = 0;        // Accumulated elapsed ms across pauses
let rafId   = null;     // requestAnimationFrame handle
let laps    = [];       // Array of lap times in ms
let lastLap = 0;        // Elapsed at the last lap

// Start the stopwatch
function start() {
  if (running) return;
  running = true;
  startTs = Date.now() - elapsed;  // Resume from existing elapsed
  toggleButtons();

  // Update loop uses rAF for smoother updates; timing computed from Date.now()
  const tick = () => {
    if (!running) return;
    const now = Date.now();
    elapsed = now - startTs;
    renderTime(elapsed);
    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);
}

// Pause the stopwatch
function pause() {
  if (!running) return;
  running = false;
  cancelAnimationFrame(rafId);
  rafId = null;
  toggleButtons();
}

// Reset the stopwatch
function reset() {
  running = false;
  cancelAnimationFrame(rafId);
  rafId = null;
  elapsed = 0;
  lastLap = 0;
  renderTime(0);
  laps = [];
  renderLaps();
  toggleButtons();
}

// Record a lap
function lap() {
  const current = elapsed;
  const delta = current - lastLap;
  lastLap = current;
  laps.push({ total: current, delta });
  renderLaps();
  toggleButtons();
}

// Format and render the time to the display
function renderTime(ms) {
  const totalMillis = Math.max(0, Math.floor(ms));
  const h = Math.floor(totalMillis / 3600000);
  const m = Math.floor((totalMillis % 3600000) / 60000);
  const s = Math.floor((totalMillis % 60000) / 1000);
  const milli = totalMillis % 1000;

  hoursEl.textContent   = String(h).padStart(2, '0');
  minutesEl.textContent = String(m).padStart(2, '0');
  secondsEl.textContent = String(s).padStart(2, '0');
  millisEl.textContent  = String(milli).padStart(3, '0');
}

// Render the lap list with both total and split (delta) times
function renderLaps() {
  lapList.innerHTML = '';
  laps.forEach((lapObj, i) => {
    const li = document.createElement('li');
    li.className = 'lap-item';

    const label = document.createElement('span');
    label.className = 'label';
    label.textContent = `Lap ${String(i + 1).padStart(2, '0')}`;

    const total = document.createElement('span');
    total.className = 'total';
    total.textContent = formatTime(lapObj.total);

    const delta = document.createElement('span');
    delta.className = 'delta';
    delta.textContent = `+${formatTime(lapObj.delta)}`;

    li.append(label, total, delta);
    lapList.appendChild(li);
  });

  clearLapsBtn.disabled = laps.length === 0;
}

// Convert ms to HH:MM:SS.mmm string
function formatTime(ms) {
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const milli = Math.floor(ms % 1000);
  const hh = String(h).padStart(2, '0');
  const mm = String(m).padStart(2, '0');
  const ss = String(s).padStart(2, '0');
  const mmm = String(milli).padStart(3, '0');
  return `${hh}:${mm}:${ss}.${mmm}`;
}

// Set button states based on running and elapsed
function toggleButtons() {
  startBtn.disabled = running;
  pauseBtn.disabled = !running;
  resetBtn.disabled = elapsed === 0 && !running;
  lapBtn.disabled   = !running;
}

// Keyboard shortcuts: S to start/pause, R to reset, L to lap
document.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if (key === 's') {
    running ? pause() : start();
  } else if (key === 'r') {
    reset();
  } else if (key === 'l') {
    if (running) lap();
  }
});

// Clear the lap list
clearLapsBtn.addEventListener('click', () => {
  laps = [];
  lastLap = elapsed;
  renderLaps();
  toggleButtons();
});

// Wire buttons
startBtn.addEventListener('click', start);
pauseBtn.addEventListener('click', pause);
resetBtn.addEventListener('click', reset);
lapBtn.addEventListener('click', lap);

// Initial UI
renderTime(0);
toggleButtons();