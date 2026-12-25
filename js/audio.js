/* Hộp nhạc: "Đêm thánh vô cùng" (Franz Gruber, 1818) tổng hợp bằng Web Audio, không cần file nhạc. */
window.Music = (() => {
  const BEAT = 0.6;
  // [nốt MIDI, số phách]
  const A = [[67, 1.5], [69, .5], [67, 1], [64, 3]];
  const B = [[69, 2], [69, 1], [72, 1.5], [71, .5], [69, 1], ...A];
  const TUNE = [
    ...A, ...A,
    [74, 2], [74, 1], [71, 3], [72, 2], [72, 1], [67, 3],
    ...B, ...B,
    [74, 2], [74, 1], [77, 1.5], [74, .5], [71, 1], [72, 3], [76, 3],
    [72, 1], [67, 1], [64, 1], [67, 1.5], [65, .5], [62, 1], [60, 6],
  ];
  const C = [48, 55, 64], G = [43, 55, 59], F = [41, 57, 60];
  const BARS = [C, C, C, C, G, G, C, C, F, F, C, C, F, F, C, C, G, G, C, C, C, G, C, C];

  const events = [];
  let beat = 0;
  TUNE.forEach(([n, d]) => { events.push([beat, n + 12, .17]); beat += d; });
  BARS.forEach((ch, i) => ch.forEach((n, j) => events.push([i * 3 + j, n + 12, .06])));
  events.sort((a, b) => a[0] - b[0]);
  const LENGTH = BARS.length * 3;

  let ctx, music, fx, timer, start = 0, idx = 0, playing = false;

  function init() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    const out = ctx.createDynamicsCompressor();
    out.connect(ctx.destination);
    const delay = ctx.createDelay(1), fb = ctx.createGain(), wet = ctx.createGain();
    delay.delayTime.value = .31; fb.gain.value = .36; wet.gain.value = .3;
    delay.connect(fb).connect(delay); delay.connect(wet).connect(out);
    music = ctx.createGain(); fx = ctx.createGain();
    [music, fx].forEach(g => { g.connect(out); g.connect(delay); });
    return true;
  }

  function pluck(midi, t, vol, dest) {
    const f = 440 * 2 ** ((midi - 69) / 12);
    [[1, 1, 1.9], [2, .22, 1], [4.02, .13, .35]].forEach(([k, v, len]) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = f * k;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol * v, t + .005);
      g.gain.exponentialRampToValueAtTime(.0001, t + len);
      o.connect(g).connect(dest);
      o.start(t); o.stop(t + len + .05);
    });
  }

  function schedule() {
    while (true) {
      const t = start + events[idx][0] * BEAT;
      if (t > ctx.currentTime + .4) break;
      pluck(events[idx][1], Math.max(t, ctx.currentTime), events[idx][2], music);
      if (++idx === events.length) { idx = 0; start += (LENGTH + 3) * BEAT; }
    }
  }

  function play() {
    if (!init()) return false;
    ctx.resume();
    playing = true;
    music.gain.cancelScheduledValues(ctx.currentTime);
    music.gain.setTargetAtTime(1, ctx.currentTime, .1);
    idx = 0; start = ctx.currentTime + .5;
    clearInterval(timer); timer = setInterval(schedule, 120);
    return true;
  }
  function stop() {
    playing = false;
    clearInterval(timer);
    if (ctx) music.gain.setTargetAtTime(0, ctx.currentTime, .12);
  }
  // Tiếng chuông nhỏ khi chạm; im lặng khi người xem đã tắt tiếng
  const SCALE = [72, 74, 76, 79, 81, 84, 86, 88];
  function chime(i = 0, chord = false) {
    if (!playing) return;
    const n = SCALE[i % SCALE.length] + 12;
    (chord ? [0, 4, 7, 12] : [0]).forEach((k, j) => pluck(n + k, ctx.currentTime + j * .08, .13, fx));
  }
  document.addEventListener('visibilitychange', () => {
    if (!ctx || !playing) return;
    document.hidden ? ctx.suspend() : ctx.resume();
  });
  return { play, stop, chime, get playing() { return playing; } };
})();
