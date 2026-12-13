# 🎸 Basik

**Darmowa apka do nauki gry na basie** w stylu Duolingo: lekcje z wykładami, stroik z dziesiątkami strojów, metronom, podkłady do grania i trening z mikrofonem. Działa jako PWA, czyli dodajesz ją do ekranu głównego iPhone'a i wygląda jak zwykła aplikacja. Bez App Store, bez Maca, bez płacenia.

<p align="center">
  <img src="screenshots/lekcje.png" width="190" alt="Ścieżka lekcji">
  <img src="screenshots/wyklad.png" width="190" alt="Wykład z gryfem">
  <img src="screenshots/stroik.png" width="190" alt="Stroik">
  <img src="screenshots/cwicz.png" width="190" alt="Zakładka Ćwicz">
</p>

## 💾 Kopia zapasowa postępu

W **⚙︎ Ustawienia → Kopia zapasowa** skopiujesz cały postęp jako tekst (wyślij sobie na mail lub do notatek). Po usunięciu ikony albo na nowym telefonie wklej go i kliknij „Wczytaj”.

## Co potrafi

### 🎓 Lekcje
- 21 lekcji w 5 rozdziałach: pierwsze kroki, nuty na gryfie, rytm, pierwsze linie basowe i **Heavy bas**.
- Każda lekcja to **wykład** (3 strony: tekst, gryf z zaznaczonymi nutami, tabulatura, dźwięki do odsłuchania, ćwiczenie z metronomem) i potem **quiz**.
- Serca, XP, seria dni, gwiazdki i konfetti, tak jak w Duolingo.
- Rozdział Heavy: Drop D, power chordy, młócka i palm mute, galop i triole, czytanie tabulatur, oktawy, skala frygijska i tryton.

