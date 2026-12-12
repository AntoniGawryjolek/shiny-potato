/* Basik – wykłady do lekcji.
   Strona: { h, p (html), fb, tab, snd, pr, act }
   fb  = { max, pts:[{s,f,c,t}], tun }   c: '' | 'root' | 'alt'
   snd = ['E1','A1']  (przyciski z dźwiękiem)
   pr  = { bpm, beats, sub, txt }         (ćwiczenie z metronomem)
   act = { t, v }                         (przycisk przejścia do zakładki) */
(function () {
  const D = window.Data, P = window.Pitch;
  const nm = (s, f, tun) => P.SHARP[((tun || D.STD)[s] + f) % 12];
  const pt = (s, f, c, t) => ({ s, f, c: c || '', t });
  const row = (s, a, b, o) => {
    o = o || {};
    const out = [];
    for (let f = a; f <= b; f++) {
      const n = nm(s, f, o.tun);
      let c = '';
      if (o.root != null && ((o.tun || D.STD)[s] + f) % 12 === o.root) c = 'root';
      else if (n.indexOf('♯') >= 0) c = 'alt';
      out.push({ s, f, c, t: n });
    }
    return out;
  };
  /* tabulatura z sekwencji [struna, próg] (null = pauza) */
  const T = (seq, o) => {
    o = o || {};
    const lab = o.lab || ['E', 'A', 'D', 'G'], w = o.w || 3;
    const cell = (f) => {
      const s = String(f);
      if (w === 2) return s.length === 1 ? s + '-' : s;
      return s.length === 1 ? '-' + s + '-' : '-' + s;
    };
    const lines = [];
    for (let s = 3; s >= 0; s--) {
      let l = lab[s] + '|-';
      seq.forEach((n) => { l += n && n[0] === s ? cell(n[1]) : '-'.repeat(w); });
      lines.push(l + '-|');
    }
    return lines.join('\n');
  };
  const rep = (a, n) => { let o = []; for (let i = 0; i < n; i++) o = o.concat(a); return o; };
  const A = D.PC.A, C_ = D.PC.C, E_ = D.PC.E;
  const DROP_D = [26, 33, 38, 43], DD_LAB = ['D', 'A', 'D', 'G'];

  const tip = (s) => '<div class="callout ctip">💡 ' + s + '</div>';
  const doit = (s) => '<div class="callout do">🎯 <b>Zrób to:</b> ' + s + '</div>';
  const warn = (s) => '<div class="callout warn">⚠️ ' + s + '</div>';

  window.Lectures = {
    /* ================= ROZDZIAŁ 1 ================= */
    l1: [
      { h: 'Z czego składa się bas', p: `<p>Zanim zagrasz pierwszy dźwięk, poznaj instrument. Weź bas do ręki i znajdź każdą część:</p>
<ul><li><b>Korpus</b> – drewniane „ciało”, w którym siedzi elektronika.</li>
<li><b>Gryf</b> – długa deska, wzdłuż której przyciskasz struny.</li>
<li><b>Progi</b> – metalowe paski w gryfie. Każdy próg to jeden półton.</li>
<li><b>Główka i klucze</b> – na końcu gryfu. Kluczami naciągasz struny i stroisz bas.</li>
<li><b>Siodełko</b> – mała listewka między gryfem a główką. Tu zaczynają się struny.</li>
<li><b>Przetworniki</b> – magnesy pod strunami. Zamieniają drganie strun na sygnał elektryczny.</li>
<li><b>Mostek</b> – tu struny są zaczepione przy korpusie.</li>
<li><b>Gałki</b> – głośność (volume), barwa (tone), czasem balans przetworników.</li>
<li><b>Gniazdo jack</b> – tu wpinasz kabel do wzmacniacza.</li></ul>` },
      { h: 'Jak trzymać bas', p: `<p>Dobra pozycja chroni nadgarstki i pozwala grać dłużej bez bólu.</p>
<ul><li><b>Pasek:</b> ustaw tak, żeby bas wisiał w tej samej pozycji, gdy stoisz i gdy siedzisz.</li>
<li><b>Gryf</b> lekko skierowany w górę, nie poziomo i nie w dół.</li>
<li><b>Lewa ręka:</b> kciuk z tyłu gryfu mniej więcej na środku, nadgarstek prosto, bez zawijania.</li>
<li><b>Prawa ręka:</b> przedramię opiera się na korpusie, palce lekko zgięte nad strunami.</li>
<li><b>Plecy</b> proste, ramiona luźne. Jeśli coś boli, przerwij.</li></ul>` + tip('Ćwicz przed lustrem albo nagraj się telefonem. Zobaczysz napięcia, których nie czujesz.') },
      { h: 'Wzmacniacz i pierwszy dźwięk', p: `<p>Zanim zagrasz, ustaw sprzęt:</p>
<ul><li>Głośność wzmacniacza na <b>zero</b>, potem włącz i podkręcaj powoli.</li>
<li>Gałki barwy (bas, środek, góra) zacznij od <b>środka</b>.</li>
<li>Bas połącz kablem jack. Gałka volume w basie na maksimum.</li>
<li>Nie masz wzmacniacza? Gra się też na słuchawkach przez przedwzmacniacz albo interfejs audio.</li></ul>
<p>Najważniejsze: <b>zawsze zacznij od stroika.</b> Rozstrojony bas brzmi źle, nawet jeśli grasz dobrze.</p>` + doit('Włącz stroik w apce i nastrój cztery struny do E A D G.'),
        act: { t: '🎯 Otwórz stroik', v: 'tuner' } },
    ],

    l2: [
      { h: 'Cztery struny: E A D G', p: `<p>Od <b>najgrubszej</b> (najniższy dźwięk) do <b>najcieńszej</b> (najwyższy) struny brzmią:</p>
<p><b>E – A – D – G</b></p>
<p>Zapamiętaj zdanie: <b>E</b>ddie <b>A</b>te <b>D</b>ynamite, <b>G</b>ood-bye.</p>
<p>Strunę nazywa się też numerem: <b>1</b> = G (najcieńsza), <b>4</b> = E (najgrubsza). Gdy ktoś mówi „czwarta struna”, chodzi o E.</p>
<p>Granie struny <b>bez przyciskania</b> to <b>struna pusta</b>. Posłuchaj:</p>`,
        fb: { max: 5, pts: [pt(0, 0, 'root', 'E'), pt(1, 0, 'root', 'A'), pt(2, 0, 'root', 'D'), pt(3, 0, 'root', 'G')] }, snd: ['E1', 'A1', 'D2', 'G2'] },
      { h: 'Struny są co kwartę', p: `<p>Każda struna jest o <b>5 półtonów</b> (kwartę) wyżej od poprzedniej. Skutek: nuta na <b>5. progu</b> jednej struny to to samo, co <b>pusta struna obok</b>.</p>
<p>Na rysunku: A na 5. progu struny E brzmi tak samo jak pusta A. To sposób na strojenie „po sobie”.</p>` + tip('Zagraj naprzemiennie E na 5. progu i pustą A. Jeśli brzmią identycznie, struny są w stroju względem siebie.'),
        fb: { max: 5, pts: [pt(0, 5, 'alt', 'A'), pt(1, 0, 'root', 'A'), pt(1, 5, 'alt', 'D'), pt(2, 0, 'root', 'D')] }, snd: ['A1'] },
      { h: 'Pierwsze granie', p: `<p>Zagraj każdą pustą strunę po kolei, od najgrubszej do najcieńszej, a potem z powrotem.</p>
<ul><li>Jedna nuta na jedno uderzenie metronomu.</li>
<li>Palce prawej ręki: wskazujący i środkowy <b>na przemian</b>.</li>
<li>Słuchaj, czy dźwięk jest równy i głośny tak samo.</li></ul>`,
        tab: T([[0, 0], [1, 0], [2, 0], [3, 0], [2, 0], [1, 0], [0, 0]]),
        pr: { bpm: 50, beats: 4, sub: 1, txt: 'Zagraj tab w pętli przez 2 minuty. Jedna nuta na klik, bez pośpiechu.' } },
    ],

    l3: [
      { h: 'Prawa ręka: palce', p: `<p>Najpopularniejszy sposób gry to <b>fingerstyle</b>: dwa palce, wskazujący i środkowy, szarpią struny <b>na przemian</b> (raz-dwa-raz-dwa).</p>
<ul><li>Szarp palcem lekko <b>w dół</b>, w stronę niższej struny, a nie w górę od gryfu.</li>
<li>Po zagraniu palec <b>odpoczywa na następnej, niższej strunie</b> (to tzw. rest stroke).</li>
<li>Kciuk oparty na <b>przetworniku</b> przy graniu strun E i A. Na cieńszych strunach opieraj go na grubszej.</li>
<li>Palce lekko zgięte, nadgarstek luźno. Nie spinaj ramienia.</li></ul>` + tip('Nigdy nie graj tylko jednym palcem. Naprzemienność od początku zaprocentuje przy szybkich liniach.') },
      { h: 'Lewa ręka: jeden palec, jeden próg', p: `<p>W podstawowej pozycji każdy palec ma swój próg:</p>
<p><b>wskazujący = 1, środkowy = 2, serdeczny = 3, mały = 4</b></p>
<ul><li>Naciskaj <b>tuż przy progu</b>, po stronie główki. Nie na samym metalu i nie w środku pola.</li>
<li>Używaj <b>opuszków</b>, palce zaokrąglone jak przy chwytaniu piłki.</li>
<li>Kciuk z tyłu gryfu, naprzeciw palca środkowego. Nie ściskaj gryfu z całej siły.</li>
<li>Ucisk ma być tylko tak mocny, żeby dźwięk był czysty.</li></ul>`,
        fb: { max: 5, pts: [pt(0, 1, '', '1'), pt(0, 2, '', '2'), pt(0, 3, '', '3'), pt(0, 4, '', '4')] } },
      { h: 'Wyciszanie i ćwiczenie 1-2-3-4', p: `<p>Bas to instrument niskich dźwięków i każdy niechciany szum jest słyszalny. Dlatego <b>wyciszasz struny, których nie grasz</b>:</p>
<ul><li>Prawa ręka: kciuk i nieużywane palce dotykają wyższych strun.</li>
<li>Lewa ręka: palec leciutko dotyka niższej struny, gdy grasz wyższą.</li></ul>
<p>Klasyczna rozgrzewka: struna E, progi 1-2-3-4 i z powrotem. Palec zostaje przy progu, gdy go nie używasz.</p>`,
        tab: T([[0, 1], [0, 2], [0, 3], [0, 4], [0, 4], [0, 3], [0, 2], [0, 1]]),
        pr: { bpm: 60, beats: 4, sub: 1, txt: 'Powtarzaj przez 2 minuty. Zwracaj uwagę, żeby każdy dźwięk brzmiał tak samo głośno.' } },
    ],

    l21: [
      { h: 'Po co rozgrzewka', p: `<p>Gra na basie obciąża ścięgna i stawy dłoni. Rozgrzewka trwa <b>2–3 minuty</b>, a zmniejsza ryzyko bólu i poprawia precyzję od pierwszej nuty.</p>
<ul><li>Zacznij od wolnego tempa. Nie od najtrudniejszego.</li>
<li>Rozprostuj dłonie i nadgarstki, zanim chwycisz bas.</li>
<li>Ból w nadgarstku albo łokciu to sygnał do <b>przerwy</b>, nie do „przeczekania”.</li></ul>` },
      { h: 'Rozgrzewka „pająk”', p: `<p>Ćwiczenie „pająk” rozgrzewa wszystkie palce lewej ręki: na każdej strunie grasz progi <b>1-2-3-4</b>, potem przechodzisz na następną strunę.</p>
<p>Jeden palec na próg, wszystkie dźwięki równe. Potem wróć odwrotnie, od G do E.</p>`,
        tab: T([[0, 1], [0, 2], [0, 3], [0, 4], [1, 1], [1, 2], [1, 3], [1, 4], [2, 1], [2, 2], [2, 3], [2, 4], [3, 1], [3, 2], [3, 3], [3, 4]], { w: 2 }),
        pr: { bpm: 60, beats: 4, sub: 1, txt: 'Zagraj pająka w górę, potem w dół. Cel: równe dźwięki, zero szumów. Tempo podnoś o 5 BPM dopiero, gdy trzy razy z rzędu wyjdzie czysto.' } },
      { h: 'Plan ćwiczeń na 15 minut', p: `<p>Krótko i codziennie jest lepsze niż długo raz w tygodniu. Prosty plan:</p>
<ul><li><b>2 min</b> – rozgrzewka (pająk, wolno).</li>
<li><b>5 min</b> – technika z metronomem: jedna struna, równe dźwięki, naprzemienne palce.</li>
<li><b>5 min</b> – nowy materiał: kolejna lekcja w apce.</li>
<li><b>3 min</b> – granie dla przyjemności: coś, co lubisz.</li></ul>` + tip('Tempo podnoś o 5 BPM tylko wtedy, gdy ćwiczenie wychodzi czysto trzy razy z rzędu. Jak się sypie, zwolnij o 10 BPM.') + doit('Ustaw w telefonie codzienną przypominajkę. Seria dni w apce pomoże Ci się utrzymać.') },
    ],

    /* ================= ROZDZIAŁ 2 ================= */
    l4: [
      { h: 'Półtony i alfabet muzyczny', p: `<p>W muzyce jest <b>12 dźwięków</b>, które się powtarzają:</p>
<p><b>C – C♯ – D – D♯ – E – F – F♯ – G – G♯ – A – A♯ – B</b></p>
<ul><li>Każdy próg na gryfie to <b>jeden półton</b>, czyli następny dźwięk z listy.</li>
<li>Znak <b>♯ (krzyżyk)</b> podnosi dźwięk o półton, <b>♭ (bemol)</b> obniża. A♯ to to samo co B♭.</li>
<li>Między <b>E i F</b> oraz <b>B i C</b> nie ma nuty pośredniej. To sąsiednie progi.</li></ul>` },
      { h: 'Struna E: pierwsze 5 progów', p: `<p>Zacznij od najgrubszej struny. Pusta struna to E, każdy kolejny próg to następny dźwięk:</p>
<p><b>E – F – F♯ – G – G♯ – A</b> (progi 0–5)</p>` + tip('Kropki na gryfie (3., 5., 7., 9., 12. próg) pomagają się odnaleźć bez liczenia. Na 5. progu struny E jest A.'),
        fb: { max: 5, pts: row(0, 0, 5, { root: E_ }) } },
      { h: 'Ćwiczenie: nazywaj nuty', p: `<p>Zagraj każdą nutę na strunie E w górę i w dół i <b>mów jej nazwę na głos</b>. Nazywanie to najszybszy sposób na zapamiętanie gryfu.</p>`,
        tab: T([[0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 4], [0, 3], [0, 2], [0, 1], [0, 0]]),
        pr: { bpm: 60, beats: 4, sub: 1, txt: 'Jedna nuta na klik. Mów nazwę dźwięku, zanim go zagrasz: E, F, F♯, G, G♯, A…' } },
    ],

    l5: [
      { h: 'Struna A', p: `<p>Struna A działa tak samo jak E, tylko zaczyna się od innego dźwięku:</p>
<p><b>A – A♯ – B – C – C♯ – D</b> (progi 0–5)</p>
<p>Zauważ: <b>B i C</b> to sąsiednie progi (2. i 3.), bez nuty z krzyżykiem pomiędzy.</p>
<p>Na rysunku pomarańczowe A leży w dwóch miejscach: jako pusta struna A i na 5. progu struny E. To ta sama nuta.</p>`,
        fb: { max: 5, pts: row(1, 0, 5, { root: A }).concat([pt(0, 5, 'root', 'A')]) } },
      { h: 'Jedna nuta, dwa miejsca', p: `<p>Na basie każdą nutę możesz zagrać w <b>kilku miejscach</b>. D to pusta D, ale też 5. próg struny A.</p>
<p>Po co ci to? Bo czasem wygodniej jest zagrać nutę na sąsiedniej strunie, bez skakania ręką po gryfie.</p>` + tip('Zasada: dźwięk na 5. progu = pusta struna cieńsza o jedną. Działa na E→A, A→D i D→G.'),
        tab: T([[1, 0], [1, 2], [1, 3], [1, 5], [2, 0], [1, 5]]),
        pr: { bpm: 60, beats: 4, sub: 1, txt: 'Zagraj A, B, C, D (struna A), potem pustą D i D na 5. progu struny A. Posłuchaj, że brzmią tak samo.' } },
    ],

    l6: [
      { h: 'Struny D i G', p: `<p>Te same zasady, dwie kolejne struny:</p>
<p><b>D:</b> D – D♯ – E – F – F♯ – G (progi 0–5)</p>
<p><b>G:</b> G – G♯ – A – A♯ – B – C (progi 0–5)</p>
<p>Wzór jest zawsze ten sam: tylko pierwszy dźwięk się zmienia.</p>`,
        fb: { max: 5, pts: row(2, 0, 5, { root: D.PC.D }).concat(row(3, 0, 5, { root: D.PC.G })) } },
      { h: 'Jak szybko znaleźć nutę', p: `<p>Szukasz nuty, np. <b>F</b>? Zrób tak:</p>
<ol><li>Wybierz strunę, na której F jest blisko (np. D, 3. próg albo E, 1. próg).</li>
<li>Policz progi od pustej struny.</li>
<li>Sprawdź obok: ta sama nuta ma swoje drugie miejsce 5 progów niżej (na strunie grubszej).</li></ol>` + tip('Pamiętaj dwie pary bez krzyżyka: E–F i B–C. To one łamią regularność.') + doit('Wybierz losowo nutę z listy i znajdź ją na każdej strunie, ile razy się da w pierwszych 5 progach.'),
        pr: { bpm: 50, beats: 4, sub: 1, txt: 'Co 4 uderzenia zmieniaj nutę, którą szukasz. Dasz radę znaleźć ją, zanim usłyszysz kolejną „jedynkę”?' } },
    ],

    l7: [
      { h: '12. próg to oktawa', p: `<p>Po 12 półtonach dźwięki się powtarzają. <b>12. próg</b> to ta sama nuta, co pusta struna, tylko <b>oktawę wyżej</b> (częstotliwość jest dwa razy większa).</p>
<p>Oktawa brzmi „tak samo, ale wyżej”. Posłuchaj E i jego oktawy:</p>`,
        fb: { max: 12, pts: [pt(0, 0, 'root', 'E'), pt(0, 12, 'alt', 'E'), pt(2, 2, 'alt', 'E')] }, snd: ['E1', 'E2'] },
      { h: 'Skrót do oktawy', p: `<p>Nie musisz liczyć do 12. Oktawę znajdziesz w kształcie:</p>
<p><b>dwie struny wyżej, dwa progi dalej</b></p>
<ul><li>Pusta E ↔ D, 2. próg.</li>
<li>Pusta A ↔ G, 2. próg.</li>
<li>A na 5. progu E ↔ A na 7. progu D.</li></ul>
<p>Ten kształt jest taki sam w każdym miejscu gryfu.</p>`,
        fb: { max: 12, pts: [pt(0, 0, 'root', 'E'), pt(2, 2, 'alt', 'E'), pt(1, 0, 'root', 'A'), pt(3, 2, 'alt', 'A')] }, snd: ['A1', 'A2'] },
      { h: 'Flażolet na 12. progu', p: `<p>Flażolet to czysty, dzwoniący dźwięk. Jak go zagrać:</p>
<ol><li>Opuszek lewej ręki połóż <b>lekko</b> na strunie dokładnie nad metalem 12. progu. Nie dociskaj do gryfu.</li>
<li>Szarpnij strunę prawą ręką i od razu zdejmij palec.</li>
<li>Usłyszysz oktawę w wersji „dzwonka”.</li></ol>` + tip('Flażolet wychodzi też na 5. i 7. progu. Używa się go do strojenia i efektów.') + doit('Zagraj flażolet na 12. progu każdej struny i porównaj z nutą zagraną normalnie.') },
    ],

    /* ================= ROZDZIAŁ 3: RYTM ================= */
    l8: [
      { h: 'Uderzenia i wartości nut', p: `<p>Metronom odlicza <b>uderzenia</b> (pulse). Wartość nuty mówi, ile uderzeń trwa:</p>
<ul><li><b>Cała nuta</b> – 4 uderzenia.</li>
<li><b>Półnuta</b> – 2 uderzenia.</li>
<li><b>Ćwierćnuta ♩</b> – 1 uderzenie.</li>
<li><b>Ósemka ♪</b> – pół uderzenia (dwie na jedno).</li>
<li><b>Szesnastka</b> – ćwierć uderzenia (cztery na jedno).</li></ul>` + tip('W 4/4 takt mieści 4 ćwierćnuty, 8 ósemek albo 16 szesnastek. Zawsze w sumie wychodzi tyle samo.') },
      { h: 'Liczenie ćwierćnut', p: `<p>Licz na głos: <b>1 – 2 – 3 – 4</b>. Na każde liczenie zagraj jeden dźwięk. Tempo trzyma metronom.</p>
<p>Nie wiesz, czy trafiasz w klik? Nagraj się i posłuchaj, czy dźwięk i klik brzmią jak jedno.</p>`,
        tab: T(rep([[1, 0]], 8)),
        pr: { bpm: 70, beats: 4, sub: 1, txt: 'Zagraj pustą strunę A na każdy klik. Licz na głos 1-2-3-4. Utrzymaj tak 2 minuty.' } },
      { h: 'Liczenie ósemek', p: `<p>Ósemki dzielą każde uderzenie na pół. Liczysz: <b>1 i 2 i 3 i 4 i</b>. „I” to dźwięk pomiędzy klikami.</p>
<p>Palce prawej ręki dalej <b>na przemian</b>. Jedna ręka na klik, druga na „i”.</p>`,
        tab: T(rep([[1, 0]], 8), { w: 2 }),
        pr: { bpm: 70, beats: 4, sub: 2, txt: 'Włączony jest podział na ósemki: słyszysz klik na „1” i cichszy na „i”. Zagraj dźwięk na każdy.' } },
    ],

    l9: [
      { h: 'Metrum: co znaczy 4/4', p: `<p>Metrum zapisuje się jak ułamek, np. <b>4/4</b>.</p>
<ul><li><b>Górna liczba</b> – ile uderzeń jest w takcie.</li>
<li><b>Dolna liczba</b> – jaka nuta odlicza uderzenie (4 = ćwierćnuta).</li></ul>
<p>W <b>4/4</b> liczysz: <b>RAZ</b> dwa trzy cztery <b>RAZ</b> dwa trzy cztery. Pierwsze uderzenie w takcie jest najmocniejsze. To tzw. „jedynka”, od której zaczyna się każdy takt.</p>
<p>Większość muzyki rozrywkowej jest w 4/4.</p>`,
        tab: T(rep([[1, 0], [2, 2], [1, 0], [2, 2]], 2)),
        pr: { bpm: 80, beats: 4, sub: 1, txt: 'Zagraj pierwszą nutę (pusta A) mocniej, drugą (E na strunie D) lżej. Słuchaj akcentu metronomu na „1”.' } },
      { h: 'Metrum 3/4', p: `<p><b>3/4</b> ma trzy uderzenia w takcie: <b>RAZ</b> dwa trzy, <b>RAZ</b> dwa trzy. Kojarzy się z walcem.</p>
<p>Musisz „czuć” trójkę, żeby nie wpaść w nawyk liczenia do czterech.</p>`,
        tab: T(rep([[1, 0], [2, 2], [2, 2]], 2)),
        pr: { bpm: 90, beats: 3, sub: 1, txt: 'Metronom ma teraz 3 uderzenia w takcie. Zagraj: pusta A (mocno), potem dwie lżejsze nuty.' } },
      { h: 'Gdzie jest „jedynka”?', p: `<p>Jedynka to <b>punkt orientacyjny</b> dla całego zespołu. Zawsze możesz wrócić na nią, gdy się pogubisz.</p>
<ul><li>Metronom akcentuje „1” wyższym dźwiękiem.</li>
<li>Bas często gra <b>najniższą nutę akordu na jedynce</b>. Dzięki temu cała reszta wie, gdzie jest.</li></ul>` + doit('Ustaw w metronomie 4 uderzenia i zagraj tylko jedną nutę na „1”, resztę taktu licz w głowie. Potem dodaj nutę na „3”.'),
        pr: { bpm: 70, beats: 4, sub: 1, txt: 'Najpierw gra tylko na „1”. Gdy to wyjdzie, dodaj „3”.' } },
    ],

    l10: [
      { h: 'Pauza: cisza też gra', p: `<p>Pauza to <b>cisza o określonej długości</b>. Ma te same wartości co nuty: ćwierćnutowa pauza trwa jedno uderzenie, ósemkowa pół.</p>
<p>Dobry basista wie, kiedy <b>nie grać</b>. Wyciszone struny, krótkie nuty i pauzy dają perkusji i gitarom miejsce.</p>` + tip('Pauzę odlicz w głowie. Nie „zapominaj” o rytmie, bo gdy znów zagrasz, masz być równo z klikiem.'),
        tab: T([[1, 0], null, [1, 0], null, [1, 0], null, [1, 0], null], { w: 2 }) },
      { h: 'Ghost note: cicha nuta', p: `<p><b>Ghost note</b> (nuta-duch) to bardzo cicha, prawie bezdźwięczna nuta. Lewa ręka tylko dotyka struny, nie dociska jej do progu, a prawa ją szarpie. Słychać perkusyjne „puk”.</p>
<p>W tabulaturze oznacza się je literą <b>x</b>.</p>
<p>Ghost note dodaje „feelingu”: rytm brzmi bardziej żywo, jak u funkowych basistów.</p>`,
        tab: T([[1, 0], null, [1, 'x'], [1, 0], [1, 0], null, [1, 'x'], [1, 0]], { w: 2 }),
        pr: { bpm: 70, beats: 4, sub: 2, txt: 'Zagraj ósemki: „x” wyciszone, zwykłe nuty normalnie. Chodzi o kontrast głośności.' } },
      { h: 'Groove = rytm + luz', p: `<p>Groove to wrażenie „kołysania” w rytmie. Skąd się bierze?</p>
<ul><li>Z <b>równego</b> tempa. Nie spiesz się i nie ciągnij.</li>
<li>Z <b>zgrania z perkusją</b>: zwłaszcza bas-drum i „jedynka”.</li>
<li>Z <b>długości nut</b>: krótkie, wyciszone nuty brzmią inaczej niż dźwięczące.</li>
<li>Z <b>pauz</b>, które dają oddech.</li></ul>` + doit('Włącz metronom, zagraj jedną nutę na „1” i „3” (z pauzami na „2” i „4”). Prosty rytm, ale musi być idealnie równy.'),
        pr: { bpm: 75, beats: 4, sub: 1, txt: 'Zagraj na 1 i 3. Dźwięk wycisz tuż przed następnym klikiem, żeby pauza była wyraźna.' } },
    ],

    /* ================= ROZDZIAŁ 4: PIERWSZE LINIE ================= */
    l11: [
      { h: 'Pryma i kwinta', p: `<p><b>Pryma</b> to nuta „główna” akordu: od niej akord bierze nazwę (w akordzie A jest to A). Bas gra ją najczęściej.</p>
<p><b>Kwinta</b> leży <b>7 półtonów</b> wyżej. Brzmi stabilnie i mocno, dlatego bas często gra prymę i kwintę na przemian.</p>
<p>Na basie: <b>jedna struna wyżej, dwa progi dalej</b>. Przykład: pusta E → B na strunie A, 2. próg.</p>`,
        fb: { max: 5, pts: [pt(0, 0, 'root', 'E'), pt(1, 2, 'alt', 'B'), pt(1, 0, 'root', 'A'), pt(2, 2, 'alt', 'E')] } },
      { h: 'Podstawowa linia basowa', p: `<p>Najprostsza linia na świecie: <b>pryma – kwinta – pryma – kwinta</b>. Wystarczy do wielu piosenek.</p>
<p>Poniżej wersja w A: pusta A (pryma), potem E na strunie D (kwinta).</p>`,
        tab: T(rep([[1, 0], [2, 2]], 4)),
        pr: { bpm: 70, beats: 4, sub: 1, txt: 'Jedna nuta na klik. Pryma na „1” i „3”, kwinta na „2” i „4”.' } },
      { h: 'Ten sam kształt wszędzie', p: `<p>Kształt „strunę wyżej, dwa progi dalej” działa <b>na całym gryfie</b>. Gdy go poznasz, zagrasz prymę i kwintę dla dowolnego akordu.</p>
<ul><li>Akord <b>G</b>: G (E, 3. próg) i D (A, 5. próg).</li>
<li>Akord <b>D</b>: D (A, 5. próg) i A (D, 7. próg).</li>
<li>Akord <b>C</b>: C (A, 3. próg) i G (D, 5. próg).</li></ul>` + doit('Zagraj linię pryma-kwinta dla G, potem D, potem C. Każdy po 4 takty.'),
        tab: T([[0, 3], [1, 5], [0, 3], [1, 5], [1, 5], [2, 7], [1, 5], [2, 7], [1, 3], [2, 5], [1, 3], [2, 5]]) },
    ],

    l12: [
      { h: 'Skala durowa: wzór', p: `<p>Skala to zestaw dźwięków ułożonych według wzoru. <b>Skala durowa</b> brzmi radośnie i znasz ją z „do-re-mi”.</p>
<p>Wzór: <b>T – T – P – T – T – T – P</b></p>
<ul><li><b>T</b> = cały ton = <b>2 progi</b></li><li><b>P</b> = półton = <b>1 próg</b></li></ul>
<p>Zaczynając od C: <b>C D E F G A B C</b> (same białe klawisze). Półtony wypadają tam, gdzie wiesz: E–F i B–C.</p>` },
      { h: 'C-dur na basie', p: `<p>Zagraj C-dur w jednej pozycji, na dwóch strunach:</p>
<p><b>Struna A:</b> C (3.), D (5.), E (7.), F (8.)<br><b>Struna D:</b> G (5.), A (7.), B (9.), C (10.)</p>
<p>Pomarańczowe C to początek i koniec skali.</p>`,
        fb: { max: 10, pts: [pt(1, 3, 'root', 'C'), pt(1, 5, '', 'D'), pt(1, 7, '', 'E'), pt(1, 8, '', 'F'), pt(2, 5, '', 'G'), pt(2, 7, '', 'A'), pt(2, 9, '', 'B'), pt(2, 10, 'root', 'C')] },
        tab: T([[1, 3], [1, 5], [1, 7], [1, 8], [2, 5], [2, 7], [2, 9], [2, 10]]) },
      { h: 'Ćwiczenie ze skalą', p: `<p>Graj skalę w górę i w dół. Każda nuta ma swoje miejsce, więc <b>nazywaj nuty</b> w trakcie. Zwracaj uwagę na półtony: po E jest F tuż obok, po B jest C.</p>`,
        pr: { bpm: 60, beats: 4, sub: 1, txt: 'Jedna nuta na klik, w górę i w dół. Skala ma 8 nut, więc w górę to 2 takty.' } },
    ],

    l13: [
      { h: 'Pentatonika molowa', p: `<p><b>Pentatonika</b> ma tylko 5 dźwięków, więc trudno w niej „zagrać źle”. Dlatego jest podstawą rocka, bluesa i funku.</p>
<p>Pentatonika molowa <b>A</b>: <b>A – C – D – E – G</b></p>
<p>Brzmi trochę smutno i „bluesowo”, a w basie świetnie sprawdza się do linii, solówek i przejść.</p>` },
      { h: 'Układ w 5. pozycji', p: `<p>Zapamiętaj kształt, zaczynając od <b>5. progu</b>. Pomarańczowe A to pryma.</p>
<ul><li>Struna E: progi <b>5</b> i <b>8</b></li>
<li>Struna A: progi <b>5</b> i <b>7</b></li>
<li>Struna D: progi <b>5</b> i <b>7</b></li>
<li>Struna G: progi <b>5</b> i <b>7</b></li></ul>
<p>Ten sam kształt przesunięty w górę lub w dół daje pentatonikę w innej tonacji.</p>`,
        fb: { max: 8, pts: [pt(0, 5, 'root', 'A'), pt(0, 8, '', 'C'), pt(1, 5, '', 'D'), pt(1, 7, '', 'E'), pt(2, 5, '', 'G'), pt(2, 7, 'root', 'A'), pt(3, 5, '', 'C'), pt(3, 7, '', 'D')] } },
      { h: 'Zagraj pentatonikę', p: `<p>Zagraj kształt w górę i w dół. Najpierw wolno, jeden palec na próg: wskazujący na 5., serdeczny na 7., mały na 8.</p>` + tip('Dzięki pentatonice możesz improwizować do podkładów bluesowych. Włącz metronom i zagraj dowolną kolejność nut z kształtu.'),
        tab: T([[0, 5], [0, 8], [1, 5], [1, 7], [2, 5], [2, 7], [3, 5], [3, 7]]),
        pr: { bpm: 70, beats: 4, sub: 1, txt: 'Jedna nuta na klik, w górę i w dół. Gdy to wejdzie w palce, zagraj ósemki (podział „Ósemki”).' } },
    ],

    /* ================= ROZDZIAŁ 5: HEAVY ================= */
    l14: [
      { h: 'Co daje ciężkie brzmienie', p: `<p>Heavy bas to <b>niskie stroje, mocny atak i gruby dźwięk</b>. Jego rola: być fundamentem dla ściany gitar.</p>
<ul><li><b>Niski strój</b> (Drop D, C#, Drop B…) daje „masę”.</li>
<li><b>Mocny, równy atak</b> – często kostką, żeby każda nuta była głośna i pewna.</li>
<li><b>Prostota</b> – bas często gra to samo co gitara, tylko oktawę niżej.</li></ul>` },
      { h: 'Struny i gryf do niskich strojów', p: `<p>Zwykłe struny w niskim stroju są luźne i brzęczą. Do niskich strojów używa się <b>grubszych strun</b>. Orientacyjnie: standardowy zestaw to 45–105, a do Drop D i niżej często 50–110 lub grubszy.</p>` + warn('Po zmianie strun i strojenia warto sprawdzić <b>ustawienie gryfu i intonację</b>. Jeśli bas brzmi fałszywie wyżej na gryfie, zanieś go do lutnika zamiast kręcić śrubami „na oko”.') + tip('Ćwicz najpierw w Drop D. To najłatwiejszy niski strój, w którym wystarczy zmienić jedną strunę.') },
      { h: 'Brzmienie: ręka i wzmacniacz', p: `<ul><li><b>Atak bliżej mostka</b> daje twardszy, krótszy dźwięk. Bliżej gryfu będzie miękko i grubo.</li>
<li><b>Kostka</b> (plektron) daje ostry, równy atak i ułatwia szybkie ósemki.</li>
<li>Na wzmacniaczu: dużo dołu, <b>środek</b> pozwala basowi przebić się przez gitary, trochę góry dla „klika” ataku.</li></ul>` + doit('Stroik ma gotowe stroje ciężkie. Wybierz Drop D i nastrój bas, potem wracaj do lekcji.'),
        act: { t: '🎯 Otwórz stroik', v: 'tuner' } },
    ],

    l15: [
      { h: 'Drop D: jedna struna niżej', p: `<p>W <b>Drop D</b> najgrubszą strunę obniżasz z E do D. Pozostałe zostają: <b>D – A – D – G</b>.</p>
<p>Dwie rzeczy do zapamiętania:</p>
<ul><li>Pusta D i pusta A to <b>kwinta</b>. Zagrane razem to <b>power chord</b> (D5).</li>
<li>Najgrubsza struna ma teraz <b>inne nuty na progach</b>: 2. próg to E, a nie F♯. Patrz na litery, nie na nawyk.</li></ul>`,
        fb: { max: 7, tun: DROP_D, pts: row(0, 0, 7, { tun: DROP_D, root: D.PC.D }) } },
      { h: 'Power chord jednym palcem', p: `<p>W Drop D struny D i A są od siebie o kwintę. Przyciśnij <b>jednym palcem oba</b> na tym samym progu: zawsze dostaniesz kwintę. Zmieniasz próg, zmieniasz akord.</p>
<p>Na rysunku: próg 3 daje F5 (F i C).</p>`,
        fb: { max: 7, tun: DROP_D, pts: [pt(0, 3, 'root', 'F'), pt(1, 3, 'alt', 'C')] } },
      { h: 'Pierwszy heavy riff', p: `<p>Prosty riff w Drop D: pusta D, potem progi 3 i 5. Zagraj dźwięki <b>kostką</b> (ruch w dół) albo dwoma palcami.</p>
<p>Zwróć uwagę, że w tabulaturze pierwsza linia od dołu jest podpisana <b>D</b>.</p>`,
        tab: T([[0, 0], [0, 0], [0, 3], [0, 0], [0, 5], [0, 3]], { lab: DD_LAB }),
        pr: { bpm: 70, beats: 4, sub: 2, txt: 'Podział na ósemki. Zagraj riff, potem ostatnie dwie nuty powtórz.' } },
    ],

    l16: [
      { h: 'Młócka: ósemki na jednej strunie', p: `<p>„Młócka” to <b>równe, szybkie dźwięki na jednej strunie</b>, zwykle ósemki albo szesnastki. Ma być twarda, równa i bez ozdób.</p>
<ul><li>Kostka: <b>ruch z nadgarstka</b>, nie z całego ramienia.</li>
<li>Same <b>downstroke’i</b> (ruchy w dół) są w porządku, jeśli tempo na to pozwala.</li>
<li>Palce: naprzemienne wskazujący i środkowy, z atakiem blisko mostka.</li></ul>`,
        tab: T(rep([[0, 0]], 8), { w: 2 }) },
      { h: 'Palm mute', p: `<p><b>Palm mute</b> to wyciszenie strun <b>brzegiem prawej dłoni</b> tuż przy mostku. Dźwięk jest krótki, zbity i „punktowy”.</p>
<ul><li>Za mocny docisk: nie słychać tonu.</li>
<li>Za lekki: struna dzwoni.</li>
<li>Szukaj punktu, w którym dźwięk jest <b>krótki, ale wyraźnie słychać wysokość</b>.</li></ul>
<p>W tabulaturze zapisuje się go jako <b>P.M.</b> nad nutami.</p>`,
        tab: '   P.M.------------------\n' + T(rep([[0, 0]], 8), { w: 2, lab: ['E', 'A', 'D', 'G'] }) },
      { h: 'Jak budować tempo', p: `<p>Szybkie granie to <b>cierpliwość z metronomem</b>:</p>
<ol><li>Zacznij od tempa, w którym jest całkiem łatwo.</li>
<li>Graj 2 minuty ósemkami.</li>
<li>Jeśli czysto, <b>+5 BPM</b>. Jeśli nie, <b>−10 BPM</b> i znowu.</li>
<li>Zatrzymaj się, gdy ręka zaczyna boleć lub się spinać.</li></ol>` + tip('Szybkość to efekt uboczny równości. Gdy nuty są równe, tempo przyjdzie samo.'),
        pr: { bpm: 80, beats: 4, sub: 2, txt: 'Ósemki na pustej strunie E. Podkręcaj o 5 BPM tylko gdy wszystko jest równe. Kroki ± przy BPM zmieniają o 5.' } },
    ],

    l17: [
      { h: 'Szesnastki i galop', p: `<p>Szesnastki dzielą uderzenie na 4: liczysz <b>1 e & a</b>. <b>Galop</b> to rytm złożony z ósemki i dwóch szesnastek: grasz na <b>1</b>, pomijasz <b>e</b>, potem grasz <b>&</b> i <b>a</b>.</p>
<p>Brzmi jak galopujący koń: <b>dum – da-da</b>. To wizytówka Iron Maiden i wielu zespołów heavy.</p>`,
        tab: T(rep([[0, 0], null, [0, 0], [0, 0]], 4), { w: 2 }),
        pr: { bpm: 60, beats: 4, sub: 4, txt: 'Podział na szesnastki: 1 e & a. Graj na 1, & i a. Pierwsze próby bardzo wolno.' } },
      { h: 'Triole', p: `<p><b>Triola</b> to trzy równe dźwięki na jedno uderzenie. Wymawiaj: <b>tri-o-la, tri-o-la</b>. Brzmi trochę jak „kołysanie” i często pojawia się w blusie i heavy.</p>
<p>Uważaj, żeby nie zamienić trioli w ósemki: tu na uderzenie przypadają <b>trzy</b> dźwięki, nie dwa.</p>`,
        tab: T(rep([[0, 0], [0, 0], [0, 0]], 4)),
        pr: { bpm: 60, beats: 4, sub: 3, txt: 'Podział „Triole”: trzy klik-kliki na uderzenie. Zagraj dźwięk na każdy.' } },
      { h: 'Jak ćwiczyć galop', p: `<ol><li>Ustaw metronom na <b>60 BPM</b> z podziałem 16-tek.</li>
<li>Zagraj tylko <b>jeden galop na takt</b> (na jedną ćwierćnutę), resztę taktu przeczekaj.</li>
<li>Gdy wejdzie w palce, graj galop na każdą ćwierćnutę.</li>
<li>Podnoś tempo po 5 BPM.</li></ol>` + tip('Galop gra się łatwo palcami naprzemiennie: wskazujący, środkowy, wskazujący. Kostką: dół, dół, góra.') },
    ],

    l18: [
      { h: 'Jak czytać tabulaturę', p: `<p>Tabulatura (tab) to prosty zapis dla gitar i basu:</p>
<ul><li>Cztery linie to <b>cztery struny</b>. Na dole najgrubsza (E), na górze najcieńsza (G).</li>
<li>Liczba na linii to <b>numer progu</b>. <b>0</b> to pusta struna.</li>
<li>Czytasz od <b>lewej do prawej</b>.</li></ul>
<p>Przykład: E E G E A G (pusta E, E, 3. próg, pusta, 5., 3.):</p>`,
        tab: T([[0, 0], [0, 0], [0, 3], [0, 0], [0, 5], [0, 3]]) },
      { h: 'Znaki w tabie', p: `<ul><li><b>h</b> – hammer-on: uderz palcem w strunę, nie szarpiąc jej (5h7).</li>
<li><b>p</b> – pull-off: zsuń palec, dźwięk zagra niższa nuta (7p5).</li>
<li><b>/</b> i <b>\\</b> – slide: ślizg w górę lub w dół (5/7, 7\\5).</li>
<li><b>x</b> – nuta wyciszona (ghost).</li>
<li><b>P.M.</b> – palm mute.</li></ul>
<p>Przykład z zapisem technik:</p>`,
        tab: 'G|-----------------------|\nD|-----------------------|\nA|-----------------------|\nE|-5h7-5p3-5/7-7\\5-x-0-|' },
      { h: 'Uwaga: inny strój, ta sama tab', p: `<p>Tab pokazuje <b>progi, nie nuty</b>. Ta sama liczba w innym stroju daje inną nutę!</p>
<p>W Drop D liczby 0 0 3 0 5 dają D D F D G (a nie E E G E A). Zawsze sprawdź, <b>czym podpisana jest najniższa linia</b> i w jakim stroju jest utwór.</p>`,
        tab: T([[0, 0], [0, 0], [0, 3], [0, 0], [0, 5]], { lab: DD_LAB }) + '\n(Drop D: ta sama tab, inne dźwięki)' },
      { h: 'Zagraj z tabu', p: `<p>Prosty riff do przeczytania i zagrania (strój standardowy). Przeczytaj nuty, potem zagraj.</p>`,
        tab: T([[0, 5], [0, 5], [0, 5], [1, 5], [1, 7], [1, 5]]),
        pr: { bpm: 70, beats: 4, sub: 2, txt: 'Podział na ósemki. Nuty: A A A D E D. Zagraj riff 8 razy bez zatrzymywania.' } },
    ],

    l19: [
      { h: 'Oktawy w basie', p: `<p>Oktawa to ta sama nuta wyżej. Na basie to kształt: <b>dwie struny wyżej, dwa progi dalej</b>.</p>
<p>Przykład: A na E, 5. próg ↔ A na D, 7. próg.</p>
<p>Zagrana na przemian, para oktaw tworzy <b>mocną, tanecznie „pulsującą” linię</b>: gatunki od disco po metal.</p>`,
        fb: { max: 12, pts: [pt(0, 5, 'root', 'A'), pt(2, 7, 'alt', 'A'), pt(1, 3, 'root', 'C'), pt(3, 5, 'alt', 'C')] }, snd: ['A1', 'A2'] },
      { h: 'Riff z oktawami', p: `<p>Zagraj oktawy na przemian. <b>Niegraną strunę wycisz</b>, żeby nie dzwoniła. Dwie nuty, ale trzeba trafić w nie czysto.</p>`,
        tab: T(rep([[0, 5], [2, 7]], 4)),
        pr: { bpm: 80, beats: 4, sub: 2, txt: 'Podział na ósemki: dolne A na „1”, górne A na „i”. Sprawdź, czy wszystkie dźwięki są równe.' } },
      { h: 'Po co oktawy', p: `<ul><li><b>Pulsacja:</b> ciągły ruch dodaje energii bez dodawania nowych nut.</li>
<li><b>Skok w brzmieniu:</b> niski i wysoki dźwięk naprzemiennie.</li>
<li><b>Bezpieczeństwo:</b> oktawa zawsze pasuje do akordu, w którym jest pryma.</li></ul>` + doit('Przesuń kształt: zagraj C na strunie A (3. próg) i jego oktawę na strunie G (5. próg). Czujesz, że kształt jest ten sam?') },
    ],

    l20: [
      { h: 'Tryton: diabelski interwał', p: `<p><b>Tryton</b> to odległość <b>6 półtonów</b>, dokładnie pół oktawy. Brzmi niespokojnie i groźnie, w średniowieczu nazywano go „diabelskim interwałem”. Heavy metal pokochał go od początku.</p>
<p>Na basie: pusta E i <b>jedna struna wyżej, jeden próg dalej</b> (B♭ na strunie A).</p>`,
        fb: { max: 5, pts: [pt(0, 0, 'root', 'E'), pt(1, 1, 'alt', 'B♭')] }, snd: ['E1', 'A#1'] },
      { h: 'Skala frygijska', p: `<p>Skala <b>frygijska</b> to skala molowa z <b>obniżoną drugą nutą</b> (♭2). Ten półton tuż nad prymą daje mroczne, metalowe brzmienie.</p>
<p>Wzór: <b>P – T – T – T – P – T – T</b></p>
<p>E frygijska: <b>E F G A B C D</b>. Pomarańczowe E to pryma, fioletowe F to ♭2.</p>`,
        fb: { max: 5, pts: [pt(0, 0, 'root', 'E'), pt(0, 1, 'alt', 'F'), pt(0, 3, '', 'G'), pt(1, 0, '', 'A'), pt(1, 2, '', 'B'), pt(1, 3, '', 'C'), pt(1, 5, '', 'D')] } },
      { h: 'Metalowy riff', p: `<p>Pusta E, półton wyżej F, wróć do E: ten ruch to esencja brzmienia frygijskiego. Tryton i ♭2 użyte razem to przepis na mroczny riff.</p>
<p>Zagraj kostką i dodaj palm mute na pustej E.</p>`,
        tab: T([[0, 0], [0, 0], [0, 1], [0, 0], [0, 0], [0, 3], [0, 1], [0, 0]], { w: 2 }),
        pr: { bpm: 75, beats: 4, sub: 2, txt: 'Podział na ósemki. Zagraj riff w kółko, z naciskiem na pierwszą nutę.' } },
    ],
  };
})();
