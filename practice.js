/* Basik – zakładka Ćwicz: dziennik, podkłady, nuty z mikrofonem, trening gryfu */
(function () {
  const B = window.Basik, S = B.S, $ = B.$, $$ = B.$$, esc = B.esc, clamp = B.clamp, rnd = B.rnd;
  const D = window.Data, P = window.Pitch, SH = P.SHARP;
  const V = () => document.getElementById('view-practice');
  const WD = ['N', 'P', 'W', 'Ś', 'C', 'P', 'S'];
  let mode = 'menu';

  const dayKey = (off) => {
    const d = new Date(); d.setDate(d.getDate() - off);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  };

  /* ================= MENU + DZIENNIK ================= */
  function menu() {
    mode = 'menu';
    const goal = S.goal || 10, sec = S.log[dayKey(0)] || 0;
    const pct = Math.min(100, Math.round((sec / (goal * 60)) * 100));
    let max = goal * 60, week = 0, bars = '';
    for (let i = 6; i >= 0; i--) { const s = S.log[dayKey(i)] || 0; week += s; max = Math.max(max, s); }
    for (let i = 6; i >= 0; i--) {
      const s = S.log[dayKey(i)] || 0, d = new Date(); d.setDate(d.getDate() - i);
      bars += '<div class="wc"><div class="wb"><i class="' + (s >= goal * 60 ? 'hit' : '') + '" style="height:' + (s ? Math.max(6, Math.round((s / max) * 100)) : 0) + '%"></i></div><span>' + WD[d.getDay()] + '</span><small>' + Math.floor(s / 60) + '</small></div>';
    }
    const total = Object.keys(S.log).reduce((a, k) => a + S.log[k], 0);
    const nl = B.nextLesson();
    V().innerHTML =
      '<div class="goal"><div class="g-top"><div><b id="gm">' + Math.floor(sec / 60) + '</b> / ' + goal + ' min dziś</div>' +
      '<div class="stepper"><button data-g="-5" aria-label="Mniej">−</button><span>cel</span><button data-g="5" aria-label="Więcej">+</button></div></div>' +
      '<div class="gbar"><i style="width:' + pct + '%"></i></div><div class="wk">' + bars + '</div>' +
      '<div class="g-sub">Ten tydzień: ' + Math.round(week / 60) + ' min · Razem: ' + Math.round(total / 60) + ' min</div></div>' +
      (nl ? '<button class="pc" data-go="lesson"><span class="pi">🎓</span><div><b>Kontynuuj lekcję</b><small>' + esc(nl.title) + '</small></div></button>' : '') +
      '<button class="pc" data-m="warm"><span class="pi">🔥</span><div><b>Rozgrzewka</b><small>5 minut prowadzonych ćwiczeń na ręce, z metronomem. Zmieniają się same.</small></div></button>' +
      '<button class="pc" data-m="jam"><span class="pi">🎧</span><div><b>Podkłady</b><small>Graj do perkusji i akordów: rock, blues, metal, funk. Wybierasz tonację i tempo.</small></div></button>' +
      '<button class="pc" data-m="note"><span class="pi">🎤</span><div><b>Zagraj nutę</b><small>Apka słucha Twojego basu przez mikrofon i sprawdza, czy zagrałeś właściwą nutę.</small></div></button>' +
      '<button class="pc" data-m="fret"><span class="pi">⚡</span><div><b>Gryf na czas</b><small>60 sekund: znajdź jak najwięcej nut na gryfie.</small></div></button>' +
      '<button class="pc" data-m="rhythm"><span class="pi">🥁</span><div><b>Trener rytmu</b><small>Stukaj w pad równo z metronomem. Apka pokaże, czy się spieszysz, czy ciągniesz.</small></div></button>' +
      '<button class="pc" data-m="scales"><span class="pi">🗺️</span><div><b>Skale na gryfie</b><small>Pentatoniki, blues, dur, moll i tryby w każdej tonacji. Z odsłuchem.</small></div></button>' +
      '<button class="pc" data-m="riff"><span class="pi">🎲</span><div><b>Riff dnia</b><small>Nowy prosty riff z tabulaturą co dzień. ' + (S.riffDay === dayKey(0) ? 'Dziś zagrany ✓' : 'Zagraj i weź 10 XP.') + '</small></div></button>' +
      '<button class="pc" data-m="chords"><span class="pi">🎹</span><div><b>Akordy na gryfie</b><small>Gdzie leżą prym, tercja, kwinta i septyma. Z odsłuchem arpeggia.</small></div></button>' +
      '<button class="pc" data-m="ear"><span class="pi">👂</span><div><b>Ucho: interwały</b><small>Posłuchaj dwóch nut i rozpoznaj odstęp. Trening słuchu basisty.</small></div></button>' +
      '<button class="pc" data-m="songs"><span class="pi">🎼</span><div><b>Repertuar</b><small>Twoja lista piosenek do nauczenia, ze statusami.</small></div></button>' +
      '<button class="pc" data-m="gloss"><span class="pi">📚</span><div><b>Słownik basisty</b><small>Palm mute, groove, ghost note i inne pojęcia po ludzku.</small></div></button>' +
      '<button class="pc" data-m="badges"><span class="pi">🏆</span><div><b>Odznaki</b><small>Zdobyte: ' + (window.Extras ? window.Extras.summary() : '0') + '. Nagrody za serie, lekcje i ćwiczenia.</small></div></button>' +
      '<p class="g-note2">Czas liczy się, gdy grasz z metronomem, robisz lekcje albo ćwiczysz tutaj. Minuta dziennie podtrzymuje serię 🔥.</p>';
    V().onclick = (e) => {
      const g = e.target.closest('[data-g]');
      if (g) { S.goal = clamp((S.goal || 10) + +g.dataset.g, 5, 120); B.save(); menu(); return; }
      if (e.target.closest('[data-go]')) { B.showView('learn'); B.openLesson(nl.id); return; }
      const m = e.target.closest('[data-m]');
      if (m) {
        const k = m.dataset.m, X = window.Extras;
        if (k === 'rhythm' || k === 'scales' || k === 'badges' || k === 'riff' || k === 'warm' || k === 'chords' || k === 'ear' || k === 'songs' || k === 'gloss') { mode = k; X[k](); }
        else ({ jam: jamScreen, note: ntSetup, fret: ftSetup })[k]();
      }
    };
  }

  /* ================= PODKŁADY ================= */
  const CH = { maj: [0, 4, 7], min: [0, 3, 7], dom7: [0, 4, 7, 10], min7: [0, 3, 7, 10], p5: [0, 7, 12] };
  const SUF = { maj: '', min: 'm', dom7: '7', min7: 'm7', p5: '5' };
  const STY = {
    rock: {
      n: 'Rock', minor: false, pent: 'maj', bpm: 110, swing: false,
      prog: [[0, 'maj'], [7, 'maj'], [9, 'min'], [5, 'maj']],
      kick: [0, 8, 10], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14], comp: { steps: [0, 8], len: 7, cut: 1300 },
      bass: [[0, 0, 2], [2, 0, 2], [4, 0, 2], [6, 0, 2], [8, 0, 2], [10, 0, 2], [12, 0, 2], [14, 0, 2]],
      hint: 'Zacznij od ósemek na prymie, potem dodaj kwinty. Pasuje pentatonika durowa.',
    },
    blues: {
      n: 'Blues', minor: false, pent: 'min', bpm: 90, swing: true,
      prog: [[0, 'dom7'], [0, 'dom7'], [0, 'dom7'], [0, 'dom7'], [5, 'dom7'], [5, 'dom7'], [0, 'dom7'], [0, 'dom7'], [7, 'dom7'], [5, 'dom7'], [0, 'dom7'], [7, 'dom7']],
      kick: [0, 8], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14], comp: { steps: [0, 6], len: 3, cut: 1100 },
      bass: [[0, 0, 3], [4, 0, 3], [8, 0, 3], [12, 7, 3]],
      hint: '12-taktowy blues: 4 takty I, 2 takty IV, 2 takty I, potem V–IV–I–V. Gra się z „swingiem”. Pasuje pentatonika molowa.',
    },
    metal: {
      n: 'Metal', minor: true, pent: 'min', bpm: 130, swing: false,
      prog: [[0, 'p5'], [0, 'p5'], [8, 'p5'], [10, 'p5']],
      kick: [0, 2, 4, 6, 8, 10, 12, 14], snare: [4, 12], hat: [0, 4, 8, 12], comp: { steps: [0, 2, 4, 6, 8, 10, 12, 14], len: 1, cut: 2200, saw: true },
      bass: [[0, 0, 1], [2, 0, 1], [4, 0, 1], [6, 0, 1], [8, 0, 1], [10, 0, 1], [12, 0, 1], [14, 0, 1]],
      hint: 'Młócka ósemkami na pustej strunie z palm mute. Progresja i–♭VI–♭VII. Spróbuj skali frygijskiej z lekcji.',
    },
    funk: {
      n: 'Funk', minor: true, pent: 'min', bpm: 100, swing: false,
      prog: [[0, 'min7'], [0, 'min7'], [5, 'dom7'], [0, 'min7']],
      kick: [0, 6, 10], snare: [4, 12], hat: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], comp: { steps: [3, 6, 10, 11, 14], len: 1, cut: 1800 },
      bass: [[0, 0, 2], [3, 0, 1], [6, 12, 1], [10, 7, 1], [14, 0, 1]],
      hint: 'Rytm 16-tek i dużo pauz. Wypróbuj ghost notes (lekcja o groove) i oktawy. Pasuje pentatonika molowa.',
    },
  };

  const J = { on: false, next: 0, step: 0, bar: -1, timer: 0, raf: 0, q: [], noise: null, master: null };
  const out = () => {
    const c = B.ac();
    if (!J.master || J.master.context !== c) { J.master = c.createGain(); J.master.gain.value = 0.8; J.master.connect(c.destination); }
    return J.master;
  };
  const noiseBuf = (c) => {
    if (!J.noise || J.noise.sampleRate !== c.sampleRate) {
      const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      J.noise = b;
    }
    return J.noise;
  };
  function kick(t) {
    const c = B.ac(), o = c.createOscillator(), g = c.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.12);
    g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    o.connect(g); g.connect(out()); o.start(t); o.stop(t + 0.25);
  }
  function snare(t) {
    const c = B.ac(), n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    n.buffer = noiseBuf(c); f.type = 'highpass'; f.frequency.value = 1500;
    g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    n.connect(f); f.connect(g); g.connect(out()); n.start(t); n.stop(t + 0.2);
    const o = c.createOscillator(), g2 = c.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(150, t + 0.08);
    g2.gain.setValueAtTime(0.4, t); g2.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    o.connect(g2); g2.connect(out()); o.start(t); o.stop(t + 0.15);
  }
  function hat(t, v) {
    const c = B.ac(), n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    n.buffer = noiseBuf(c); f.type = 'highpass'; f.frequency.value = 7000;
    g.gain.setValueAtTime(0.17 * v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    n.connect(f); f.connect(g); g.connect(out()); n.start(t); n.stop(t + 0.07);
  }
  function synth(t, midi, len, vol, cut, type) {
    const c = B.ac(), o = c.createOscillator(), lp = c.createBiquadFilter(), g = c.createGain();
    o.type = type; o.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
    lp.type = 'lowpass'; lp.frequency.value = cut;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(lp); lp.connect(g); g.connect(out()); o.start(t); o.stop(t + len + 0.05);
  }

  function sched() {
    const c = B.ac(), j = S.jam, st = STY[j.style], sd = 60 / j.bpm / 4;
    while (J.next < c.currentTime + 0.15) {
      const bar = J.bar, step = J.step;
      let t = J.next;
      if (st.swing && step % 4 === 2) t += (sd * 2) / 3;
      if (bar < 0) {
        if (step % 4 === 0) hat(t, 1.6);
      } else {
        const idx = bar % st.prog.length, ch = st.prog[idx];
        const rootPc = (j.key + ch[0]) % 12;
        if (st.kick.indexOf(step) >= 0) kick(t);
        if (st.snare.indexOf(step) >= 0) snare(t);
        if (st.hat.indexOf(step) >= 0) hat(t, step % 4 === 0 ? 1 : 0.6);
        if (st.comp.steps.indexOf(step) >= 0) {
          const base = 48 + rootPc, len = st.comp.len * sd;
          CH[ch[1]].forEach((iv) => synth(t, base + iv, len, st.comp.saw ? 0.07 : 0.045, st.comp.cut, 'sawtooth'));
        }
        if (j.bass) {
          st.bass.forEach((b) => {
            if (b[0] === step) synth(t, 28 + ((rootPc - 4 + 12) % 12) + b[1], b[2] * sd * 0.95, 0.3, 900, 'sawtooth');
          });
        }
      }
      J.q.push({ t: J.next, bar, step });
      J.next += sd;
      J.step++;
      if (J.step >= 16) { J.step = 0; J.bar++; }
    }
  }

  const chordName = (ch) => SH[(S.jam.key + ch[0]) % 12] + SUF[ch[1]];
  function showChord(idx) {
    if (!$('#jcn')) return;
    const st = STY[S.jam.style], ch = st.prog[idx], nx = st.prog[(idx + 1) % st.prog.length];
    const pc = (S.jam.key + ch[0]) % 12;
    $('#jcn').textContent = chordName(ch);
    $('#jcs').innerHTML = 'Takt ' + (idx + 1) + '/' + st.prog.length + ' · następny: <b>' + chordName(nx) + '</b>';
    $('#jcx').innerHTML = 'Pryma <b>' + SH[pc] + '</b>: struna E, próg ' + ((pc - 4 + 12) % 12) + ' · struna A, próg ' + ((pc - 9 + 12) % 12) + '<br>Kwinta: ' + SH[(pc + 7) % 12];
  }
  function jamLoop() {
    if (!J.on) return;
    J.raf = requestAnimationFrame(jamLoop);
    const now = B.ac().currentTime;
    while (J.q.length && J.q[0].t <= now) {
      const e = J.q.shift();
      if (mode !== 'jam') continue;
      if (e.bar < 0 && e.step === 0 && $('#jcs')) { $('#jcn').textContent = '…'; $('#jcs').textContent = 'Odliczanie'; $('#jcx').innerHTML = ''; }
      if (e.bar >= 0 && e.step === 0) showChord(e.bar % STY[S.jam.style].prog.length);
      if (e.step % 4 === 0) $$('#jbeats .beat').forEach((el, i) => el.classList.toggle('on', i === e.step / 4));
    }
  }
  function jamStart() {
    B.audioMode('playback');
    const c = B.ac();
    J.on = true; J.step = 0; J.bar = -1; J.q = []; J.next = c.currentTime + 0.1;
    J.timer = setInterval(sched, 25);
    sched(); jamLoop(); B.wake(true);
    jamBtn();
  }
  function jamStop() {
    if (!J.on) return;
    J.on = false; clearInterval(J.timer); cancelAnimationFrame(J.raf); J.q = [];
    B.wake(false); B.audioMode('auto');
    $$('#jbeats .beat').forEach((el) => el.classList.remove('on'));
    jamBtn();
  }
  function jamBtn() {
    const b = $('#jgo');
    if (!b) return;
    b.textContent = J.on ? '■ Stop' : '▶ Start';
    b.classList.toggle('run', J.on);
  }
  function scaleInfo() {
    const j = S.jam, st = STY[j.style], ints = st.pent === 'maj' ? [0, 2, 4, 7, 9] : [0, 3, 5, 7, 10];
    return ints.map((i) => (j.key + i) % 12);
  }
  function jamHint() {
    const set = scaleInfo(), st = STY[S.jam.style];
    $('#jhint').innerHTML = '💡 ' + st.hint + '<br><b>Skala:</b> ' + set.map((p) => SH[p]).join(' ') + ' (pentatonika ' + (st.pent === 'maj' ? 'durowa ' : 'molowa ') + SH[S.jam.key] + ')';
    const fbEl = $('#jfb');
    if (fbEl && fbEl.dataset.on === '1') {
      const pts = [];
      for (let s = 0; s < 4; s++) for (let f = 0; f <= 12; f++) {
        const pc = (D.STD[s] + f) % 12, k = set.indexOf(pc);
        if (k >= 0) pts.push({ s, f, c: k === 0 ? 'root' : '', t: SH[pc] });
      }
      fbEl.innerHTML = B.fbShowHTML(12, pts);
    }
  }

  function jamScreen() {
    mode = 'jam';
    const j = S.jam, st = STY[j.style];
    V().innerHTML =
      '<button class="back" id="bk">← Wróć</button><h2 class="ph">🎧 Podkłady</h2>' +
      '<div class="lab">Styl</div><div class="seg" id="jst">' + Object.keys(STY).map((k) => '<button data-k="' + k + '" class="' + (j.style === k ? 'on' : '') + '">' + STY[k].n + '</button>').join('') + '</div>' +
      '<div class="lab">Tonacja' + (st.minor ? ' (moll)' : '') + '</div><div class="seg wrap" id="jkey">' + SH.map((n, i) => '<button data-k="' + i + '" class="' + (j.key === i ? 'on' : '') + '">' + n + '</button>').join('') + '</div>' +
      '<div class="lab">Tempo</div><div class="bpm-ctl" style="margin:6px 0 0"><button class="rbtn" id="jm" aria-label="Wolniej">−</button><input type="range" id="jsl" min="60" max="200" value="' + j.bpm + '"><button class="rbtn" id="jpl" aria-label="Szybciej">+</button></div>' +
      '<div class="jbpm"><b id="jbpm">' + j.bpm + '</b> BPM</div>' +
      '<div class="jchord"><div class="jc-n" id="jcn">–</div><div class="jc-s" id="jcs">Naciśnij Start: będzie takt odliczania.</div><div class="jc-x" id="jcx"></div></div>' +
      '<div class="beats" id="jbeats">' + [0, 1, 2, 3].map((i) => '<div class="beat' + (i === 0 ? ' first' : '') + '"></div>').join('') + '</div>' +
      '<div class="row"><button class="btn big" id="jgo">▶ Start</button></div>' +
      '<div class="set-row"><div>Bas gra za mnie<small>Przykładowa linia na prymach. Na głośniku telefonu niskie dźwięki słabo słychać, lepiej użyć słuchawek.</small></div><button class="sw ' + (j.bass ? 'on' : '') + '" id="jbs" aria-label="Bas gra za mnie"></button></div>' +
      '<div class="callout ctip" id="jhint"></div>' +
      '<button class="pill" id="jfbt">🎸 Pokaż skalę na gryfie</button><div id="jfb" data-on="0"></div>';
    jamHint(); jamBtn();
    const setBpm = (v) => {
      S.jam.bpm = clamp(Math.round(v), 60, 200); B.save();
      $('#jbpm').textContent = S.jam.bpm; $('#jsl').value = S.jam.bpm;
    };
    $('#bk').onclick = () => { jamStop(); menu(); };
    $('#jst').onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return;
      jamStop(); S.jam.style = b.dataset.k; S.jam.bpm = STY[b.dataset.k].bpm; B.save(); jamScreen();
    };
    $('#jkey').onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return;
      S.jam.key = +b.dataset.k; B.save();
      $$('#jkey button').forEach((x) => x.classList.toggle('on', +x.dataset.k === S.jam.key));
      jamHint();
    };
    $('#jm').onclick = () => setBpm(S.jam.bpm - 2);
    $('#jpl').onclick = () => setBpm(S.jam.bpm + 2);
    $('#jsl').oninput = (e) => setBpm(+e.target.value);
    $('#jgo').onclick = () => (J.on ? jamStop() : jamStart());
    $('#jbs').onclick = () => { S.jam.bass = !S.jam.bass; B.save(); $('#jbs').classList.toggle('on', S.jam.bass); };
    $('#jfbt').onclick = () => {
      const el = $('#jfb'), on = el.dataset.on === '1';
      el.dataset.on = on ? '0' : '1'; el.innerHTML = '';
      $('#jfbt').textContent = on ? '🎸 Pokaż skalę na gryfie' : '🎸 Ukryj gryf';
      if (!on) jamHint();
    };
  }

  /* ================= ZAGRAJ NUTĘ (mikrofon) ================= */
  const NT = { on: false, stream: null, an: null, src: null, buf: null, raf: 0, last: 0, hist: [], target: -1, prev: -1, round: 0, found: 0, times: [], t0: 0, lock: false, hintT: 0, nextT: 0 };
  const LEVELS = {
    open: { n: 'Puste struny', pcs: [4, 9, 2, 7] },
    nat: { n: 'Nuty bez ♯', pcs: [0, 2, 4, 5, 7, 9, 11] },
    all: { n: 'Wszystkie', pcs: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] },
  };
  const NT_TOTAL = 10;

  function ntSetup() {
    mode = 'note';
    const lv = S.ntLevel || 'open';
    V().innerHTML =
      '<button class="back" id="bk">← Wróć</button><h2 class="ph">🎤 Zagraj nutę</h2>' +
      '<p class="pdesc">Apka pokaże nazwę nuty. Zagraj ją na basie, <b>gdziekolwiek na gryfie</b>. Rozpoznaje dźwięk przez mikrofon (tak jak stroik), więc strój bas przed ćwiczeniem.</p>' +
      '<div class="lab">Poziom</div><div class="seg" id="ntl">' + Object.keys(LEVELS).map((k) => '<button data-k="' + k + '" class="' + (lv === k ? 'on' : '') + '">' + LEVELS[k].n + '</button>').join('') + '</div>' +
      '<div class="callout ctip" style="margin-top:14px">💡 Graj pojedyncze struny blisko przetwornika, w spokojnym pomieszczeniu. Dźwięk możesz zagrać w dowolnej oktawie.</div>' +
      '<div class="row"><button class="btn big" id="ntgo">🎤 Zaczynamy (' + NT_TOTAL + ' nut)</button></div><div class="t-status" id="ntmsg"></div>';
    $('#bk').onclick = menu;
    $('#ntl').onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return;
      S.ntLevel = b.dataset.k; B.save();
      $$('#ntl button').forEach((x) => x.classList.toggle('on', x.dataset.k === S.ntLevel));
    };
    $('#ntgo').onclick = ntStart;
  }

  async function ntStart() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      $('#ntmsg').textContent = 'Mikrofon wymaga bezpiecznego połączenia (https).'; $('#ntmsg').className = 't-status err'; return;
    }
    try {
      B.audioMode('play-and-record');
      const c = B.ac();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      NT.stream = stream; NT.an = c.createAnalyser(); NT.an.fftSize = 8192; NT.an.smoothingTimeConstant = 0;
      NT.src = c.createMediaStreamSource(stream); NT.src.connect(NT.an); NT.buf = new Float32Array(NT.an.fftSize);
      NT.on = true; NT.round = 0; NT.found = 0; NT.times = []; NT.prev = -1; NT.last = 0;
      B.wake(true);
      ntNext();
      NT.raf = requestAnimationFrame(ntTick);
    } catch (e) {
      const denied = e && (e.name === 'NotAllowedError' || e.name === 'SecurityError');
      $('#ntmsg').textContent = denied ? 'Brak zgody na mikrofon. Włącz ją w ustawieniach przeglądarki/iOS.' : 'Nie udało się uruchomić mikrofonu.';
      $('#ntmsg').className = 't-status err';
    }
  }
  function ntStop() {
    clearTimeout(NT.hintT); clearTimeout(NT.nextT);
    if (!NT.on) return;
    NT.on = false; cancelAnimationFrame(NT.raf);
    try { if (NT.src) NT.src.disconnect(); } catch (e) { /* ok */ }
    if (NT.stream) NT.stream.getTracks().forEach((t) => t.stop());
    NT.stream = null; NT.src = null; NT.an = null;
    B.wake(false); B.audioMode('auto');
  }
  function firstSpot(pc) {
    let best = null;
    for (let s = 0; s < 4; s++) for (let f = 0; f <= 12; f++) if ((D.STD[s] + f) % 12 === pc && (!best || f < best.f)) best = { s, f };
    return best;
  }
  function ntNext() {
    if (NT.round >= NT_TOTAL) return ntEnd();
    NT.round++;
    const pcs = LEVELS[S.ntLevel || 'open'].pcs.filter((p) => p !== NT.prev);
    NT.target = NT.force != null ? NT.force : pcs[rnd(0, pcs.length - 1)]; NT.force = null; NT.prev = NT.target;
    NT.hist = []; NT.lock = false; NT.t0 = performance.now();
    V().innerHTML =
      '<div class="nt-top"><span>Nuta ' + NT.round + '/' + NT_TOTAL + '</span><span>Trafione: ' + NT.found + '</span></div>' +
      '<div class="nt-big" id="ntbig">' + SH[NT.target] + '</div>' +
      '<div class="nt-live" id="ntlive">Słucham…</div>' +
      '<div class="nt-hint" id="nthint"></div>' +
      '<div class="row"><button class="btn ghost" id="ntskip">Pomiń</button><button class="btn ghost" id="ntend">Zakończ</button></div>';
    $('#ntskip').onclick = () => { clearTimeout(NT.hintT); ntNext(); };
    $('#ntend').onclick = () => { ntStop(); ntSetup(); };
    clearTimeout(NT.hintT);
    NT.hintT = setTimeout(() => {
      const sp = firstSpot(NT.target);
      if ($('#nthint') && sp) $('#nthint').textContent = 'Podpowiedź: struna ' + D.STRINGS[sp.s] + ', ' + (sp.f === 0 ? 'pusta' : 'próg ' + sp.f);
    }, 9000);
  }
  function ntSuccess() {
    NT.lock = true; NT.found++;
    NT.times.push((performance.now() - NT.t0) / 1000);
    B.sfx('ok');
    clearTimeout(NT.hintT);
    $('#ntbig').classList.add('ok'); $('#ntlive').textContent = 'Dobrze! ✓';
    NT.nextT = setTimeout(ntNext, 900);
  }
  function ntTick(ts) {
    if (!NT.on) return;
    NT.raf = requestAnimationFrame(ntTick);
    if (ts - NT.last < 45) return;
    NT.last = ts;
    NT.an.getFloatTimeDomainData(NT.buf);
    const r = P.yin(NT.buf, B.ac().sampleRate, { fmin: 28, fmax: 420 });
    const live = $('#ntlive');
    if (!r) { NT.hist = []; if (live && !NT.lock) live.textContent = 'Słucham…'; return; }
    const midi = P.freqToMidi(r.freq, S.a4), m = Math.round(midi), pc = ((m % 12) + 12) % 12, cents = (midi - m) * 100;
    NT.hist.push(Math.abs(cents) < 40 ? pc : -1);
    if (NT.hist.length > 6) NT.hist.shift();
    if (NT.lock) return;
    if (live) live.textContent = 'Słyszę: ' + SH[pc] + (pc === NT.target ? '' : ' (szukamy ' + SH[NT.target] + ')');
    if (NT.hist.length >= 5 && NT.hist.slice(-5).every((x) => x === NT.target)) ntSuccess();
  }
  function ntEnd() {
    ntStop();
    const avg = NT.times.length ? NT.times.reduce((a, b) => a + b, 0) / NT.times.length : 0;
    const xp = NT.found * 2;
    S.xp += xp; B.save(); B.renderHeader();
    if (NT.found >= 7) { B.sfx('win'); B.confetti(); }
    mode = 'note';
    V().innerHTML =
      '<div class="res-ic">' + (NT.found >= 7 ? '🏆' : '💪') + '</div><div class="res-t">Trafione: ' + NT.found + '/' + NT_TOTAL + '</div>' +
      '<div class="res-s">' + (NT.times.length ? 'Średni czas znalezienia: ' + avg.toFixed(1) + ' s' : 'Spróbuj jeszcze raz') + '</div>' +
      '<div class="res-grid"><div><b>+' + xp + '</b><span>XP</span></div><div><b>' + NT.found + '</b><span>Trafione</span></div><div><b>' + (NT_TOTAL - NT.found) + '</b><span>Pominięte</span></div></div>' +
      '<div class="row"><button class="btn ghost" id="ntb">Wróć</button><button class="btn" id="nta">Jeszcze raz</button></div>';
    $('#ntb').onclick = menu; $('#nta').onclick = ntSetup;
  }

  /* ================= GRYF NA CZAS ================= */
  const FT = { on: false, left: 60, score: 0, wrong: 0, cur: null, timer: 0, max: 12, lock: false, prevKey: '' };
  function ftSetup() {
    mode = 'fret';
    const mx = S.ftMax || 12;
    V().innerHTML =
      '<button class="back" id="bk">← Wróć</button><h2 class="ph">⚡ Gryf na czas</h2>' +
      '<p class="pdesc">Dostajesz nutę i strunę. Dotknij właściwego progu. <b>60 sekund</b>, każda poprawna odpowiedź to punkt.</p>' +
      '<div class="lab">Zakres progów</div><div class="seg" id="ftr"><button data-k="5" class="' + (mx === 5 ? 'on' : '') + '">0–5</button><button data-k="12" class="' + (mx === 12 ? 'on' : '') + '">0–12</button></div>' +
      '<div class="ft-best">Rekord: <b>' + (S.ftBest || 0) + '</b></div>' +
      '<div class="row"><button class="btn big" id="ftgo">▶ Start</button></div>';
    $('#bk').onclick = menu;
    $('#ftr').onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return;
      S.ftMax = +b.dataset.k; B.save();
      $$('#ftr button').forEach((x) => x.classList.toggle('on', +x.dataset.k === S.ftMax));
    };
    $('#ftgo').onclick = ftStart;
  }
  function ftStart() {
    FT.on = true; FT.left = 60; FT.score = 0; FT.wrong = 0; FT.max = S.ftMax || 12; FT.prevKey = '';
    clearInterval(FT.timer);
    FT.timer = setInterval(() => {
      FT.left--;
      const t = $('#fttime'); if (t) t.textContent = FT.left;
      if (FT.left <= 0) ftEnd();
    }, 1000);
    ftNext();
  }
  function ftNext() {
    let s, f, pc, key;
    do { s = rnd(0, 3); f = rnd(0, FT.max); pc = (D.STD[s] + f) % 12; key = s + ':' + pc; } while (key === FT.prevKey);
    FT.prevKey = key; FT.cur = { s, pc }; FT.lock = false;
    V().innerHTML =
      '<div class="nt-top"><span>⏱ <b id="fttime">' + FT.left + '</b> s</span><span>Punkty: <b id="ftscore">' + FT.score + '</b></span></div>' +
      '<h2 class="q">Znajdź <b>' + D.LABEL[pc] + '</b> na strunie <b>' + D.STRINGS[s] + '</b></h2>' + B.fbHTML(FT.max, s, null);
    const fb = $('.fb', V()); if (FT.max > 8) fb.classList.add('sm');
    $$('.cell', V()).forEach((c) => (c.onclick = () => {
      if (FT.lock || !FT.on) return;
      const ok = (D.STD[s] + +c.dataset.f) % 12 === pc;
      if (ok) {
        FT.lock = true; FT.score++; B.sfx('ok'); c.classList.add('good');
        $('#ftscore').textContent = FT.score;
        setTimeout(() => { if (FT.on) ftNext(); }, 220);
      } else {
        FT.wrong++; B.sfx('bad'); c.classList.add('bad');
        setTimeout(() => c.classList.remove('bad'), 400);
      }
    }));
  }
  function ftStop() { clearInterval(FT.timer); FT.on = false; }
  function ftEnd() {
    ftStop();
    const rec = FT.score > (S.ftBest || 0);
    if (rec) S.ftBest = FT.score;
    S.xp += FT.score; B.save(); B.renderHeader();
    if (FT.score >= 10 || rec) { B.sfx('win'); B.confetti(); }
    V().innerHTML =
      '<div class="res-ic">' + (rec ? '🏆' : '⚡') + '</div><div class="res-t">' + FT.score + ' punktów</div>' +
      '<div class="res-s">' + (rec ? 'Nowy rekord!' : 'Rekord: ' + (S.ftBest || 0)) + '</div>' +
      '<div class="res-grid"><div><b>+' + FT.score + '</b><span>XP</span></div><div><b>' + FT.score + '</b><span>Trafione</span></div><div><b>' + FT.wrong + '</b><span>Błędy</span></div></div>' +
      '<div class="row"><button class="btn ghost" id="ftb">Wróć</button><button class="btn" id="fta">Jeszcze raz</button></div>';
    $('#ftb').onclick = menu; $('#fta').onclick = ftSetup;
  }

  /* ================= API ================= */
  function stop() { jamStop(); ntStop(); ftStop(); if (window.Extras) window.Extras.stop(); mode = 'menu'; }
  B.activeFns.push(() => J.on || NT.on || FT.on);
  window.Practice = {
    show: menu, stop,
    _t: { force: (pc) => { NT.force = pc; }, setTarget: (pc) => { NT.target = pc; NT.hist = []; NT.lock = false; }, setTime: (n) => { FT.left = n; }, state: () => ({ jam: J.on, nt: NT.on, found: NT.found, ft: FT.on, score: FT.score, mode }) },
  };
})();