### 🎯 Stroik
- Rozpoznaje dźwięk z mikrofonu (algorytm YIN), działa dla niskich strun basu.
- **53 stroje**: standard, ciężkie (Drop D/C/B/A/G, C#, B standard…), lekkie, dziwne (open, kwinty, tercje, tryton…), typowe dla gatunków i pod piosenki.
- Szybkie chipy na ekranie, zakładki kategorii, wyszukiwarka, ulubione i ostatnio używane.
- **Własne stroje**: edytor z półtonami i oktawami, zapis pod własną nazwą.
- 4, 5 i 6 strun, kalibracja A4, dotknięcie struny gra dźwięk wzorcowy.

### ⏱️ Metronom
- 30–300 BPM, tap tempo, metrum 1–12, podział (ósemki, triole, szesnastki), trzy brzmienia.

### 💪 Ćwicz
- **Podkłady**: rock, blues, metal, funk. Wybierasz tonację i tempo, apka pokazuje akord, prymę i skalę na gryfie.
- **Zagraj nutę**: apka słucha Twojego basu i sprawdza, czy zagrałeś nutę, którą pokazała.
- **Gryf na czas**: 60 sekund szukania nut na gryfie, z rekordem.
- **Trener rytmu**: stukasz w pad równo z metronomem, apka mierzy błąd w ms i mówi, czy się spieszysz, czy ciągniesz.
- **Skale na gryfie**: pentatoniki, blues, dur, moll, dorycka, frygijska, miksolidyjska w każdej tonacji, z odsłuchem i widokiem stopni.
- **Riff dnia**: codziennie nowy prosty riff z tabulaturą i odsłuchem (+10 XP).
- **Ucho: interwały**: słuchasz dwóch nut i zgadujesz odstęp (3 poziomy).
- **Repertuar**: lista piosenek do nauczenia ze statusami.
- **Słownik basisty**: 30 pojęć z wyszukiwarką.
- **Rozgrzewka**: 5 prowadzonych ćwiczeń na ręce z metronomem (+10 XP).
- **Akordy na gryfie**: prym, tercja, kwinta i septyma w 7 rodzajach akordów, z odsłuchem arpeggia.
- **Metronom treningowy**: automatyczne przyspieszanie (np. +5 BPM co 4 takty do celu) oraz ciche takty do sprawdzania własnego poczucia tempa.
- **Odznaki**: 20 nagród za lekcje, serie, XP, czas ćwiczeń i rekordy.
- **Dziennik**: cel dzienny, wykres 7 dni, czas ćwiczeń.

### 🔒 Prywatność i offline
Wszystko działa w telefonie. Postęp zapisuje się lokalnie, nie ma żadnego serwera ani konta. Mikrofon służy tylko do rozpoznawania dźwięku na bieżąco: nic nie jest nagrywane ani wysyłane. Po pierwszym wejściu apka działa też bez internetu.

---

## 📲 Instalacja na iPhonie

1. Otwórz adres apki w **Safari** (musi być Safari, nie Chrome).
2. Kliknij **Udostępnij** (kwadrat ze strzałką).
3. Wybierz **Dodaj do ekranu początkowego**.
4. Odpal ikonę „Basik”. Przy pierwszym użyciu stroika zezwól na mikrofon.

---

## 🚀 Pierwsze wdrożenie na GitHub Pages

Potrzebujesz darmowego konta na [github.com](https://github.com).

1. Rozpakuj `Basik.zip` na komputerze.
2. Na GitHubie kliknij **New repository**, nazwij np. `basik`, ustaw **Public**, utwórz.
3. W repo kliknij **uploading an existing file** (albo **Add file → Upload files**).
4. Przeciągnij **zawartość rozpakowanego folderu** (pliki i folder `screenshots`, nie sam zip!) i kliknij **Commit changes**.
5. Wejdź w **Settings → Pages**. W sekcji *Build and deployment* wybierz **Deploy from a branch**, branch **main**, folder **/ (root)**, kliknij **Save**.
6. Po minucie lub dwóch na górze strony Pages pojawi się adres w stylu `https://twoja-nazwa.github.io/basik/`. To jest link do apki (ma `https`, więc mikrofon działa).

> Alternatywa: [app.netlify.com/drop](https://app.netlify.com/drop). Przeciągasz rozpakowany folder i dostajesz link. Aktualizacja: w panelu strony wejdź w **Deploys** i przeciągnij folder jeszcze raz.

---

## 🔄 Jak zaktualizować apkę

Dostajesz nową wersję jako `Basik.zip`. **Rozpakuj go** i wrzuć pliki na GitHub. Wystarczy nadpisać stare, nic nie trzeba usuwać.

### Sposób 1: przez przeglądarkę (najprościej)

1. Wejdź do swojego repo na GitHubie.
2. Kliknij **Add file → Upload files**.
3. Przeciągnij **wszystkie rozpakowane pliki** z nowej wersji (razem z folderem `screenshots`, jeśli jest). Pliki o tych samych nazwach zostaną nadpisane.
4. Na dole wpisz krótki opis, np. `Aktualizacja v3`, i kliknij **Commit changes**.
5. Odczekaj **1–2 minuty**. Postęp wdrożenia zobaczysz w zakładce **Actions** (kropka obok commita zmieni się z żółtej na zieloną).

### Sposób 2: przez git (jeśli masz zainstalowanego)

```bash
git clone https://github.com/TWOJA-NAZWA/basik.git   # tylko za pierwszym razem
cd basik
# skopiuj tu rozpakowane pliki nowej wersji, nadpisując stare
git add -A
git commit -m "Aktualizacja v3"
git push
```

### Sposób 3: GitHub Desktop

Sklonuj repo, skopiuj nowe pliki do folderu projektu, w programie wpisz opis zmian, kliknij **Commit to main**, potem **Push origin**.

### Jak sprawdzić, że aktualizacja weszła

1. Zamknij apkę całkowicie (na iPhonie przesuń ją w górę w przełączniku aplikacji) i otwórz ponownie **z włączonym internetem**.
2. Wejdź w **⚙︎ Ustawienia**. Na dole jest numer wersji, np. `Basik v3.4`.
3. Jeśli widzisz starą wersję, zamknij i otwórz apkę jeszcze raz. Apka najpierw pyta sieć o świeże pliki, więc zwykle drugie otwarcie wystarcza.

> ⚠️ **Nie usuwaj ikony z ekranu głównego iPhone'a, żeby „wymusić” aktualizację.** Na iOS usunięcie apki z ekranu kasuje też jej dane, czyli Twój postęp, XP, serię i własne stroje. Użyj tego tylko w ostateczności.

### Dla osób modyfikujących kod: checklista wydania

- Zmień numer wersji cache w `sw.js` (`const V = 'basik-v7'` → `'basik-v8'`), żeby telefony na pewno pobrały nowe pliki.
- Jeśli dodajesz **nowy plik** `.js`, `.css` lub obrazek, dopisz go do tablicy `ASSETS` w `sw.js` (żeby działał offline) i do `index.html`.
- Zaktualizuj napis z wersją w `app.js` (szukaj `Basik v3.4`).

---

## 💻 Uruchomienie na komputerze (test)

Mikrofon działa tylko na `localhost` albo `https`, więc nie otwieraj `index.html` dwuklikiem. W folderze projektu:

```bash
python -m http.server 8000
```

(albo `npx serve`), potem otwórz `http://localhost:8000` w Chrome. Widok telefonu: `F12` → ikona telefonu.

## 🗂️ Struktura

| Plik | Co robi |
|---|---|
| `index.html` | szkielet strony i zakładki |
| `style.css` | cały wygląd |
| `app.js` | lekcje, stroik, metronom, ustawienia |
| `practice.js` | zakładka Ćwicz: podkłady, nuty z mikrofonem, gryf na czas, dziennik |
| `extras.js` | trener rytmu, skale na gryfie, riff dnia, odznaki |
| `more.js` | trening interwałów, repertuar, słownik |
| `data.js` | stroje, rozdziały i pytania quizu |
| `lectures.js` | wykłady do lekcji |
| `pitch.js` | wykrywanie wysokości dźwięku (YIN) i narzędzia do nut |
| `sw.js` | service worker: działanie offline |
| `manifest.json`, `icon-*.png`, `apple-touch-icon.png` | instalacja jako aplikacja |
| `screenshots/` | obrazki do tego README |

## ✏️ Jak dodać swoje treści

**Nowy strój** (`data.js`, tablica `tunings`), od najgrubszej struny, zapis z oktawą:

```js
T('moj', 'weird', 'Mój strój', 'D1 G1 C2 F2', 'Opis wyświetlany pod nazwą.'),
```

Kategorie: `standard`, `heavy`, `light`, `weird`, `styles`, `songs`. Bemole zapisuj jako `Eb`, krzyżyki jako `F#`.

**Nowa lekcja** (`data.js`, w tablicy `lessons` wybranego rozdziału):

```js
{
  id: 'l22', icon: '🎵', title: 'Tytuł lekcji',
  tip: 'Krótkie podsumowanie.',
  ex: [
    C('Pytanie?', 'Dobra odpowiedź', ['Zła 1', 'Zła 2', 'Zła 3']),  // quiz
    F(1, 'C', 5),                                                   // znajdź nutę na gryfie
    N(0, 3, 5),                                                     // jaka to nuta
    E('higher'),                                                    // test słuchu
  ],
},
```

**Wykład do lekcji** (`lectures.js`, klucz = `id` lekcji):

```js
l22: [
  { h: 'Tytuł strony', p: '<p>Tekst HTML.</p>',
    fb:  { max: 5, pts: row(0, 0, 5, { root: E_ }) },   // gryf z nutami
    tab: T([[0, 0], [0, 3], [1, 5]]),                  // tabulatura
    snd: ['E1', 'A1'],                                 // przyciski z dźwiękiem
    pr:  { bpm: 60, beats: 4, sub: 1, txt: 'Zagraj to z metronomem.' } },
],
```

Po zmianach pamiętaj o checkliście wydania powyżej.

## ⚠️ Znane ograniczenia

- **Przełącznik wyciszenia iPhone'a** może wyciszać dźwięki generowane w apce (metronom, podkłady). Zostaw telefon z włączonym dźwiękiem.
- **Najniższe struny** (B, G0 i niżej) są trudne dla mikrofonu telefonu. Graj blisko przetwornika w cichym pomieszczeniu.
- Podkłady i „Bas gra za mnie” brzmią najlepiej na **słuchawkach**: głośnik telefonu nie oddaje niskich tonów.
- Presety „Pod piosenki” i „Gatunki” są **orientacyjne**. Sprawdź strój w tabach konkretnego utworu.
- Treści lekcji są dydaktycznym wprowadzeniem, nie zastąpią nauczyciela. Zalecenia o strunach i ustawieniu gryfu są ogólne.
- To aplikacja webowa (PWA), a nie natywna: nie wyświetli się w App Store i nie ma powiadomień push.

## 🛠️ Technologie

Czysty HTML, CSS i JavaScript. Bez frameworków i bez budowania. Web Audio API (dźwięk i mikrofon), service worker (offline), `localStorage` (postęp).

---

<p align="center">Zrobione z pomocą Claude. Miłej gry 🤘</p>
