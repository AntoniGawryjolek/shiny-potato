/* Basik – dodatki w zakładce Ćwicz: trener rytmu, skale na gryfie, odznaki */
(function () {
  const B = window.Basik, S = B.S, $ = B.$, $$ = B.$$, esc = B.esc, clamp = B.clamp;
  const D = window.Data, P = window.Pitch, SH = P.SHARP;
  const V = () => document.getElementById('view-practice');
  const back = () => window.Practice.show();
  S.badges = S.badges || {};
  S.rt = Object.assign({ bpm: 90, best: 0 }, S.rt || {});

  /* ================= TRENER RYTMU ================= */
  const RT = { on: false, times: [], offs: [], timer: 0, spb: 0, n: 0 };
  const COUNT = 4, SCORED = 16;

  function rtSetup() {
    rtStop();
    V().innerHTML =
      '<button class="back" id="bk">← Wróć</button><h2 class="ph">🥁 Trener rytmu</h2>' +
      '<p class="pdesc">Metronom odlicza jeden takt, potem <b>stukasz w pad równo z kliknięciem</b> przez 4 takty. Apka mierzy, o ile milisekund się mylisz i czy się spieszysz, czy ciągniesz.</p>' +
      '<div class="lab">Tempo</div><div class="bpm-ctl" style="margin:6px 0 0"><button class="rbtn" id="rm" aria-label="Wolniej">−</button><input type="range" id="rsl" min="50" max="160" value="' + S.rt.bpm + '"><button class="rbtn" id="rpl" aria-label="Szybciej">+</button></div>' +
      '<div class="jbpm"><b id="rbpm">' + S.rt.bpm + '</b> BPM</div>' +
      '<div class="callout ctip">💡 Gra na basie to głównie rytm. Zacznij wolno (70–90 BPM), celem jest równe stukanie, a nie szybkość. Na słuchawkach bluetooth może być opóźnienie dźwięku, wtedy lepsze są przewodowe albo głośnik.</div>' +
      '<div class="row"><button class="btn big" id="rgo">▶ Start</button></div>' +
      (S.rt.best ? '<p class="g-note2">Twój rekord: ' + S.rt.best + '%</p>' : '');
    const set = (v) => { S.rt.bpm = clamp(Math.round(v), 50, 160); B.save(); $('#rbpm').textContent = S.rt.bpm; $('#rsl').value = S.rt.bpm; };
    $('#bk').onclick = back;
    $('#rm').onclick = () => set(S.rt.bpm - 2);
    $('#rpl').onclick = () => set(S.rt.bpm + 2);
    $('#rsl').oninput = (e) => set(+e.target.value);
    $('#rgo').onclick = rtStart;
  }

  function click(c, t, accent) {
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'square'; o.frequency.value = accent ? 1600 : 1100;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(accent ? 0.35 : 0.22, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + 0.07);
  }

  function rtStart() {
    B.audioMode && B.audioMode('playback');
    const c = B.ac();
    if (c.state === 'suspended') c.resume();
    const spb = 60 / S.rt.bpm, base = c.currentTime + 0.4;
    RT.on = true; RT.spb = spb; RT.offs = new Array(SCORED).fill(null);
    RT.times = [];
    for (let i = 0; i < COUNT + SCORED; i++) { RT.times.push(base + i * spb); click(c, base + i * spb, i % 4 === 0); }
    V().innerHTML =
      '<button class="back" id="bk">← Przerwij</button><h2 class="ph">🥁 Trener rytmu</h2>' +
      '<div class="beats" id="rbeats">' + [0, 1, 2, 3].map((i) => '<div class="beat' + (i === 0 ? ' first' : '') + '"></div>').join('') + '</div>' +
      '<div class="rt-info" id="rinfo">Przygotuj się…</div>' +
      '<button class="rt-pad" id="rpad" aria-label="Stuknij w rytm">STUK</button>' +
      '<div class="rt-fb" id="rfb">&nbsp;</div>';
    $('#bk').onclick = () => { rtStop(); rtSetup(); };
    $('#rpad').addEventListener('pointerdown', (e) => { e.preventDefault(); rtTap(); });
    clearInterval(RT.timer);
    RT.timer = setInterval(rtTick, 30);
  }

  function rtTap() {
    if (!RT.on) return;
    const c = B.ac(), t = c.currentTime, half = RT.spb / 2;
    const pad = $('#rpad'); if (pad) { pad.classList.add('hit'); setTimeout(() => pad && pad.classList.remove('hit'), 90); }
    let k = 0, best = Infinity;
    for (let i = COUNT; i < COUNT + SCORED; i++) { const d = Math.abs(t - RT.times[i]); if (d < best) { best = d; k = i; } }
    if (best > half) return;
    const off = (t - RT.times[k]) * 1000, j = k - COUNT;
    if (RT.offs[j] == null || Math.abs(off) < Math.abs(RT.offs[j])) RT.offs[j] = off;
    const fb = $('#rfb'), a = Math.abs(off);
    if (fb) {
      fb.textContent = (a <= 35 ? 'Idealnie ' : a <= 80 ? 'Dobrze ' : off < 0 ? 'Za wcześnie ' : 'Za późno ') + (off > 0 ? '+' : '') + Math.round(off) + ' ms';
      fb.style.color = a <= 35 ? 'var(--green)' : a <= 80 ? 'var(--blue)' : 'var(--orange)';
    }
  }

  function rtTick() {
    if (!RT.on) return;
    const t = B.ac().currentTime;
    let i = -1;
    for (let k = 0; k < RT.times.length; k++) if (t >= RT.times[k] - 0.005) i = k;
    $$('#rbeats .beat').forEach((el, n) => el.classList.toggle('on', i >= 0 && i % 4 === n));
    const info = $('#rinfo');
    if (info && i >= 0) info.textContent = i < COUNT ? 'Odliczanie… ' + (i + 1) : 'Takt ' + (Math.floor((i - COUNT) / 4) + 1) + ' / ' + (SCORED / 4) + ' · graj!';
    if (t > RT.times[RT.times.length - 1] + RT.spb * 0.7) rtEnd();
  }

  function rtStop() { RT.on = false; clearInterval(RT.timer); }

  function rtEnd() {
    rtStop();
    const o = RT.offs, hit = o.filter((x) => x != null);
    const perfect = hit.filter((x) => Math.abs(x) <= 35).length, good = hit.filter((x) => Math.abs(x) > 35 && Math.abs(x) <= 80).length;
    const acc = Math.round((100 * (2 * perfect + good)) / (2 * SCORED)), xp = 2 * perfect + good;
    const avg = hit.length ? hit.reduce((a, b) => a + b, 0) / hit.length : 0;
    const miss = SCORED - hit.length;
    const verdict = !hit.length ? 'Nic nie stuknięte. Spróbuj jeszcze raz.' : avg < -15 ? 'Spieszysz się o ok. ' + Math.round(-avg) + ' ms. Poczekaj chwilę dłużej na klik.' : avg > 15 ? 'Ciągniesz o ok. ' + Math.round(avg) + ' ms. Zagraj odrobinę wcześniej.' : 'Trzymasz rytm równo. Podkręć tempo!';
    const rec = acc > S.rt.best;
    if (rec) S.rt.best = acc;
    S.xp += xp; B.save(); B.renderHeader();
    if (acc >= 80) B.confetti();
    V().innerHTML =
      '<h2 class="ph">🥁 Wynik</h2>' +
      '<div class="res-grid"><div><b>+' + xp + '</b><span>XP</span></div><div><b>' + acc + '%</b><span>Celność</span></div><div><b>' + perfect + '/' + SCORED + '</b><span>Idealne</span></div></div>' +
      (rec && acc > 0 ? '<p class="g-note2" style="color:var(--gold)">🏆 Nowy rekord!</p>' : '') +
      '<div class="callout ctip">' + esc(verdict) + (miss ? ' Ominięte uderzenia: ' + miss + '.' : '') + '</div>' +
      '<div class="row"><button class="btn ghost" id="rb">Wróć</button><button class="btn" id="ra">Jeszcze raz</button></div>';
    $('#rb').onclick = back; $('#ra').onclick = rtSetup;
  }

  /* ================= SKALE NA GRYFIE ================= */
  const SC = {
    pmin: { n: 'Pentatonika molowa', i: [0, 3, 5, 7, 10], d: 'Podstawa rocka i bluesa. 5 dźwięków, prawie wszystko do niej pasuje.' },
    pmaj: { n: 'Pentatonika durowa', i: [0, 2, 4, 7, 9], d: 'Jasna, wesoła: country, pop, rock.' },
    blues: { n: 'Skala bluesowa', i: [0, 3, 5, 6, 7, 10], d: 'Pentatonika molowa + „blue note” (♭5), ten brudny dźwięk w bluesie.', blue: 6 },
    maj: { n: 'Dur', i: [0, 2, 4, 5, 7, 9, 11], d: 'Klasyczna skala durowa: do-re-mi.' },
    min: { n: 'Moll naturalny', i: [0, 2, 3, 5, 7, 8, 10], d: 'Smutna, poważna. Rock, metal, pop.' },
    dor: { n: 'Dorycka', i: [0, 2, 3, 5, 7, 9, 10], d: 'Moll z jasną szóstką. Funk i jazz.' },
    phr: { n: 'Frygijska', i: [0, 1, 3, 5, 7, 8, 10], d: 'Mroczna, ♭2 daje metalowy klimat.' },
    mix: { n: 'Miksolidyjska', i: [0, 2, 4, 5, 7, 9, 10], d: 'Dur z ♭7. Blues-rock i funk.' },
  };
  const DEG = ['1', '♭2', '2', '♭3', '3', '4', '♭5', '5', '♭6', '6', '♭7', '7'];
  const SX = { key: 9, sc: 'pmin', deg: false };

  function scScreen() {
    const sc = SC[SX.sc];
    const pcs = sc.i.map((i) => (SX.key + i) % 12);
    const pts = [];
    for (let s = 0; s < 4; s++) for (let f = 0; f <= 12; f++) {
      const pc = (D.STD[s] + f) % 12, k = pcs.indexOf(pc);
      if (k >= 0) pts.push({ s, f, c: k === 0 ? 'root' : (sc.blue === sc.i[k] ? 'alt' : ''), t: SX.deg ? DEG[sc.i[k]] : SH[pc] });
    }
    V().innerHTML =
      '<button class="back" id="bk">← Wróć</button><h2 class="ph">🗺️ Skale na gryfie</h2>' +
      '<div class="lab">Dźwięk podstawowy</div><div class="seg wrap" id="skey">' + SH.map((n, i) => '<button data-k="' + i + '" class="' + (SX.key === i ? 'on' : '') + '">' + n + '</button>').join('') + '</div>' +
      '<div class="lab">Skala</div><div class="seg wrap" id="ssc">' + Object.keys(SC).map((k) => '<button data-k="' + k + '" class="' + (SX.sc === k ? 'on' : '') + '">' + SC[k].n + '</button>').join('') + '</div>' +
      '<div class="callout ctip" style="margin-top:14px"><b>' + SH[SX.key] + ' ' + esc(sc.n.toLowerCase()) + ':</b> ' + pcs.map((p) => SH[p]).join(' – ') + '<br>' + esc(sc.d) + '</div>' +
      '<div class="row" style="margin:8px 0"><button class="pill" id="splay">🔊 Odsłuchaj</button><button class="pill" id="sdeg">' + (SX.deg ? 'Pokaż nazwy nut' : 'Pokaż stopnie') + '</button></div>' +
      '<p class="g-note2" style="margin:0 0 8px">Pomarańczowa kropka = dźwięk podstawowy' + (sc.blue != null ? ', fioletowa = blue note' : '') + '. Struny od góry: E A D G.</p>' +
      B.fbShowHTML(12, pts);
    $('#bk').onclick = back;
    $('#skey').onclick = (e) => { const b = e.target.closest('button'); if (b) { SX.key = +b.dataset.k; scScreen(); } };
    $('#ssc').onclick = (e) => { const b = e.target.closest('button'); if (b) { SX.sc = b.dataset.k; scScreen(); } };
    $('#sdeg').onclick = () => { SX.deg = !SX.deg; scScreen(); };
    $('#splay').onclick = () => {
      B.audioMode && B.audioMode('playback');
      const r = 40 + ((SX.key - 4 + 12) % 12); // pierwsza nuta od E2 w górę, słyszalna na głośniku
      const seq = sc.i.concat([12]).map((i) => r + i);
      seq.concat(seq.slice(0, -1).reverse()).forEach((m, n) => B.tone(P.midiToFreq(m), { when: n * 0.3, dur: 0.45, type: 'triangle', cut: 2200 }));
    };
  }

  /* ================= RIFF DNIA ================= */
  const todayKey = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  function seeded(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return () => { h += 0x6d2b79f5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function riffOfDay() {
    const r = seeded(todayKey()), key = Math.floor(r() * 12), bpm = 70 + Math.floor(r() * 7) * 5;
    const minor = r() < 0.65, ints = minor ? [0, 3, 5, 7, 10, 12] : [0, 2, 4, 7, 9, 12];
    const fE = (key - 4 + 12) % 12, root = fE <= 5 ? 28 + fE : 33 + ((key - 9 + 12) % 12); // niski fret: E albo A
    let idx = 0; const seq = [0];
    for (let i = 1; i < 7; i++) { idx = clamp(idx + Math.floor(r() * 5) - 2, 0, ints.length - 1); seq.push(idx); }
    seq.push(0);
    const notes = seq.map((k) => {
      const m = root + ints[k];
      let best = null;
      for (let s = 0; s < 4; s++) { const f = m - D.STD[s]; if (f >= 0 && f <= 12 && (!best || f < best.f)) best = { s, f, m }; }
      if (best) return best;
      return { s: 3, f: 0, m };
    });
    return { key, bpm, minor, notes };
  }
  function riffTab(notes) {
    const names = ['G', 'D', 'A', 'E'];
    return names.map((n, row) => {
      const s = 3 - row;
      return n + '|' + notes.map((x) => { const t = x.s === s ? String(x.f) : '-'; return '-' + t + (t.length < 2 ? '-' : ''); }).join('') + '-|';
    }).join('\n');
  }
  function riffScreen() {
    const R = riffOfDay(), done = S.riffDay === todayKey();
    V().innerHTML =
      '<button class="back" id="bk">← Wróć</button><h2 class="ph">🎲 Riff dnia</h2>' +
      '<p class="pdesc">Codziennie nowy, prosty riff ósemkami. Posłuchaj, zagraj powoli z metronomem, potem podkręcaj tempo.</p>' +
      '<div class="callout ctip"><b>' + SH[R.key] + (R.minor ? ' moll' : ' dur') + '</b> · ' + R.bpm + ' BPM · 8 ósemek (zagraj go w kółko)</div>' +
      '<pre class="riff">' + riffTab(R.notes) + '</pre>' +
      '<p class="g-note2" style="margin:0 0 8px">Numer = fret, linie od góry: G D A E. Pierwsza i ostatnia nuta to dźwięk podstawowy.</p>' +
      '<div class="row"><button class="btn ghost" id="rp">🔊 Posłuchaj</button><button class="btn" id="rd"' + (done ? ' disabled' : '') + '>' + (done ? 'Zagrane dziś ✓' : 'Zagrane! +10 XP') + '</button></div>';
    $('#bk').onclick = back;
    $('#rp').onclick = () => { B.audioMode && B.audioMode('playback'); R.notes.forEach((x, n) => B.tone(P.midiToFreq(x.m + 12), { when: n * (30 / R.bpm), dur: 0.3, type: 'triangle', cut: 2200 })); };
    $('#rd').onclick = () => { S.riffDay = todayKey(); S.xp += 10; B.save(); B.renderHeader(); B.toast('+10 XP'); riffScreen(); };
  }

  /* ================= ODZNAKI ================= */
  const lessonsTotal = () => D.units.reduce((a, u) => a + u.lessons.length, 0);
  const doneN = () => Object.keys(S.done || {}).length;
  const minutes = () => Math.round(Object.keys(S.log || {}).reduce((a, k) => a + S.log[k], 0) / 60);
  const BADGES = [
    { id: 'l1', i: '🌱', n: 'Pierwszy krok', d: 'Ukończ 1 lekcję', ok: () => doneN() >= 1 },
    { id: 'l5', i: '📘', n: 'Uczeń', d: 'Ukończ 5 lekcji', ok: () => doneN() >= 5 },
    { id: 'l10', i: '🎓', n: 'Zaawansowany', d: 'Ukończ 10 lekcji', ok: () => doneN() >= 10 },
    { id: 'lall', i: '👑', n: 'Mistrz basu', d: 'Ukończ wszystkie lekcje', ok: () => doneN() >= lessonsTotal() },
    { id: 's3', i: '🔥', n: 'Trzy dni z rzędu', d: 'Seria 3 dni', ok: () => S.streak >= 3 },
    { id: 's7', i: '🔥', n: 'Tydzień!', d: 'Seria 7 dni', ok: () => S.streak >= 7 },
    { id: 's30', i: '🌋', n: 'Żelazna dyscyplina', d: 'Seria 30 dni', ok: () => S.streak >= 30 },
    { id: 'x100', i: '⭐', n: '100 XP', d: 'Zdobądź 100 XP', ok: () => S.xp >= 100 },
    { id: 'x500', i: '💫', n: '500 XP', d: 'Zdobądź 500 XP', ok: () => S.xp >= 500 },
    { id: 'x1000', i: '🌟', n: '1000 XP', d: 'Zdobądź 1000 XP', ok: () => S.xp >= 1000 },
    { id: 'goal', i: '🎯', n: 'Cel dnia', d: 'Wyrób dzienny cel ćwiczeń', ok: () => !!S.goalDay },
    { id: 'm60', i: '⏳', n: 'Godzina z basem', d: 'Łącznie 60 minut ćwiczeń', ok: () => minutes() >= 60 },
    { id: 'm600', i: '🕰️', n: '10 godzin', d: 'Łącznie 10 godzin ćwiczeń', ok: () => minutes() >= 600 },
    { id: 'ft20', i: '⚡', n: 'Szybki palec', d: 'Gryf na czas: 20 punktów', ok: () => (S.ftBest || 0) >= 20 },
    { id: 'ft40', i: '🚀', n: 'Gryf w małym palcu', d: 'Gryf na czas: 40 punktów', ok: () => (S.ftBest || 0) >= 40 },
    { id: 'rt80', i: '🥁', n: 'Metronom w głowie', d: 'Trener rytmu: 80% celności', ok: () => S.rt.best >= 80 },
    { id: 'cust', i: '🛠️', n: 'Lutnik', d: 'Zapisz własny strój', ok: () => (S.custom || []).length >= 1 },
    { id: 'fav', i: '❤️', n: 'Ulubieniec', d: 'Dodaj strój do ulubionych', ok: () => (S.fav || []).length >= 1 },
  ];

  function check() {
    const fresh = BADGES.filter((b) => !S.badges[b.id] && b.ok());
    if (!fresh.length) return;
    fresh.forEach((b) => { S.badges[b.id] = new Date().toISOString().slice(0, 10); });
    B.save();
    fresh.slice(0, 2).forEach((b, n) => setTimeout(() => B.toast('🏆 Odznaka: ' + b.n), n * 3400));
    B.confetti();
  }

  function badgeScreen() {
    check();
    const got = BADGES.filter((b) => S.badges[b.id]).length;
    V().innerHTML =
      '<button class="back" id="bk">← Wróć</button><h2 class="ph">🏆 Odznaki</h2>' +
      '<p class="pdesc">Zdobyte: <b>' + got + ' / ' + BADGES.length + '</b></p>' +
      '<div class="badges">' + BADGES.map((b) => '<div class="bd' + (S.badges[b.id] ? ' got' : '') + '"><span>' + (S.badges[b.id] ? b.i : '🔒') + '</span><b>' + esc(b.n) + '</b><small>' + esc(b.d) + '</small></div>').join('') + '</div>';
    $('#bk').onclick = back;
  }

  setInterval(() => { try { check(); } catch (e) { /* ignoruj */ } }, 4000);
  B.activeFns.push(() => RT.on);

  window.Extras = {
    rhythm: rtSetup, scales: scScreen, riff: riffScreen, badges: badgeScreen, check, stop: rtStop,
    summary: () => BADGES.filter((b) => S.badges[b.id]).length + '/' + BADGES.length,
    _t: { tap: rtTap, state: () => ({ on: RT.on, offs: RT.offs.slice(), times: RT.times.slice() }), end: rtEnd, BADGES },
  };
})();
