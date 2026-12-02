/* =========================================================
   HEIGLE — interactions.js
   A. 커스텀 커서   B. ABOUT 텍스트 스크롤 하이라이트   C. 맛 조합 가로 스크롤
   ========================================================= */

/* ---------- A. 커스텀 커서 (마우스 기기에서만) ---------- */
(() => {
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const cursor = document.querySelector('.cursor');
  if (!finePointer || !cursor) return;

  const label = cursor.querySelector('.cursor__label');
  document.body.classList.add('has-cursor');

  let x = -100, y = -100, cx = x, cy = y;
  window.addEventListener('mousemove', (e) => {
    x = e.clientX; y = e.clientY;
    cursor.classList.add('is-visible');
  }, { passive: true });
  document.addEventListener('mouseleave', () => cursor.classList.remove('is-visible'));

  /* 부드럽게 따라오기 (lerp) */
  const tick = () => {
    cx += (x - cx) * 0.2;
    cy += (y - cy) * 0.2;
    cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    requestAnimationFrame(tick);
  };
  tick();

  /* 상태 변화: 링크/버튼 · 드래그 영역 · 텍스트 · 어두운 배경 */
  const darkSel = '.about, .combo, .footer, .hero__visual, .product, .swatch';
  document.addEventListener('mouseover', (e) => {
    const t = e.target;
    const isLink = t.closest('a, button');
    const drag = t.closest('[data-cursor="drag"]');
    const text = !isLink && !drag && t.closest('p, h1, h2, h3');
    cursor.classList.toggle('is-link', !!isLink && !drag);
    cursor.classList.toggle('is-drag', !!drag && !isLink);
    cursor.classList.toggle('is-text', !!text);
    cursor.classList.toggle('is-light', !!t.closest(darkSel));
    label.textContent = drag && !isLink ? 'DRAG' : '';
  });
  window.addEventListener('mousedown', () => cursor.classList.add('is-down'));
  window.addEventListener('mouseup', () => cursor.classList.remove('is-down'));
})();

/* ---------- B. ABOUT: 단어가 스크롤에 따라 차례로 밝아짐 ---------- */
(() => {
  const box = document.getElementById('aboutText');
  if (!box) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  box.querySelectorAll('p').forEach((p) => {
    p.innerHTML = p.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(' ');
  });
  const words = [...box.querySelectorAll('.w')];
  if (reduce) { words.forEach((w) => w.classList.add('is-lit')); return; }

  let ticking = false;
  const update = () => {
    const r = box.getBoundingClientRect();
    const vh = window.innerHeight;
    /* 박스 상단이 화면 85% 지점 → 하단이 55% 지점에 올 때까지 진행 */
    const progress = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.3)));
    const lit = Math.round(progress * words.length);
    words.forEach((w, i) => w.classList.toggle('is-lit', i < lit));
    ticking = false;
  };
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener('resize', update);
  update();
})();

/* ---------- C. 맛 조합 가로 스크롤 ---------- */
(() => {
  const track = document.getElementById('comboTrack');
  if (!track) return;
  const panels = [...track.querySelectorAll('.panel')];
  const prev = document.getElementById('comboPrev');
  const next = document.getElementById('comboNext');
  const bar = document.getElementById('comboBar');
  const count = document.getElementById('comboCount');
  const section = document.getElementById('combo');
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const behavior = reduce ? 'auto' : 'smooth';

  const maxScroll = () => track.scrollWidth - track.clientWidth;
  const index = () => Math.round(track.scrollLeft / track.clientWidth);
  const goTo = (i) => track.scrollTo({ left: Math.max(0, Math.min(panels.length - 1, i)) * track.clientWidth, behavior });

  /* 인디케이터 · 버튼 상태 */
  const updateUI = () => {
    const p = maxScroll() > 0 ? track.scrollLeft / maxScroll() : 0;
    bar.style.transform = `translateX(${p * (panels.length - 1) * 100}%)`;
    const i = index();
    count.textContent = `${i + 1} / ${panels.length}`;
    prev.disabled = i <= 0;
    next.disabled = i >= panels.length - 1;
  };
  track.addEventListener('scroll', () => requestAnimationFrame(updateUI), { passive: true });
  window.addEventListener('resize', () => { goTo(index()); updateUI(); });
  prev.addEventListener('click', () => goTo(index() - 1));
  next.addEventListener('click', () => goTo(index() + 1));
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(index() + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(index() - 1); }
  });

  /* 마우스 드래그 (마우스일 때만) */
  let down = false, startX = 0, startLeft = 0, moved = 0;
  track.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') return;
    down = true; moved = 0; startX = e.clientX; startLeft = track.scrollLeft;
    track.classList.add('is-dragging');
  });
  window.addEventListener('pointermove', (e) => {
    if (!down) return;
    moved = e.clientX - startX;
    track.scrollLeft = startLeft - moved;
  });
  window.addEventListener('pointerup', () => {
    if (!down) return;
    down = false;
    track.classList.remove('is-dragging');
    /* 놓으면 가장 가까운(또는 드래그 방향의) 패널로 스냅 */
    const threshold = track.clientWidth * 0.12;
    const base = startLeft / track.clientWidth;
    goTo(Math.abs(moved) > threshold ? Math.round(base) + (moved < 0 ? 1 : -1) : Math.round(base));
  });

  /* 마우스 휠(PC): 섹션이 화면을 채우고 있을 때만 세로 휠을 가로 이동으로 변환.
     양 끝에 닿으면 페이지가 정상적으로 스크롤됩니다. */
  let wheelLock = false;
  if (!coarse) {
    section.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;       // 가로 휠/트랙패드는 기본 동작
      const r = section.getBoundingClientRect();
      const filling = r.top <= 120 && r.bottom >= window.innerHeight - 120;
      if (!filling) return;
      const i = index();
      const dir = e.deltaY > 0 ? 1 : -1;
      if ((dir > 0 && i >= panels.length - 1) || (dir < 0 && i <= 0)) return;
      e.preventDefault();
      if (wheelLock || Math.abs(e.deltaY) < 8) return;
      wheelLock = true;
      goTo(i + dir);
      setTimeout(() => { wheelLock = false; }, 750);
    }, { passive: false });
  }
  updateUI();
})();
