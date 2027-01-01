function aplicarConfigATextos() {
  document.title = CONFIG.tituloPrincipal;
  document.getElementById('main-title-el').textContent = CONFIG.tituloPrincipal;
  document.getElementById('intro-title-el').innerHTML =
    `${CONFIG.pantallaInicio.titulo}<br /><span class="text-4xl sm:text-6xl tracking-widest">${CONFIG.pantallaInicio.subtitulo}</span>`;
  document.getElementById('intro-btn-el').textContent = CONFIG.pantallaInicio.boton;

  document.getElementById('letter-title-el').textContent = CONFIG.carta.titulo;
  const bodyEl = document.getElementById('letter-body-el');
  bodyEl.innerHTML = '';
  CONFIG.carta.parrafos.forEach((p, idx) => {
    const el = document.createElement('p');
    if (idx === CONFIG.carta.parrafos.length - 1) el.className = 'text-amber-200 font-medium';
    el.textContent = p;
    bodyEl.appendChild(el);
  });
  document.getElementById('letter-sign-el').textContent = CONFIG.carta.firma;

  document.getElementById('celeb-title-el').textContent = CONFIG.celebracion2027.titulo;
  document.getElementById('celeb-subtitle-el').textContent = CONFIG.celebracion2027.subtitulo;
  document.getElementById('celeb-message-el').textContent = CONFIG.celebracion2027.mensaje;
}
aplicarConfigATextos();

const canvas = document.getElementById('scene-canvas');
const ctx = canvas.getContext('2d');

let W = window.innerWidth;
let H = window.innerHeight;
const isMobile = () => W < 640;
let DPR = Math.min(window.devicePixelRatio || 1, isMobile() ? 1.5 : 2);

let rotY = 0.25;
let rotX = -0.18;
let targetRotY = rotY;
let targetRotX = rotX;
let zoom = 1;
let targetZoom = 1;
let autoRotate = true;
let isDragging = false;
let dragMoved = false;
let lastX = 0;
let lastY = 0;
let lastPinchDist = null;

function getBaseZoom() {
  if (W < 400) return 0.44;
  if (W < 640) return 0.54;
  if (W < 900) return 0.78;
  return 1;
}

