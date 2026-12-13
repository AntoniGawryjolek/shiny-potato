/* Basik – dodatki 2: trening interwałów, repertuar, słownik */
(function () {
  const B = window.Basik, S = B.S, $ = B.$, $$ = B.$$, esc = B.esc, clamp = B.clamp, rnd = B.rnd, shuffle = B.shuffle;
  const P = window.Pitch, X = window.Extras, D = window.Data, SH = P.SHARP;
  const V = () => document.getElementById('view-practice');
  const back = () => window.Practice.show();
  S.songs = Array.isArray(S.songs) ? S.songs : [];
  S.earBest = S.earBest || 0;

  /* ================= INTERWAŁY ================= */
  const IV = { 1: 'Sekunda mała', 2: 'Sekunda wielka', 3: 'Tercja mała', 4: 'Tercja wielka', 5: 'Kwarta', 6: 'Tryton', 7: 'Kwinta', 8: 'Seksta mała', 9: 'Seksta wielka', 10: 'Septyma mała', 11: 'Septyma wielka', 12: 'Oktawa' };
  const LV = { easy: { n: 'Łatwy', set: [3, 4, 5, 7, 12] }, mid: { n: 'Średni', set: [2, 3, 4, 5, 7, 9, 10, 12] }, hard: { n: 'Wszystkie', set: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] } };
  const EAR = { q: 0, ok: 0, cur: null, lv: 'easy', locked: false };
  const EAR_N = 10;

  function earSetup() {
    V().innerHTML =
      '<button class="back" id="bk">← Wróć</button><h2 class="ph">👂 Ucho: interwały</h2>' +
      '<p class="pdesc">Usłyszysz dwie nuty jedna po drugiej. Odgadnij odstęp między nimi. Rozpoznawanie interwałów na słuch to podstawa grania linii basu ze słuchu.</p>' +
      '<div class="lab">Poziom</div><div class="seg" id="el">' + Object.keys(LV).map((k) => '<button data-k="' + k + '" class="' + (EAR.lv === k ? 'on' : '') + '">' + LV[k].n + '</button>').join('') + '</div>' +
      '<div class="callout ctip" style="margin-top:14px">💡 Dźwięki są grane oktawę wyżej niż na basie, żeby było je słychać na głośniku telefonu. Skojarzenia pomagają: kwinta brzmi jak początek „Gwiezdnych wojen”, tercja wielka jak „Oda do radości”, oktawa jak „Somewhere over the rainbow”.</div>' +
      '<div class="row"><button class="btn big" id="ego">👂 Zaczynamy (' + EAR_N + ' pytań)</button></div>' +
      (S.earBest ? '<p class="g-note2">Rekord: ' + S.earBest + '/' + EAR_N + '</p>' : '');
    $('#bk').onclick = back;
    $('#el').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; EAR.lv = b.dataset.k; $$('#el button').forEach((x) => x.classList.toggle('on', x.dataset.k === EAR.lv)); };
    $('#ego').onclick = () => { EAR.q = 0; EAR.ok = 0; earNext(); };
  }
  function earPlay() {
    B.audioMode && B.audioMode('playback');
    const c = EAR.cur;
    [c.m, c.m + c.i].forEach((m, n) => B.tone(P.midiToFreq(m + 12), { when: n * 0.7, dur: 0.9, type: 'triangle', cut: 2400 }));
  }
  function earNext() {
    if (EAR.q >= EAR_N) return earEnd();
    const set = LV[EAR.lv].set, i = set[rnd(0, set.length - 1)];
    EAR.cur = { i, m: 36 + rnd(0, 12) }; EAR.locked = false;
    const opts = shuffle([i].concat(shuffle(set.filter((x) => x !== i)).slice(0, 3)));
    V().innerHTML =
      '<button class="back" id="bk">← Przerwij</button><div class="bar" style="margin:6px 0 16px"><i style="width:' + Math.round((EAR.q / EAR_N) * 100) + '%"></i></div>' +
      '<h2 class="ph">Jaki to interwał?</h2><div class="row"><button class="btn blue big" id="ep">🔊 Posłuchaj jeszcze raz</button></div>' +
      '<div class="earopts" id="eo">' + opts.map((o) => '<button class="pc" data-i="' + o + '"><div><b>' + IV[o] + '</b></div></button>').join('') + '</div>' +
      '<div class="fmsg" id="em" style="margin-top:10px;min-height:24px"></div><div class="row"><button class="btn" id="en" hidden>Dalej</button></div>';
    $('#bk').onclick = () => earSetup();
    $('#ep').onclick = earPlay;
    $('#eo').onclick = (e) => {
      const b = e.target.closest('[data-i]'); if (!b || EAR.locked) return;
      EAR.locked = true; EAR.q++;
      const ok = +b.dataset.i === i;
      if (ok) EAR.ok++;
      b.style.borderColor = ok ? 'var(--green)' : 'var(--red)';
      const right = $('[data-i="' + i + '"]'); right.style.borderColor = 'var(--green)';
      $('#em').textContent = ok ? 'Dobrze! ' + IV[i] + ' = ' + i + ' półtonów.' : 'To była: ' + IV[i] + ' (' + i + ' półtonów).';
      $('#em').style.color = ok ? 'var(--green)' : 'var(--orange)';
      $('#en').hidden = false; $('#en').onclick = earNext;
    };
    setTimeout(earPlay, 250);
  }
  function earEnd() {
    const xp = EAR.ok * 2, rec = EAR.ok > S.earBest;
    if (rec) S.earBest = EAR.ok;
    S.xp += xp; B.save(); B.renderHeader();
    if (EAR.ok >= 8) B.confetti();
    V().innerHTML =
      '<h2 class="ph">👂 Wynik</h2><div class="res-grid"><div><b>+' + xp + '</b><span>XP</span></div><div><b>' + EAR.ok + '/' + EAR_N + '</b><span>Trafione</span></div><div><b>' + Math.round((EAR.ok / EAR_N) * 100) + '%</b><span>Celność</span></div></div>' +
      (rec && EAR.ok ? '<p class="g-note2" style="color:var(--gold)">🏆 Nowy rekord!</p>' : '') +
      '<div class="row"><button class="btn ghost" id="eb">Wróć</button><button class="btn" id="ea">Jeszcze raz</button></div>';
    $('#eb').onclick = back; $('#ea').onclick = earSetup;
  }

  /* ================= REPERTUAR ================= */
  const ST = [['🎯', 'Chcę zagrać'], ['📖', 'Uczę się'], ['✅', 'Umiem']];
  function songs() {
    const list = S.songs.map((s, n) =>
      '<div class="song"><button class="sst" data-st="' + n + '" aria-label="Zmień status">' + ST[s.st][0] + '</button><div class="sinfo"><b>' + esc(s.t) + '</b><small>' + esc(s.a || 'bez wykonawcy') + ' · ' + ST[s.st][1] + (s.bpm ? ' · cel ' + s.bpm + ' BPM' : '') + '</small></div><button class="sdel" data-del="' + n + '" aria-label="Usuń">✕</button></div>').join('');
    const cnt = [0, 1, 2].map((k) => S.songs.filter((s) => s.st === k).length);
    V().innerHTML =
      '<button class="back" id="bk">← Wróć</button><h2 class="ph">🎼 Repertuar</h2>' +
      '<p class="pdesc">Lista piosenek, które chcesz umieć. Stuknij ikonę przy utworze, żeby zmienić status.</p>' +
      '<div class="res-grid"><div><b>' + cnt[0] + '</b><span>Chcę</span></div><div><b>' + cnt[1] + '</b><span>Uczę się</span></div><div><b>' + cnt[2] + '</b><span>Umiem</span></div></div>' +
      '<div class="songform"><input id="st" placeholder="Tytuł utworu" maxlength="60"><input id="sa" placeholder="Wykonawca (opcjonalnie)" maxlength="50"><input id="sb" type="number" inputmode="numeric" placeholder="Docelowe BPM (opcjonalnie)" min="30" max="300"><button class="btn full" id="sadd">Dodaj do listy</button></div>' +
      '<div id="sl">' + (list || '<p class="g-note2">Lista jest pusta. Dodaj pierwszy utwór!</p>') + '</div>';
    $('#bk').onclick = back;
    $('#sadd').onclick = () => {
      const t = $('#st').value.trim(); if (!t) { $('#st').focus(); return; }
      const bpm = clamp(parseInt($('#sb').value, 10) || 0, 0, 300);
      S.songs.unshift({ t, a: $('#sa').value.trim(), st: 0, bpm: bpm || 0 });
      B.save(); songs();
    };
    $('#sl').onclick = (e) => {
      const s = e.target.closest('[data-st]'), d = e.target.closest('[data-del]');
      if (s) { const it = S.songs[+s.dataset.st]; it.st = (it.st + 1) % 3; if (it.st === 2) { B.toast('🎉 Kolejny utwór opanowany!'); B.confetti(); } B.save(); songs(); }
      else if (d && confirm('Usunąć ten utwór z listy?')) { S.songs.splice(+d.dataset.del, 1); B.save(); songs(); }
    };
  }

  /* ================= SŁOWNIK ================= */
  const GL = [
    ['Palm mute', 'Zagłuszanie strun brzegiem dłoni przy mostku. Daje krótki, twardy dźwięk, typowy dla metalu i punka.'],
    ['Ghost note', 'Nuta „duch”: lekko zagłuszona, prawie bez wysokości dźwięku. Dodaje groove’u, zwłaszcza w funku.'],
    ['Groove', 'Poczucie rytmu, które sprawia, że chce się ruszać. Bas i perkusja budują je razem.'],
    ['Tabulatura (tab)', 'Zapis, w którym linie to struny, a cyfry to numery progów do zagrania.'],
    ['Próg (fret)', 'Metalowy pasek na gryfie. Numer progu mówi, o ile półtonów podnosisz dźwięk.'],
    ['Pusta struna', 'Struna zagrana bez przyciskania, czyli próg 0.'],
    ['Półton', 'Najmniejszy odstęp na gryfie: jeden próg.'],
    ['Cały ton', 'Dwa półtony, czyli dwa progi.'],
    ['Oktawa', 'Ta sama nuta wyżej lub niżej. Na basie: dwie struny wyżej i dwa progi dalej.'],
    ['Prym', 'Pierwszy dźwięk akordu lub skali, czyli jego nazwa (w C-dur to C).'],
    ['Kwinta', 'Piąty stopień skali. Razem z prymą daje mocny, pusty „power chord”.'],
    ['Tercja', 'Trzeci stopień. Mała daje brzmienie molowe (smutne), wielka durowe (wesołe).'],
    ['Tonacja', 'Zestaw dźwięków, w którym utwór „mieszka”. Określa, które nuty pasują.'],
    ['Skala', 'Uporządkowany zestaw dźwięków, np. pentatonika. Z niej budujesz linie basu.'],
    ['Pentatonika', 'Skala z pięciu dźwięków. Najbezpieczniejszy wybór do rocka i bluesa.'],
    ['Walking bass', 'Linia basu „chodząca” po dźwiękach akordu i między nimi, ćwierćnutami. Jazz i blues.'],
    ['Riff', 'Krótki, powtarzalny motyw, na którym opiera się utwór.'],
    ['Takt', 'Odcinek utworu o stałej liczbie uderzeń, np. cztery ćwierćnuty w 4/4.'],
    ['BPM', 'Uderzenia na minutę, czyli tempo utworu.'],
    ['Ósemka / szesnastka', 'Nuty dwa albo cztery razy krótsze od ćwierćnuty. Na jedno uderzenie wchodzą dwie ósemki lub cztery szesnastki.'],
    ['Triola', 'Trzy równe nuty zamiast dwóch na jedno uderzenie. Daje „galopujący” rytm.'],
    ['Synkopa', 'Akcent w nietypowym miejscu, np. między uderzeniami. Robi ruch i napięcie.'],
    ['Slap', 'Technika: uderzanie kciukiem (thumb) i szarpanie (pop) strun. Funk.'],
    ['Palce vs kostka', 'Dwa sposoby grania: palcami (ciepły dźwięk) albo kostką (ostry atak, rock i metal).'],
    ['Alternate picking / naprzemienne palce', 'Granie na przemian dwoma palcami (lub góra-dół kostką) dla równego i szybkiego rytmu.'],
    ['Stopień skali', 'Pozycja dźwięku w skali, liczona od prymy: 1, 2, 3 itd.'],
    ['Drop D', 'Strój, w którym najniższą strunę obniżasz o cały ton do D. Ułatwia mocne riffy na jednym palcu.'],
    ['Tryton', 'Interwał sześciu półtonów, „diabelski”, bardzo napięty. Popularny w metalu.'],
    ['Przetwornik', 'Magnes z cewką pod strunami, który zamienia drgania strun w sygnał elektryczny.'],
  ];
  function gloss(q) {
    q = (q || '').trim().toLowerCase();
    const items = GL.filter((x) => !q || x[0].toLowerCase().indexOf(q) >= 0 || x[1].toLowerCase().indexOf(q) >= 0);
    const box = $('#gl');
    box.innerHTML = items.length ? items.map((x) => '<div class="gl"><b>' + esc(x[0]) + '</b><p>' + esc(x[1]) + '</p></div>').join('') : '<p class="g-note2">Brak wyników.</p>';
  }
  function glossary() {
    V().innerHTML = '<button class="back" id="bk">← Wróć</button><h2 class="ph">📚 Słownik basisty</h2><input id="gq" class="gq" placeholder="Szukaj pojęcia…" autocomplete="off"><div id="gl"></div>';
    $('#bk').onclick = back; $('#gq').oninput = (e) => gloss(e.target.value); gloss('');
  }


  /* ================= AKORDY NA GRYFIE ================= */
  const CHD = {
    p5: { n: 'Power (5)', i: [0, 7], d: 'Prym + kwinta. Brzmi mocno i nie jest ani durowy, ani molowy. Podstawa rocka i metalu.' },
    maj: { n: 'Dur', i: [0, 4, 7], d: 'Prym, tercja wielka, kwinta. Wesoły, jasny.' },
    min: { n: 'Moll', i: [0, 3, 7], d: 'Prym, tercja mała, kwinta. Smutny, poważny.' },
    d7: { n: 'Septymowy (7)', i: [0, 4, 7, 10], d: 'Dur + septyma mała. Blues, funk, rock’n’roll.' },
    m7: { n: 'Moll 7', i: [0, 3, 7, 10], d: 'Moll + septyma mała. Miękki, funkowy, jazzowy.' },
    dim: { n: 'Zmniejszony', i: [0, 3, 6], d: 'Dwie tercje małe. Napięty, wymaga rozwiązania.' },
    sus4: { n: 'Sus4', i: [0, 5, 7], d: 'Kwarta zamiast tercji. Zawieszony, „otwarty”.' },
  };
  const DEGN = ['1', '♭2', '2', '♭3', '3', '4', '♭5', '5', '♭6', '6', '♭7', '7'];
  const CX = { key: 9, ch: 'min' };
  function chordScreen() {
    const c = CHD[CX.ch], pcs = c.i.map((i) => (CX.key + i) % 12), pts = [];
    for (let s = 0; s < 4; s++) for (let f = 0; f <= 12; f++) {
      const pc = (D.STD[s] + f) % 12, k = pcs.indexOf(pc);
      if (k >= 0) pts.push({ s, f, c: k === 0 ? 'root' : (k === 1 && c.i[1] % 7 !== 0 ? 'alt' : ''), t: DEGN[c.i[k]] });
    }
    V().innerHTML =
      '<button class="back" id="bk">← Wróć</button><h2 class="ph">🎹 Akordy na gryfie</h2>' +
      '<p class="pdesc">Basista gra dźwięki akordu pojedynczo (arpeggio). Zobacz, gdzie leżą prym, tercja, kwinta i septyma.</p>' +
      '<div class="lab">Dźwięk podstawowy</div><div class="seg wrap" id="ckey">' + SH.map((n, i) => '<button data-k="' + i + '" class="' + (CX.key === i ? 'on' : '') + '">' + n + '</button>').join('') + '</div>' +
      '<div class="lab">Rodzaj akordu</div><div class="seg wrap" id="cch">' + Object.keys(CHD).map((k) => '<button data-k="' + k + '" class="' + (CX.ch === k ? 'on' : '') + '">' + CHD[k].n + '</button>').join('') + '</div>' +
      '<div class="callout ctip" style="margin-top:14px"><b>' + SH[CX.key] + ' ' + esc(c.n) + ':</b> ' + pcs.map((p, k) => SH[p] + ' <small>(' + DEGN[c.i[k]] + ')</small>').join(' – ') + '<br>' + esc(c.d) + '</div>' +
      '<div class="row" style="margin:8px 0"><button class="pill" id="cplay">🔊 Odsłuchaj arpeggio</button></div>' +
      '<p class="g-note2" style="margin:0 0 8px">Pomarańczowa = prym. Liczby to stopnie akordu.</p>' + B.fbShowHTML(12, pts);
    $('#bk').onclick = back;
    $('#ckey').onclick = (e) => { const b = e.target.closest('button'); if (b) { CX.key = +b.dataset.k; chordScreen(); } };
    $('#cch').onclick = (e) => { const b = e.target.closest('button'); if (b) { CX.ch = b.dataset.k; chordScreen(); } };
    $('#cplay').onclick = () => {
      B.audioMode && B.audioMode('playback');
      const r = 40 + ((CX.key - 4 + 12) % 12), seq = c.i.concat([12]).map((i) => r + i);
      seq.concat(seq.slice(0, -1).reverse()).forEach((mm, n) => B.tone(P.midiToFreq(mm), { when: n * 0.35, dur: 0.5, type: 'triangle', cut: 2200 }));
    };
  }

  /* ================= ROZGRZEWKA ================= */
  const WU = [
    { n: 'Pusta struna', s: 45, bpm: 70, t: 'Zagraj ósemki na pustej strunie A. Prawa ręka: naprzemiennie palec wskazujący i środkowy. Ma brzmieć równo i spokojnie.' },
    { n: 'Pająk 1-2-3-4', s: 75, bpm: 60, t: 'Struna E: progi 1-2-3-4, jeden palec na próg, potem wróć. Potem przejdź na strunę A. Palce blisko progów, bez napinania ręki.' },
    { n: 'Przejścia strun', s: 60, bpm: 70, t: 'Graj po dwie nuty na każdej strunie: E – A – D – G i z powrotem, próg 5. Ćwiczy czysty przeskok między strunami.' },
    { n: 'Oktawy', s: 60, bpm: 80, t: 'Zagraj nutę na strunie E (próg 3), potem jej oktawę dwie struny wyżej i dwa progi dalej. Pierwsza nuta w dół, druga w górę.' },
    { n: 'Pentatonika', s: 60, bpm: 80, t: 'Pentatonika molowa od A (próg 5 na strunie E) w górę i w dół ósemkami. Skup się na równym rytmie, nie na szybkości.' },
  ];
  const WS = { i: 0, left: 0, timer: 0, clk: 0, next: 0, on: false };
  const WU_TOTAL = WU.reduce((a, x) => a + x.s, 0);

  function warmSetup() {
    warmStop();
    V().innerHTML =
      '<button class="back" id="bk">← Wróć</button><h2 class="ph">🔥 Rozgrzewka</h2>' +
      '<p class="pdesc">Prowadzona rozgrzewka na ok. ' + Math.round(WU_TOTAL / 60) + ' minut: 5 krótkich ćwiczeń, z metronomem w tle. Zmieniają się same.</p>' +
      WU.map((x, i) => '<div class="song"><div class="sst" style="display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:900">' + (i + 1) + '</div><div class="sinfo"><b>' + x.n + '</b><small>' + x.s + ' s · ' + x.bpm + ' BPM</small></div></div>').join('') +
      '<div class="row"><button class="btn big" id="wgo">▶ Zaczynamy</button></div>';
    $('#bk').onclick = back; $('#wgo').onclick = () => warmRun(0);
  }
  function wClick(t, acc) {
    const c = B.ac(), o = c.createOscillator(), g = c.createGain();
    o.type = 'sine'; o.frequency.value = acc ? 1800 : 1250;
    g.gain.setValueAtTime(acc ? 0.5 : 0.35, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 0.07);
  }
  function warmRun(i) {
    const ex = WU[i]; WS.i = i; WS.left = ex.s; WS.on = true;
    B.audioMode && B.audioMode('playback');
    const c = B.ac(); if (c.state === 'suspended') c.resume();
    WS.next = c.currentTime + 0.15; WS.beat = 0;
    V().innerHTML =
      '<button class="back" id="bk">← Przerwij</button><div class="bar" style="margin:6px 0 14px"><i style="width:' + Math.round((i / WU.length) * 100) + '%"></i></div>' +
      '<div class="lab">Ćwiczenie ' + (i + 1) + ' z ' + WU.length + '</div><h2 class="ph">' + ex.n + '</h2>' +
      '<div class="wtime" id="wt">' + ex.s + '</div><div class="jbpm"><b>' + ex.bpm + '</b> BPM</div>' +
      '<div class="callout ctip">' + esc(ex.t) + '</div>' +
      '<div class="row"><button class="btn ghost" id="wsk">Pomiń</button></div>';
    $('#bk').onclick = warmSetup;
    $('#wsk').onclick = () => warmNext();
    clearInterval(WS.timer); clearInterval(WS.clk);
    WS.clk = setInterval(() => {
      const cc = B.ac(), step = 60 / WU[WS.i].bpm / 2;
      while (WS.next < cc.currentTime + 0.15) { wClick(WS.next, WS.beat % 8 === 0); WS.beat++; WS.next += step; }
    }, 25);
    WS.timer = setInterval(() => { WS.left--; const el = $('#wt'); if (el) el.textContent = Math.max(0, WS.left); if (WS.left <= 0) warmNext(); }, 1000);
  }
  function warmNext() { if (WS.i + 1 < WU.length) warmRun(WS.i + 1); else warmEnd(); }
  function warmStop() { WS.on = false; clearInterval(WS.timer); clearInterval(WS.clk); }
  function warmEnd() {
    warmStop(); S.xp += 10; B.save(); B.renderHeader(); B.confetti();
    V().innerHTML = '<h2 class="ph">🔥 Rozgrzewka zaliczona!</h2><div class="res-grid"><div><b>+10</b><span>XP</span></div><div><b>' + Math.round(WU_TOTAL / 60) + '</b><span>Minut</span></div><div><b>' + WU.length + '</b><span>Ćwiczeń</span></div></div><p class="pdesc">Ręce są gotowe. Teraz zrób lekcję, graj do podkładu albo ćwicz swój utwór.</p><div class="row"><button class="btn ghost" id="wb">Wróć</button><button class="btn" id="wa">Jeszcze raz</button></div>';
    $('#wb').onclick = back; $('#wa').onclick = warmSetup;
  }
  B.activeFns.push(() => WS.on);
  const prevStop = X.stop;
  X.stop = () => { prevStop && prevStop(); warmStop(); };

  /* ================= ODZNAKI (dodatkowe) ================= */
  X._t.BADGES.push(
    { id: 'ear8', i: '👂', n: 'Dobre ucho', d: 'Interwały: 8/10 poprawnych', ok: () => S.earBest >= 8 },
    { id: 'song1', i: '🎼', n: 'Repertuar', d: 'Dodaj utwór do listy', ok: () => S.songs.length >= 1 },
    { id: 'song3', i: '🎸', n: 'Kapela w jednym', d: 'Opanuj 3 utwory', ok: () => S.songs.filter((s) => s.st === 2).length >= 3 },
  );
  Object.assign(X, { ear: earSetup, songs, gloss: glossary, chords: chordScreen, warm: warmSetup });
})();
