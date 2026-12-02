/* =========================================================
   HEIGLE — main.js
   네비게이션 · 현재 섹션 표시 · 스크롤 등장(reveal)
   ========================================================= */
(() => {
  const nav = document.getElementById('nav');
  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('navMenu');
  const links = [...document.querySelectorAll('[data-link]')];

  /* 스크롤하면 네비게이션 배경 표시 */
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 24);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* 모바일 메뉴 열기/닫기 */
  const setMenu = (open) => {
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    menu.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  links.forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* 현재 섹션 표시: 화면 중앙에 걸린 [data-nav] 섹션의 그룹을 활성화 */
  const sections = [...document.querySelectorAll('[data-nav]')];
  const navIO = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const key = entry.target.dataset.nav;
      links.forEach((a) => a.classList.toggle('is-active', a.dataset.link === key));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach((s) => navIO.observe(s));

  /* 스크롤 등장: 한 번만 실행.
     clip-path 로 가려진 요소(mask/photo)는 Intersection Observer 가 "보이지 않음"으로 판단하므로
     부모 요소를 대신 관찰합니다. */
  const clipped = (el) => el.dataset.reveal === 'mask' || el.dataset.reveal === 'photo';
  const targets = new Map();
  const revealIO = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      targets.get(entry.target).forEach((el) => el.classList.add('is-in'));
      revealIO.unobserve(entry.target);
    });
  }, { threshold: 0, rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('[data-reveal]').forEach((el) => {
    const t = clipped(el) ? el.parentElement : el;
    if (!targets.has(t)) { targets.set(t, []); revealIO.observe(t); }
    targets.get(t).push(el);
  });

  /* 히어로 베이글: 아주 약한 패럴랙스 (모션 줄이기 설정 시 제외) */
  const bagel = document.querySelector('.hero__bagel');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (bagel && !reduce.matches) {
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking || window.scrollY > window.innerHeight) return;
      ticking = true;
      requestAnimationFrame(() => {
        bagel.style.translate = `0 ${window.scrollY * 0.06}px`;
        ticking = false;
      });
    }, { passive: true });
  }
})();
