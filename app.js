(() => {
'use strict';

// A classic, self-contained script also works when index.html is opened via file://.
// The paper reports resolutions as height × width.
const geometries = [
  { height: 256, width: 256 },
  { height: 256, width: 512 },
  { height: 512, width: 256 },
  { height: 512, width: 512 }
];
function allocationFor({ width, height }) {
  const area = width * height / (256 * 256);
  return { area, fixed: 256, sqrt: Math.round(256 * Math.sqrt(area)), linear: 256 * area };
}

// Paper tables: Base T=128/256 and Micro T=256. Rows: rFID, rIS, PSNR (dB), SSIM.
const reconstructionScores = {
  base: [
    {"fixed": [1.0177, 163.52, 22.81, 0.5764], "sqrt": [1.0859, 164.34, 23.76, 0.6026], "linear": [1.015, 164.56, 23.23, 0.5874]},
    {"fixed": [0.8034, 100.99, 24.2, 0.6259], "sqrt": [0.6939, 104.04, 25.97, 0.6614], "linear": [0.653, 103.15, 25.8, 0.6618]},
    {"fixed": [0.7854, 104.36, 24.24, 0.6285], "sqrt": [0.676, 107.28, 25.93, 0.6635], "linear": [0.6211, 106.63, 25.86, 0.6652]},
    {"fixed": [0.7595, 189.15, 22.79, 0.603], "sqrt": [0.5123, 197.26, 25.08, 0.6485], "linear": [0.4963, 197.9, 25.2, 0.6542]},
  ],
  micro: [
    {"fixed": [2.998, 126.72, 20.35, 0.5043], "sqrt": [2.7159, 132.51, 22.04, 0.5562], "linear": [2.7766, 132.93, 21.64, 0.5441]},
    {"fixed": [1.5252, 88.95, 21.71, 0.5727], "sqrt": [1.1602, 93.83, 24.14, 0.6301], "linear": [1.1051, 95.69, 24.38, 0.6364]},
    {"fixed": [1.5105, 92.3, 21.91, 0.5787], "sqrt": [1.1368, 97.33, 24.12, 0.6317], "linear": [1.0851, 98.19, 24.36, 0.6382]},
    {"fixed": [1.5485, 164.26, 20.61, 0.562], "sqrt": [0.8977, 181.49, 23.49, 0.6238], "linear": [0.8202, 187.08, 24.15, 0.6406]},
  ],
  base128: [
    {"fixed": [1.0898, 161.53, 22.57, 0.5693], "sqrt": [1.3017, 158.22, 23.01, 0.5788], "linear": [0.9862, 165.64, 23.46, 0.5942]},
    {"fixed": [0.8158, 99.49, 23.8, 0.6192], "sqrt": [0.8414, 101.17, 25.14, 0.6436], "linear": [0.5926, 105.46, 26.48, 0.6758]},
    {"fixed": [0.8054, 102.77, 23.92, 0.6228], "sqrt": [0.7947, 104.84, 25.18, 0.6473], "linear": [0.5928, 108.59, 26.32, 0.6748]},
    {"fixed": [0.8012, 183.98, 22.36, 0.5973], "sqrt": [0.6244, 194.52, 24.2, 0.6315], "linear": [0.4243, 201.13, 26.09, 0.6726]},
  ],
};
const qualityMetrics = [
  { key: 'fid', title: 'FID ↓', description: 'Reconstruction FID · lower is better', max: 3.2, decimals: 4, lower: true },
  { key: 'is', title: 'IS ↑', description: 'Reconstruction Inception Score · higher is better', max: 220, decimals: 2 },
  { key: 'psnr', title: 'PSNR ↑', description: 'Peak signal-to-noise ratio · higher is better', max: 30, decimals: 2, unit: ' dB' },
  { key: 'ssim', title: 'SSIM ↑', description: 'Structural similarity · higher is better', max: 1, decimals: 4 }
];
const ruleNames = { fixed: 'Fixed', sqrt: 'Square-root', linear: 'Linear' };
const qualityCharts = document.getElementById('quality-charts');
let selectedBackbone = 'base';
let selectedMetric = 0;
qualityCharts.innerHTML = geometries.map((geometry, index) => `
  <section class="quality-card" aria-labelledby="quality-${index}-title">
    <h4 id="quality-${index}-title">${geometry.height} × ${geometry.width}</h4>
    <p class="quality-description">${index === 1 ? 'Wide' : index === 2 ? 'Tall' : 'Square'}</p>
    ${Object.entries(ruleNames).map(([rule, name]) => `<div class="quality-row" id="quality-${index}-${rule}"><span class="quality-rule">${name}</span><span class="quality-value" id="value-${index}-${rule}"></span><div class="quality-track" aria-hidden="true"><span class="quality-bar ${rule}-bar" id="bar-${index}-${rule}"></span></div></div>`).join('')}
    <div class="quality-axis" aria-hidden="true"><span>0</span><span class="quality-mid"></span><span class="quality-max"></span></div>
  </section>`).join('');

function updateQuality(announce = false) {
  const metric = qualityMetrics[selectedMetric];
  document.getElementById('quality-metric-description').textContent = metric.description;
  reconstructionScores[selectedBackbone].forEach((scores, index) => {
    const values = Object.values(scores).map(row => row[selectedMetric]);
    const best = metric.lower ? Math.min(...values) : Math.max(...values);
    Object.entries(scores).forEach(([rule, row]) => {
      const value = row[selectedMetric];
      document.getElementById(`bar-${index}-${rule}`).style.width = `${value / metric.max * 100}%`;
      const label = document.getElementById(`value-${index}-${rule}`);
      label.textContent = value.toFixed(metric.decimals) + (metric.unit || '');
      label.classList.toggle('is-best', value === best);
      document.getElementById(`quality-${index}-${rule}`).setAttribute('aria-label', `${ruleNames[rule]}: ${label.textContent}${value === best ? ', best score' : ''}`);
    });
  });
  qualityCharts.querySelectorAll('.quality-mid').forEach(item => { item.textContent = metric.max / 2; });
  qualityCharts.querySelectorAll('.quality-max').forEach(item => { item.textContent = metric.max + (metric.unit || ''); });
  if (announce) document.getElementById('quality-status').textContent = `${selectedBackbone === 'base' ? 'Base' : 'Micro'} tokenizer: ${metric.description}, all four resolutions.`;
}
const backboneButtons = [...document.querySelectorAll('[data-backbone]')];
backboneButtons.forEach(button => button.addEventListener('click', () => {
  selectedBackbone = button.dataset.backbone;
  backboneButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  updateQuality(true);
}));
const metricButtons = [...document.querySelectorAll('[data-quality-metric]')];
metricButtons.forEach(button => button.addEventListener('click', () => {
  selectedMetric = Number(button.dataset.qualityMetric);
  metricButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  updateQuality(true);
}));

const registerCharts = document.getElementById('register-charts');
registerCharts.innerHTML = Object.entries(ruleNames).map(([rule, name]) => `
  <section class="register-card" aria-labelledby="register-${rule}-title"><h3 id="register-${rule}-title">${name}</h3><p class="register-budget" id="register-budget-${rule}"></p>
    ${[128, 256].map(capacity => `<div class="register-row"><span>T = ${capacity}</span><span class="register-value" id="register-value-${rule}-${capacity}"></span><div class="register-track" aria-hidden="true"><span class="register-bar register-${capacity}" id="register-bar-${rule}-${capacity}"></span></div></div>`).join('')}
    <div class="register-axis" aria-hidden="true"><span>0</span><span>0.7</span><span>1.4 rFID</span></div><p class="register-delta" id="register-delta-${rule}"></p>
  </section>`).join('');
function updateRegisters(index, announce = false) {
  const budget = allocationFor(geometries[index]);
  const resolution = `${geometries[index].height} × ${geometries[index].width}`;
  const changes = {};
  for (const rule of Object.keys(ruleNames)) {
    document.getElementById(`register-budget-${rule}`).textContent = `${budget[rule]} visual tokens · ${resolution}`;
    const before = reconstructionScores.base128[index][rule][0];
    const after = reconstructionScores.base[index][rule][0];
    for (const [capacity, value] of [[128, before], [256, after]]) {
      document.getElementById(`register-value-${rule}-${capacity}`).textContent = value.toFixed(4);
      document.getElementById(`register-bar-${rule}-${capacity}`).style.width = `${value / 1.4 * 100}%`;
    }
    const change = (after - before) / before * 100;
    changes[rule] = change;
    const delta = document.getElementById(`register-delta-${rule}`);
    delta.textContent = `${Math.abs(change).toFixed(1)}% ${change < 0 ? 'lower' : 'higher'} rFID`;
    delta.classList.toggle('improved', change < 0);
    delta.classList.toggle('worsened', change > 0);
  }
  const insight = `At ${resolution}, increasing text capacity from 128 to 256 lowers square-root rFID by ${Math.abs(changes.sqrt).toFixed(1)}%, while linear rFID rises by ${changes.linear.toFixed(1)}%. The class name and each rule’s visual budget stay fixed.`;
  document.getElementById('register-insight').textContent = insight;
  if (announce) document.getElementById('register-status').textContent = insight;
}
const registerButtons = [...document.querySelectorAll('[data-register-resolution]')];
registerButtons.forEach(button => button.addEventListener('click', () => {
  registerButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  updateRegisters(Number(button.dataset.registerResolution), true);
}));
updateRegisters(3);

const tabs = [...document.querySelectorAll('[role="tab"]')];
function selectTab(tab) {
  for (const item of tabs) {
    const selected = item === tab;
    item.setAttribute('aria-selected', String(selected));
    item.tabIndex = selected ? 0 : -1;
    document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
  }
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
    selectTab(tabs[next]); tabs[next].focus();
  });
});
const dialog = document.getElementById('figure-dialog');
document.querySelectorAll('[data-zoom]').forEach(button => button.addEventListener('click', () => {
  if (button.dataset.dragged === 'true') return;
  const image = document.getElementById('dialog-image');
  image.src = button.dataset.zoom;
  image.alt = button.querySelector('img').alt;
  document.getElementById('dialog-caption').textContent = button.dataset.caption;
  dialog.showModal();
}));
document.getElementById('close-dialog').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
});
document.getElementById('copy-citation').addEventListener('click', async () => {
  const code = document.getElementById('bibtex');
  const status = document.getElementById('copy-status');
  try {
    await navigator.clipboard.writeText(code.textContent.trim());
    status.textContent = 'Citation copied.';
  } catch {
    const range = document.createRange(); range.selectNodeContents(code);
    const selection = window.getSelection(); selection.removeAllRanges(); selection.addRange(range);
    status.textContent = 'Citation selected. Press Ctrl+C or ⌘C to copy.';
  }
});

