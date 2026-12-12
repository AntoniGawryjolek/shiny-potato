/* Basik – dane: stroje i lekcje */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Data = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const STRINGS = ['E', 'A', 'D', 'G'];
  const STD = [28, 33, 38, 43]; // E1 A1 D2 G2
  const PC = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
  const LABEL = ['C', 'C♯/D♭', 'D', 'D♯/E♭', 'E', 'F', 'F♯/G♭', 'G', 'G♯/A♭', 'A', 'A♯/B♭', 'B'];
  const pcAt = (s, f, tun) => ((tun || STD)[s] + f) % 12;
  const DROP_D = [26, 33, 38, 43]; // D1 A1 D2 G2

  /* ---------------- STROJE ---------------- */
  const cats = [
    { id: 'standard', name: 'Standard' },
    { id: 'heavy', name: 'Ciężkie / niskie' },
    { id: 'light', name: 'Lekkie / wysokie' },
    { id: 'weird', name: 'Dziwne' },
    { id: 'styles', name: 'Gatunki (typowe stroje)' },
    { id: 'songs', name: 'Pod piosenki' },
  ];
  const T = (id, cat, name, notes, info) => ({ id, cat, name, notes: notes.split(' '), info });
  const tunings = [
    T('std', 'standard', 'Standard (E A D G)', 'E1 A1 D2 G2', 'Domyślny strój basu.'),
    T('eb', 'standard', 'Eb – pół tonu niżej', 'Eb1 Ab1 Db2 Gb2', 'Cieplejszy, luźniejszy dźwięk. Klasyk rocka.'),
    T('d', 'standard', 'D – cały ton niżej', 'D1 G1 C2 F2', 'Wszystkie struny o ton niżej.'),

    T('dropd', 'heavy', 'Drop D', 'D1 A1 D2 G2', 'Najgrubsza struna o ton niżej – łatwe niskie powerchordy.'),
    T('cs', 'heavy', 'C# standard', 'C#1 F#1 B1 E2', 'Trzy półtony w dół. Ciężki, gruby brzmieniowo.'),
    T('c', 'heavy', 'C standard', 'C1 F1 Bb1 Eb2', 'Cztery półtony w dół. Bardzo niskie, luźne struny.'),
    T('b', 'heavy', 'B standard (BEAD)', 'B0 E1 A1 D2', 'Jak 5-strunowy bas bez najcieńszej struny. Metal/djent.'),
    T('dropc', 'heavy', 'Drop C', 'C1 G1 C2 F2', 'Drop D o ton niżej.'),
    T('dropcs', 'heavy', 'Drop C#', 'C#1 G#1 C#2 F#2', 'Pośrednio między Drop D a Drop C.'),
    T('dropb', 'heavy', 'Drop B', 'B0 F#1 B1 E2', 'Bardzo ciężki strój (metal).'),
    T('dropa', 'heavy', 'Drop A', 'A0 E1 A1 D2', 'Ekstremalnie niski – ok. 27 Hz. Potrzebne grube struny.'),
    T('bb', 'heavy', 'Bb standard', 'Bb0 Eb1 Ab1 Db2', 'Tryton w dół od standardu. Bardzo ciężkie i luźne.'),
    T('astd', 'heavy', 'A standard', 'A0 D1 G1 C2', 'Kwinta w dół od standardu. Grube struny obowiązkowe.'),
    T('dropbb', 'heavy', 'Drop Bb', 'Bb0 F1 Bb1 Eb2', 'Drop C o ton niżej.'),
    T('dropg', 'heavy', 'Drop G', 'G0 D1 G1 C2', 'Skrajnie niski (ok. 24,5 Hz). Telefon może gorzej łapać najniższą strunę.'),
    T('dropgs', 'heavy', 'Drop G#', 'G#0 D#1 G#1 C#2', 'Skrajnie niski (ok. 26 Hz). Do basów 5/6-strunowych i grubych strun.'),

    T('fs', 'light', 'F# – cały ton wyżej', 'F#1 B1 E2 A2', 'Napięte struny, jasne brzmienie.'),
    T('f', 'light', 'F – pół tonu wyżej', 'F1 Bb1 Eb2 Ab2', 'Lekko podniesiony strój.'),
    T('pic', 'light', 'Piccolo (oktawę wyżej)', 'E2 A2 D3 G3', 'Jak gitara, ale w basowym strojeniu. Wymaga cienkich strun.'),
    T('picd', 'light', 'Piccolo Drop D', 'D2 A2 D3 G3', 'Piccolo z opuszczoną najniższą struną.'),
    T('picb', 'light', 'Piccolo Eb', 'Eb2 Ab2 Db3 Gb3', 'Piccolo pół tonu niżej.'),
    T('gup', 'light', 'G – trzy półtony wyżej', 'G1 C2 F2 Bb2', 'Wyraźnie napięte struny, jasny dźwięk.'),
    T('gsup', 'light', 'G# – cztery półtony wyżej', 'G#1 C#2 F#2 B2', 'Dużo wyżej od standardu – uważaj na napięcie strun.'),
    T('aup', 'light', 'A – kwarta wyżej', 'A1 D2 G2 C3', 'Zakres bliski gitarze. Cienkie struny, ryzyko zerwania.'),

    T('og', 'weird', 'Open G (D G D G)', 'D1 G1 D2 G2', 'Pusta struna = akord G.'),
    T('od', 'weird', 'Open D (D A D F#)', 'D1 A1 D2 F#2', 'Pusta struna = akord D-dur.'),
    T('oe', 'weird', 'Open E (E B E G#)', 'E1 B1 E2 G#2', 'Pusta struna = akord E-dur.'),
    T('fifths', 'weird', 'Kwinty (C G D A)', 'C1 G1 D2 A2', 'Strój jak w wiolonczeli. Szeroki zakres.'),
    T('m3', 'weird', 'Tercje wielkie (E G# C E)', 'E1 G#1 C2 E2', 'Każda struna o tercję wielką wyżej. Powtarza się co 4 progi.'),
    T('mi3', 'weird', 'Tercje małe (E G Bb Db)', 'E1 G1 Bb1 Db2', 'Akord zmniejszony na pustych strunach.'),
    T('tri', 'weird', 'Tryton (E Bb E Bb)', 'E1 Bb1 E2 Bb2', 'Struny co tryton. Bardzo dziwne i niepokojące.'),
    T('dada', 'weird', 'D A D A', 'D1 A1 D2 A2', 'Oktawy i kwinty – brzmi jak drone.'),
    T('dsus', 'weird', 'D A D E (sus2)', 'D1 A1 D2 E2', 'Drop D z podniesioną najcieńszą strunę – pusta sus2.'),
    T('opena', 'weird', 'Open A (A E A C♯)', 'A0 E1 A1 C#2', 'Pusta struna = akord A-dur. Bardzo niski zakres.'),
    T('openc', 'weird', 'Open C (C G C E)', 'C1 G1 C2 E2', 'Pusta struna = akord C-dur.'),
    T('openem', 'weird', 'Open Em (E B E G)', 'E1 B1 E2 G2', 'Pusta struna = akord E-moll.'),
    T('openam', 'weird', 'Open Am (A E A C)', 'A0 E1 A1 C2', 'Pusta struna = akord A-moll.'),
    T('opendm', 'weird', 'Open Dm (D A D F)', 'D1 A1 D2 F2', 'Pusta struna = akord D-moll.'),
    T('oct', 'weird', 'Oktawy i kwarty (E A E A)', 'E1 A1 E2 A2', 'Dwie pary: kwarta i oktawa. Powtarza się co dwie struny.'),
    T('chrom', 'weird', 'Chromatyczny (E F F♯ G)', 'E1 F1 F#1 G1', 'Struny co półton. Klaster – bardzo dziwny.'),
    T('whole', 'weird', 'Całotonowy (E F♯ G♯ A♯)', 'E1 F#1 G#1 A#1', 'Struny co cały ton. Skala całotonowa na pustych strunach.'),
    T('fup', 'weird', 'Kwinty wyżej (G D A E)', 'G1 D2 A2 E3', 'Strój skrzypcowo-mandolinowy na basie.'),

    T('st_thrash', 'styles', 'Thrash / klasyczny metal', 'E1 A1 D2 G2', 'Zwykle standard, czasem Eb. To tylko typowe wartości – sprawdź tab utworu.'),
    T('st_grunge', 'styles', 'Grunge', 'Eb1 Ab1 Db2 Gb2', 'Często pół tonu w dół (Eb), czasem Drop D. Sprawdź tab utworu.'),
    T('st_punk', 'styles', 'Punk / hard rock', 'D1 A1 D2 G2', 'Często standard albo Drop D. Sprawdź tab utworu.'),
    T('st_doom', 'styles', 'Doom / stoner / sludge', 'C#1 F#1 B1 E2', 'Często C# albo C standard – ciężko i wolno. Sprawdź tab utworu.'),
    T('st_core', 'styles', 'Metalcore / nu-metal', 'C1 G1 C2 F2', 'Często Drop C, Drop B albo Drop D. Sprawdź tab utworu.'),
    T('st_djent', 'styles', 'Djent / progresywny metal', 'A0 E1 A1 D2', 'Często Drop A albo B standard, nierzadko basy 5-6-strunowe. Sprawdź tab utworu.'),
    T('s_aic', 'songs', 'Alice in Chains – Dirt', 'Eb1 Ab1 Db2 Gb2', 'Pół tonu w dół (Eb). Z pamięci – sprawdź w tabach.'),
    T('s_nir', 'songs', 'Nirvana – Nevermind', 'Eb1 Ab1 Db2 Gb2', 'Pół tonu w dół (Eb). Z pamięci – sprawdź w tabach.'),
    T('s_gnr', 'songs', "Guns N' Roses – Appetite for Destruction", 'Eb1 Ab1 Db2 Gb2', 'Pół tonu w dół (Eb). Z pamięci – sprawdź w tabach.'),
    T('s_jh', 'songs', 'Jimi Hendrix (większość utworów)', 'Eb1 Ab1 Db2 Gb2', 'Pół tonu w dół (Eb). Z pamięci – sprawdź w tabach.'),
    T('s_bs', 'songs', 'Black Sabbath – Master of Reality', 'C#1 F#1 B1 E2', 'Trzy półtony w dół (C#). Z pamięci – sprawdź w tabach.'),
  ];

  /* ---------------- LEKCJE ---------------- */
  const C = (q, a, wrong, why) => ({ t: 'choice', q, a, opts: [a].concat(wrong), why });
  const F = (s, note, max, answers, q) => ({ t: 'fret', s, pc: PC[note], note, max: max || 5, answers, q });
  const N = (s, f, max) => ({ t: 'name', s, f, max: max || 5 });
  const E = (kind) => ({ t: 'ear', kind });
  const Tb = (q, tab, a, wrong, why) => Object.assign(C(q, a, wrong, why), { tab });
  const WT = (ex, tun, tn) => Object.assign(ex, { tun, tn });

  const units = [
    {
      id: 'u1', color: 'green', title: 'Pierwsze kroki', desc: 'Budowa basu, struny i technika',
      lessons: [
        {
          id: 'l1', icon: '🎸', title: 'Poznaj swój bas',
          tip: 'Najważniejsze części: korpus, gryf z progami, główka z kluczami, przetworniki (łapią dźwięk), mostek i gałki (głośność, barwa).',
          ex: [
            C('Jak nazywa się część basu, wzdłuż której przyciskasz struny, żeby zmieniać dźwięki?', 'Gryf', ['Mostek', 'Przetwornik', 'Korpus']),
            C('Metalowe paski wbudowane w gryf to…', 'Progi', ['Klucze', 'Siodełko', 'Gałki']),
            C('Co zamienia drgania strun na sygnał elektryczny?', 'Przetworniki', ['Mostek', 'Progi', 'Klucze']),
            C('Czym naciągasz i luzujesz struny, żeby zmienić strój?', 'Kluczami na główce', ['Gałką głośności', 'Mostkiem', 'Progami']),
            C('Ile strun ma klasyczny bas?', '4', ['3', '6', '8'], 'Są też basy 5- i 6-strunowe, ale 4 struny to klasyk.'),
            C('Do czego służy gałka „Volume”?', 'Do regulacji głośności', ['Do zmiany stroju', 'Do zmiany długości strun', 'Do wyciszania strun']),
          ],
        },
        {
          id: 'l2', icon: '🎶', title: 'Cztery struny',
          tip: 'Od najgrubszej (najniższej) do najcieńszej (najwyższej): E – A – D – G. Pomaga zdanie: „Eddie Ate Dynamite, Good-bye”.',
          ex: [
            C('Jak nazywa się najgrubsza struna basu?', 'E', ['A', 'D', 'G']),
            C('Jaka jest kolejność strun od najgrubszej do najcieńszej?', 'E – A – D – G', ['G – D – A – E', 'A – E – D – G', 'E – D – A – G']),
            C('Która struna jest tuż nad strunę A (cieńsza od niej)?', 'D', ['E', 'G', 'C']),
            C('Dźwięk zagrany bez przyciskania struny to…', 'struna pusta (otwarta)', ['struna martwa', 'pauza', 'oktawa']),
            F(2, 'D', 3, [0], 'Zaznacz <b>pustą</b> strunę D (bez przyciskania).'),
            F(3, 'G', 3, [0], 'Zaznacz <b>pustą</b> strunę G.'),
            E('higher'), E('higher'),
          ],
        },
        {
          id: 'l3', icon: '🖐️', title: 'Prawa i lewa ręka',
          tip: 'Prawa ręka: palce wskazujący i środkowy grają naprzemiennie. Lewa: jeden palec na jeden próg, blisko progu.',
          ex: [
            C('Którymi palcami grasz najczęściej „palcami” (fingerstyle)?', 'Wskazującym i środkowym naprzemiennie', ['Tylko kciukiem', 'Tylko wskazującym', 'Małym i serdecznym']),
            C('Gdzie najlepiej naciskać strunę lewą ręką względem progu?', 'Tuż przy progu, nie w połowie między progami', ['Na środku między progami', 'Na samym metalu progu', 'Zawsze na końcu gryfu']),
            C('Po co wyciszasz niegrane struny?', 'Żeby nie brzęczały i nie szumiały', ['Żeby grały głośniej', 'Żeby się nie zerwały', 'Żeby były w stroju']),
            C('Jak warto ćwiczyć na początku?', 'Wolno i równo, najlepiej z metronomem', ['Jak najszybciej', 'Tylko solówki', 'Bez słuchania dźwięku']),
            C('Gdzie opierasz kciuk prawej ręki przy graniu palcami?', 'Na przetworniku (albo na grubszej strunie)', ['Na gryfie', 'Na kluczach', 'Pod mostkiem']),
            C('Co oznacza zasada „jeden palec na jeden próg”?', 'Każdy palec lewej ręki ma swój próg w danej pozycji', ['Grasz tylko jednym palcem', 'Nie wolno zmieniać progów', 'Naciskasz dwa progi naraz']),
          ],
        },
        {
          id: 'l21', icon: '🔥', title: 'Rozgrzewka i plan ćwiczeń',
          tip: 'Rozgrzewka trwa 2-3 minuty. Plan na 15 minut: rozgrzewka, technika, nowy materiał, granie dla przyjemności.',
          ex: [
            C('Ile mniej więcej powinna trwać rozgrzewka?', '2–3 minuty', ['30 minut', 'Nie jest potrzebna', '10 sekund']),
            C('Co robisz, gdy czujesz ból w nadgarstku?', 'Robisz przerwę', ['Grasz szybciej', 'Zaciskasz mocniej', 'Ignorujesz']),
            C('Ćwiczenie „pająk” to progi…', '1-2-3-4 na każdej strunie', ['1-5-9-12', 'Tylko puste struny', 'Tylko 12. próg']),
            C('Kiedy podnosisz tempo ćwiczenia?', 'Gdy trzy razy z rzędu wyjdzie czysto', ['Zawsze po minucie', 'Nigdy', 'Gdy masz ochotę']),
            C('Co jest lepsze?', 'Krótko, ale codziennie', ['Długo raz w tygodniu', 'Tylko w weekend', 'Raz w miesiącu']),
            C('Jak robisz, gdy ćwiczenie się sypie?', 'Zwalniasz o ok. 10 BPM', ['Przyspieszasz', 'Rezygnujesz z metronomu', 'Dociskasz mocniej struny']),
          ],
        },
      ],
    },
    {
      id: 'u2', color: 'blue', title: 'Nuty na gryfie', desc: 'Znajdź każdą nutę w pierwszych progach',
      lessons: [
        {
          id: 'l4', icon: '🔵', title: 'Struna E',
          tip: 'Struna E: puste E, potem F (1), F♯ (2), G (3), G♯ (4), A (5). Każdy próg to półton. Między E i F nie ma nuty pośredniej.',
          ex: [
            F(0, 'F', 5), F(0, 'G', 5), F(0, 'A', 5), F(0, 'G#', 5),
            N(0, 2), N(0, 4), N(0, 5),
            C('Ile półtonów (progów) jest między E a F?', '1', ['2', '0', '3'], 'Między E i F nie ma krzyżyka – to sąsiednie progi.'),
          ],
        },
        {
          id: 'l5', icon: '🟢', title: 'Struna A',
          tip: 'Struna A: A, A♯ (1), B (2), C (3), C♯ (4), D (5). Dwie pary bez „czarnych klawiszy”: E–F oraz B–C.',
          ex: [
            F(1, 'B', 5), F(1, 'C', 5), F(1, 'D', 5), F(1, 'C#', 5),
            N(1, 2), N(1, 3), N(1, 5),
            C('Między którymi nutami NIE ma nuty z krzyżykiem?', 'B i C', ['C i D', 'A i B', 'D i E'], 'Takie pary to E–F oraz B–C.'),
          ],
        },
        {
          id: 'l6', icon: '🟡', title: 'Struny D i G',
          tip: 'D: D, D♯, E (2), F (3), F♯, G (5). G: G, G♯, A (2), A♯, B (4), C (5). Wzór jest ten sam na każdej strunie – tylko startuje od innej nuty.',
          ex: [
            F(2, 'E', 5), F(2, 'F', 5), F(2, 'G', 5),
            F(3, 'A', 5), F(3, 'B', 5), F(3, 'C', 5),
            N(2, 3), N(3, 4), N(3, 5),
          ],
        },
        {
          id: 'l7', icon: '🔁', title: 'Oktawy i 12. próg',
          tip: '12. próg to ta sama nuta co struna pusta, tylko oktawę wyżej (podwójna częstotliwość). Pomaga to w orientacji na gryfie i w strojeniu.',
          ex: [
            C('Co usłyszysz na 12. progu struny?', 'Tę samą nutę co pusta struna, ale oktawę wyżej', ['Nutę o kwintę wyżej', 'Nutę o półton wyżej', 'Zupełnie inną nutę']),
            F(2, 'D', 12, [12], 'Zaznacz D <b>oktawę wyżej</b> niż pusta struna D (12. próg).'),
            F(0, 'E', 12, [12], 'Zaznacz E <b>oktawę wyżej</b> niż pusta struna E.'),
            F(2, 'A', 12), F(3, 'D', 12),
            N(1, 12, 12), N(3, 12, 12),
            E('higher'), E('dir'),
          ],
        },
      ],
    },
    {
      id: 'u3', color: 'orange', title: 'Rytm', desc: 'Wartości nut, metrum i groove',
      lessons: [
        {
          id: 'l8', icon: '🥁', title: 'Ćwierćnuty i ósemki',
          tip: '♩ ćwierćnuta = 1 uderzenie. ♪ ósemka = ½ uderzenia (dwie ósemki na jedno uderzenie). Półnuta = 2 uderzenia, cała nuta = 4 uderzenia (w 4/4).',
          ex: [
            C('Ile uderzeń trwa ćwierćnuta?', '1', ['2', '4', '½']),
            C('Ile uderzeń trwa półnuta?', '2', ['1', '4', '3']),
            C('Ile uderzeń trwa cała nuta (w 4/4)?', '4', ['2', '1', '8']),
            C('Ile ósemek mieści się w jednym uderzeniu (ćwierćnucie)?', '2', ['1', '4', '3']),
            C('Ile uderzeń trwa zapis: ♩ ♩ ♩ ♩ ?', '4', ['2', '3', '8']),
            C('Ile uderzeń trwa zapis: ♪♪ ♩ ♩ ♩ ?', '4', ['5', '3', '2'], '♪♪ to jedno uderzenie (dwie ósemki), plus trzy ćwierćnuty = 4.'),
            C('Ile ósemek zagrasz w takcie 4/4, grając same ósemki?', '8', ['4', '2', '16']),
          ],
        },
        {
          id: 'l9', icon: '⏱️', title: 'Metrum 4/4 i 3/4',
          tip: 'Górna liczba mówi, ile uderzeń ma takt. 4/4: raz-DWA-trzy-cztery z akcentem na „1”. 3/4: trzy uderzenia (walc). Spróbuj ustawić je w metronomie!',
          ex: [
            C('Co mówi górna cyfra w metrum, np. 4/4?', 'Ile uderzeń ma takt', ['Jak szybko grać', 'W jakiej tonacji grasz', 'Ile nut zagrać głośno']),
            C('Ile uderzeń ma takt 3/4?', '3', ['4', '2', '6']),
            C('Na które uderzenie w takcie pada zwykle akcent?', 'Na pierwsze', ['Na ostatnie', 'Na drugie', 'Na każde tak samo']),
            C('Które metrum kojarzy się z walcem?', '3/4', ['4/4', '2/4', '5/4']),
            C('Ile uderzeń jest w dwóch taktach 4/4?', '8', ['4', '6', '12']),
            C('Najpopularniejsze metrum w muzyce rozrywkowej to…', '4/4', ['7/8', '3/4', '5/4']),
          ],
        },
        {
          id: 'l10', icon: '🔇', title: 'Pauzy i groove',
          tip: 'Pauzy są tak samo ważne jak dźwięki. Dobry groove to też to, czego NIE grasz. Ghost note to bardzo cicha, prawie bezdźwięczna nuta, która dodaje „feelingu”.',
          ex: [
            C('Co oznacza pauza?', 'Ciszę o określonej długości', ['Najgłośniejszą nutę', 'Zmianę tempa', 'Koniec utworu']),
            C('Czym jest ghost note?', 'Bardzo cichą, perkusyjną nutą dodającą feelingu', ['Nutą zagraną bardzo wysoko', 'Pomyłką', 'Nutą na 12. progu']),
            C('Z kim basista tworzy sekcję rytmiczną?', 'Z perkusistą', ['Z wokalistą', 'Z gitarą solową', 'Z nikim']),
            C('Dlaczego pauzy są ważne w groovie?', 'Dają muzyce oddech i „luz”', ['Są niepotrzebne', 'Zmniejszają głośność', 'Zmieniają strój']),
            C('Jak najlepiej ćwiczyć równy rytm?', 'Z metronomem, powoli', ['Bez metronomu, szybko', 'Tylko na koncertach', 'Z wyłączonym dźwiękiem']),
            C('Ćwierćnuta, ćwierćnutowa pauza i dwie ćwierćnuty. Ile uderzeń zajmuje ten takt?', '4', ['3', '2', '5']),
          ],
        },
      ],
    },
    {
      id: 'u4', color: 'purple', title: 'Pierwsze linie', desc: 'Kwinty, skala durowa i pentatonika',
      lessons: [
        {
          id: 'l11', icon: '🎯', title: 'Pryma i kwinta',
          tip: 'Pryma to nuta, od której zaczyna się akord (np. A w akordzie A). Kwinta jest 7 półtonów wyżej. Na basie: z prymy przesuń się o JEDNĄ STRUNĘ wyżej i o DWA PROGI dalej – masz kwintę.',
          ex: [
            C('Ile półtonów od prymy do kwinty?', '7', ['5', '4', '12']),
            C('Jak znaleźć kwintę na basie?', 'Jedna struna wyżej, dwa progi dalej', ['Ta sama struna, jeden próg dalej', 'Dwie struny wyżej, ten sam próg', 'Ta sama struna, 12 progów dalej']),
            F(0, 'B', 12), F(1, 'E', 12), F(2, 'A', 12),
            C('Pryma to pusta struna A. Jaka nuta jest kwintą?', 'E', ['D', 'G', 'C']),
            N(1, 7, 12),
          ],
        },
        {
          id: 'l12', icon: '🎹', title: 'Skala durowa',
          tip: 'Skala durowa to wzór: T – T – P – T – T – T – P (T = cały ton = 2 progi, P = półton = 1 próg). C-dur: C D E F G A B.',
          ex: [
            C('Ile progów to cały ton?', '2', ['1', '3', '4']),
            C('Ile progów to półton?', '1', ['2', '0', '3']),
            C('Który wzór pasuje do skali durowej? (T = ton, P = półton)', 'T T P T T T P', ['T P T T P T T', 'P T T P T T T', 'T T T P T T P']),
            C('Jakie nuty tworzą skalę C-dur?', 'C D E F G A B', ['C D E♭ F G A B', 'C D E F♯ G A B', 'C E G B D F A']),
            C('Ile krzyżyków i bemoli ma skala C-dur?', 'Żadnego', ['Jeden', 'Trzy', 'Siedem']),
            C('Po nucie E w skali C-dur następuje…', 'F', ['F♯', 'G', 'E♭'], 'Między E i F jest półton.'),
            F(1, 'C', 5), F(1, 'D', 5),
          ],
        },
        {
          id: 'l13', icon: '⭐', title: 'Pentatonika molowa A',
          tip: 'Pentatonika molowa ma 5 dźwięków. W A-moll: A C D E G. To najpopularniejsza skala w rocku, bluesie i funku. Układ w 5. pozycji: E – 5 i 8 próg, A – 5 i 7, D – 5 i 7, G – 5 i 7.',
          ex: [
            C('Z ilu dźwięków składa się pentatonika?', '5', ['7', '4', '12']),
            C('Które nuty tworzą pentatonikę molową A?', 'A C D E G', ['A B C D E', 'A C♯ D E G', 'A C D F G']),
            F(0, 'C', 12), F(1, 'D', 12), F(1, 'E', 12), F(2, 'G', 12), F(3, 'D', 12),
            C('W jakich gatunkach pentatonika jest bardzo popularna?', 'Rock, blues, funk', ['Tylko muzyka klasyczna', 'Tylko techno', 'W żadnych']),
            E('dir'),
          ],
        },
      ],
    },
    {
      id: 'u5', color: 'red', title: 'Heavy bas', desc: 'Drop-stroje, młócka, galop i metalowe riffy',
      lessons: [
        {
          id: 'l14', icon: '🤘', title: 'Ciężkie brzmienie',
          tip: 'Heavy bas to niskie stroje, mocny atak i grubsze struny. Do niskich strojów (Drop B, C#…) bierzesz zestawy ze strunami grubszymi niż standard, bo cienkie byłyby luźne i brzęczały. Atak bliżej mostka brzmi twardziej, a plektron daje ostry, równy dźwięk.',
          ex: [
            C('Dlaczego do niskich strojów używa się grubszych strun?', 'Cienkie struny byłyby zbyt luźne i brzęczały', ['Żeby grały wyżej', 'Żeby nie trzeba było stroić', 'Żeby gryf był lżejszy']),
            C('Gdzie atakujesz strunę, żeby brzmieć twardziej i agresywniej?', 'Bliżej mostka', ['Nad końcem gryfu', 'Na kluczach', 'Pod progiem']),
            C('Co daje gra plektronem w ciężkich gatunkach?', 'Ostry, równy atak i łatwiejsze szybkie ósemki', ['Cichsze brzmienie', 'Niższy strój', 'Brak szumów']),
            C('Dlaczego basista w metalu często gra to samo co gitara?', 'Wzmacnia riff i dodaje niskiego dołu', ['Bo nie ma innych nut', 'Żeby gitarzysta mógł odpocząć', 'Żeby zmienić tempo']),
            C('Po obniżeniu stroju warto sprawdzić też…', 'Intonację i ustawienie gryfu', ['Kolor basu', 'Długość kabla', 'Tylko głośność wzmacniacza']),
            E('higher'),
          ],
        },
        {
          id: 'l15', icon: '⬇️', title: 'Drop D i niskie struny',
          tip: 'W Drop D obniżasz tylko najgrubszą strunę z E do D. Struny: D – A – D – G. Pusta D i pusta A razem to kwinta (D5) – klasyczny power chord. Na najgrubszej strunie progi mają teraz inne nuty niż w standardzie!',
          ex: [
            C('Co zmieniasz w Drop D względem standardu?', 'Tylko najgrubszą strunę: E → D', ['Wszystkie struny o ton niżej', 'Tylko strunę G', 'Dwie najcieńsze struny']),
            C('Jakie są struny w Drop D, od najgrubszej?', 'D – A – D – G', ['D – G – C – F', 'E – A – D – F', 'D – A – E – G']),
            C('Pusta D i pusta A (dwie najgrubsze) zagrane razem tworzą…', 'kwintę (D5) – klasyczny power chord', ['oktawę', 'półton', 'tryton']),
            C('Która pusta struna jest oktawą najgrubszej struny w Drop D?', 'Trzecia (D)', ['Druga (A)', 'Czwarta (G)', 'Żadna']),
            WT(F(0, 'E', 7), DROP_D, 'Drop D (D A D G)'),
            WT(F(0, 'F', 7), DROP_D, 'Drop D (D A D G)'),
            WT(F(0, 'G', 7), DROP_D, 'Drop D (D A D G)'),
            WT(F(0, 'A', 7), DROP_D, 'Drop D (D A D G)'),
            WT(N(0, 5, 7), DROP_D, 'Drop D (D A D G)'),
          ],
        },
        {
          id: 'l16', icon: '🔨', title: 'Młócka i palm mute',
          tip: 'Heavy riffy to często równe ósemki albo szesnastki na jednej niskiej strunie („młócka”). Palm mute – wyciszenie struny dłonią przy mostku – daje krótki, zbity dźwięk. Ćwicz z metronomem: wybierz w zakładce Metronom podział „Ósemki” albo „16-tki”.',
          ex: [
            C('Co daje palm mute (wyciszenie dłonią przy mostku)?', 'Krótszy, „zbity” i punktowy dźwięk', ['Wyższy dźwięk', 'Dłuższy sustain', 'Głośniejszy bas']),
            C('Na czym polega gra samymi „downstrokami”?', 'Plektron uderza strunę tylko w dół', ['Plektron tylko w górę', 'Gra się tylko kciukiem', 'Bez plektronu']),
            C('Ile dźwięków zagrasz w takcie 4/4, grając same ósemki?', '8', ['4', '2', '16']),
            C('Ile dźwięków zagrasz w takcie 4/4, grając same szesnastki?', '16', ['8', '4', '12']),
            C('Jaki „Podział” w metronomie wybierzesz do ćwiczenia szesnastek?', '16-tki', ['Bez', 'Ósemki', 'Triole']),
            C('Dlaczego młócka na jednej strunie jest ważna w heavy?', 'Daje równy, ciężki fundament dla gitar', ['Bo wtedy gitary milczą', 'Bo zastępuje perkusję', 'Bo nie wolno grać inaczej']),
            C('Jak najlepiej ćwiczyć szybkie ósemki?', 'Zacznij wolno z metronomem i zwiększaj tempo o ok. 5 BPM', ['Od razu na 200 BPM', 'Bez metronomu', 'Tylko jedną ręką']),
          ],
        },
        {
          id: 'l17', icon: '🐎', title: 'Galop i triole',
          tip: 'Galop to rytm: ósemka + dwie szesnastki („dum-da-da”), razem jedno uderzenie. Triola to trzy równe dźwięki na jedno uderzenie. Galop w basie znany jest m.in. z Iron Maiden (Steve Harris).',
          ex: [
            C('Ile dźwięków mieści triola na jedno uderzenie?', '3', ['2', '4', '6']),
            C('Z czego składa się rytm „galop”?', 'Z ósemki i dwóch szesnastek', ['Z trzech ósemek', 'Z czterech szesnastek', 'Z półnuty i ćwierćnuty']),
            C('Ile szesnastek mieści się w jednym uderzeniu (ćwierćnucie)?', '4', ['2', '3', '8']),
            C('Ile uderzeń zajmuje galop (ósemka + 2 szesnastki)?', '1', ['2', '½', '3']),
            C('Który basista jest znany z galopujących linii w Iron Maiden?', 'Steve Harris', ['Geezer Butler', 'Flea', 'Cliff Burton']),
            C('Jaki „Podział” ustawisz w metronomie, żeby ćwiczyć triole?', 'Triole', ['Bez', 'Ósemki', '16-tki']),
            E('dir'),
          ],
        },
        {
          id: 'l18', icon: '📜', title: 'Czytanie tabulatur',
          tip: 'Tabulatura basowa ma 4 linie – to struny. Na dole najgrubsza (E), na górze najcieńsza (G). Liczba na linii to numer progu, 0 to pusta struna. Czytasz od lewej do prawej.',
          ex: [
            C('Co oznaczają linie w tabulaturze basowej?', 'Struny – najniższa linia to najgrubsza struna', ['Takty', 'Palce lewej ręki', 'Głośność']),
            C('Co oznacza liczba na linii tabulatury?', 'Numer progu do naciśnięcia', ['Numer palca', 'Długość nuty', 'Głośność']),
            C('Co oznacza 0 w tabulaturze?', 'Pustą strunę', ['Pauzę', 'Koniec riffu', 'Najcichszy dźwięk']),
            Tb('Jakie nuty gra ten riff (od lewej, strój standardowy)?',
              'G|---------------|\nD|---------------|\nA|---------------|\nE|-0-0-3-0-5-3---|', 'E E G E A G', ['E E F E G F', 'E G A E A G', 'D D F D G F']),
            Tb('To samo, ale w Drop D (najgrubsza struna to D). Jakie nuty?',
              'G|-----------|\nD|-----------|\nA|-----------|\nD|-0-0-3-0-5-|', 'D D F D G', ['E E G E A', 'D D F D F', 'D F G D G']),
            Tb('Jakie nuty tworzą ten riff (strój standardowy)?',
              'G|---------------|\nD|---------------|\nA|-------5-7-5---|\nE|-5-5-5---------|', 'A A A D E D', ['E E E A B A', 'A D D E E A', 'A A A C D C']),
          ],
        },
        {
          id: 'l19', icon: '🔊', title: 'Oktawy w riffach',
          tip: 'Oktawa = 12 półtonów, ta sama nuta wyżej. Na basie: DWIE struny wyżej i DWA progi dalej. Np. pusta E → E na strunie D (2. próg). Riffy z oktawami brzmią szeroko i mocno, bo zmieniają miejsce, ale nie nutę.',
          ex: [
            C('Jak znaleźć oktawę nuty na basie?', 'Dwie struny wyżej, dwa progi dalej', ['Jedna struna wyżej, ten sam próg', 'Ta sama struna, 5 progów dalej', 'Jedna struna wyżej, dwa progi dalej']),
            C('Ile półtonów ma oktawa?', '12', ['7', '5', '8']),
            F(2, 'E', 5, undefined, 'Pusta struna E. Zaznacz jej <b>oktawę</b> na strunie D.'),
            F(2, 'A', 12, undefined, 'Grasz A na 5. progu struny E. Zaznacz jej <b>oktawę</b> na strunie D.'),
            F(3, 'B', 12, undefined, 'Grasz B na 2. progu struny A. Zaznacz jej <b>oktawę</b> na strunie G.'),
            C('Po co używa się oktaw w riffach heavy?', 'Zagęszczają brzmienie i dodają „skoku” w riffie', ['Zmieniają strój', 'Wyciszają struny', 'Zmieniają tempo']),
            N(2, 7, 12), N(3, 4, 12),
            E('higher'),
          ],
        },
        {
          id: 'l20', icon: '😈', title: 'Mroczne skale i tryton',
          tip: 'Tryton to interwał 6 półtonów (dawniej „diabelski interwał”). Skala frygijska (np. E F G A B C D) ma obniżoną drugą nutę (♭2) – to ten mroczny, metalowy dźwięk. Wzór: P T T T P T T.',
          ex: [
            C('Ile półtonów ma tryton?', '6', ['5', '7', '4']),
            C('Jak dawniej nazywano tryton?', 'Diabelskim interwałem', ['Złotym interwałem', 'Anielskim interwałem', 'Cichym interwałem']),
            C('Jaki wzór ma skala frygijska? (T = ton, P = półton)', 'P T T T P T T', ['T T P T T T P', 'T P T T P T T', 'T T T P T T P']),
            C('Co jest charakterystyczne dla skali frygijskiej?', 'Obniżona druga nuta (♭2) – mroczne brzmienie', ['Podwyższona czwarta', 'Brak półtonów', 'Tylko 5 dźwięków']),
            C('Jakie nuty tworzą skalę E frygijską?', 'E F G A B C D', ['E F♯ G A B C D', 'E F♯ G♯ A B C♯ D♯', 'E F G♯ A B C D']),
            F(0, 'F', 5, undefined, 'Skala E frygijska: E <b>F</b> G A B C D. Zaznacz F na strunie E.'),
            C('Jak inaczej nazywa się skala molowa naturalna?', 'Eolska', ['Lidyjska', 'Miksolidyjska', 'Dorycka']),
          ],
        },
      ],
    },
  ];

  function fretAnswers(ex) {
    if (ex.answers) return ex.answers;
    const out = [];
    for (let f = 0; f <= ex.max; f++) if (pcAt(ex.s, f, ex.tun) === ex.pc) out.push(f);
    return out;
  }

  return { STRINGS, STD, PC, LABEL, pcAt, cats, tunings, units, fretAnswers };
});
