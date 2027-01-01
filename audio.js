// Música romántica de piano + pad suave (Web Audio API, sin URLs externas)
let audioCtx = null;
let musicInterval = null;
let isMusicPlaying = false;
let chordIndex = 0;

const musicBtn = document.getElementById('toggle-music-btn');
const musicIcon = document.getElementById('music-icon');
const musicLabel = document.getElementById('music-label');

const ROMANTIC_CHORDS = [
  { bass: 130.81, pad: [261.63, 329.63, 392.00, 493.88], melody: [523.25, 659.25, 587.33, 493.88] },
  { bass: 110.00, pad: [220.00, 261.63, 329.63, 392.00], melody: [440.00, 523.25, 659.25, 523.25] },
  { bass: 87.31,  pad: [174.61, 220.00, 261.63, 329.63], melody: [349.23, 440.00, 523.25, 440.00] },
  { bass: 98.00,  pad: [196.00, 246.94, 293.66, 329.63], melody: [392.00, 493.88, 587.33, 493.88] }
];

function playSoftTone(freq, startTime, duration, volume, type = 'sine') {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  const filter = audioCtx.createBiquadFilter();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1400, startTime);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.08);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start(startTime);
  osc.stop(startTime + duration + 0.05);
}

function playRomanticBar() {
  if (!audioCtx || !isMusicPlaying) return;
  const now = audioCtx.currentTime;
  const chord = ROMANTIC_CHORDS[chordIndex % ROMANTIC_CHORDS.length];
  chordIndex++;

  playSoftTone(chord.bass, now, 3.8, 0.06, 'sine');
  chord.pad.forEach((note) => playSoftTone(note, now, 3.6, 0.022, 'triangle'));

  chord.melody.forEach((note, idx) => {
    playSoftTone(note, now + idx * 0.85, 2.2, 0.045, 'sine');
    playSoftTone(note * 2, now + idx * 0.85, 1.4, 0.012, 'sine');
  });
}

function startRomanticMusic() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  if (isMusicPlaying) return;
  isMusicPlaying = true;
  if (musicIcon) musicIcon.textContent = '🔊';
  if (musicLabel) musicLabel.textContent = 'Música';
  playRomanticBar();
  musicInterval = setInterval(playRomanticBar, 3500);
}

function stopRomanticMusic() {
  isMusicPlaying = false;
  clearInterval(musicInterval);
  musicInterval = null;
  if (musicIcon) musicIcon.textContent = '🔇';
  if (musicLabel) musicLabel.textContent = 'Silencio';
}

if (musicBtn) {
  musicBtn.addEventListener('click', () => {
    if (isMusicPlaying) stopRomanticMusic();
    else startRomanticMusic();
  });
}