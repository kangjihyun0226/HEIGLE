/* =========================================================
   HEIGLE — wave.js  (p5.js 인스턴스 모드)
   BAGEL 섹션 배경의 부드러운 물결.
   - 화면에 보일 때만 그리고, 안 보이면 loop 정지 (성능)
   - 스크롤 속도에 따라 물결의 진폭이 살짝 변함
   - 움직임 줄이기 설정이면 한 장면만 그림
   ========================================================= */
(() => {
  const host = document.getElementById('waveHost');
  if (!host || typeof p5 === 'undefined') return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = window.matchMedia('(max-width: 720px)').matches;

  /* 물결 레이어: 시리즈 컬러를 아주 옅게. 값은 여기서 조절하세요. */
  const LAYERS = [
    { color: [62, 114, 56],  alpha: 26, base: 0.30, amp: 34, freq: 0.0021, speed: 0.00022 },  // Nutty Green
    { color: [111, 66, 36],  alpha: 24, base: 0.52, amp: 42, freq: 0.0016, speed: 0.00017 },  // Whole Grain
    { color: [131, 31, 67],  alpha: 22, base: 0.74, amp: 38, freq: 0.0019, speed: 0.00026 },  // Berry Magenta
  ];

  new p5((p) => {
    let boost = 0, lastY = 0;

    p.setup = () => {
      const c = p.createCanvas(host.clientWidth, host.clientHeight);
      c.parent(host);
      p.pixelDensity(1);                 // 가볍게: 레티나에서도 1배
      p.noStroke();
      p.frameRate(small ? 30 : 45);
      if (reduce) { p.noLoop(); }
    };

    p.draw = () => {
      p.clear();
      const t = p.millis();
      const step = small ? 24 : 14;      // 점 간격: 클수록 가벼움

      /* 스크롤 속도 → 진폭 보정 (부드럽게 감쇠) */
      const dy = Math.abs(window.scrollY - lastY);
      lastY = window.scrollY;
      boost += (Math.min(dy, 60) / 60 - boost) * 0.06;

      LAYERS.forEach((L, i) => {
        p.fill(L.color[0], L.color[1], L.color[2], L.alpha);
        p.beginShape();
        p.vertex(0, p.height);
        for (let x = 0; x <= p.width + step; x += step) {
          const n = p.noise(x * L.freq, t * L.speed + i * 10);
          const y = p.height * L.base + (n - 0.5) * 2 * L.amp * (1 + boost * 1.4)
                    + Math.sin(x * 0.004 + t * 0.0004 * (i + 1)) * 10;
          p.vertex(x, y);
        }
        p.vertex(p.width + step, p.height);
        p.endShape(p.CLOSE);
      });
    };

    p.windowResized = () => {
      p.resizeCanvas(host.clientWidth, host.clientHeight);
      if (reduce) p.redraw();
    };

    /* 화면 밖에서는 정지 */
    if (!reduce) {
      new IntersectionObserver(([entry]) => {
        entry.isIntersecting ? p.loop() : p.noLoop();
      }, { rootMargin: '120px' }).observe(host);
    }
  });
})();
