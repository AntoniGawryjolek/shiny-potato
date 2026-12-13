/* Basik – aplikacja: lekcje, stroik, metronom */
(function () {
  'use strict';
  const P = window.Pitch, D = window.Data;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (a) => a[rnd(0, a.length - 1)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const median = (a) => { const s = a.slice().sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };

  /* ================= STAN ================= */
  const KEY = 'basik.v1';
  const DEF = {
    xp: 0, streak: 0, lastDay: null, done: {}, custom: [], fav: [], recent: [], log: {}, goal: 10, goalDay: null, jam: { style: 'rock', key: 9, bpm: 110, bass: false }, ntLevel: 'open', ftMax: 12, ftBest: 0, a4: 440, sfx: true, unlockAll: false, hideInstall: false,
    tuner: { id: 'std', count: 4, midis: null, flats: false, name: 'Standard (E A D G)' },
    metro: { bpm: 100, beats: 4, sub: 1, sound: 'click', ramp: { on: false, bars: 4, step: 5, target: 140 }, gap: { on: false, play: 3, mute: 1 } },
  };
  let S = load();
  function load() {
    let s = {};
    try { s = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { s = {}; }
    const o = JSON.parse(JSON.stringify(DEF));
    Object.keys(s).forEach((k) => {
      if (o[k] && typeof o[k] === 'object' && !Array.isArray(o[k])) Object.assign(o[k], s[k]);
      else o[k] = s[k];
    });
    return o;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* tryb prywatny */ } }
  const ymd = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const today = () => ymd(new Date());
  const yday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return ymd(d); };
  function markDay() {
    const td = today();
    if (S.lastDay !== td) { S.streak = S.lastDay === yday() ? S.streak + 1 : 1; S.lastDay = td; }
    save(); renderHeader();
  }
  function toast(msg) {
    const d = document.createElement('div');
    d.className = 'toast'; d.textContent = msg;
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 3300);
  }
  const curStreak = () => (S.lastDay === today() || S.lastDay === yday() ? S.streak : 0);

  /* ================= AUDIO ================= */
  let ctx = null;
  function ac() {
    if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; ctx = new C(); }
    if (ctx.state !== 'running' && ctx.resume) ctx.resume();
    return ctx;
  }
  function audioMode(t) { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch (e) { /* brak API */ } }
  function tone(freq, o) {
    o = o || {};
    const dur = o.dur || 0.5, gain = o.gain || 0.22, when = o.when || 0;
    const c = ac(), t = c.currentTime + when + 0.01;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = o.cut || 1400;
    const osc = c.createOscillator();
    osc.type = o.type || 'sawtooth'; osc.frequency.value = freq;
    osc.connect(lp); lp.connect(g); g.connect(c.destination);
    osc.start(t); osc.stop(t + dur + 0.05);
  }
  function sfx(kind) {
    if (!S.sfx) return;
    try {
      if (kind === 'ok') { tone(660, { dur: 0.12, type: 'sine', gain: 0.18, cut: 4000 }); tone(990, { dur: 0.2, type: 'sine', gain: 0.18, when: 0.09, cut: 4000 }); }
      else if (kind === 'bad') tone(150, { dur: 0.28, type: 'square', gain: 0.1, cut: 500 });
      else if (kind === 'win') [523, 659, 784, 1047].forEach((f, i) => tone(f, { dur: 0.22, type: 'triangle', gain: 0.18, when: i * 0.11, cut: 4000 }));
    } catch (e) { /* audio niedostępne */ }
  }
  let wl = null;
  async function wake(on) {
    try {
      if (on && 'wakeLock' in navigator) wl = await navigator.wakeLock.request('screen');
      else if (!on && wl) { await wl.release(); wl = null; }
    } catch (e) { /* ignoruj */ }
  }

  /* ================= WIDOKI / SHEET ================= */
  let view = 'learn';
  const TITLES = { learn: 'Lekcje', practice: 'Ćwicz', tuner: 'Stroik', metro: 'Metronom' };
  function renderHeader() {
    $('#title').textContent = TITLES[view];
    $('#stats').innerHTML = '<span class="chip">🔥 ' + curStreak() + '</span><span class="chip">⚡ ' + S.xp + '</span>';
  }
  function showView(v) {
    view = v;
    $$('.view').forEach((el) => el.classList.toggle('on', el.id === 'view-' + v));
    $$('#tabs button').forEach((b) => b.classList.toggle('on', b.dataset.v === v));
    if (v !== 'tuner') stopMic();
    if (v !== 'metro') mStop();
    if (v !== 'practice' && window.Practice) window.Practice.stop();
    if (v === 'practice' && window.Practice) window.Practice.show();
    $('#main').scrollTop = 0;
    renderHeader();
  }
  function openSheet(html, mount) {
    const sh = $('#sheet');
    sh.innerHTML = '<div class="sheet-card">' + html + '</div>';
    sh.hidden = false;
    sh.onclick = (e) => { if (e.target === sh) closeSheet(); };
    if (mount) mount($('.sheet-card', sh));
  }
  function closeSheet() { const sh = $('#sheet'); sh.hidden = true; sh.innerHTML = ''; }

  function openSettings() {
    const paint = (box) => {
      box.innerHTML = `
        <h3>Ustawienia</h3>
        <div class="set-row"><div>Kalibracja A4<small>Wysokość dźwięku wzorcowego dla stroika.</small></div>
          <div class="stepper"><button data-a="a-">−</button><span>${S.a4} Hz</span><button data-a="a+">+</button></div></div>
        <div class="set-row"><div>Dźwięki w lekcjach<small>Krótkie sygnały za dobrą i złą odpowiedź.</small></div><button class="sw ${S.sfx ? 'on' : ''}" data-a="sfx"></button></div>
        <div class="set-row"><div>Odblokuj wszystkie lekcje<small>Jeśli coś już umiesz i chcesz przeskoczyć dalej.</small></div><button class="sw ${S.unlockAll ? 'on' : ''}" data-a="unlock"></button></div>
        <div class="set-row"><div>Kopia zapasowa<small>Zapisz postęp jako tekst, żeby nie stracić go po usunięciu ikony.</small></div><button class="pill" data-a="backup">Otwórz</button></div>
        <div class="row"><button class="btn red" data-a="reset">Resetuj postęp</button></div>
        <p style="margin-top:16px;font-size:13px;color:var(--muted);text-align:center">Basik v3.4 · wszystko działa offline, dane zostają w Twoim telefonie.</p>`;
      $$('[data-a]', box).forEach((b) => (b.onclick = () => {
        const a = b.dataset.a;
        if (a === 'a-') S.a4 = clamp(S.a4 - 1, 415, 466);
        else if (a === 'a+') S.a4 = clamp(S.a4 + 1, 415, 466);
        else if (a === 'sfx') S.sfx = !S.sfx;
        else if (a === 'unlock') { S.unlockAll = !S.unlockAll; renderLearn(); }
        else if (a === 'backup') { openBackup(); return; }
        else if (a === 'reset') {
          if (confirm('Na pewno wyzerować XP, serię i ukończone lekcje? Własne stroje zostaną.')) {
            S.xp = 0; S.streak = 0; S.lastDay = null; S.done = {};
            save(); renderLearn(); renderHeader(); closeSheet(); return;
          }
        }
        save(); paint(box);
      }));
    };
    openSheet('', paint);
  }

  function openBackup() {
    openSheet('<h3>Kopia zapasowa</h3><p style="color:var(--muted);font-size:14px;line-height:1.45;margin:0 0 10px">Skopiuj ten tekst i wyślij sobie (notatki, mail, komunikator). Aby przywrócić postęp, wklej tekst w to pole i kliknij „Wczytaj”.</p>' +
      '<textarea id="bkt" class="bkt" spellcheck="false"></textarea><div class="row"><button class="btn ghost" id="bkc">Kopiuj</button><button class="btn" id="bkl">Wczytaj</button></div><div class="fmsg" id="bkm" style="margin-top:8px"></div>', (box) => {
      const t = $('#bkt', box), m = $('#bkm', box);
      t.value = JSON.stringify(S);
      $('#bkc', box).onclick = async () => {
        t.value = JSON.stringify(S); t.select();
        try { await navigator.clipboard.writeText(t.value); m.textContent = 'Skopiowane ✓'; } catch (e) { document.execCommand && document.execCommand('copy'); m.textContent = 'Zaznaczone: skopiuj ręcznie.'; }
      };
      $('#bkl', box).onclick = () => {
        let o; try { o = JSON.parse(t.value); } catch (e) { o = null; }
        if (!o || typeof o !== 'object' || Array.isArray(o) || typeof o.xp !== 'number' || typeof o.done !== 'object') { m.textContent = 'To nie wygląda na kopię Basika.'; return; }
        if (!confirm('Zastąpić obecny postęp wczytaną kopią?')) return;
        try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { m.textContent = 'Nie udało się zapisać.'; return; }
        location.reload();
      };
    });
  }

  /* ================= LEKCJE: ŚCIEŻKA ================= */
  const allLessons = () => { const out = []; D.units.forEach((u, ui) => u.lessons.forEach((l) => out.push({ u, ui, l }))); return out; };
  function unlocked(idx) { return S.unlockAll || idx === 0 || !!S.done[allLessons()[idx - 1].l.id]; }

  function renderLearn() {
    const all = allLessons();
    const cur = all.findIndex((x) => !S.done[x.l.id]);
    const standalone = window.navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    let html = '';
    if (ios && !standalone && !S.hideInstall) {
      html += '<div class="install">📲 Żeby mieć Basika jak prawdziwą apkę: w Safari kliknij <b>Udostępnij</b>, potem <b>Dodaj do ekranu głównego</b>.<button id="hide-inst" aria-label="Zamknij">✕</button></div>';
    }
    let gi = 0;
    D.units.forEach((u, ui) => {
      html += '<div class="unit ' + u.color + '"><div class="u-k">Rozdział ' + (ui + 1) + '</div><div class="u-t">' + u.title + '</div><div class="u-d">' + u.desc + '</div></div><div class="path">';
      u.lessons.forEach((l) => {
        const i = gi++;
        const done = S.done[l.id];
        const open = unlocked(i);
        const isCur = i === cur;
        const off = Math.round(Math.sin(i * 1.15) * 48);
        html += '<div class="node-row" style="transform:translateX(' + off + 'px)">' +
          (isCur ? '<div class="start-bubble">START</div>' : '') +
          '<button class="node ' + u.color + (done ? ' done' : '') + (isCur ? ' cur' : '') + (open ? '' : ' lock') + '" data-l="' + l.id + '" aria-label="' + esc(l.title) + '">' + (open ? l.icon : '🔒') + '</button>' +
          (done ? '<div class="stars">' + '★'.repeat(done.stars) + '☆'.repeat(3 - done.stars) + '</div>' : '') +
          '<div class="n-t">' + l.title + '</div></div>';
      });
      html += '</div>';
    });
    $('#view-learn').innerHTML = html;
  }

  function openLesson(id) {
    const all = allLessons();
    const idx = all.findIndex((x) => x.l.id === id);
    const x = all[idx];
    if (!unlocked(idx)) {
      openSheet('<div class="sh-ic">🔒</div><h3>Jeszcze zamknięte</h3><p>Ukończ poprzednią lekcję, żeby odblokować tę. Jeśli już coś umiesz, możesz odblokować wszystkie lekcje w ustawieniach (⚙︎).</p><div class="row"><button class="btn ghost" id="ok">Jasne</button></div>',
        (b) => { $('#ok', b).onclick = closeSheet; });
      return;
    }
    const done = S.done[id];
    const pages = (window.Lectures || {})[id];
    const info = (pages ? pages.length + ' stron wykładu · ' : '') + x.l.ex.length + ' ćwiczeń quizu · 3 serca' + (done ? ' · najlepszy wynik: ' + '★'.repeat(done.stars) : '');
    const btns = pages && done
      ? '<div class="row"><button class="btn ghost" id="llec">📖 Wykład</button><button class="btn" id="lgo">Quiz</button></div>'
      : '<div class="row"><button class="btn" id="lgo">' + (done ? 'Powtórz' : 'Zaczynamy') + '</button></div>';
    openSheet(
      '<div class="sh-ic">' + x.l.icon + '</div><h3>' + x.l.title + '</h3>' +
      (pages ? '' : '<div class="tip"><b>Zapamiętaj</b>' + x.l.tip + '</div>') +
      '<p>' + info + '</p>' + btns,
      (b) => {
        $('#lgo', b).onclick = () => {
          closeSheet();
          if (pages && !done) runLecture(x.l, pages, () => runLesson(x.l), false);
          else runLesson(x.l);
        };
        const lec = $('#llec', b);
        if (lec) lec.onclick = () => { closeSheet(); runLecture(x.l, pages, null, true); };
      }
    );
  }

  /* ================= LEKCJE: SILNIK ================= */
  function prep(ex) {
    const e = Object.assign({}, ex);
    if (e.t === 'name') {
      const correct = D.LABEL[D.pcAt(e.s, e.f, e.tun)];
      e.a = correct;
      e.opts = [correct].concat(shuffle(D.LABEL.filter((l) => l !== correct)).slice(0, 3));
    } else if (e.t === 'ear') {
      if (e.kind === 'higher') {
        const a = rnd(40, 58);
        let b;
        do { b = a + rnd(2, 8) * (Math.random() < 0.5 ? -1 : 1); } while (b < 38 || b > 62);
        e.m = [a, b]; e.a = b > a ? 'Drugi' : 'Pierwszy'; e.opts = ['Pierwszy', 'Drugi'];
      } else {
        const a = rnd(44, 56), d = rnd(2, 7) * (Math.random() < 0.5 ? -1 : 1);
        e.m = [a, a + d]; e.a = d > 0 ? 'W górę' : 'W dół'; e.opts = ['W górę', 'W dół'];
      }
    }
    return e;
  }

  const tunNames = (tun) => (tun || D.STD).map((m) => P.noteName(m, false));
  function fbHTML(max, active, mark, tun) {
    let h = '<div class="fb' + (mark ? ' ro' : '') + '"><div></div>' + tunNames(tun).map((n) => '<div class="hd">' + n + '</div>').join('');
    for (let f = 0; f <= max; f++) {
      h += '<div class="fr' + ([3, 5, 7, 9, 12].indexOf(f) >= 0 ? ' mk' : '') + '">' + (f === 0 ? 'pusta' : f) + '</div>';
      for (let s = 0; s < 4; s++) {
        const off = active != null && s !== active;
        const tgt = mark && mark.s === s && mark.f === f;
        h += '<button class="cell' + (f === 0 ? ' nut' : '') + (off ? ' off' : '') + (tgt ? ' tgt' : '') + '" data-s="' + s + '" data-f="' + f + '"></button>';
      }
    }
    return h + '</div>';
  }

  function runLesson(L) {
    const ov = $('#lesson');
    ov.hidden = false;
    const total = L.ex.length;
    let queue, hearts, done, clean, mistakes, cur, state;

    function close() { ov.hidden = true; ov.innerHTML = ''; renderLearn(); renderHeader(); }
    function paint() {
      $('#lh').textContent = '❤️ ' + hearts;
      $('#lbar').style.width = Math.round((done / total) * 100) + '%';
    }
    function refreshBtn() { $('#lbtn').disabled = state === 'answer' && cur.sel == null; }

    function init() {
      queue = L.ex.map(prep); hearts = 3; done = 0; clean = 0; mistakes = 0; cur = null; state = 'answer';
      ov.innerHTML = '<div class="wrap"><div class="l-top"><button class="l-x" id="lx" aria-label="Zamknij">✕</button><div class="bar"><i id="lbar"></i></div><div class="hearts" id="lh"></div></div>' +
        '<div class="l-body" id="lbody"></div><div class="l-foot" id="lfoot"><div class="fmsg" id="lmsg"></div><button class="btn" id="lbtn">Sprawdź</button></div></div>';
      $('#lx').onclick = () => { if (done === 0 || confirm('Wyjść z lekcji? Postęp tej lekcji przepadnie.')) close(); };
      $('#lbtn').onclick = onBtn;
      paint(); next();
    }

    function next() {
      if (!queue.length) return win();
      cur = queue[0]; state = 'answer'; cur.sel = null;
      $('#lfoot').className = 'l-foot';
      $('#lmsg').innerHTML = '';
      $('#lbtn').textContent = 'Sprawdź';
      render();
      refreshBtn();
      $('#lbody').scrollTop = 0;
    }

    function render() {
      const body = $('#lbody'), ex = cur;
      if (ex.t === 'choice' || ex.t === 'name' || ex.t === 'ear') {
        const opts = ex.t === 'ear' ? ex.opts : (ex.shuf || (ex.shuf = shuffle(ex.opts)));
        let head = '';
        if (ex.t === 'choice') head = '<h2 class="q">' + ex.q + '</h2>' + (ex.tab ? '<pre class="tab">' + esc(ex.tab) + '</pre>' : '');
        else if (ex.t === 'name') head = '<h2 class="q">Jaka to nuta? <b>(pomarańczowa kropka, struna ' + tunNames(ex.tun)[ex.s] + ')</b></h2>' + (ex.tn ? '<p class="tn">Strój: <b>' + ex.tn + '</b></p>' : '') + fbHTML(ex.max, null, { s: ex.s, f: ex.f }, ex.tun);
        else if (ex.kind === 'higher') head = '<h2 class="q">Posłuchaj dwóch dźwięków. Który jest <b>wyższy</b>?</h2><div class="play"><button class="btn blue" data-p="0">▶ Pierwszy</button><button class="btn blue" data-p="1">▶ Drugi</button></div>';
        else head = '<h2 class="q">Posłuchaj. Czy melodia idzie <b>w górę</b>, czy <b>w dół</b>?</h2><div class="play"><button class="btn blue" data-p="all">▶ Odsłuchaj</button></div>';
        body.innerHTML = head + '<div class="opts">' + opts.map((o, i) =>
          '<button class="opt" data-v="' + esc(o) + '"><span class="k">' + (i + 1) + '</span>' + esc(o) + '</button>').join('') + '</div>';
        $$('.opt', body).forEach((b) => (b.onclick = () => {
          if (state !== 'answer') return;
          $$('.opt', body).forEach((x) => x.classList.remove('sel'));
          b.classList.add('sel'); ex.sel = b.dataset.v; refreshBtn();
        }));
        $$('[data-p]', body).forEach((b) => (b.onclick = () => {
          const m = ex.m, f = (n) => P.midiToFreq(n, 440);
          try {
            if (b.dataset.p === 'all') { tone(f(m[0]), { dur: 0.7, cut: 1800 }); tone(f(m[1]), { dur: 0.9, when: 0.85, cut: 1800 }); }
            else tone(f(m[+b.dataset.p]), { dur: 0.9, cut: 1800 });
          } catch (e) { /* audio */ }
        }));
      } else if (ex.t === 'fret') {
        const q = ex.q || 'Znajdź nutę <b>' + D.LABEL[ex.pc] + '</b> na strunie <b>' + tunNames(ex.tun)[ex.s] + '</b>.';
        body.innerHTML = '<h2 class="q">' + q + '</h2>' + (ex.tn ? '<p class="tn">Strój: <b>' + ex.tn + '</b></p>' : '') + fbHTML(ex.max, ex.s, null, ex.tun);
        $$('.cell', body).forEach((c) => (c.onclick = () => {
          if (state !== 'answer') return;
          $$('.cell', body).forEach((x) => x.classList.remove('sel'));
          c.classList.add('sel'); ex.sel = { s: +c.dataset.s, f: +c.dataset.f }; refreshBtn();
        }));
      }
    }

    function check(ex) {
      if (ex.t === 'fret') {
        const ans = D.fretAnswers(ex);
        return { ok: ans.indexOf(ex.sel.f) >= 0, ans, correct: ans.map((f) => (f === 0 ? 'pusta struna' : 'próg ' + f)).join(' lub ') };
      }
      return { ok: ex.sel === ex.a, correct: ex.a };
    }

    function mark(ex, r) {
      const body = $('#lbody');
      if (ex.t === 'fret') {
        const sel = $('.cell.sel', body);
        if (sel) { sel.classList.remove('sel'); sel.classList.add(r.ok ? 'good' : 'bad'); }
        if (!r.ok) r.ans.forEach((f) => { const c = $('.cell[data-s="' + ex.s + '"][data-f="' + f + '"]', body); if (c) c.classList.add('good'); });
      } else {
        $$('.opt', body).forEach((b) => {
          b.classList.remove('sel');
          if (b.dataset.v === ex.a) b.classList.add('good');
          else if (b.dataset.v === ex.sel && !r.ok) b.classList.add('bad');
        });
      }
    }

    function onBtn() {
      if (state === 'answer') {
        if (cur.sel == null) return;
        const r = check(cur);
        state = 'feedback';
        queue.shift();
        if (r.ok) { sfx('ok'); done++; if (!cur.retry) clean++; }
        else { sfx('bad'); hearts--; mistakes++; cur.retry = true; queue.push(cur); }
        mark(cur, r);
        $('#lfoot').className = 'l-foot ' + (r.ok ? 'good' : 'bad');
        $('#lmsg').innerHTML = r.ok
          ? pick(['Świetnie!', 'Dokładnie!', 'Tak jest!', 'Czysta robota!', 'Gruuuby!']) + (cur.why ? '<small>' + cur.why + '</small>' : '')
          : 'Nie tym razem<small>Poprawnie: ' + esc(r.correct) + '</small>' + (cur.why ? '<small>' + cur.why + '</small>' : '');
        $('#lbtn').textContent = 'Dalej';
        $('#lbtn').disabled = false;
        paint();
      } else {
        if (hearts <= 0) return fail();
        next();
      }
    }

    function fail() {
      $('#lfoot').className = 'l-foot';
      $('#lfoot').innerHTML = '<div class="row" style="margin-top:0"><button class="btn ghost" id="fx">Wyjdź</button><button class="btn" id="fr">Jeszcze raz</button></div>';
      $('#lbody').innerHTML = '<div class="res-ic">💔</div><div class="res-t">Skończyły się serca</div><div class="res-s">Nic się nie stało – spróbuj jeszcze raz, pójdzie lepiej.</div>';
      $('#fx').onclick = close;
      $('#fr').onclick = init;
    }

    function win() {
      const acc = clean / total;
      const stars = acc >= 0.9 ? 3 : acc >= 0.65 ? 2 : 1;
      const xp = 10 + clean * 2 + (mistakes === 0 ? 5 : 0);
      S.xp += xp;
      const prev = S.done[L.id];
      S.done[L.id] = { stars: Math.max(stars, prev ? prev.stars : 0) };
      const td = today();
      if (S.lastDay !== td) { S.streak = S.lastDay === yday() ? S.streak + 1 : 1; S.lastDay = td; }
      save();
      sfx('win');
      confetti();
      $('#lbar').style.width = '100%';
      $('#lfoot').className = 'l-foot';
      $('#lfoot').innerHTML = '<button class="btn" id="fin">Kontynuuj</button>';
      $('#lbody').innerHTML = '<div class="res-ic">🏆</div><div class="res-t">Lekcja zaliczona!</div><div class="res-s">' + esc(L.title) + '</div>' +
        '<div class="res-stars">' + '★'.repeat(stars) + '☆'.repeat(3 - stars) + '</div>' +
        '<div class="res-grid"><div><b>+' + xp + '</b><span>XP</span></div><div><b>' + Math.round(acc * 100) + '%</b><span>Trafność</span></div><div><b>🔥 ' + curStreak() + '</b><span>Seria</span></div></div>';
      $('#fin').onclick = close;
    }

    init();
  }

  function confetti() {
    const em = ['🎸', '⭐', '🎵', '✨', '🥁', '🎶'];
    for (let i = 0; i < 34; i++) {
      const d = document.createElement('div');
      d.className = 'conf';
      d.textContent = pick(em);
      d.style.left = rnd(0, 96) + 'vw';
      d.style.animationDuration = (1.8 + Math.random() * 1.6).toFixed(2) + 's';
      d.style.animationDelay = (Math.random() * 0.5).toFixed(2) + 's';
      document.body.appendChild(d);
      setTimeout(() => d.remove(), 4200);
    }
  }

  /* ================= WYKŁADY ================= */
  const SUBN = { 1: 'ćwierćnuty', 2: 'ósemki', 3: 'triole', 4: 'szesnastki' };
  function fbShowHTML(max, pts, tun) {
    let h = '<div class="fb ro' + (max > 8 ? ' sm' : '') + '"><div></div>' + tunNames(tun).map((n) => '<div class="hd">' + n + '</div>').join('');
    for (let f = 0; f <= max; f++) {
      h += '<div class="fr' + ([3, 5, 7, 9, 12].indexOf(f) >= 0 ? ' mk' : '') + '">' + (f === 0 ? 'pusta' : f) + '</div>';
      for (let st = 0; st < 4; st++) {
        const q = pts.find((x) => x.s === st && x.f === f);
        h += '<div class="cell' + (f === 0 ? ' nut' : '') + (q ? ' dot ' + (q.c || '') : '') + '"' + (q ? ' data-t="' + esc(q.t) + '"' : '') + ' data-s="' + st + '"></div>';
      }
    }
    return h + '</div>';
  }

  function runLecture(L, pages, onDone, review) {
    const ov = $('#lesson');
    ov.hidden = false;
    let i = 0;
    const close = () => { mStop(); ov.hidden = true; ov.innerHTML = ''; renderLearn(); renderHeader(); };
    const finish = () => { mStop(); if (onDone) onDone(); else close(); };

    function draw() {
      mStop();
      const pg = pages[i], last = i === pages.length - 1;
      let b = '<h2 class="lh">' + pg.h + '</h2><div class="lec">' + pg.p + '</div>';
      if (pg.fb) b += fbShowHTML(pg.fb.max, pg.fb.pts, pg.fb.tun);
      if (pg.tab) b += '<pre class="tab">' + esc(pg.tab) + '</pre>';
      if (pg.snd) {
        b += '<div class="snd">' + pg.snd.map((n) => {
          const m = P.parseNote(n);
          return '<button class="pill" data-n="' + n + '">▶ ' + P.noteName(m, false) + P.noteOct(m) + '</button>';
        }).join('') + '</div>';
      }
      let pbpm = 0;
      if (pg.pr) {
        pbpm = pg.pr.bpm;
        b += '<div class="prac"><div class="pt">🎯 Ćwiczenie z metronomem</div><p>' + pg.pr.txt + '</p>' +
          '<div class="pbar"><button class="rbtn" data-d="-5">−5</button><div class="pbpm"><b id="pbpm">' + pbpm + '</b>BPM · ' + pg.pr.beats + ' w takcie · ' + SUBN[pg.pr.sub] + '</div><button class="rbtn" data-d="5">+5</button></div>' +
          '<button class="btn blue full" id="pgo">▶ Start metronomu</button></div>';
      }
      if (pg.act) b += '<div class="row"><button class="btn blue full" id="lact">' + pg.act.t + '</button></div>';
      ov.innerHTML = '<div class="wrap"><div class="l-top"><button class="l-x" id="lx" aria-label="Zamknij">✕</button>' +
        '<div class="bar lec"><i style="width:' + Math.round(((i + 1) / pages.length) * 100) + '%"></i></div>' +
        '<div class="cnt">' + (i + 1) + '/' + pages.length + '</div>' +
        (onDone && !review ? '<button class="skip" id="lskip">Pomiń</button>' : '') + '</div>' +
        '<div class="l-body" id="lbody">' + b + '</div>' +
        '<div class="l-foot"><div class="row" style="margin-top:0">' + (i > 0 ? '<button class="btn ghost" id="lprev">Wstecz</button>' : '') +
        '<button class="btn" id="lnext">' + (last ? (onDone ? 'Do ćwiczeń' : 'Zamknij') : 'Dalej') + '</button></div></div></div>';

      $('#lx').onclick = close;
      const sk = $('#lskip'); if (sk) sk.onclick = finish;
      const pv = $('#lprev'); if (pv) pv.onclick = () => { i--; draw(); };
      $('#lnext').onclick = () => { if (last) finish(); else { i++; draw(); } };
      $$('[data-n]', ov).forEach((x) => (x.onclick = () => {
        try { tone(P.midiToFreq(P.parseNote(x.dataset.n), S.a4), { dur: 1.5, gain: 0.3, cut: 1100 }); } catch (e) { /* audio */ }
      }));
      if (pg.pr) {
        const go = $('#pgo');
        const lab = () => { go.textContent = M.on ? '■ Stop metronomu' : '▶ Start metronomu'; };
        $$('[data-d]', ov).forEach((x) => (x.onclick = () => {
          pbpm = clamp(pbpm + +x.dataset.d, 30, 300);
          $('#pbpm').textContent = pbpm;
          if (M.on) setBpm(pbpm);
        }));
        go.onclick = () => {
          if (M.on) { mStop(); lab(); return; }
          S.metro.bpm = pbpm; S.metro.beats = pg.pr.beats; S.metro.sub = pg.pr.sub;
          save(); metroUI(); mStart(); lab();
        };
      }
      const ac2 = $('#lact');
      if (ac2) ac2.onclick = () => { close(); showView(pg.act.v); };
      $('#lbody').scrollTop = 0;
    }
    draw();
  }

  /* ================= STROIK ================= */
  const T = { on: false, stream: null, an: null, src: null, buf: null, raf: 0, last: 0, hist: [], seen: 0, mute: 0, lock: null, tuned: [], okFrames: 0, needle: 0, target: 0 };

  const hasFlat = (p) => p.notes.some((n) => /^[A-G]b/.test(n));
  function presetMidis(p, c) {
    const b = p.notes.map(P.parseNote);
    if (c >= 5) b.unshift(b[0] - 5);
    if (c >= 6) b.push(b[b.length - 1] + 5);
    return b;
  }
  function strs() {
    const t = S.tuner;
    if (t.midis) return { m: t.midis, fl: !!t.flats };
    const p = D.tunings.find((x) => x.id === t.id) || D.tunings[0];
    return { m: presetMidis(p, t.count), fl: hasFlat(p) };
  }
  function resetTuned() { T.tuned = []; T.okFrames = 0; T.lock = null; }

  function gaugeSVG() {
    const cx = 150, cy = 150;
    const pt = (deg, r) => { const a = (deg * Math.PI) / 180; return [cx + r * Math.sin(a), cy - r * Math.cos(a)]; };
    const dg = (c) => (c / 50) * 62;
    const arc = (c1, c2, r, col, w) => {
      const a = pt(dg(c1), r), b = pt(dg(c2), r);
      return '<path d="M' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + 'A' + r + ' ' + r + ' 0 0 1 ' + b[0].toFixed(1) + ' ' + b[1].toFixed(1) + '" stroke="' + col + '" stroke-width="' + w + '" fill="none"/>';
    };
    let s = '<svg viewBox="0 14 300 150" aria-hidden="true">';
    s += arc(-50, -15, 128, 'rgba(255,93,108,.45)', 12) + arc(-15, -5, 128, 'rgba(255,179,64,.6)', 12) + arc(-5, 5, 128, '#5be37d', 12) +
      arc(5, 15, 128, 'rgba(255,179,64,.6)', 12) + arc(15, 50, 128, 'rgba(255,93,108,.45)', 12);
    for (let c = -50; c <= 50; c += 5) {
      const major = c % 25 === 0;
      const a = pt(dg(c), major ? 98 : 106), b = pt(dg(c), 116);
      s += '<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) + '" y2="' + b[1].toFixed(1) + '" stroke="' + (c === 0 ? '#5be37d' : '#6f7b99') + '" stroke-width="' + (major ? 3 : 2) + '"/>';
    }
    s += '<text x="26" y="158" fill="#8d9ab8" font-size="22" font-weight="800">♭</text><text x="262" y="158" fill="#8d9ab8" font-size="22" font-weight="800">♯</text>';
    s += '<g id="needle" transform="rotate(0 150 150)"><line id="nline" x1="150" y1="150" x2="150" y2="50" stroke="#eef2ff" stroke-width="5" stroke-linecap="round"/><circle cx="150" cy="150" r="10" fill="#eef2ff"/></g></svg>';
    return s;
  }

  function buildTuner() {
    $('#view-tuner').innerHTML =
      '<div class="t-top"><button class="pill" id="tbtn"><span id="tname"></span><span>▾</span></button>' +
      '<div class="seg" id="tcount"><button data-c="4">4</button><button data-c="5">5</button><button data-c="6">6</button></div></div>' +
      '<div class="quick" id="quick"></div>' +
      '<div class="gauge" id="gauge">' + gaugeSVG() +
      '<div class="g-note" id="gnote"><b id="gn">–</b><sub id="go"></sub></div>' +
      '<div class="g-info"><span id="gc">&nbsp;</span><span id="gh">&nbsp;</span></div></div>' +
      '<div class="t-status" id="tstat">Włącz mikrofon i zagraj strunę</div>' +
      '<div class="t-auto"><span id="tmode">Dotknij struny: usłyszysz dźwięk i zablokujesz cel</span><button id="tauto" hidden>Zwolnij</button></div>' +
      '<div class="strings" id="strings"></div>' +
      '<div class="row"><button class="btn" id="mic">Włącz mikrofon</button><button class="btn ghost" id="tedit">Dostosuj strój</button></div>' +
      '<p style="color:var(--muted);font-size:13px;line-height:1.5;margin-top:18px;text-align:center">Graj pojedyncze struny, najlepiej blisko przetwornika. Przy najniższych dźwiękach (B, A, C) daj stroikowi chwilę na złapanie tonu.</p>';

    $('#tbtn').onclick = () => openTunings();
    $('#quick').onclick = (e) => { const c = e.target.closest('.qchip'); if (c) chooseTuning(c.dataset.id); };
    $('#tedit').onclick = () => openEditor();
    $('#mic').onclick = () => (T.on ? stopMic() : startMic());
    $('#tauto').onclick = () => { T.lock = null; updateTunerUI(); };
    $$('#tcount button').forEach((b) => (b.onclick = () => setCount(+b.dataset.c)));
    $('#strings').onclick = (e) => {
      const c = e.target.closest('.schip');
      if (!c) return;
      const i = +c.dataset.i;
      T.lock = i;
      playRef(i);
      updateTunerUI();
    };
    updateTunerUI();
  }

  function updateTunerUI() {
    const { m, fl } = strs();
    $('#tname').textContent = S.tuner.name || 'Strój';
    renderQuick();
    $$('#tcount button').forEach((b) => b.classList.toggle('on', +b.dataset.c === m.length));
    $('#strings').innerHTML = m.map((x, i) =>
      '<button class="schip' + (T.lock === i ? ' lock' : '') + (T.tuned[i] ? ' ok' : '') + '" data-i="' + i + '"><b>' + P.noteName(x, fl) + '</b><small>' + P.noteOct(x) + '</small>' + (T.tuned[i] ? '<i>✓</i>' : '') + '</button>').join('');
    const locked = T.lock != null;
    $('#tauto').hidden = !locked;
    $('#tmode').textContent = locked ? 'Cel: struna ' + P.noteName(m[T.lock], fl) + P.noteOct(m[T.lock]) : 'Tryb automatyczny – stroik sam rozpoznaje strunę';
    $('#mic').textContent = T.on ? 'Wyłącz mikrofon' : 'Włącz mikrofon';
  }

  function setCount(c) {
    const t = S.tuner;
    if (t.midis) {
      const m = t.midis.slice();
      while (m.length < c) { if (m.length < 5) m.unshift(m[0] - 5); else m.push(m[m.length - 1] + 5); }
      while (m.length > c) { if (m.length >= 6) m.pop(); else m.shift(); }
      t.midis = m;
    }
    t.count = c;
    resetTuned(); save(); updateTunerUI();
  }

  function playRef(i) {
    const { m } = strs();
    try {
      audioMode(T.on ? 'play-and-record' : 'playback');
      tone(P.midiToFreq(m[i], S.a4), { dur: 1.7, gain: 0.3, cut: 1100 });
      T.mute = performance.now() + 2000;
    } catch (e) { /* audio */ }
  }

  function setStatus(txt, cls) { const el = $('#tstat'); el.textContent = txt; el.className = 't-status' + (cls ? ' ' + cls : ''); }

  async function startMic() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setStatus('Mikrofon wymaga bezpiecznego połączenia (https).', 'err');
      return;
    }
    try {
      audioMode('play-and-record');
      const c = ac();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      T.stream = stream;
      T.an = c.createAnalyser();
      T.an.fftSize = 8192;
      T.an.smoothingTimeConstant = 0;
      T.src = c.createMediaStreamSource(stream);
      T.src.connect(T.an);
      T.buf = new Float32Array(T.an.fftSize);
      T.on = true; T.hist = []; T.seen = 0; T.last = 0;
      wake(true);
      setStatus('Zagraj strunę…');
      updateTunerUI();
      T.raf = requestAnimationFrame(tick);
    } catch (e) {
      const denied = e && (e.name === 'NotAllowedError' || e.name === 'SecurityError');
      setStatus(denied ? 'Brak zgody na mikrofon. Włącz ją w ustawieniach przeglądarki/iOS.' : 'Nie udało się uruchomić mikrofonu.', 'err');
    }
  }

  function stopMic() {
    if (!T.on) return;
    T.on = false;
    cancelAnimationFrame(T.raf);
    try { if (T.src) T.src.disconnect(); } catch (e) { /* ok */ }
    if (T.stream) T.stream.getTracks().forEach((t) => t.stop());
    T.stream = null; T.src = null; T.an = null;
    wake(false);
    audioMode('auto');
    showIdle();
    setStatus('Mikrofon wyłączony');
    const n = $('#needle'); if (n) n.setAttribute('transform', 'rotate(0 150 150)');
    T.needle = 0; T.target = 0;
    if ($('#mic')) updateTunerUI();
  }

  function tick(ts) {
    if (!T.on) return;
    T.raf = requestAnimationFrame(tick);
    T.needle += (T.target - T.needle) * 0.22;
    $('#needle').setAttribute('transform', 'rotate(' + T.needle.toFixed(2) + ' 150 150)');
    if (ts - T.last < 45) return;
    T.last = ts;
    if (performance.now() < T.mute) return;
    T.an.getFloatTimeDomainData(T.buf);
    const r = P.yin(T.buf, ctx.sampleRate, { fmin: 20, fmax: 480 });
    if (r) {
      T.hist.push(r.freq);
      if (T.hist.length > 5) T.hist.shift();
      T.seen = ts;
      showFreq(median(T.hist));
    } else if (ts - T.seen > 650) {
      T.hist = [];
      showIdle();
    }
  }

  function showFreq(f) {
    const { m, fl } = strs();
    const midi = P.freqToMidi(f, S.a4);
    let best = null;
    (T.lock != null ? [T.lock] : m.map((_, i) => i)).forEach((i) => {
      [-12, 0, 12].forEach((k) => {
        const d = midi - (m[i] + k), cost = Math.abs(d) + (k ? 0.75 : 0);
        if (!best || cost < best.cost) best = { i, d, cost };
      });
    });
    const far = T.lock == null && best.cost > 3.5;
    let name, oct, cents;
    if (far) {
      const nm = Math.round(midi);
      name = P.noteName(nm, fl); oct = P.noteOct(nm); cents = (midi - nm) * 100;
    } else {
      const tm = m[best.i];
      name = P.noteName(tm, fl); oct = P.noteOct(tm); cents = best.d * 100;
    }
    const ok = !far && Math.abs(cents) <= 5;
    T.target = (clamp(cents, -50, 50) / 50) * 62;
    $('#gn').textContent = name;
    $('#go').textContent = oct;
    $('#gc').textContent = (cents > 0 ? '+' : '') + Math.round(cents) + '¢';
    $('#gh').textContent = f.toFixed(1) + ' Hz';
    $('#gauge').classList.toggle('ok', ok);
    $('#gnote').classList.toggle('ok', ok);
    $('#nline').setAttribute('stroke', ok ? '#5be37d' : '#eef2ff');
    if (far) setStatus('Poza strojem – zagraj jedną ze strun', 'warn');
    else if (ok) setStatus('Czysto! ✓', 'ok');
    else if (cents < 0) setStatus('Za nisko – dokręć ↑', Math.abs(cents) > 15 ? 'warn' : '');
    else setStatus('Za wysoko – poluzuj ↓', Math.abs(cents) > 15 ? 'warn' : '');

    $$('#strings .schip').forEach((c, i) => c.classList.toggle('hit', !far && i === best.i));
    if (ok) {
      T.okFrames++;
      if (T.okFrames >= 11 && !T.tuned[best.i]) {
        T.tuned[best.i] = true;
        sfx('ok');
        updateTunerUI();
      }
    } else T.okFrames = 0;
  }

  function showIdle() {
    if (!$('#gn')) return;
    $('#gn').textContent = '–'; $('#go').textContent = '';
    $('#gc').innerHTML = '&nbsp;'; $('#gh').innerHTML = '&nbsp;';
    $('#gauge').classList.remove('ok'); $('#gnote').classList.remove('ok');
    $('#nline').setAttribute('stroke', '#eef2ff');
    $$('#strings .schip').forEach((c) => c.classList.remove('hit'));
    T.target = 0; T.okFrames = 0;
    if (T.on) setStatus('Zagraj strunę…');
  }

  /* --- wybór stroju --- */
  function chooseTuning(id) {
    S.recent = [id].concat(S.recent.filter((x) => x !== id)).slice(0, 8);
    const custom = S.custom.find((c) => c.id === id);
    if (custom) S.tuner = { id: custom.id, count: custom.midis.length, midis: custom.midis.slice(), flats: !!custom.flats, name: custom.name };
    else {
      const p = D.tunings.find((x) => x.id === id);
      S.tuner = { id: p.id, count: S.tuner.count, midis: null, flats: hasFlat(p), name: p.name };
    }
    resetTuned(); save(); updateTunerUI(); showIdle();
  }

  /* --- szybki wybór i lista strojów --- */
  const shortName = (n) => n.replace(/\s*[\(–].*$/, '').trim() || n;
  function tinfo(id) {
    const c = S.custom.find((x) => x.id === id);
    if (c) return { id, name: c.name, notes: c.midis.map((m) => P.noteName(m, c.flats)).join(' '), info: '', custom: true, cat: 'custom' };
    const t = D.tunings.find((x) => x.id === id);
    if (!t) return null;
    return { id, name: t.name, notes: presetMidis(t, S.tuner.count).map((m) => P.noteName(m, hasFlat(t))).join(' '), info: t.info, custom: false, cat: t.cat };
  }
  function quickIds() {
    const out = [];
    S.fav.concat(S.recent, ['std', 'dropd', 'eb', 'd', 'cs', 'dropc', 'b', 'og']).forEach((id) => { if (out.indexOf(id) < 0 && tinfo(id)) out.push(id); });
    return out.slice(0, 10);
  }
  function renderQuick() {
    const el = $('#quick');
    if (!el) return;
    const sl = el.scrollLeft;
    el.innerHTML = quickIds().map((id) => {
      const t = tinfo(id);
      return '<button class="qchip' + (S.tuner.id === id ? ' sel' : '') + '" data-id="' + id + '"><b>' + (S.fav.indexOf(id) >= 0 ? '★ ' : '') + esc(shortName(t.name)) + '</b><small>' + t.notes + '</small></button>';
    }).join('');
    el.scrollLeft = sl;
    const sel = $('.qchip.sel', el);
    if (sel) {
      const l = sel.offsetLeft - el.offsetLeft, r = l + sel.offsetWidth;
      if (l < el.scrollLeft + 16) el.scrollLeft = Math.max(0, l - 16);
      else if (r > el.scrollLeft + el.clientWidth - 16) el.scrollLeft = r - el.clientWidth + 16;
    }
  }

  function openTunings() {
    const cur = tinfo(S.tuner.id);
    let cat = cur ? cur.cat : 'standard';
    let q = '';
    const tabs = () => [{ id: 'fav', n: '★ Ulubione' }]
      .concat(S.custom.length ? [{ id: 'custom', n: 'Moje' }] : [])
      .concat(D.cats.map((c) => ({ id: c.id, n: c.name.replace(/\s*\(.*\)/, '') })));
    const itemHTML = (t) => {
      const fav = S.fav.indexOf(t.id) >= 0;
      return '<div class="titem' + (S.tuner.id === t.id ? ' sel' : '') + '" data-id="' + t.id + '"><div class="ti-main"><div class="ti-n">' + esc(t.name) + '</div><div class="ti-s">' + t.notes + '</div>' +
        (t.info ? '<div class="ti-i">' + esc(t.info) + '</div>' : '') + '</div>' +
        '<button class="star' + (fav ? ' on' : '') + '" data-fav="' + t.id + '" aria-label="Ulubione">' + (fav ? '★' : '☆') + '</button>' +
        (t.custom ? '<button class="del" data-del="' + t.id + '" aria-label="Usuń">🗑</button>' : '') + '</div>';
    };
    const listIds = () => {
      if (q) {
        return S.custom.map((c) => c.id).concat(D.tunings.map((t) => t.id)).filter((id) => {
          const t = tinfo(id);
          return (t.name + ' ' + t.info + ' ' + t.notes).toLowerCase().indexOf(q) >= 0;
        });
      }
      if (cat === 'fav') return S.fav.filter((id) => tinfo(id));
      if (cat === 'custom') return S.custom.map((c) => c.id);
      return D.tunings.filter((t) => t.cat === cat).map((t) => t.id);
    };
    openSheet('<div class="sticky"><h3>Wybierz strój</h3><input type="search" id="tq" placeholder="Szukaj: drop, Nirvana, open, C#…"><div class="cats" id="tc"></div></div>' +
      '<div id="tl"></div><div class="row"><button class="btn blue full" id="newt">＋ Własny strój</button></div>', (box) => {
      const paintTabs = () => {
        $('#tc', box).innerHTML = tabs().map((t) => '<button class="cchip' + (!q && cat === t.id ? ' on' : '') + '" data-c="' + t.id + '">' + t.n + '</button>').join('');
      };
      const paintList = () => {
        const ids = listIds();
        $('#tl', box).innerHTML = ids.length ? ids.map((id) => itemHTML(tinfo(id))).join('')
          : '<p class="empty">' + (q ? 'Nic nie znaleziono.' : cat === 'fav' ? 'Brak ulubionych. Dotknij ☆ przy stroju, a pojawi się tutaj i na ekranie stroika.' : 'Pusto.') + '</p>';
      };
      paintTabs(); paintList();
      const on = $('.cchip.on', box);
      if (on) on.scrollIntoView({ inline: 'center', block: 'nearest' });
      $('#newt', box).onclick = () => { closeSheet(); openEditor(); };
      $('#tq', box).oninput = (e) => { q = e.target.value.trim().toLowerCase(); paintTabs(); paintList(); };
      $('#tc', box).onclick = (e) => {
        const c = e.target.closest('.cchip');
        if (!c) return;
        cat = c.dataset.c; q = ''; $('#tq', box).value = '';
        paintTabs(); paintList();
      };
      $('#tl', box).onclick = (e) => {
        const fav = e.target.closest('[data-fav]');
        if (fav) {
          const id = fav.dataset.fav;
          S.fav = S.fav.indexOf(id) >= 0 ? S.fav.filter((x) => x !== id) : S.fav.concat(id);
          save(); paintList(); renderQuick();
          return;
        }
        const del = e.target.closest('[data-del]');
        if (del) {
          if (confirm('Usunąć ten strój?')) {
            const id = del.dataset.del;
            S.custom = S.custom.filter((c) => c.id !== id);
            S.fav = S.fav.filter((x) => x !== id);
            S.recent = S.recent.filter((x) => x !== id);
            if (S.tuner.id === id) chooseTuning('std');
            if (cat === 'custom' && !S.custom.length) cat = 'standard';
            save(); paintTabs(); paintList(); renderQuick();
          }
          return;
        }
        const it = e.target.closest('.titem');
        if (it) { chooseTuning(it.dataset.id); closeSheet(); }
      };
    });
  }

  function openEditor() {
    const cur = strs();
    const ed = { m: cur.m.slice(), fl: cur.fl, name: '' };
    openSheet('', (box) => {
      const paint = () => {
        box.innerHTML = '<h3>Dostosuj strój</h3><p>Zmieniaj każdą strunę o półton (▲▼) lub oktawę. Dotknij nuty, żeby ją usłyszeć.</p><div class="ed">' +
          ed.m.map((x, i) =>
            '<div class="edc"><button data-a="o+" data-i="' + i + '"><span class="o">okt</span> ▲</button><button data-a="+" data-i="' + i + '">▲</button>' +
            '<button class="nn" data-a="play" data-i="' + i + '">' + P.noteName(x, ed.fl) + '<small>' + P.noteOct(x) + '</small></button>' +
            '<button data-a="-" data-i="' + i + '">▼</button><button data-a="o-" data-i="' + i + '"><span class="o">okt</span> ▼</button></div>').join('') +
          '</div><div class="row" style="margin-top:4px"><button class="pill" data-a="acc">' + (ed.fl ? 'Zapis: ♭ bemole' : 'Zapis: ♯ krzyżyki') + '</button></div>' +
          '<div class="lab">Nazwa (opcjonalnie)</div><input type="text" id="ename" maxlength="40" placeholder="np. Moja piosenka – Drop C" value="' + esc(ed.name) + '">' +
          '<div class="row"><button class="btn ghost" data-a="use">Użyj</button><button class="btn blue" data-a="save">Zapisz</button></div>';
        $('#ename', box).oninput = (e) => { ed.name = e.target.value; };
        $$('[data-a]', box).forEach((b) => (b.onclick = () => {
          const a = b.dataset.a, i = +b.dataset.i;
          if (a === '+') ed.m[i] = clamp(ed.m[i] + 1, 18, 72);
          else if (a === '-') ed.m[i] = clamp(ed.m[i] - 1, 18, 72);
          else if (a === 'o+') ed.m[i] = clamp(ed.m[i] + 12, 18, 72);
          else if (a === 'o-') ed.m[i] = clamp(ed.m[i] - 12, 18, 72);
          else if (a === 'acc') ed.fl = !ed.fl;
          else if (a === 'play') { try { tone(P.midiToFreq(ed.m[i], S.a4), { dur: 1.2, gain: 0.28, cut: 1100 }); } catch (e) { /* audio */ } return; }
          else if (a === 'use' || a === 'save') {
            const name = ed.name.trim() || 'Własny strój';
            if (a === 'save') {
              const id = 'c' + Date.now();
              S.custom.push({ id, name, midis: ed.m.slice(), flats: ed.fl });
              S.tuner = { id, count: ed.m.length, midis: ed.m.slice(), flats: ed.fl, name };
            } else S.tuner = { id: 'edited', count: ed.m.length, midis: ed.m.slice(), flats: ed.fl, name };
            resetTuned(); save(); updateTunerUI(); showIdle(); closeSheet();
            return;
          }
          paint();
        }));
      };
      paint();
    });
  }

  /* ================= METRONOM ================= */
  const M = { on: false, next: 0, step: 0, bar: 0, timer: 0, q: [], raf: 0, reached: false };
  const tempoName = (b) => (b < 60 ? 'Largo' : b < 76 ? 'Adagio' : b < 108 ? 'Andante' : b < 120 ? 'Moderato' : b < 156 ? 'Allegro' : b < 176 ? 'Vivace' : 'Presto');

  function buildMetro() {
    $('#view-metro').innerHTML =
      '<div class="bpm-box"><div class="bpm" id="bpm">100</div><div class="bpm-l">BPM · <span id="tmp"></span></div></div>' +
      '<div class="bpm-ctl"><button class="rbtn" id="bm" aria-label="Wolniej">−</button><input type="range" id="bsl" min="30" max="300"><button class="rbtn" id="bpl" aria-label="Szybciej">+</button></div>' +
      '<div class="beats" id="beats"></div>' +
      '<div class="lab">Uderzeń w takcie</div><div class="seg wrap" id="bsel"></div>' +
      '<div class="lab">Podział</div><div class="seg" id="ssel"></div>' +
      '<div class="lab">Dźwięk</div><div class="seg" id="zsel"></div>' +
      '<div class="lab">Trening</div><div id="mtrain" class="train"></div>' +
      '<div class="row" style="margin-top:22px"><button class="btn big" id="mplay">▶ Start</button><button class="btn blue big" id="mtap" style="flex:.55">Tap</button></div>';
    let h = '';
    for (let i = 1; i <= 12; i++) h += '<button data-b="' + i + '">' + i + '</button>';
    $('#bsel').innerHTML = h;
    $('#ssel').innerHTML = [[1, 'Bez'], [2, 'Ósemki'], [3, 'Triole'], [4, '16-tki']].map((x) => '<button data-s="' + x[0] + '">' + x[1] + '</button>').join('');
    $('#zsel').innerHTML = [['click', 'Klik'], ['wood', 'Drewno'], ['drum', 'Bęben']].map((x) => '<button data-z="' + x[0] + '">' + x[1] + '</button>').join('');

    hold($('#bm'), () => setBpm(S.metro.bpm - 1));
    hold($('#bpl'), () => setBpm(S.metro.bpm + 1));
    $('#bsl').oninput = (e) => setBpm(+e.target.value);
    $('#bsel').onclick = (e) => { const b = e.target.closest('button'); if (b) { S.metro.beats = +b.dataset.b; M.step = 0; save(); metroUI(); } };
    $('#ssel').onclick = (e) => { const b = e.target.closest('button'); if (b) { S.metro.sub = +b.dataset.s; M.step = 0; save(); metroUI(); } };
    $('#zsel').onclick = (e) => { const b = e.target.closest('button'); if (b) { S.metro.sound = b.dataset.z; save(); metroUI(); } };
    $('#mplay').onclick = () => (M.on ? mStop() : mStart());
    let taps = [];
    $('#mtap').onclick = () => {
      const n = performance.now();
      if (taps.length && n - taps[taps.length - 1] > 2000) taps = [];
      taps.push(n);
      if (taps.length > 6) taps.shift();
      if (taps.length >= 2) setBpm(60000 / ((taps[taps.length - 1] - taps[0]) / (taps.length - 1)));
    };
    $('#mtrain').onclick = (e) => {
      const b = e.target.closest('[data-t]'); if (!b) return;
      const [grp, key, d] = b.dataset.t.split(':'), m = S.metro, o = m[grp];
      if (key === 'on') { o.on = !o.on; M.reached = false; }
      else {
        const lim = { bars: [1, 16], step: [1, 20], target: [40, 300], play: [1, 8], mute: [1, 4] }[key];
        o[key] = clamp(o[key] + +d * (key === 'target' ? 5 : 1), lim[0], lim[1]);
      }
      save(); trainUI();
    };
    metroUI();
  }

  function trainUI() {
    const m = S.metro, r = m.ramp, g = m.gap;
    const st = (grp, key, v, unit) => '<div class="stepper"><button data-t="' + grp + ':' + key + ':-1" aria-label="Mniej">−</button><span>' + v + unit + '</span><button data-t="' + grp + ':' + key + ':1" aria-label="Więcej">+</button></div>';
    $('#mtrain').innerHTML =
      '<div class="set-row"><div>Przyspieszanie<small>Tempo rośnie samo, aż dojdzie do celu. Tak buduje się szybkość.</small></div><button class="sw ' + (r.on ? 'on' : '') + '" data-t="ramp:on:0" aria-label="Przyspieszanie"></button></div>' +
      (r.on ? '<div class="tr-opts"><div>Co ile taktów</div>' + st('ramp', 'bars', r.bars, '') + '<div>O ile BPM</div>' + st('ramp', 'step', '+' + r.step, '') + '<div>Cel</div>' + st('ramp', 'target', r.target, ' BPM') + '</div>' : '') +
      '<div class="set-row"><div>Ciche takty<small>Metronom milknie na kilka taktów. Sprawdzasz, czy sam trzymasz tempo.</small></div><button class="sw ' + (g.on ? 'on' : '') + '" data-t="gap:on:0" aria-label="Ciche takty"></button></div>' +
      (g.on ? '<div class="tr-opts"><div>Taktów z dźwiękiem</div>' + st('gap', 'play', g.play, '') + '<div>Taktów ciszy</div>' + st('gap', 'mute', g.mute, '') + '</div>' : '');
  }

  function hold(btn, fn) {
    let t1 = 0, t2 = 0;
    const stop = () => { clearTimeout(t1); clearInterval(t2); };
    btn.addEventListener('pointerdown', (e) => { e.preventDefault(); fn(); t1 = setTimeout(() => { t2 = setInterval(fn, 70); }, 380); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => btn.addEventListener(ev, stop));
  }

  function setBpm(v) { S.metro.bpm = clamp(Math.round(v), 30, 300); save(); metroUI(); }

  function metroUI() {
    const m = S.metro;
    $('#bpm').textContent = m.bpm;
    $('#tmp').textContent = tempoName(m.bpm);
    $('#bsl').value = m.bpm;
    $$('#bsel button').forEach((b) => b.classList.toggle('on', +b.dataset.b === m.beats));
    $$('#ssel button').forEach((b) => b.classList.toggle('on', +b.dataset.s === m.sub));
    $$('#zsel button').forEach((b) => b.classList.toggle('on', b.dataset.z === m.sound));
    let dots = '';
    for (let i = 0; i < m.beats; i++) dots += '<div class="beat' + (i === 0 ? ' first' : '') + '"></div>';
    $('#beats').innerHTML = dots;
    $('#mplay').textContent = M.on ? '■ Stop' : '▶ Start';
    $('#mplay').classList.toggle('run', M.on);
    if (!$('#mtrain').firstChild) trainUI();
  }

  function clickAt(t, kind) {
    const c = ctx, snd = S.metro.sound;
    const acc = kind === 'accent', sub = kind === 'sub';
    const vol = (acc ? 0.95 : sub ? 0.35 : 0.65) * 0.85;
    const o = c.createOscillator(), g = c.createGain();
    o.connect(g); g.connect(c.destination);
    let dur;
    if (snd === 'click') { o.type = 'sine'; o.frequency.value = acc ? 1800 : sub ? 900 : 1250; dur = 0.05; }
    else if (snd === 'wood') { o.type = 'triangle'; o.frequency.value = acc ? 1100 : sub ? 560 : 820; dur = 0.075; }
    else {
      const f = acc ? 170 : sub ? 110 : 140;
      o.type = 'sine'; dur = 0.13;
      o.frequency.setValueAtTime(f * 2.4, t);
      o.frequency.exponentialRampToValueAtTime(f, t + 0.035);
    }
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.start(t); o.stop(t + dur + 0.02);
  }

  function mSched() {
    const c = ctx, m = S.metro;
    const subs = m.sub, total = m.beats * subs;
    while (M.next < c.currentTime + 0.15) {
      if (M.step >= total) {
        M.step = 0; M.bar++;
        const r = m.ramp;
        if (r.on && M.bar % r.bars === 0) {
          if (m.bpm < r.target) { m.bpm = Math.min(r.target, m.bpm + r.step); save(); M.q.push({ t: M.next, ui: 1 }); }
          else if (!M.reached) { M.reached = true; M.q.push({ t: M.next, goal: 1 }); }
        }
      }
      const beat = Math.floor(M.step / subs), subi = M.step % subs;
      const silent = m.gap.on && (M.bar % (m.gap.play + m.gap.mute)) >= m.gap.play;
      if (!silent) clickAt(M.next, subi === 0 ? (beat === 0 ? 'accent' : 'beat') : 'sub');
      M.q.push({ t: M.next, beat, subi, silent });
      M.next += 60 / m.bpm / subs;
      M.step++;
    }
  }
  function mLoop() {
    if (!M.on) return;
    M.raf = requestAnimationFrame(mLoop);
    const now = ctx.currentTime;
    while (M.q.length && M.q[0].t <= now) {
      const e = M.q.shift();
      if (e.ui) { $('#bpm').textContent = S.metro.bpm; $('#tmp').textContent = tempoName(S.metro.bpm); $('#bsl').value = S.metro.bpm; continue; }
      if (e.goal) { toast('🎯 Tempo docelowe osiągnięte!'); confetti(); continue; }
      $('#beats').classList.toggle('mute', !!e.silent);
      if (e.subi === 0) $$('#beats .beat').forEach((el, i) => el.classList.toggle('on', i === e.beat));
    }
  }
  function mStart() {
    audioMode('playback');
    const c = ac();
    M.on = true; M.step = 0; M.bar = 0; M.reached = false; M.q = []; M.next = c.currentTime + 0.08;
    M.timer = setInterval(mSched, 25);
    mSched();
    mLoop();
    wake(true);
    metroUI();
  }
  function mStop() {
    if (!M.on) return;
    M.on = false;
    clearInterval(M.timer);
    cancelAnimationFrame(M.raf);
    M.q = [];
    wake(false);
    audioMode('auto');
    $$('#beats .beat').forEach((el) => el.classList.remove('on'));
    $('#beats') && $('#beats').classList.remove('mute');
    if ($('#mplay')) metroUI();
  }

  /* ================= START ================= */
  function init() {
    renderLearn();
    buildTuner();
    buildMetro();
    $$('#tabs button').forEach((b) => (b.onclick = () => showView(b.dataset.v)));
    $('#gear').onclick = openSettings;
    $('#view-learn').onclick = (e) => {
      const n = e.target.closest('.node');
      if (n) return openLesson(n.dataset.l);
      if (e.target.closest('#hide-inst')) { S.hideInstall = true; save(); renderLearn(); }
    };
    document.addEventListener('visibilitychange', () => { if (document.hidden) { stopMic(); mStop(); } });
    let tk = 0;
    setInterval(() => {
      if (document.hidden) return;
      if (!(M.on || !$('#lesson').hidden || window.Basik.activeFns.some((f) => f()))) return;
      const td = today();
      S.log[td] = (S.log[td] || 0) + 1;
      if (S.log[td] === 60) markDay();
      if (S.goal && S.log[td] === S.goal * 60 && S.goalDay !== td) { S.goalDay = td; toast('🎉 Cel dzienny zaliczony!'); confetti(); }
      if (++tk % 5 === 0) save();
    }, 1000);
    showView('learn');
    if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) {
      navigator.serviceWorker.register('sw.js').catch(() => { /* offline-first opcjonalnie */ });
    }
  }
  window.Basik = {
    S, save, $, $$, esc, clamp, rnd, pick, shuffle, ac, tone, sfx, audioMode, wake, confetti, toast, renderHeader, showView,
    fbHTML, fbShowHTML, openLesson, activeFns: [],
    nextLesson: () => { const x = allLessons().find((y) => !S.done[y.l.id]); return x ? { id: x.l.id, title: x.l.title } : null; },
  };
  init();
})();