function resizeCanvas() {
  W = window.innerWidth;
  H = window.innerHeight;
  DPR = Math.min(window.devicePixelRatio || 1, isMobile() ? 1.5 : 2);
  canvas.width = Math.floor(W * DPR);
  canvas.height = Math.floor(H * DPR);
  canvas.style.width = W + 'px';
  canvas.style.height = H + 'px';
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

  const nextZoom = getBaseZoom();
  if (Math.abs(targetZoom - zoom) < 0.08) {
    zoom = nextZoom;
    targetZoom = nextZoom;
  }
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

let morphProgress = 0;
let morphTarget = 0;
let autoMorph = true;
let lastMorphSwitch = 0;

function project3D(x, y, z) {
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const x1 = x * cosY - z * sinY;
  const z1 = x * sinY + z * cosY;

  const cosX = Math.cos(rotX);
  const sinX = Math.sin(rotX);
  const y2 = y * cosX - z1 * sinX;
  const z2 = y * sinX + z1 * cosX;

  const baseDist = isMobile() ? 980 : (Math.min(W, H) < 600 ? 740 : 620);
  const fov = baseDist * zoom;
  const depth = baseDist + z2 + 120;
  if (depth <= 10) return null;

  const scale = fov / depth;
  const centerY = isMobile() ? H * 0.53 : H * 0.52;
  return {
    sx: W * 0.5 + x1 * scale,
    sy: centerY + y2 * scale,
    scale,
    z: z2
  };
}

const SCULPTURE_COUNT = isMobile() ? 820 : 1500;
const sculptureParticles = [];

function sampleHeartPoint() {
  const t = Math.random() * Math.PI * 2;
  const fill = Math.pow(Math.random(), 0.32);
  const x = 16 * Math.pow(Math.sin(t), 3) * fill;
  const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * fill;
  const zThickness = (1 - Math.abs(y) / 22) * 32 * (Math.random() - 0.5);
  return { x: x * 6.9, y: y * 6.9 - 18, z: zThickness };
}

function sampleStarPoint(cx, cy, outerR, innerR) {
  const spikes = 5;
  const step = Math.PI / spikes;
  const edgeIdx = Math.floor(Math.random() * (spikes * 2));
  const a1 = -Math.PI / 2 + edgeIdx * step;
  const a2 = a1 + step;
  const r1 = edgeIdx % 2 === 0 ? outerR : innerR;
  const r2 = edgeIdx % 2 === 0 ? innerR : outerR;
  const u = Math.random();
  const fill = Math.random() < 0.72 ? 0.85 + Math.random() * 0.15 : Math.pow(Math.random(), 0.55);
  const px = (Math.cos(a1) * r1 * (1 - u) + Math.cos(a2) * r2 * u) * fill;
  const py = (Math.sin(a1) * r1 * (1 - u) + Math.sin(a2) * r2 * u) * fill;
  return { x: cx + px, y: cy + py, z: (Math.random() - 0.5) * 20 };
}

function sampleTextPoints2027() {
  const off = document.createElement('canvas');
  off.width = 420;
  off.height = 140;
  const octx = off.getContext('2d');
  octx.clearRect(0, 0, off.width, off.height);
  octx.fillStyle = '#ffffff';
  octx.font = 'bold 104px Inter, sans-serif';
  octx.textAlign = 'center';
  octx.textBaseline = 'middle';
  octx.fillText('2027', off.width / 2, off.height / 2);

  const data = octx.getImageData(0, 0, off.width, off.height).data;
  const pts = [];
  for (let y = 0; y < off.height; y += 3) {
    for (let x = 0; x < off.width; x += 3) {
      if (data[(y * off.width + x) * 4 + 3] > 140) {
        pts.push({
          x: (x - off.width / 2) * 0.84,
          y: (y - off.height / 2) * 0.84 + 36,
          z: (Math.random() - 0.5) * 14
        });
      }
    }
  }
  return pts;
}

const textPts = sampleTextPoints2027();

for (let i = 0; i < SCULPTURE_COUNT; i++) {
  const hPt = sampleHeartPoint();
  let sPt;
  if (i < SCULPTURE_COUNT * 0.36) {
    sPt = sampleStarPoint(0, -68, 56, 24);
  } else {
    const pick = textPts[Math.floor(Math.random() * textPts.length)];
    sPt = {
      x: pick.x + (Math.random() - 0.5) * 1.4,
      y: pick.y + (Math.random() - 0.5) * 1.4,
      z: pick.z
    };
  }
  sculptureParticles.push({
    hx: hPt.x, hy: hPt.y, hz: hPt.z,
    sx: sPt.x, sy: sPt.y, sz: sPt.z,
    size: 1.2 + Math.random() * 2.1,
    phase: Math.random() * Math.PI * 2,
    hue: Math.random() < 0.78 ? 42 + Math.random() * 16 : 30 + Math.random() * 12
  });
}

const vortexParticles = [];
const VORTEX_COUNT = isMobile() ? 240 : 480;
const spiralColors = ['#ffd166', '#ffe599', '#ff8fab', '#72efdd', '#9bf6ff', '#c77dff', '#ffadad'];

for (let i = 0; i < VORTEX_COUNT; i++) {
  const arm = i % 3;
  const t = Math.random();
  const radius = 58 + t * 290;
  const angle = (arm * Math.PI * 2) / 3 + t * 5.2 + (Math.random() - 0.5) * 0.25;
  vortexParticles.push({
    radius,
    angle,
    y: 122 + (Math.random() - 0.5) * 8 + t * 14,
    speed: 0.0022 + (1 - t) * 0.0038,
    size: 1 + Math.random() * 2.2,
    color: spiralColors[Math.floor(Math.random() * spiralColors.length)],
    alpha: 0.35 + Math.random() * 0.65
  });
}

const bgStars = [];
for (let i = 0; i < (isMobile() ? 90 : 140); i++) {
  bgStars.push({
    x: Math.random(),
    y: Math.random(),
    r: 0.6 + Math.random() * 1.4,
    phase: Math.random() * Math.PI * 2,
    speed: 0.001 + Math.random() * 0.002
  });
}

const fireworks = [];
const confetti = [];
let nextFireworkTime = 1200;
let celebrationActive = false;
let celebrationStartTime = 0;

function spawnFirework(now, intense = false) {
  const cx = W * (0.12 + Math.random() * 0.76);
  const cy = H * (0.14 + Math.random() * (intense ? 0.45 : 0.28));
  const hues = ['#ffd166', '#ff8fab', '#a2d2ff', '#c77dff', '#ffe599', '#ff5d8f'];
  const color = hues[Math.floor(Math.random() * hues.length)];
  const sparks = [];
  const count = intense ? (36 + Math.floor(Math.random() * 18)) : (22 + Math.floor(Math.random() * 12));
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.12;
    const v = (intense ? 1.1 : 0.65) + Math.random() * (intense ? 2.2 : 1.5);
    sparks.push({
      x: cx, y: cy,
      vx: Math.cos(a) * v, vy: Math.sin(a) * v,
      life: 1, decay: 0.008 + Math.random() * 0.006, color
    });
  }
  fireworks.push(sparks);
  nextFireworkTime = now + (intense ? (320 + Math.random() * 400) : (3200 + Math.random() * 3600));
}