const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const allocationSection = document.getElementById('allocation');
const resolutionButtons = [...document.querySelectorAll('[data-resolution]')];
const playButton = document.getElementById('play-allocation');
const tokenColors = { fixed: '#81939d', sqrt: '#117e79', linear: '#426bae' };
const tokenContexts = Object.fromEntries(Object.keys(tokenColors).map(key => [key, document.getElementById(`tokens-${key}`).getContext('2d')]));
let currentGeometry = 0;
let displayedCounts = { fixed: 256, sqrt: 256, linear: 256 };
let tokenFrame = 0;
let cycleTimer = null;
let inView = false;
let playing = !motionPreference.matches;

function drawTokens(key, count) {
  const context = tokenContexts[key];
  if (!context) return;
  context.clearRect(0, 0, 512, 512);
  for (let i = 0; i < 1024; i++) {
    context.fillStyle = i < Math.round(count) ? tokenColors[key] : '#e8eeef';
    context.beginPath();
    context.arc(12 + i % 32 * 15.7, 12 + Math.floor(i / 32) * 15.7, 4.5, 0, Math.PI * 2);
    context.fill();
  }
}

function paintCounts(counts) {
  for (const key of Object.keys(tokenColors)) drawTokens(key, counts[key]);
}

function changeGeometry(index, announce = false) {
  currentGeometry = index;
  const geometry = geometries[index];
  const target = allocationFor(geometry);
  const label = `${geometry.height} × ${geometry.width}`;
  resolutionButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  document.getElementById('geometry-label').textContent = label;
  document.getElementById('area-label').textContent = `${target.area}× image area`;
  const shape = document.getElementById('image-geometry');
  shape.style.width = `${geometry.width / 512 * 100}%`;
  shape.style.height = `${geometry.height / 512 * 100}%`;
  for (const key of Object.keys(tokenColors)) document.getElementById(`count-${key}`).textContent = target[key];
  document.getElementById('allocation-insight').textContent = target.area === 1
    ? 'At the base resolution, all three rules use 256 visual tokens.'
    : target.area === 2
      ? 'Twice the image area: square-root allocation uses 362 tokens, compared with 512 for linear allocation.'
      : 'Four times the image area: square-root allocation uses 512 tokens—half the linear budget.';
  if (announce) document.getElementById('allocation-status').textContent = `${label}: fixed ${target.fixed}, square-root ${target.sqrt}, linear ${target.linear} visual tokens.`;
  cancelAnimationFrame(tokenFrame);
  if (motionPreference.matches) {
    displayedCounts = target; paintCounts(target); return;
  }
  const start = { ...displayedCounts };
  const startTime = performance.now();
  function frame(time) {
    const progress = Math.min((time - startTime) / 700, 1);
    const eased = 1 - (1 - progress) ** 3;
    for (const key of Object.keys(tokenColors)) displayedCounts[key] = start[key] + (target[key] - start[key]) * eased;
    paintCounts(displayedCounts);
    if (progress < 1) tokenFrame = requestAnimationFrame(frame);
  }
  tokenFrame = requestAnimationFrame(frame);
}

