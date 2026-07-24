function initTheme() {
  const saved = localStorage.getItem('theme') || 'system';
  setTheme(saved);
}
function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('theme', theme);
  document.querySelectorAll('.theme-btn').forEach(b => b.classList.remove('active'));
  const btn = document.getElementById(`theme-${theme}`);
  if (btn) btn.classList.add('active');
}
initTheme();

function toggleMenu() {
  document.getElementById('side-menu').classList.toggle('open');
  document.getElementById('menu-overlay').classList.toggle('open');
  document.getElementById('hamburger-btn').classList.toggle('active');
}

function attachWaveHover(root) {
  root = root || document;
  root.querySelectorAll('.wave-hover').forEach(btn => {
    if (btn._waveBound) return;
    btn._waveBound = true;
    btn.addEventListener('mousemove', e => {
      const rect = btn.getBoundingClientRect();
      btn.style.setProperty('--x', (e.clientX - rect.left) + 'px');
      btn.style.setProperty('--y', (e.clientY - rect.top) + 'px');
    });
  });
}

function openOverlay(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.add('open');
  attachWaveHover(el);
}
function closeOverlay(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('open');
}

document.addEventListener('DOMContentLoaded', () => {
  attachWaveHover();
  document.querySelectorAll('.overlay').forEach(ov => {
    ov.addEventListener('click', e => { if (e.target === ov) ov.classList.remove('open'); });
  });
});

window.addEventListener('pageshow', () => { initTheme(); });
