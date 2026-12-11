// Scroll-driven "letter portal" followed by a 3D photo tunnel. Runs only while on screen.
import word from '../data/portalWord.js';

const root = document.querySelector('[data-portal]');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (root && !still) {
  root.classList.add('is-live');
  const svg = root.querySelector('[data-mask]');
  const path = svg.querySelector('path');
  const intro = root.querySelector('[data-intro]');
  const frames = [...root.querySelectorAll('[data-frame]')];
  const outro = root.querySelector('[data-outro]');
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const sky = root.querySelector('[data-sky]');
  const tunnel = root.querySelector('.tunnel');
  const GAP = 620;
  let W, H, fit, tx, ty, end, queued = false, visible = true;

  const layout = () => {
    W = svg.clientWidth; H = svg.clientHeight;
    const { box, stem } = word;
    const top = intro.offsetTop + intro.offsetHeight + 16;
    const room = Math.max(H - top - 90, 80);
    fit = Math.min((W * 0.92) / box.w, room / box.h);
    tx = (W - box.w * fit) / 2 - box.x * fit;
    ty = top + (room - box.h * fit) / 2 - box.y * fit;
    // scale at which the I stem alone covers the whole screen
    end = Math.max(W / (stem.w * fit), H / (stem.h * fit)) * 1.25;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const m = 4 * Math.max(box.w, box.h);
    path.setAttribute('d', `M${-m} ${-m}H${m * 2}V${m * 2}H${-m}Z${word.d}`);
    draw();
  };

  const draw = () => {
    queued = false;
    if (!fit) return;
    const total = root.offsetHeight - H;
    const p = clamp(-root.getBoundingClientRect().top / total);
    const z = clamp(p / 0.34);
    const { stem } = word;
    const cx = tx + (stem.x + stem.w / 2) * fit, cy = ty + (stem.y + stem.h / 2) * fit;
    const s = Math.pow(end, z);
    const mix = clamp(z * 1.4);
    const ax = cx + (W / 2 - cx) * mix, ay = cy + (H / 2 - cy) * mix;
    path.setAttribute('transform',
      `translate(${ax} ${ay}) scale(${s}) translate(${-cx} ${-cy}) translate(${tx} ${ty}) scale(${fit})`);
    svg.style.visibility = z >= 1 ? 'hidden' : 'visible';
    intro.style.opacity = 1 - clamp(z * 4);
    intro.style.visibility = z > 0.25 ? 'hidden' : 'visible';

    const t = clamp((p - 0.2) / 0.74);
    sky.style.opacity = 1 - 0.75 * clamp((p - 0.25) / 0.2);
    tunnel.style.opacity = clamp((p - 0.12) / 0.12);
    const travel = t * (frames.length + 0.4) * GAP;
    frames.forEach((el, i) => {
      const depth = travel - (i + 1) * GAP + 250;   // 0 = screen plane
      const o = clamp((depth + 4200) / 1500) * clamp((520 - depth) / 300);
      el.style.opacity = o;
      el.style.visibility = o ? 'visible' : 'hidden';
      el.style.transform = `translate(-50%,-50%) translate3d(calc(var(--x) * ${W}px), calc(var(--y) * ${H}px), ${depth}px) rotateY(var(--r))`;
    });
    frames.forEach((el, i) => { el.style.zIndex = frames.length - i; });
    const done = clamp((p - 0.9) / 0.08);
    outro.style.opacity = done;
    outro.style.visibility = done ? 'visible' : 'hidden';
  };

  const queue = () => { if (!queued && visible) { queued = true; requestAnimationFrame(draw); } };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; queue(); }).observe(root);
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', layout);
  document.fonts.ready.then(layout);
}
