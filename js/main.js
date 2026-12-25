(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const root = document.documentElement;
  const calm = root.classList.contains('calm');
  const wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms));
  const centre = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

  /* ---------- Dữ liệu thiệp nằm trong link (#...) nên không gửi lên máy chủ nào ---------- */
  // Thêm "z" ở cuối để ứng dụng chat không cắt mất ký tự - hoặc _ cuối link
  const encode = o => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify([o.to, o.from, o.msg]))))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') + 'z';
  function decode(h) {
    try {
      const bin = atob(h.slice(0, -1).replace(/-/g, '+').replace(/_/g, '/'));
      const a = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0))));
      const s = (v, n) => typeof v === 'string' ? v.trim().slice(0, n) : '';
      return Array.isArray(a) ? { to: s(a[0], 40), from: s(a[1], 40), msg: s(a[2], 400) } : {};
    } catch { return {}; }
  }
  const m = location.hash.match(/^#t=([\w-]+)/);
  const card = m ? decode(m[1]) : {};
  addEventListener('hashchange', () => { if (location.hash.startsWith('#t=')) location.reload(); });

  if (card.to) {
    $$('[data-to]').forEach(e => e.textContent = card.to);
    document.title = `Gửi ${card.to} – Giáng sinh an lành`;
  }
  const paragraphs = card.msg ? [card.msg] : [
    'Chỗ mình không có tuyết, nên mình gửi bạn một ít qua màn hình.',
    'Cảm ơn bạn vì một năm đã có mặt, trong những ngày vui lẫn những ngày chẳng có gì đặc biệt.',
    'Tối nay nhớ mặc ấm, ăn món mình thích và ngủ thật ngon nhé.',
  ];
  paragraphs.forEach((t, i) => {
    const p = document.createElement('p');
    p.textContent = t; p.style.setProperty('--i', i + 1);
    $('#letterBody').append(p);
  });
  $('#letterFrom').textContent = card.from || 'Một người thương bạn';
  $('#letterFrom').style.setProperty('--i', paragraphs.length + 1);

  /* ---------- Dựng cảnh ---------- */
  const COLORS = [
    ['#ff4055', '#c9152f', '#ff8a5c'],
    ['#ffd04a', '#f09a12', '#ffd873'],
    ['#2fcf9b', '#11906a', '#7dffcf'],
    ['#ff94b8', '#e44f86', '#ffa9c6'],
    ['#64c1ff', '#2a7fd4', '#9bd8ff'],
  ];
  $('#skyline').innerHTML = Art.skyline();
  $('#santa').innerHTML = Art.santa();
  $('#box').innerHTML = Art.box();
  $('#treeStage').innerHTML = Art.tree();
  const main = $('#mainLantern');
  main.innerHTML = '<span class="string"></span>' + Art.lantern(COLORS[0]);

  $('#stars').innerHTML = Array.from({ length: 46 }, () =>
    `<i style="left:${Math.random() * 100}%;top:${Math.random() * 36}%;animation-delay:-${(Math.random() * 6).toFixed(1)}s;scale:${(.5 + Math.random()).toFixed(2)}"></i>`).join('');

  let wireW = 0;
  function wires() {
    if (innerWidth === wireW) return;
    wireW = innerWidth;
    $$('.wire').forEach(w => w.innerHTML = Art.wire(w.clientWidth, +w.dataset.sag));
  }
  wires(); addEventListener('resize', wires);

  let ci = 0;
  $('#title').innerHTML = ['Giáng', 'sinh', 'an', 'lành'].reduce((a, w, i) => {
    const s = `<span class="w">${[...w].map(c => `<span class="c" style="--i:${ci++};--r:${ci % 2 ? 24 : -24}deg">${c}</span>`).join('')}</span>`;
    return a + s + (i === 1 ? '<wbr>' : '');
  }, '');
  [...$('#title').children].forEach(e => e.setAttribute('aria-hidden', 'true'));

  /* ---------- Âm thanh ---------- */
  const sound = $('#sound');
  function setSound(on) {
    const ok = on ? Music.play() : (Music.stop(), false);
    sound.setAttribute('aria-pressed', ok);
    sound.setAttribute('aria-label', ok ? 'Tắt nhạc' : 'Bật nhạc');
  }
  sound.addEventListener('click', () => setSound(!Music.playing));

  const ring = el => { el.classList.remove('ring'); void el.offsetWidth; el.classList.add('ring'); };
  document.addEventListener('animationend', e => { if (e.animationName === 'ring') e.target.classList.remove('ring'); });

  $('#motion').addEventListener('click', () => {
    try { localStorage.setItem('motion', 'on'); } catch { /* chế độ riêng tư */ }
    location.reload();
  });

  /* ---------- 1. Thắp đèn ---------- */
  let hue = 0;
  main.addEventListener('click', () => {
    const [x, y] = centre(main.querySelector('.lantern'));
    ring(main);
    if (!main.classList.contains('on')) {
      main.classList.add('on');
      root.classList.add('lit');
      root.classList.remove('locked');
      main.setAttribute('aria-label', 'Đổi màu đèn');
      setSound(true); sound.hidden = false;
      Music.chime(0, true);
      Snow.sparks(x, y, 46, 420);
      setTimeout(Snow.start, calm ? 0 : 1400);
      $('meta[name=theme-color]').content = '#191b58';
    } else {
      hue = (hue + 1) % COLORS.length;
      const s = main.querySelector('.lantern').style;
      s.setProperty('--a', COLORS[hue][0]); s.setProperty('--b', COLORS[hue][1]);
      Music.chime(hue + 2); Snow.sparks(x, y, 16, 240);
    }
  });

  // Cuộn bằng JS để link không mất phần #t=... chứa tên và lời nhắn
  $('.go').addEventListener('click', e => { e.preventDefault(); $('#wishes').scrollIntoView(); });

  if (!calm) {
    const sky = $('#skyline'), moon = $('#moon'), text = $('.hero-text');
    let busy = false;
    addEventListener('scroll', () => {
      if (busy || scrollY > innerHeight) return;
      busy = true;
      requestAnimationFrame(() => {
        const s = scrollY; busy = false;
        moon.style.translate = `0 ${s * .5}px`;
        text.style.translate = `0 ${s * .28}px`;
        text.style.opacity = Math.max(0, 1 - s / (innerHeight * .6));
      });
    }, { passive: true });
    if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', e => {
      moon.style.transform = `translateX(${(e.clientX / innerWidth - .5) * -24}px)`;
      sky.querySelector('.far').style.transform = `translateX(${(e.clientX / innerWidth - .5) * 14}px)`;
    }, { passive: true });
  }

  /* ---------- 2. Lời chúc ---------- */
  const WISHES = [
    ['Bình an', 'Mong tối nào bạn về nhà cũng nhẹ đầu, không phải mang theo lo lắng nào.'],
    ['Đủ đầy', 'Mong ví bạn luôn còn tiền sau ngày 25, kể cả tháng có Noel.'],
    ['Khỏe mạnh', 'Mong bạn ngủ ngon, ăn đúng bữa, và cái lưng thôi kêu mỗi sáng.'],
    ['Yêu thương', 'Mong bạn được ở cạnh người mình thương, hoặc ít nhất là được họ gọi video.'],
    ['Niềm vui', 'Mong năm tới cho bạn thật nhiều chuyện đáng để kể lại.'],
  ];
  const LEN = [44, 104, 62, 122, 36], DROP = [16, 24, 28, 24, 16];
  const lit = new Set();
  WISHES.forEach(([name, text], i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'hang';
    b.setAttribute('aria-label', `Mở lời chúc thứ ${i + 1}`);
    b.style.cssText = `--len:${LEN[i]}px;--mt:${DROP[i]}px;--t:${3.6 + i * .45}s;animation-delay:-${i * 1.3}s`;
    b.innerHTML = '<span class="string"></span>' + Art.lantern(COLORS[i]);
    b.addEventListener('click', () => {
      $$('#lanterns .hang').forEach(h => h.classList.toggle('current', h === b));
      b.classList.add('on'); ring(b); lit.add(i);
      b.setAttribute('aria-label', name);
      Music.chime(i, lit.size === 5);
      const [x, y] = centre(b.querySelector('.lantern'));
      Snow.sparks(x, y, 18, 230);
      const left = 5 - lit.size;
      $('#wish').innerHTML = `<h2 class="big" style="--wc:${COLORS[i][0]}">${name}</h2><p>${text}</p><p class="count">${left ? `Còn ${left} chiếc đèn chưa mở` : 'Cả năm chiếc đã sáng, chúc bạn đủ cả năm điều'}</p>`;
    });
    $('#lanterns').append(b);
  });

  /* ---------- 3. Cây thông ---------- */
  const stage = $('#treeStage'), svg = $('#treeSvg'), hit = $('#treeHit'), orns = $('#ornaments');
  const GOAL = 8, MAX = 40;
  let count = 0;
  const point = (x, y) => { const p = svg.createSVGPoint(); p.x = x; p.y = y; return p; };
  function hang(x, y) {
    if (count >= MAX) orns.firstChild.remove();
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    g.innerHTML = `<g class="orn-in">${Art.ornament(count)}</g>`;
    orns.append(g);
    count++;
    stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake');
    const s = point(x, y).matrixTransform(svg.getScreenCTM());
    Snow.sparks(s.x, s.y, 9, 130);
    Music.chime(count - 1, count === GOAL);
    if (count < GOAL) $('#treeText').textContent = `Còn ${GOAL - count} món nữa là cây sáng đèn.`;
    if (count === GOAL) {
      stage.classList.add('done');
      $('#treeTitle').textContent = 'Cây sáng đèn rồi!';
      $('#treeText').textContent = 'Bạn cứ treo thêm nếu thích, cành vẫn còn chỗ.';
      const [cx] = centre(svg), top = svg.getBoundingClientRect().top + 50;
      Snow.sparks(cx, top, 50, 420);
    }
  }
  hit.addEventListener('click', e => {
    const p = point(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    hang(p.x, p.y);
  });
  $('#hangOne').addEventListener('click', () => {
    // Chọn chỗ xa các món đã treo nhất trong vài lần thử
    const used = [...orns.children].map(g => g.getAttribute('transform').match(/[\d.]+/g).map(Number));
    let best, far = -1;
    for (let i = 0; i < 24; i++) {
      const y = 110 + Math.sqrt(Math.random()) * 300, w = (y - 70) * .4, x = 200 + (Math.random() * 2 - 1) * w;
      const d = Math.min(999, ...used.map(u => Math.hypot(u[0] - x, u[1] - y)));
      if (d > far) { far = d; best = [x, y]; }
    }
    hang(...best);
  });

  /* ---------- 4. Giao quà ---------- */
  const santa = $('#santa'), box = $('#box');
  let delivered = false;
  async function deliver() {
    if (delivered) return;
    delivered = true;
    const vw = innerWidth;
    if (!calm) {
      santa.classList.add('go-in');
      await santa.animate([{ transform: `translateX(${-vw * 1.4}px)` }, { transform: 'translateX(0)' }], { duration: 2600, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' }).finished;
      santa.classList.add('stop');
      Music.chime(4); await wait(250); Music.chime(4);
      await wait(450);
    }
    box.classList.add('ready');
    if (!calm) {
      const from = santa.offsetWidth * -.35;
      box.animate([
        { transform: `translate(${from}px, -120px) scale(.35)`, easing: 'ease-out' },
        { transform: `translate(${from * .4}px, -230px) scale(.75) rotate(-20deg)`, offset: .45, easing: 'ease-in' },
        { transform: 'translate(0, 0) scale(1.12, .86)', offset: .85 },
        { transform: 'none' }], { duration: 950 });
      await wait(700);
      santa.classList.remove('stop');
      santa.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${vw * 1.1}px)` }], { duration: 2000, easing: 'cubic-bezier(.6,0,.8,.4)', fill: 'forwards' })
        .finished.then(() => santa.classList.remove('go-in'));
    }
    $('#giftTitle').textContent = 'Quà tới rồi';
    $('#giftText').textContent = 'Chạm vào hộp để mở.';
    box.classList.add('wait');
  }
  box.addEventListener('click', async () => {
    if (box.classList.contains('open')) return;
    const [x, y] = centre(box);
    box.classList.remove('wait'); box.classList.add('open');
    Music.chime(0, true);
    Snow.confetti(x, y);
    await wait(900);
    $('#road').classList.add('opened');
    $('#giftTitle').textContent = 'Trong hộp có một lá thư';
    $('#giftText').textContent = '';
    const letter = $('#letter');
    letter.classList.add('show');
    letter.focus({ preventScroll: true });
    $('#gift').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
    await wait(1400);
    box.hidden = true;
    Snow.confetti(innerWidth * .15, innerHeight, 50); Snow.confetti(innerWidth * .85, innerHeight, 50);
  });

  /* ---------- Hiện dần khi cuộn ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    e.target.id === 'road' ? deliver() : e.target.classList.add('in');
  }), { threshold: .25 });
  $$('.reveal, #road').forEach(e => io.observe(e));

  /* ---------- 5. Tạo link ---------- */
  const form = $('#form'), link = $('#link'), status = $('#status');
  const say = t => { status.textContent = ''; requestAnimationFrame(() => status.textContent = t); };
  if (card.from) form.to.value = card.from; // tiện gửi lời chúc ngược lại
  form.addEventListener('submit', e => {
    e.preventDefault();
    const v = k => form.elements[k].value.trim();
    if (!v('to')) { form.to.value = ''; form.reportValidity(); return; }
    link.value = location.href.split('#')[0] + '#t=' + encode({ to: v('to'), from: v('from'), msg: v('msg') });
    $('#preview').href = link.value;
    $('#native').hidden = !navigator.share;
    $('#result').hidden = false;
    status.textContent = '';
    Music.chime(3, true);
    $('#result').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
  });
  form.addEventListener('input', e => { if (e.target !== link) $('#result').hidden = true; });
  $('#copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(link.value); say('Đã sao chép. Dán vào tin nhắn để gửi đi.'); }
    catch { link.focus(); link.select(); say('Trình duyệt chặn sao chép. Link đã được bôi đen, hãy giữ để sao chép.'); }
  });
  $('#native').addEventListener('click', () =>
    navigator.share({ title: 'Có một chiếc đèn chờ bạn thắp', text: `Gửi ${form.to.value.trim()}, có một chiếc đèn chờ bạn thắp:`, url: link.value }).catch(() => {}));
})();