function syncPlayback() {
  clearInterval(cycleTimer);
  cycleTimer = null;
  playButton.dataset.playing = String(playing);
  playButton.querySelector('span').textContent = playing ? 'Pause animation' : 'Play animation';
  playButton.setAttribute('aria-label', playing ? 'Pause token allocation animation' : 'Play token allocation animation');
  if (playing && inView && !document.hidden) cycleTimer = setInterval(() => changeGeometry((currentGeometry + 1) % geometries.length), 3500);
}

resolutionButtons.forEach((button, index) => button.addEventListener('click', () => {
  playing = false; syncPlayback(); changeGeometry(index, true);
}));
playButton.addEventListener('click', () => { playing = !playing; syncPlayback(); });
document.addEventListener('visibilitychange', syncPlayback);
motionPreference.addEventListener('change', () => {
  if (motionPreference.matches) { playing = false; changeGeometry(currentGeometry); }
  syncPlayback();
});
if ('IntersectionObserver' in window) {
  new IntersectionObserver(entries => { inView = entries[0].isIntersecting; syncPlayback(); }, { threshold: 0.2 }).observe(allocationSection);
} else { inView = true; }
paintCounts(displayedCounts);
updateQuality();
syncPlayback();

// Use the exact embedded Figure 1 crops as the default, retaining original full PNGs.
const comparisonGrid = document.getElementById('comparison-grid');
const comparisonPanels = [...document.querySelectorAll('[data-comparison]')];
const exampleButtons = [...document.querySelectorAll('[data-example]')];
const zoomControl = document.getElementById('comparison-zoom');
const zoomValue = document.getElementById('zoom-value');
const figureCropButton = document.getElementById('figure-crop');
const comparisonFiles = { input: 'input', fixed: 'fixed_k256', sqrt: 'sqrt_k512', linear: 'linear_k1024' };
const comparisonLabels = { input: 'Input reference', fixed: 'Fixed · 256 visual tokens', sqrt: 'Square-root · 512 visual tokens', linear: 'Linear · 1024 visual tokens' };
const cropPresets = {
  goldfinch: { sample: 1, zoom: 5, x: 58.5, y: 20.5 },
  lemur: { sample: 2, zoom: 4, x: 46, y: 30.5 }
};
let currentExample = 'goldfinch';
let useFigureCrop = true;
let zoom = cropPresets[currentExample].zoom;
let focusPoint = { x: cropPresets[currentExample].x, y: cropPresets[currentExample].y };

