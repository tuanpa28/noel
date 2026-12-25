/* Tuyết rơi, bị gió từ ngón tay / chuột thổi dạt đi; cùng canvas vẽ luôn pháo giấy và tia sáng. */
window.Snow = (() => {
  const cv = document.getElementById('snow'), g = cv.getContext('2d');
  const calm = document.documentElement.classList.contains('calm');
  const COLORS = ['#f0344b', '#ffc531', '#22b585', '#ff86ac', '#fff4dc', '#5fb8ff'];
  const rnd = (a, b) => a + Math.random() * (b - a);
  let W, H, flakes = [], bits = [], on = false, last = 0, lastScroll = 0;
  const wind = { x: -999, y: -999, vx: 0, vy: 0 };

  function size() {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * d; cv.height = H * d;
    g.setTransform(d, 0, 0, d, 0, 0);
  }
  const flake = y => {
    const z = Math.random();
    return { x: rnd(0, W), y, z, r: 1 + z * z * 3, v: 34 + z * 70, p: rnd(0, 7), vx: 0, vy: 0 };
  };

  function frame(t) {
    requestAnimationFrame(frame);
    const dt = Math.min((t - last) / 1000, .05); last = t;
    const sc = scrollY, ds = Math.max(-60, Math.min(60, sc - lastScroll)); lastScroll = sc;
    if (!on && !bits.length) return;
    g.clearRect(0, 0, W, H);

    g.fillStyle = '#fff';
    for (const f of flakes) {
      const dx = f.x - wind.x, dy = f.y - wind.y, d2 = dx * dx + dy * dy;
      if (d2 < 16000) {
        const k = (1 - d2 / 16000) * .35;
        f.vx += wind.vx * k; f.vy += wind.vy * k;
      }
      f.vx *= .96; f.vy *= .96;
      f.x += (Math.sin(t / 1400 + f.p) * 16 * f.z + 7 + f.vx) * dt;
      f.y += (f.v + f.vy) * dt - ds * f.z * .45;
      if (f.y > H + 6) { f.y = -6; f.x = rnd(0, W); } else if (f.y < -40) f.y = H;
      if (f.x > W + 6) f.x = -6; else if (f.x < -6) f.x = W + 6;
      g.globalAlpha = .3 + f.z * .55;
      g.beginPath(); g.arc(f.x, f.y, f.r, 0, 6.283); g.fill();
    }
    wind.vx *= .9; wind.vy *= .9;

    bits = bits.filter(b => (b.life -= dt) > 0 && b.y < H + 30);
    for (const b of bits) {
      b.vy += b.g * dt; b.vx *= b.drag; b.vy *= b.drag;
      b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt;
      g.globalAlpha = Math.min(1, b.life * 1.6);
      g.fillStyle = b.c;
      g.save(); g.translate(b.x, b.y); g.rotate(b.a);
      if (b.spark) { g.beginPath(); g.moveTo(0, -b.s); g.quadraticCurveTo(0, 0, b.s, 0); g.quadraticCurveTo(0, 0, 0, b.s); g.quadraticCurveTo(0, 0, -b.s, 0); g.quadraticCurveTo(0, 0, 0, -b.s); g.fill(); }
      else { g.scale(1, Math.cos(b.a * 2.3)); g.fillRect(-b.s / 2, -b.s / 3, b.s, b.s * .66); }
      g.restore();
    }
    g.globalAlpha = 1;
    if (!on && !bits.length) g.clearRect(0, 0, W, H);
  }

  addEventListener('pointermove', e => {
    if (wind.x > -999) {
      wind.vx = Math.max(-260, Math.min(260, wind.vx + (e.clientX - wind.x) * 5));
      wind.vy = Math.max(-260, Math.min(260, wind.vy + (e.clientY - wind.y) * 5));
    }
    wind.x = e.clientX; wind.y = e.clientY;
  }, { passive: true });
  addEventListener('resize', () => {
    // Thanh địa chỉ điện thoại ẩn/hiện chỉ đổi chiều cao: giữ nguyên các bông tuyết
    size(); flakes.forEach(f => { if (f.x > W) f.x = rnd(0, W); });
  });
  size(); requestAnimationFrame(frame);

  return {
    start() {
      on = true;
      const n = calm ? 24 : Math.round(Math.min(170, 50 + W * H / 9000));
      flakes = Array.from({ length: n }, () => flake(rnd(-H * .7, 0)));
    },
    sparks(x, y, n = 14, power = 190) {
      if (calm) return;
      for (let i = 0; i < n; i++) {
        const a = rnd(0, 6.283), v = rnd(.3, 1) * power;
        bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 60, drag: .965, a, va: rnd(-3, 3), s: rnd(4, 11), c: i % 3 ? '#ffe08a' : '#fff', life: rnd(.6, 1.3), spark: true });
      }
    },
    confetti(x, y, n = 130) {
      if (calm) return;
      for (let i = 0; i < n; i++) {
        const a = rnd(-2.5, -.64), v = rnd(350, 1050);
        bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 620, drag: .982, a, va: rnd(-9, 9), s: rnd(7, 13), c: COLORS[i % 6], life: rnd(2.4, 4.4) });
      }
    },
  };
})();