function spawnConfettiBurst(amount = 100) {
  const colors = ['#ffd166', '#fff3c4', '#ff8fab', '#f472b6', '#ffffff', '#ffb703'];
  for (let i = 0; i < amount; i++) {
    confetti.push({
      x: Math.random() * W, y: -10 - Math.random() * H * 0.4,
      vx: (Math.random() - 0.5) * 2.2, vy: 1.8 + Math.random() * 2.6,
      w: 4 + Math.random() * 5, h: 3 + Math.random() * 4,
      rot: Math.random() * Math.PI * 2, rotSpeed: (Math.random() - 0.5) * 0.18,
      color: colors[Math.floor(Math.random() * colors.length)], life: 1
    });
  }
}

function triggerCelebration2027() {
  celebrationActive = true;
  celebrationStartTime = performance.now();
  morphTarget = 1;
  updateShapeButtonUI();
  spawnConfettiBurst(110);
  for (let i = 0; i < 5; i++) setTimeout(() => spawnFirework(performance.now(), true), i * 200);

  const modal = document.getElementById('celebration-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  requestAnimationFrame(() => { modal.style.opacity = '1'; });
}

const photoNodes = [];
const hitBoxes = [];

function createPlaceholderCanvas(index) {
  const c = document.createElement('canvas');
  c.width = 200;
  c.height = 200;
  const g = c.getContext('2d');
  const palettes = [
    ['#3b1d5a', '#1b102b', '#ffd166'],
    ['#521945', '#1d0d24', '#ff8fab'],
    ['#1e2952', '#0e1329', '#a2d2ff'],
    ['#4a2511', '#1e1008', '#ffe599'],
    ['#2c1b47', '#130b20', '#c77dff']
  ];
  const [c1, c2, accent] = palettes[index % palettes.length];
  const grad = g.createLinearGradient(0, 0, 200, 200);
  grad.addColorStop(0, c1);
  grad.addColorStop(1, c2);
  g.fillStyle = grad;
  g.fillRect(0, 0, 200, 200);
  g.strokeStyle = 'rgba(255, 214, 102, 0.45)';
  g.lineWidth = 4;
  g.strokeRect(12, 12, 176, 176);
  g.fillStyle = accent;
  g.font = '48px sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(['❤️', '✨', '💖', '🌟', '💫', '🥰'][index % 6], 100, 88);
  g.fillStyle = '#fff8e7';
  g.font = 'bold 18px Inter, sans-serif';
  g.fillText(`Foto #${index + 1}`, 100, 145);
  return c;
}

function initPhotoNodes() {
  photoNodes.length = 0;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const radiusSpread = isMobile() ? 1.24 : 1;

  for (let i = 0; i < TOTAL_SLOTS; i++) {
    const yNorm = 1 - (i / (TOTAL_SLOTS - 1)) * 2;
    const ringY = yNorm * (isMobile() ? 195 : 155);
    const ringRadius = (255 + Math.cos(yNorm * Math.PI * 0.5) * 85 + (i % 3) * 32) * radiusSpread;
    const theta = goldenAngle * i * 1.35;

    const custom = CONFIG.MIS_FOTOS[i];
    const placeholder = createPlaceholderCanvas(i);
    const node = {
      index: i,
      x: Math.cos(theta) * ringRadius,
      y: ringY,
      z: Math.sin(theta) * ringRadius,
      baseRadius: ringRadius,
      theta,
      bobPhase: Math.random() * Math.PI * 2,
      caption: custom?.caption || (CAPTIONS_DEFAULT[i % CAPTIONS_DEFAULT.length].replace('#', `#${i + 1}`)),
      img: null,
      placeholder,
      src: custom?.url || placeholder.toDataURL('image/png')
    };

    if (custom?.url) {
      const im = new Image();
      im.crossOrigin = 'anonymous';
      im.onload = () => { node.img = im; node.src = custom.url; };
      im.onerror = () => { node.img = null; };
      im.src = custom.url;
    }
    photoNodes.push(node);
  }
}
initPhotoNodes();

let phraseNodes = [];
function initPhraseNodes() {
  const list = CONFIG.frasesFlotantes;
  const spread = isMobile() ? 1.36 : 1;
  phraseNodes = list.map((text, i) => {
    const theta = (i / list.length) * Math.PI * 2 + 0.3;
    const r = (220 + (i % 3) * 74) * spread;
    const y = ((i % 5) - 2) * (isMobile() ? 86 : 64) + (i % 2 === 0 ? -16 : 20);
    return { text, x: Math.cos(theta) * r, y, z: Math.sin(theta) * r, theta, radius: r, phase: Math.random() * Math.PI * 2 };
  });
}
initPhraseNodes();

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function render(time) {
  ctx.clearRect(0, 0, W, H);

  for (let i = 0; i < bgStars.length; i++) {
    const s = bgStars[i];
    const alpha = 0.2 + 0.55 * (0.5 + 0.5 * Math.sin(time * s.speed + s.phase));
    ctx.fillStyle = `rgba(255, 244, 214, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2);
    ctx.fill();
  }

  const now = performance.now();
  const isIntense = celebrationActive && (now - celebrationStartTime < 14000);
  if (now > nextFireworkTime) spawnFirework(now, isIntense);
  for (let f = fireworks.length - 1; f >= 0; f--) {
    const sparks = fireworks[f];
    let alive = false;
    for (let i = 0; i < sparks.length; i++) {
      const sp = sparks[i];
      if (sp.life <= 0) continue;
      alive = true;
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.vy += 0.015;
      sp.life -= sp.decay;
      ctx.globalAlpha = Math.max(0, sp.life * (isIntense ? 0.95 : 0.72));
      ctx.fillStyle = sp.color;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, isIntense ? 2.4 : 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!alive) fireworks.splice(f, 1);
  }
  ctx.globalAlpha = 1;

  for (let i = confetti.length - 1; i >= 0; i--) {
    const c = confetti[i];
    c.x += c.vx;
    c.y += c.vy;
    c.rot += c.rotSpeed;
    if (c.y > H + 20) { confetti.splice(i, 1); continue; }
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot);
    ctx.fillStyle = c.color;
    ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
    ctx.restore();
  }

  if (autoRotate && !isDragging) targetRotY += 0.0026;
  rotY += (targetRotY - rotY) * 0.1;
  rotX += (targetRotX - rotX) * 0.1;
  zoom += (targetZoom - zoom) * 0.1;

  if (autoMorph && time - lastMorphSwitch > 6500) {
    morphTarget = morphTarget === 0 ? 1 : 0;
    lastMorphSwitch = time;
    updateShapeButtonUI();
  }
  morphProgress += (morphTarget - morphProgress) * 0.045;

  const baseCenter = project3D(0, 128, 0);
  if (baseCenter) {
    const rx = 250 * baseCenter.scale;
    const ry = rx * (0.28 + Math.max(0, -rotX) * 0.45);
    const glow = ctx.createRadialGradient(baseCenter.sx, baseCenter.sy, 8, baseCenter.sx, baseCenter.sy, rx * 1.1);
    glow.addColorStop(0, 'rgba(255, 200, 87, 0.35)');
    glow.addColorStop(0.5, 'rgba(255, 160, 60, 0.12)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.ellipse(baseCenter.sx, baseCenter.sy, rx * 1.15, ry * 1.35, 0, 0, Math.PI * 2);
    ctx.fill();

    for (let r = 1; r <= 3; r++) {
      ctx.strokeStyle = `rgba(255, 214, 102, ${(0.28 / r).toFixed(3)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(baseCenter.sx, baseCenter.sy, rx * (0.38 * r), ry * (0.38 * r), 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  for (let i = 0; i < vortexParticles.length; i++) {
    const v = vortexParticles[i];
    v.angle += v.speed;
    const p = project3D(Math.cos(v.angle) * v.radius, v.y, Math.sin(v.angle) * v.radius);
    if (!p) continue;
    const sz = Math.max(0.7, v.size * p.scale);
    ctx.globalAlpha = Math.min(1, v.alpha * Math.max(0.25, p.scale));
    ctx.fillStyle = v.color;
    ctx.beginPath();
    ctx.arc(p.sx, p.sy, sz, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  const drawQueue = [];
  for (let i = 0; i < photoNodes.length; i++) {
    const n = photoNodes[i];
    const bob = Math.sin(time * 0.0014 + n.bobPhase) * 6;
    const p = project3D(n.x, n.y + bob, n.z);
    if (p) drawQueue.push({ type: 'photo', node: n, p });
  }
  for (let i = 0; i < phraseNodes.length; i++) {
    const ph = phraseNodes[i];
    const bob = Math.sin(time * 0.0012 + ph.phase) * 5;
    const p = project3D(ph.x, ph.y + bob, ph.z);
    if (p) drawQueue.push({ type: 'phrase', node: ph, p });
  }
  drawQueue.sort((a, b) => b.p.z - a.p.z);

  hitBoxes.length = 0;

  for (let i = 0; i < drawQueue.length; i++) {
    if (drawQueue[i].p.z > 0) drawItem(drawQueue[i]);
  }

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < sculptureParticles.length; i++) {
    const pt = sculptureParticles[i];
    const x = pt.hx + (pt.sx - pt.hx) * morphProgress;
    const y = pt.hy + (pt.sy - pt.hy) * morphProgress;
    const z = pt.hz + (pt.sz - pt.hz) * morphProgress;
    const p = project3D(x, y, z);
    if (!p) continue;
    const twinkle = 0.72 + 0.28 * Math.sin(time * 0.004 + pt.phase);
    const sz = Math.max(0.9, pt.size * p.scale * twinkle);
    ctx.fillStyle = `hsla(${pt.hue}, 100%, 72%, ${(0.72 * twinkle).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(p.sx, p.sy, sz, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  for (let i = 0; i < drawQueue.length; i++) {
    if (drawQueue[i].p.z <= 0) drawItem(drawQueue[i]);
  }

  requestAnimationFrame(render);
}

function drawItem(item) {
  const { type, node, p } = item;
  const depthAlpha = Math.max(0.24, Math.min(1, 0.92 - p.z / 620));

  if (type === 'phrase') {
    const maxPx = isMobile() ? 13.5 : 17;
    const fontSize = Math.max(9.5, Math.min(maxPx, (isMobile() ? 11.5 : 13) * p.scale));
    ctx.save();
    ctx.globalAlpha = depthAlpha * 0.9;
    ctx.font = `600 ${fontSize.toFixed(1)}px Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff3cf';
    ctx.shadowColor = 'rgba(9, 6, 18, 0.9)';
    ctx.shadowBlur = 6;
    ctx.fillText(node.text, p.sx, p.sy);
    ctx.restore();
    return;
  }

  const maxSize = isMobile() ? 60 : 74;
  const size = Math.max(24, Math.min(maxSize, (isMobile() ? 44 : 48) * p.scale));
  const x = p.sx - size / 2;
  const y = p.sy - size / 2;
  const rad = Math.max(5, size * 0.16);

  ctx.save();
  ctx.globalAlpha = depthAlpha;

  drawRoundedRect(ctx, x, y, size, size, rad);
  ctx.fillStyle = '#181024';
  ctx.fill();

  ctx.save();
  drawRoundedRect(ctx, x + 2, y + 2, size - 4, size - 4, Math.max(3, rad - 2));
  ctx.clip();
  ctx.drawImage(node.img || node.placeholder, x + 2, y + 2, size - 4, size - 4);
  ctx.restore();

  drawRoundedRect(ctx, x, y, size, size, rad);
  ctx.strokeStyle = 'rgba(255, 214, 102, 0.78)';
  ctx.lineWidth = Math.max(1, size * 0.032);
  ctx.stroke();

  ctx.restore();
  hitBoxes.push({ x, y, w: size, h: size, node });
}

canvas.addEventListener('pointerdown', (e) => {
  isDragging = true;
  dragMoved = false;
  lastX = e.clientX;
  lastY = e.clientY;
});

window.addEventListener('pointermove', (e) => {
  if (!isDragging) return;
  const dx = e.clientX - lastX;
  const dy = e.clientY - lastY;
  if (Math.abs(dx) > 4 || Math.abs(dy) > 4) dragMoved = true;
  targetRotY += dx * 0.0068;
  targetRotX = Math.max(-0.58, Math.min(0.42, targetRotX - dy * 0.005));
  lastX = e.clientX;
  lastY = e.clientY;
});

window.addEventListener('pointerup', (e) => {
  if (!isDragging) return;
  isDragging = false;
  if (!dragMoved) handleCanvasTap(e.clientX, e.clientY);
});

canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  targetZoom = Math.max(0.42, Math.min(1.55, targetZoom - e.deltaY * 0.0008));
}, { passive: false });

canvas.addEventListener('touchmove', (e) => {
  if (e.touches.length === 2) {
    const dx = e.touches[0].clientX - e.touches[1].clientX;
    const dy = e.touches[0].clientY - e.touches[1].clientY;
    const dist = Math.hypot(dx, dy);
    if (lastPinchDist !== null) {
      targetZoom = Math.max(0.42, Math.min(1.55, targetZoom + (dist - lastPinchDist) * 0.003));
    }
    lastPinchDist = dist;
  }
}, { passive: true });
canvas.addEventListener('touchend', () => { lastPinchDist = null; });

function handleCanvasTap(cx, cy) {
  for (let i = hitBoxes.length - 1; i >= 0; i--) {
    const b = hitBoxes[i];
    if (cx >= b.x && cx <= b.x + b.w && cy >= b.y && cy <= b.y + b.h) {
      openPhotoModal(b.node);
      return;
    }
  }
}

const introOverlay = document.getElementById('intro-overlay');
introOverlay.addEventListener('click', () => {
  introOverlay.style.opacity = '0';
  introOverlay.style.visibility = 'hidden';
  lastMorphSwitch = performance.now();
  startRomanticMusic();
});

const shapeBtn = document.getElementById('toggle-shape-btn');
const shapeIcon = document.getElementById('shape-icon');
const shapeLabel = document.getElementById('shape-label');

function updateShapeButtonUI() {
  if (morphTarget === 0) {
    shapeIcon.textContent = '⭐';
    shapeLabel.textContent = '2027';
  } else {
    shapeIcon.textContent = '❤️';
    shapeLabel.textContent = 'Corazón';
  }
}
shapeBtn.addEventListener('click', () => {
  autoMorph = false;
  morphTarget = morphTarget === 0 ? 1 : 0;
  updateShapeButtonUI();
});

const rotateBtn = document.getElementById('toggle-rotate-btn');
const rotateIcon = document.getElementById('rotate-icon');
rotateBtn.addEventListener('click', () => {
  autoRotate = !autoRotate;
  rotateIcon.textContent = autoRotate ? '⏸' : '▶️';
});

const photoModal = document.getElementById('photo-modal');
const modalImg = document.getElementById('modal-photo-img');
const modalCaption = document.getElementById('modal-photo-caption');

function openPhotoModal(node) {
  modalImg.src = node.src;
  modalCaption.textContent = node.caption;
  photoModal.classList.remove('hidden');
  photoModal.classList.add('flex');
  requestAnimationFrame(() => { photoModal.style.opacity = '1'; });
}
function closePhotoModal() {
  photoModal.style.opacity = '0';
  setTimeout(() => {
    photoModal.classList.add('hidden');
    photoModal.classList.remove('flex');
  }, 260);
}
document.getElementById('close-photo-modal').addEventListener('click', closePhotoModal);
photoModal.addEventListener('click', (e) => { if (e.target === photoModal) closePhotoModal(); });

const letterModal = document.getElementById('letter-modal');
document.getElementById('open-letter-btn').addEventListener('click', () => {
  letterModal.classList.remove('hidden');
  letterModal.classList.add('flex');
  requestAnimationFrame(() => { letterModal.style.opacity = '1'; });
});
function closeLetterModal() {
  letterModal.style.opacity = '0';
  setTimeout(() => {
    letterModal.classList.add('hidden');
    letterModal.classList.remove('flex');
  }, 260);
}
document.getElementById('close-letter-modal').addEventListener('click', closeLetterModal);
letterModal.addEventListener('click', (e) => { if (e.target === letterModal) closeLetterModal(); });

const celebModal = document.getElementById('celebration-modal');
document.getElementById('close-celebration-btn').addEventListener('click', () => {
  celebModal.style.opacity = '0';
  setTimeout(() => {
    celebModal.classList.add('hidden');
    celebModal.classList.remove('flex');
  }, 260);
});

let hasTriggeredCountdown = false;
function updateCountdown() {
  const target = new Date(CONFIG.fechaObjetivo).getTime();
  const diff = target - Date.now();
  if (isNaN(target)) return;

  if (diff <= 0) {
    document.getElementById('cd-days').textContent = '00';
    document.getElementById('cd-hours').textContent = '00';
    document.getElementById('cd-mins').textContent = '00';
    document.getElementById('cd-secs').textContent = '00';
    if (!hasTriggeredCountdown) {
      hasTriggeredCountdown = true;
      triggerCelebration2027();
    }
    return;
  }

  document.getElementById('cd-days').textContent = String(Math.floor(diff / 86400000)).padStart(2, '0');
  document.getElementById('cd-hours').textContent = String(Math.floor((diff / 3600000) % 24)).padStart(2, '0');
  document.getElementById('cd-mins').textContent = String(Math.floor((diff / 60000) % 60)).padStart(2, '0');
  document.getElementById('cd-secs').textContent = String(Math.floor((diff / 1000) % 60)).padStart(2, '0');
}
updateCountdown();
setInterval(updateCountdown, 1000);

window.onload = function () {
  requestAnimationFrame(render);
};