function refreshComparisonImages() {
  const preset = cropPresets[currentExample];
  comparisonPanels.forEach(panel => {
    const rule = panel.dataset.comparison;
    const path = useFigureCrop ? `assets/budget-crops/${preset.sample}_${rule}.png` : `assets/budget/${currentExample}_512x512_${comparisonFiles[rule]}.png`;
    const caption = `Sample ${preset.sample} · ${comparisonLabels[rule]} · ${useFigureCrop ? `Figure 1 crop (${preset.zoom}×)` : '512 × 512'}`;
    panel.querySelector('img').src = path;
    panel.querySelector('img').alt = caption;
    panel.dataset.zoom = path; panel.dataset.caption = caption;
    panel.setAttribute('aria-label', `Enlarge ${caption}`);
  });
}
function applyZoom() {
  const renderedZoom = useFigureCrop ? 1 : zoom;
  const limit = (renderedZoom - 1) * 50;
  const clamp = value => Math.max(-limit, Math.min(limit, value));
  comparisonGrid.dataset.zoomed = String(zoom > 1);
  comparisonGrid.style.setProperty('--comparison-zoom', renderedZoom);
  comparisonGrid.style.setProperty('--pan-x', `${clamp((50 - focusPoint.x) * renderedZoom)}%`);
  comparisonGrid.style.setProperty('--pan-y', `${clamp((50 - focusPoint.y) * renderedZoom)}%`);
  zoomControl.value = zoom;
  zoomValue.textContent = `${zoom}×`;
  zoomControl.setAttribute('aria-valuetext', `${zoom} times magnification${useFigureCrop ? ', original Figure 1 crop' : ''}`);
  figureCropButton.setAttribute('aria-pressed', String(useFigureCrop));
}
function restoreFigureCrop() {
  const preset = cropPresets[currentExample];
  useFigureCrop = true; zoom = preset.zoom;
  focusPoint = { x: preset.x, y: preset.y };
  refreshComparisonImages(); applyZoom();
}
zoomControl.addEventListener('input', () => {
  zoom = Number(zoomControl.value); useFigureCrop = false; refreshComparisonImages(); applyZoom();
});
figureCropButton.addEventListener('click', restoreFigureCrop);
document.getElementById('reset-zoom').addEventListener('click', () => {
  zoom = 1; useFigureCrop = false; focusPoint = { x: 50, y: 50 }; refreshComparisonImages(); applyZoom();
});
exampleButtons.forEach(button => button.addEventListener('click', () => {
  currentExample = button.dataset.example;
  exampleButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  comparisonPanels.forEach(panel => { panel.dataset.dragged = 'false'; });
  restoreFigureCrop();
  document.getElementById('comparison-status').textContent = `Sample ${cropPresets[currentExample].sample}: original Figure 1 crop at ${zoom} times magnification.`;
}));
comparisonPanels.forEach(panel => {
  let pointerStart = null;
  panel.addEventListener('pointerdown', event => {
    panel.dataset.dragged = 'false';
    if (zoom === 1) return;
    pointerStart = { x: event.clientX, y: event.clientY, focus: { ...focusPoint } };
    panel.setPointerCapture(event.pointerId);
  });
  panel.addEventListener('pointermove', event => {
    if (zoom === 1 || !pointerStart) return;
    const dx = event.clientX - pointerStart.x, dy = event.clientY - pointerStart.y;
    if (Math.hypot(dx, dy) <= 5) return;
    panel.dataset.dragged = 'true';
    if (useFigureCrop) { useFigureCrop = false; refreshComparisonImages(); }
    const box = panel.getBoundingClientRect();
    focusPoint = {
      x: Math.max(0, Math.min(100, pointerStart.focus.x - dx / box.width / zoom * 100)),
      y: Math.max(0, Math.min(100, pointerStart.focus.y - dy / box.height / zoom * 100))
    };
    applyZoom();
  });
  panel.addEventListener('pointerup', () => { pointerStart = null; });
  panel.addEventListener('pointercancel', () => { pointerStart = null; });
  panel.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') panel.dataset.dragged = 'false';
    if (event.key === 'Home') { event.preventDefault(); restoreFigureCrop(); return; }
    if (zoom === 1 || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    if (useFigureCrop) { useFigureCrop = false; refreshComparisonImages(); }
    if (event.key === 'ArrowLeft') focusPoint.x = Math.max(0, focusPoint.x - 5);
    if (event.key === 'ArrowRight') focusPoint.x = Math.min(100, focusPoint.x + 5);
    if (event.key === 'ArrowUp') focusPoint.y = Math.max(0, focusPoint.y - 5);
    if (event.key === 'ArrowDown') focusPoint.y = Math.min(100, focusPoint.y + 5);
    applyZoom();
  });
});
restoreFigureCrop();
})();
