/* Toàn bộ hình vẽ SVG của trang. Mỗi hàm trả về một chuỗi SVG. */
window.Art = (() => {
  const LIGHTS = ['#ff4d61', '#ffc531', '#35d39c', '#ff86ac', '#6cc4ff'];
  let uid = 0;
  const f1 = n => n.toFixed(1);

  const starPts = (R, r) => Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R;
    return [Math.cos(a) * q, Math.sin(a) * q];
  });

  /* Đèn ông sao: khung tre, giấy kiếng hai sắc, vành tua giấy */
  function lantern([a, b, glow]) {
    const id = 'g' + uid++, p = starPts(92, 40);
    const facets = p.map((q, i) => {
      const n = p[(i + 1) % 10];
      return `<path class="${i % 2 ? 'fb' : 'fa'}" d="M0 0L${f1(q[0])} ${f1(q[1])}L${f1(n[0])} ${f1(n[1])}Z"/>`;
    }).join('');
    const ribs = p.map(q => `M0 0L${f1(q[0])} ${f1(q[1])}`).join('');
    const outline = 'M' + p.map(q => q.map(f1).join(' ')).join('L') + 'Z';
    const tassel = x => `<g class="tassel"><path d="M${x} 76v12" stroke="#e9c98a" stroke-width="2"/><circle cx="${x}" cy="90" r="5" fill="#e9c98a"/>${[-6, -3, 0, 3, 6].map(d => `<path class="ta" d="M${x + d * .4} 93L${x + d} ${134 - Math.abs(d)}" stroke="var(--a)" stroke-width="2.6" stroke-linecap="round"/>`).join('')}</g>`;
    return `<svg class="lantern" viewBox="-110 -108 220 248" style="--a:${a};--b:${b}" aria-hidden="true">
      <defs><radialGradient id="${id}"><stop offset="0" stop-color="${glow}" stop-opacity=".85"/><stop offset=".45" stop-color="${glow}" stop-opacity=".28"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient>
      <radialGradient id="${id}b"><stop offset="0" stop-color="#fffbe6"/><stop offset=".35" stop-color="#fff0b0" stop-opacity=".8"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient></defs>
      <circle class="glow" r="230" fill="url(#${id})"/>
      <g class="body">
        <circle class="fringe" r="97" fill="none" stroke="var(--b)" stroke-width="15" stroke-dasharray="3.2 2.9"/>
        <circle r="92" fill="none" stroke="#e9c98a" stroke-width="3.5"/>
        ${tassel(-54)}${tassel(54)}
        ${facets}
        <path d="${ribs}" stroke="#e9c98a" stroke-width="1.6" opacity=".75"/>
        <path d="${outline}" fill="none" stroke="#f3d9a0" stroke-width="3.4" stroke-linejoin="round"/>
      </g>
      <circle class="bulb" r="62" fill="url(#${id}b)"/>
    </svg>`;
  }

  /* Dây đèn: chiều rộng thật để bóng không bị méo */
  function wire(w, sag) {
    const n = Math.max(9, Math.round(w / 38)), y = t => 4 + 4 * sag * t * (1 - t);
    let s = '';
    for (let i = 1; i < n; i++) {
      const t = i / n;
      s += `<circle cx="${f1(t * w)}" cy="${f1(y(t) + 7)}" r="4.5" style="--c:${LIGHTS[i % 5]};--d:${f1(Math.abs(t - .5) * 2.4 + (i % 3) * .2)}s"/>`;
    }
    return `<svg width="${w}" height="90"><path d="M0 4Q${w / 2} ${4 + 2 * sag} ${w} 4"/>${s}</svg>`;
  }

  /* Xóm đạo: nhà ống, bồn nước, dây điện và nhà thờ hai tháp */
  function skyline() {
    const rand = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(77);
    const delay = x => f1(.8 + Math.min(3, Math.abs(x - 600) / 260) + rand() * .7);
    const win = (x, y, w, h, r = 1) => `<rect class="win${rand() < .22 ? ' blink' : ''}" x="${f1(x)}" y="${f1(y)}" width="${w}" height="${h}" rx="${r}" style="--d:${delay(x)}s"/>`;
    const cap = (x, y, w, h = 7) => `<path class="cap" d="M${x - 2} ${y + 2}q0 -${h} ${h} -${h}H${x + w - h}q${h} 0 ${h + 2} ${h}z"/>`;
    const cols = ['#35205f', '#40256c', '#2d1a55', '#4a2a72'];
    let far = '', near = '';
    for (let x = -620; x < 1820;) { const w = 40 + rand() * 50, h = 120 + rand() * 130; far += `<rect x="${f1(x)}" y="${f1(420 - h)}" width="${f1(w)}" height="${f1(h)}"/>`; x += w; }
    let x = -610, i = 0;
    while (x < 1810) {
      if (x > 470 && x < 730) { x = 730; continue; }
      let w = 50 + Math.round(rand() * 32);
      if (x < 470 && x + w > 440) w = 470 - x;
      const h = 100 + Math.round(rand() * 105), y = 420 - h, k = i++ % 4;
      let s = `<rect x="${x}" y="${y}" width="${w + .5}" height="${h}"/>`, c = '';
      if (k === 0) { s += `<path d="M${x - 5} ${y}L${x + w / 2} ${y - 30}L${x + w + 5} ${y}z"/>`; c = `<path class="cap" d="M${x - 5} ${y}L${x + w / 2} ${y - 32}L${x + w + 5} ${y}L${x + w - 5} ${y}L${x + w / 2} ${y - 21}L${x + 6} ${y}z"/>`; }
      else if (k === 1) { s += `<rect x="${x + 10}" y="${y - 23}" width="30" height="15" rx="7"/><path d="M${x + 14} ${y - 10}h3v10h-3zM${x + 33} ${y - 10}h3v10h-3z"/>`; c = cap(x, y, w) + cap(x + 12, y - 22, 26, 5); }
      else if (k === 2) { s += `<rect x="${x + 5}" y="${y - 22}" width="${w * .5}" height="22"/><path d="M${x + w - 10} ${y}v-36h2v36zM${x + w - 18} ${y - 32}h18v2h-18zM${x + w - 15} ${y - 25}h12v2h-12z"/>`; c = cap(x + 5, y - 22, w * .5) + cap(x + w * .6, y, w * .38, 6); }
      else { s += `<rect x="${x - 3}" y="${y}" width="${w + 6}" height="6"/>`; c = cap(x - 2, y, w + 4); }
      const nc = w > 64 ? 3 : 2, gap = w / nc;
      let ws = '';
      for (let wy = y + 20; wy < 372; wy += 34) for (let q = 0; q < nc; q++) if (rand() < .8) ws += win(x + gap * q + gap / 2 - 6, wy, 12, 17);
      near += `<g class="near" style="--c:${cols[k]}">${s}</g>${ws}${c}`;
      x += w;
    }
    const tower = tx => `<g class="near" style="--c:#582f7c"><rect x="${tx}" y="190" width="46" height="230"/><path d="M${tx - 4} 190L${tx + 23} 92L${tx + 50} 190z"/><path d="M${tx + 21.5} 66h3v30h-3zM${tx + 14} 74h18v3h-18z"/></g>
      <path class="cap" d="M${tx - 4} 190L${tx + 23} 90L${tx + 31} 122L${tx + 24} 116L${tx + 17} 134L${tx + 12} 150z"/>
      ${[208, 268, 328].map(wy => `<path class="win" style="--d:${1 + (wy - 200) / 200}s" d="M${tx + 14} ${wy + 34}v-24a9 9 0 0 1 18 0v24z"/>`).join('')}`;
    let petals = '';
    for (let q = 0; q < 8; q++) petals += `<ellipse cx="600" cy="246" rx="4.4" ry="8.5" transform="rotate(${q * 45} 600 260)" fill="${LIGHTS[q % 5]}"/>`;
    const church = `<g class="church-glow"><ellipse cx="600" cy="330" rx="260" ry="200" fill="url(#cg)"/></g>
      ${tower(506)}${tower(648)}
      <g class="near" style="--c:#66378a"><path d="M546 420V232L600 180L654 232V420z"/><path d="M598.5 152h3v32h-3zM591 160h18v3h-18z"/></g>
      <path class="cap" d="M542 236L600 178L658 236L652 236L600 189L548 236z"/>
      <circle class="win" cx="600" cy="260" r="25" style="--d:1s"/><g class="church-glow">${petals}<circle cx="600" cy="260" r="4" fill="#fff"/></g>
      <path class="win" style="--d:.9s" d="M578 420v-62a22 22 0 0 1 44 0v62z"/>
      <path class="win" style="--d:1.3s" d="M556 390v-52a7 7 0 0 1 14 0v52zM630 390v-52a7 7 0 0 1 14 0v52z"/>`;
    return `<svg viewBox="-600 0 2400 420" preserveAspectRatio="xMidYMax slice"><defs><radialGradient id="cg"><stop offset="0" stop-color="#ffcf7a" stop-opacity=".75"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient></defs>
      <g class="far">${far}</g>${church}${near}
      <g fill="none" stroke="#130c2c" stroke-width="1.6" opacity=".8"><path d="M-600 306Q-300 356 0 300Q240 350 480 312"/><path d="M-600 316Q-300 370 0 310Q240 366 480 320"/><path d="M720 312Q960 360 1200 296Q1500 356 1800 304"/><path d="M720 322Q960 372 1200 306Q1500 368 1800 314"/></g>
      <path class="near" style="--c:#241447" d="M-600 398H1800V420H-600z"/><path class="cap" d="M-600 400q150 -9 300 -3t300 -1t300 2t300 -3t300 4t300 -2t300 1t300 -1v7H-600z"/></svg>`;
  }

  /* Cây thông */
  function tree() {
    const tier = (y0, w, y1, n, c, hi) => {
      let d = `M200 ${y0}Q${200 - w * .3} ${(y0 + y1) / 2 + 12} ${200 - w} ${y1}`;
      const s = w * 2 / n;
      for (let i = 0; i < n; i++) d += `q${s / 2} 24 ${s} 0`;
      d += `Q${200 + w * .3} ${(y0 + y1) / 2 + 12} 200 ${y0}z`;
      let snow = `M${200 - w} ${y1}`;
      for (let i = 0; i < n; i++) snow += `q${s / 2} 24 ${s} 0`;
      for (let i = 0; i < n; i++) snow += `q${-s / 2} 9 ${-s} 0`;
      return `<g class="tier"><path d="${d}" fill="${c}"/><path d="M200 ${y0}Q${200 - w * .3} ${(y0 + y1) / 2 + 12} ${200 - w} ${y1}q${s / 2} 24 ${s} 0Q${200 - w * .12} ${(y0 + y1) / 2 + 20} 200 ${y0}z" fill="${hi}"/><path d="${snow}z" fill="#f4fbff"/></g>`;
    };
    const row = (y, w, n) => Array.from({ length: n }, (_, i) => {
      const t = i / (n - 1);
      return `<circle cx="${f1(200 - w + 2 * w * t)}" cy="${f1(y + 60 * t * (1 - t) + 6 * t)}" r="4.6" style="--c:${LIGHTS[i % 5]};--d:${f1(t * .7 + y / 500)}s"/>`;
    }).join('');
    const p = starPts(32, 14);
    const top = p.map((q, i) => { const n = p[(i + 1) % 10]; return `<path fill="${i % 2 ? '#ffb020' : '#ffd95e'}" d="M0 0L${f1(q[0])} ${f1(q[1])}L${f1(n[0])} ${f1(n[1])}Z"/>`; }).join('');
    return `<svg id="treeSvg" viewBox="0 0 400 510" role="img" aria-label="Cây thông Noel">
      <defs><radialGradient id="th"><stop offset="0" stop-color="#ffe08a" stop-opacity=".6"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient></defs>
      <circle class="tree-halo" cx="200" cy="230" r="300" fill="url(#th)"/>
      <ellipse cx="200" cy="492" rx="215" ry="26" fill="#eaf6ff"/><ellipse cx="200" cy="486" rx="92" ry="11" fill="#b9d6ee"/>
      <path d="M182 420h36v44h-36z" fill="#7a4632"/><path d="M156 448h88l-11 42h-66z" fill="#f0344b"/><path d="M150 442h100v13H150z" fill="#ff6172"/>
      ${tier(258, 172, 428, 8, '#12785f', '#17906f')}${tier(176, 138, 338, 7, '#16896a', '#1ca57f')}${tier(108, 102, 246, 6, '#1a9a77', '#25b78e')}${tier(50, 64, 158, 4, '#21ab84', '#36c99f')}
      <g class="tree-lights">${row(128, 44, 6)}${row(210, 76, 9)}${row(298, 108, 12)}${row(388, 142, 15)}</g>
      <path id="treeHit" d="M200 52L268 170L304 254L340 344L372 434H28L60 344L96 254L132 170Z" fill="transparent"/>
      <g id="ornaments" pointer-events="none"></g>
      <g transform="translate(200 50)" pointer-events="none"><g class="tree-top">${top}</g></g>
    </svg>`;
  }

  const loop = '<path d="M0 -20v8" stroke="#ffe7ab" stroke-width="1.6"/>';
  const bauble = (c, d) => `${loop}<rect x="-4" y="-14" width="8" height="5" rx="1.5" fill="#ffd95e"/><circle r="13" cy="3" fill="${c}"/><path d="M-12.4 0Q0 8 12.4 0L12.8 6Q0 14 -12.8 6z" fill="${d}"/><circle cx="-5" cy="-3" r="2.8" fill="#fff" opacity=".8"/>`;
  const ORNAMENTS = [
    bauble('#f0344b', '#ffc531'),
    `${loop}<path d="M0 -13C10 -13 10 0 14 9H-14C-10 0 -10 -13 0 -13z" fill="#ffc531"/><rect x="-16" y="8" width="32" height="5" rx="2.5" fill="#e79c14"/><circle cy="15" r="4" fill="#e79c14"/>`,
    bauble('#ff86ac', '#fff4dc'),
    `<path d="M-3 18V-6a8 8 0 0 1 16 0v3" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M-3 18V-6a8 8 0 0 1 16 0v3" fill="none" stroke="#f0344b" stroke-width="7" stroke-dasharray="6 7"/>`,
    bauble('#6cc4ff', '#ffffff'),
    `${loop}<path d="${'M' + starPts(17, 7.5).map(q => q.map(f1).join(' ')).join('L')}Z" fill="#f0344b" stroke="#ffe08a" stroke-width="2.4" stroke-linejoin="round"/><circle r="4" fill="#fff0b0"/>`,
    `${loop}<rect x="-12" y="-10" width="24" height="22" rx="2" fill="#a05be0"/><path d="M-3 -10h6v22h-6zM-12 -3h24v5h-24z" fill="#ffc531"/>`,
    bauble('#ffc531', '#f0344b'),
  ];
  const ornament = i => ORNAMENTS[i % ORNAMENTS.length];

  /* Ông già Noel chạy xe Cub */
  function santa() {
    const wheel = x => `<g class="wheel"><circle cx="${x}" cy="212" r="35" fill="none" stroke="#191230" stroke-width="10"/><circle cx="${x}" cy="212" r="27" fill="none" stroke="#dfe6ee" stroke-width="3"/><path d="M${x - 26} 212h52M${x} 186v52M${x - 18} 194l36 36M${x + 18} 194l-36 36" stroke="#dfe6ee" stroke-width="1.8"/><circle cx="${x}" cy="212" r="6" fill="#dfe6ee"/></g>`;
    const gift = (x, y, w, h, c, r) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${c}"/><path d="M${x + w / 2 - 4} ${y}h8v${h}h-8z" fill="${r}"/><path d="M${x} ${y + h / 2 - 4}h${w}v8h-${w}z" fill="${r}"/>`;
    return `<svg viewBox="0 0 360 250">
      <defs><linearGradient id="beam"><stop offset="0" stop-color="#ffeaa0" stop-opacity=".75"/><stop offset="1" stop-color="#ffeaa0" stop-opacity="0"/></linearGradient></defs>
      <circle class="puff" cx="16" cy="222" r="9" fill="#e9dcf5"/><circle class="puff" cx="16" cy="222" r="9" fill="#e9dcf5"/>
      ${wheel(82)}${wheel(286)}
      <g class="bob">
        <path d="M290 112L520 84V218z" fill="url(#beam)"/>
        <path d="M20 224h84" stroke="#c9d1dc" stroke-width="9" stroke-linecap="round"/>
        <path d="M262 106L286 212" stroke="#c9d1dc" stroke-width="8" stroke-linecap="round"/>
        <path d="M250 184a38 38 0 0 1 72 6l-14 2a28 28 0 0 0 -44 -6z" fill="#1fa184"/>
        <path d="M128 176h64v30a10 10 0 0 1 -10 10h-44a10 10 0 0 1 -10 -10z" fill="#8f9bab"/><path d="M134 186h52M134 194h52M134 202h52" stroke="#66717f" stroke-width="3"/>
        <path d="M40 186C42 152 70 138 108 140H172C186 142 190 164 206 170C226 176 232 160 238 136L250 100L272 104L262 160C254 196 236 206 204 200C176 194 168 184 140 186L118 206C110 176 72 172 48 198z" fill="#22b595"/>
        <path d="M238 118L250 100L270 104L258 164C252 192 240 200 220 201C240 184 236 150 238 118z" fill="#fff4dc"/>
        <circle cx="272" cy="106" r="15" fill="#22b595"/><circle cx="279" cy="106" r="11" fill="#fff3bd"/>
        <path d="M262 92L238 84" stroke="#c9d1dc" stroke-width="6" stroke-linecap="round"/><path d="M262 90l6 -22" stroke="#c9d1dc" stroke-width="3"/><ellipse cx="269" cy="64" rx="8" ry="6" fill="#c9d1dc"/>
        <circle cx="46" cy="170" r="7" fill="#ff5c6e"/>
        <path d="M18 134h86" stroke="#c9d1dc" stroke-width="6" stroke-linecap="round"/>
        ${gift(20, 82, 66, 49, '#ffc531', '#f0344b')}${gift(30, 46, 46, 36, '#ff86ac', '#fff')}
        <path d="M53 46c-16 -16 -22 2 0 0c22 2 16 -16 0 0z" fill="#fff"/>
        <path d="M92 132q0 -9 10 -9h74q12 0 12 9v8H92z" fill="#2a1a3e"/>
        <!-- người -->
        <path d="M150 122Q196 112 208 134L212 178" fill="none" stroke="#c4213a" stroke-width="28" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M197 164h30v20h14a7 7 0 0 1 7 7v5h-51z" fill="#231536"/><path d="M194 156h35v11h-35z" rx="5" fill="#fff"/>
        <path d="M108 130C104 88 118 60 146 60C180 60 192 92 188 130z" fill="#f0344b"/>
        <path d="M106 118H190V130H106z" fill="#231536"/><rect x="152" y="115" width="20" height="18" rx="3" fill="none" stroke="#ffc531" stroke-width="4"/>
        <g class="hat"><path d="M174 26C158 -8 122 -2 98 26C116 18 128 24 134 40z" fill="#f0344b"/><circle cx="97" cy="28" r="10" fill="#fff"/></g>
        <circle cx="158" cy="46" r="23" fill="#ffcfae"/>
        <path d="M134 44C130 78 152 92 170 84C186 76 186 62 181 53C172 60 160 58 152 48C147 42 138 38 134 44z" fill="#fff"/>
        <path d="M162 55q9 -7 20 0q-9 8 -20 0z" fill="#f3f0ff"/>
        <circle cx="181" cy="47" r="5.5" fill="#ff9a84"/><circle cx="171" cy="40" r="2.8" fill="#231536"/>
        <path d="M133 36Q152 16 181 26" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round"/>
        <path d="M144 86Q178 112 232 92" fill="none" stroke="#d92540" stroke-width="22" stroke-linecap="round"/>
        <path d="M218 84l5 23" stroke="#fff" stroke-width="10" stroke-linecap="round"/><circle cx="236" cy="90" r="11" fill="#17745c"/>
      </g></svg>`;
  }

  const box = () => `<svg viewBox="0 0 176 180" aria-hidden="true">
    <rect x="18" y="74" width="140" height="102" rx="6" fill="#ffc531"/><path d="M18 74h140v14H18z" fill="#dd9a12"/><path d="M76 74h24v102H76z" fill="#f0344b"/>
    <g class="lid"><rect x="8" y="50" width="160" height="32" rx="6" fill="#ffd563"/><path d="M76 50h24v32H76z" fill="#ff5368"/>
    <path d="M88 50C60 4 18 14 34 38C44 52 72 50 88 50C104 50 132 52 142 38C158 14 116 4 88 50z" fill="#f0344b"/><path d="M88 50C70 24 46 24 48 34C52 44 72 48 88 50C104 48 124 44 128 34C130 24 106 24 88 50z" fill="#b81c36"/><circle cx="88" cy="48" r="11" fill="#ff5368"/></g></svg>`;

  return { lantern, wire, skyline, tree, ornament, santa, box };
})();
