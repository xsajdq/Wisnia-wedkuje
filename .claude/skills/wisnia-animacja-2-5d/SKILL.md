---
name: wisnia-animacja-2-5d
description: Tworzenie animowanych rolek Wiśnia Wędkuje w stylu 2.5D (ryby, wędkarz i przynęty jako ilustracje 2D w świecie 3D bez krawędzi, ujęcia pół na pół na tafli, przejścia falą, efekty dźwiękowe). Używaj przy każdym nowym filmie/makiecie 3D, przy dodawaniu gatunku ryby, postaci, przynęty albo lokacji, i gdy użytkownik mówi „jak film o okoniu 3D”, „w stylu 2D + 3D”, „animacja wędkarska”.
---

# Animacje 2.5D Wiśnia Wędkuje („Fishing Animation Universe”)

Silnik: `atlas3d/silnik.js` (+ `styl3d.css`). Film = plik `atlas3d/<film>.html`: importuje narzędzia z silnika, definiuje `SCENY`
i woła `uruchom({ sceny, liczba, tytul, dlugosc(n), tlo(n), kadry: [[scena, czas], …] })`.
Wzorce: `atlas3d/okon_gdzie.html` (9 scen po ok. 4 s) i `atlas3d/okon_jak.html` (poradnik, 7 scen, 90 s). Styl bazowy: skill `cartoon-3d-short` (tusz, toon, kamera),
ale bez Remotion: three.js w Chromium (SwiftShader), render klatka po klatce przez Playwright.

## Zasady użytkownika (obowiązują zawsze)
1. **Najpierw makieta** (9 kadrów + `_plansza.jpg`), potem film. Lektor tylko po akceptacji tekstu (patrz CLAUDE.md).
2. **Świat nie może wisieć w powietrzu.** Żadnych wyciętych dioram: teren ciągnie się po horyzont (brzegi, pagórki, las,
   mgła). Pod wodę zaglądamy ujęciem „pół na pół” na poziomie tafli albo kamerą pod wodą.
3. **Ryby nieprzezroczyste, tylko woda przezroczysta.** Postacie są na warstwie `POSTACIE` z własną maską w kompozycji,
   więc tusz świata ich nie przecina.
4. **Ryby nie wchodzą w dno, kamienie ani ponad taflę/lód.** `trzymajRybe()` sprawdza dno na całej długości ryby.
   Każdy nowy przeszkodzony obiekt (kamień, konar, gałąź) dopisuj do `kamienie` (x, z, r, top).
5. **Ryba płynie głową do przodu** (zwrot karty przez profil). Nie ustawiaj ruchu „tam i z powrotem” w krótkiej scenie
   ataku, użyj monotonicznego `ruch(t)`.
6. **Assety do wielokrotnego użycia**, dokładne modele i tekstury: postacie w `atlas3d/postacie.js`, przynęty
   w `atlas3d/przynety.js`. Nie rysuj postaci/przynęt w pliku sceny. Wygląd bohaterów się nie zmienia między filmami.
7. Każdy fakt w napisach ma źródło (`atlas3d/scenariusze/<film>.md`, sekcja „Celowo pominięte” dla wątpliwych).
8. Elementy na ekranie wchodzą razem z frazą (`data-od`), dymki wędkarza to humor, nie fakty.
9. **Rośliny i rekwizyty jak w rzeczywistości.** Każdą nową lub poprawioną roślinę obejrzyj z bliska (karta
   `atlas3d/rekwizyty.html`) i porównaj z wyglądem prawdziwego gatunku (kształt i proporcje liścia, ułożenie, kwiat).
   Liście pływające (grzybień, grążel) leżą NAD taflą (całe zielone, bez warstwy wody) i nie nachodzą na siebie.
10. **Branie**: przynęta znika w pysku (`przyneta.branie = { od, ryba }`), od tej chwili ryba jest na żyłce.
11. **Napisy nigdy na siebie nie nachodzą**: po każdej zmianie `node atlas3d/kontrola_napisow.mjs <film>`.
    Miejsca (filar, główka, górka, spad) pokazuj wskaźnikiem ze strzałką `wskaz()`, nurt jedną linią strzałek `nurtLinia()`.

## Biblioteki assetów
- `atlas3d/postacie.js`
  - `stworzOkonia({ wys, mina })`: części ogon, płetwy grzbietowe 1 i 2, odbytowa, brzuszna, ciało (z falą), piersiowa,
    źrenica i brew. `anim(t, { tempo, mina, patrz, kolce })`.
  - `stworzOkonia3D({ wys, mina })` (w scenie `okon3d(wys, o)`): okoń jako prawdziwa bryła jak szczupak – przekroje z profilu rysunku 2D,
    tekstura dookoła ciała, oczy-kule, 2 płetwy grzbietowe (kolce z wystającymi końcami, czarna plama z tyłu), `anat` = pęcherz pławny, pysk, oko
    (do nakładek „rentgen”). Karta kontrolna: `node atlas3d/render_karta.mjs karta_okon3d`. Brak jeszcze otwartej paszczy (atak) – stare filmy używają `okon()`.
  - `stworzWedkarza({ wys, zima, siedzi })`: „Ekspert”. Miny: spokojny, usmiech, zdziwiony, skupiony, mrug.
    `anim(t, { mina, podrywanie, glowa, reka })`, `czubek()` to punkt na żyłkę.
  - `stworzWedkarza3D({ wys, zima, siedzi })` (w scenie `wedkarz3d(wys, o)`): ten sam Ekspert jako bryły 3D na szkielecie (miednica, kręgosłup,
    barki, łokcie, nadgarstki, biodra, kolana). Pozy `POZY` (spokój, hol – oburącz, odchylony, ugięte kolana; trzyma; rzut) to zestawy kątów
    mieszane płynnie w czasie; wędka z 6 segmentów ugina się płynnie (waga holu). API jak 2D: miny, hol, rzut, trzyma, podrywanie (ruch nadgarstka);
    `czubek()`, `dlon()`. Karta: `node atlas3d/render_karta.mjs karta_wedkarz3d [--animacja]`. Stare filmy zostają przy `wedkarz()`.
  - `stworzPlotke3D`, `stworzUkleje3D` (bryły z profilu 2D, cechy z GATUNKI_KARP). Karta: `node atlas3d/render_karta.mjs karta_karp3d`.
  - `stworzPlotke({ wys })`: drobnica.
  - `narzedzia`: gladko, obrys, wypelnij, lg, czesc, odmiany, zloz. Każda nowa biblioteka rysuje tymi samymi funkcjami.
- `atlas3d/sprzet.js` → `SPRZET`: wędka (prosta / wygięta), kołowrotek (korbka się kręci), plecionka, przypon, dropShot,
  splawikRobak (`wodaY`: poziom wody na anteny). W scenie: `postaw(element(SPRZET.x({ dl }), st), x, y, z)`; `pokaz(m, od)` = wyskakuje w czasie.
- **Wędka spinningowa**: przelotki ZAWSZE po tej samej stronie blanku co kołowrotek (pod wędką), a ugięcie (hol)
  zawsze na tę samą stronę – szczytówka idzie w dół, w stronę przelotek. Dotyczy `sprzet.js` i ręki wędkarza w `postacie.js`.
- Wędkarz – pozy w `st`: `rzut` (postęp 0…1), `hol` (wędka wygięta, drży), `trzyma` (ręka do przodu, `postac.dlon()` = dłoń),
  `podrywanie`, `mina`. Ryba w rękach: `userData.bezKolizji = true`.
- `atlas3d/przynety.js` → `PRZYNETY`
  - twister, ripper, wahadłówka, obrotówka, wobler (malowanie: plotka, okon, firetiger), mormyszka.
  - `anim(t, { predkosc })`, `nos` to punkt wiązania żyłki.
- `atlas3d/rekwizyty.js` → `REKWIZYTY` (w silniku przez `wstaw()`): kamien (z mchem), rumosz, kloda (kora, słoje, kikuty),
  grzybien, grazel (liście bez nakładania – `bezNakladania`), rdest (ziemnowodny, różowe kłosy), rdestnica, rogatek,
  palka (taśmowate liście + kolba), trzcina (liście łukowe `liscLukowy`, puszysta wiecha bez tuszu). Ogonki i części pod wodą
  na warstwie NOINK (3) – bez konturu, giną w toni. W scenie: `grzybienie/grazele/rdestPlat/rdestnice/rogatki/trzciny/palki/kamien/rumosz/konar`.
- Karta rekwizytów: `node atlas3d/render_makieta.mjs rekwizyty` (zbliżenia każdej rośliny, brzeg, dno).
- Karty kontrolne: `node atlas3d/render_karta.mjs` (postacie) i `node atlas3d/render_karta.mjs przynety`.
  Po każdej zmianie assetu wyrenderuj kartę i obejrzyj ją.

### Nowy gatunek / postać / przynęta
- Gatunek: funkcja `stworzX` w `postacie.js` według wzoru okonia. Wymagania:
  - rysunek w widoku z boku, głowa w prawo, środek układu w środku ciała;
  - osobne części z piwotami: ogon u nasady, płetwy u podstawy, źrenica;
  - anatomia z FishBase lub Wikipedii: kształt pyska, układ i liczba płetw, ubarwienie, łuski, linia boczna;
  - miny tylko przez brew i źrenicę, bez ludzkich kończyn.

  Dodaj gatunek do karty postaci.
- Postać (Amator, Stary wyjadacz): ta sama konstrukcja co Ekspert (głowa z odmianami min, tułów, nogi, ręka z wędką).
  Ustal stałe cechy w komentarzu (twarz, ubranie, paleta) i nigdy ich nie zmieniaj.
- Przynęta: nos w prawo, dopisz ją do `PRZYNETY` i do karty przynęt. **Precyzja mocowań**:
  - część nośna obraca się wokół oczka na żyłkę (`nos`), więc żyłka zawsze trafia w oczko;
  - elementy doczepione (ogonek, kopyto, kotwice, paletka) są dziećmi części nośnej (`podepnij`), z piwotem w punkcie mocowania;
  - bryły sztywne (wobler + ster, blacha) to jedna część;
  - hak główki jigowej: z grzbietu gumy okrągłym łukiem w górę, końcówka z grotem RÓWNOLEGLE do przynęty, w stronę główki;
  - kotwice w obrotówce, woblerze i blasze są duże (r ok. 44 w pikselach projektu);
  - wobler kołysze się na boki (skrót długości + lekki przechył), nie tylko góra–dół;
  - po zmianie: `node atlas3d/render_karta.mjs przynety --animacja` i obejrzyj MP4.
- **Żyłka w scenach** (`zylka`): od przynęty zawsze wychodzi w bok (styczna pozioma wzdłuż osi przynęty), potem łukiem
  do szczytówki. Mormyszka: zawsze pionowo z przerębli. Żyłka to cienka rurka na warstwie POSTACIE (widoczna, z własną głębią).

## Scena (`atlas3d/<film>.html`)
- Świat:
  - `swiatJezioro({ snieg, zlota })` albo `swiatRzeka()` (z zatoką `ZATOKA` i zatopionym drzewem);
  - teren z funkcji `TEREN(x, z)`, las z instancji, tafla, lód;
  - rekwizyty: `pomost`, `konar`, `zatopioneDrzewo`, `kamien`, `roslinaWodna`, `grzybienie`, `trzciny`;
    jezioro: `swiatJezioro({ gorka: { x, z, r, top } })` (podwodna górka); rzeka: `glowka`, `most`, `podmytyBrzeg`;
    tor przynęty: `sciezka(pts)` (kreski, `ustaw(0…1)`, `punkt(f)`) – odcinki proste.
- Pory dnia: `LATO`, `ZLOTA` (świt i zmierzch), `ZIMA` (lód, ciemniejsza woda). `TINT` i `TINT_WODA` barwią postacie,
  żeby pasowały do światła.
- Kamera: `kam(p0, cel, { p1, l1, najazd, orbita, stalaY, fov, panorama, klucze: [[czas, pozycja, cel], …] })`. Ujęcie pół na pół to `stalaY: 0`.
  Zimą kamera jest tuż nad cienkim lodem przy przerębli (`stalaY: .14`).
- **Kadrowanie w pionie**: poziome pole widzenia to tylko ok. 30° przy `fov: 48`. Obiekt 2 m w bok w odległości 5 m
  wypada z kadru. Kluczowe obiekty stawiaj na osi kamera → cel, a pozycje sprawdzaj rzutowaniem (`v.project(camera)`).
- Efekty (wołaj po `kam`, bo używają `OBSZAR`): `babelki`, `mul` (z `nurt` w rzece), `promienie`, `kregi`, `wazka`,
  `snieg`, `przedplan` (rośliny i kamienie na pierwszym planie). Żyłka: `zylka(wedkarz, cel, splawik, { typ, dl })`.
- Napisy: chip, h1, opis i karty z `data-od`. `etykieta(tekst, x, y, z, klasa, od, do)` dla etykiet w świecie
  i dymków (`klasa 'dymek'`, tekst krótki, dwie linie). U góry jest pasek postępu 9 scen.
- Przejścia: `window.ustawPrzejscie(jpg)`. Render podaje ostatnią klatkę poprzedniej sceny, a nowa odsłania się falą.

## Render i kontrola
```
node atlas3d/render_makieta.mjs <film>                 # 9 kadrów + _plansza.jpg (makieta do akceptacji)
node atlas3d/render_makieta.mjs <film> 3,5             # wybrane kadry
node atlas3d/render_makieta.mjs <film> --animacja      # niemy podgląd ruchu
node atlas3d/render_makieta.mjs <film> --film --dl 4.3 # film z SFX (audio/sfx) i tłem, bez lektora → wideo/<film>_bez_lektora.mp4
ffmpeg -i wideo/<film>_bez_lektora.mp4 -af ebur128 -f null -   # głośność ok. -15/-16 LUFS
```
Silnik i czas (od 11.2026): `atlas3d/przegladarka.mjs` uruchamia Chromium na Xvfb z Mesa llvmpipe (ok. 3,5× szybciej niż SwiftShader,
ten sam obraz) i zapisuje klatki przez CDP (0,08 s zamiast 2,7 s). Razem ok. 0,7–1 s na klatkę 720p (wcześniej ok. 5,8 s).
`SILNIK=swiftshader` wymusza starą ścieżkę. Długie rendery uruchamiaj w tle.
- Film renderuje się PO SCENACH do `atlas3d/out/<film>/sceny_*/sNN.mp4` (PNG → x264 od razu crf 20 / preset slow / tune animation – jedno kodowanie, plik < 100 MB, bez przekodowania na końcu) i skleja na końcu.
  `--wznow` pomija gotowe sceny (po awarii), `--wznow --popraw 5,7` renderuje od nowa tylko te sceny.
- Kontrola kadrów: co 12. klatkę liczona jest statystyka pikseli; czarne/białe plamy (błąd renderu) są wypisywane na końcu jako UWAGA.
- Silnik zwalnia poprzednią scenę (`zwolnijScene`) – pamięć stoi na ok. 2,4 GB, cały film idzie w jednym ciągu.
QA po każdej zmianie:
1. Plansza: czy na każdym kadrze widać rybę, wędkarza i przynętę, czy nic nie jest ucięte ani zasłonięte tekstem.
2. Wycinki 1:1 (PIL crop) najważniejszych miejsc.
3. Z filmu wytnij klatki co ok. 2 s (`fps=1/2.2,tile`) i sprawdź przejścia oraz zwroty ryb.

**Przed renderem**: `node atlas3d/diagnostyka.mjs <film> <scena> <czas…>` – lista elementów z pozycją na ekranie; `!!` = poza kadrem.
`node atlas3d/kontrola_napisow.mjs <film> [krok] [scena]` – nakładanie napisów, napisy ucięte krawędzią kadru oraz napisy zasłaniające sprzęt, przynęty i wędkarza (prostokąt bryły – zgłoszenie zawsze potwierdź na kadrze `kadr.mjs`). Zasada użytkownika: nic nie może niczego przykrywać. `node atlas3d/kontrola_strzalek.mjs <film>` – czy każda strzałka trafia w obiekt (promienie z kamery); strzałki celowo w toń oznacz `wToni()`. Po kontroli i tak obejrzyj kadr: narzędzie nie wie, czy trafiony obiekt to ten z etykiety (filar, główka…). `window.teren(x, z)` – głębokość dna
(rośliny wodne stawiaj na płyciźnie, np. półka jeziora x < −12 ok. 1,5 m). Etykieta jadąca za rybą: `wskaz(...); przypnij(ryba, [dx, dy, dz])`.
`render_makieta.mjs <film> 3,5` – liczby to numery KADRÓW z listy `kadry`, nie scen.

## Pułapki, które już się zdarzyły
- Brokat i inne „kropki” rysowane po wypełnieniu zmieniają bieżącą ścieżkę Canvas: przed `obrys()` narysuj kształt jeszcze raz.
- Ster woblera jako osobna część „pływał” względem korpusu: musi być w tej samej bryle.
- Ujęć z dwoma ważnymi miejscami (np. nurt i zatoka) nie mieści pionowy kadr: użyj panoramy (`kam(..., { l1, panorama: true })`)
  i licz rzuty `window.rzut(x, y, z)`, zamiast ustawiać kamerę na oko.
- Diorama z przekrojem wyglądała na wyciętą: użytkownik ją odrzucił. Zostaje świat ciągły.
- Tusz rysowany na całym obrazie przebijał przez ryby: potrzebna maska postaci (`rtM`).
- Przy wolnym pływaniu `tanh(v*3)` ustawiało rybę bokiem: używaj `tanh(v*30)`.
- Dymki i etykiety nad głową wędkarza wychodzą poza kadr albo wchodzą pod nagłówek: kotwicz je obok głowy.
- Małe przynęty (realne 10 cm) giną w toni: w kadrze stylizuj je większe (0,4–0,6 m) i bliżej kamery.
- Obiekty pod wodą widziane znad wody wychodziły niebieskie (przykrywała je półprzezroczysta tafla), a ryby były kolorowe –
  `zanurzone()` w silniku rysuje obiekty całkowicie zanurzone PO tafli (pal pod wodą ma ten sam brąz co nad wodą). Dno zostaje pod taflą.
- Ujęcie pół na pół: kamera na y = 0 widziała taflę od spodu „na krawędź” (niebieski pas na brzegu) – tafla jest ukrywana, gdy |y kamery| < 0,12.
- Ryba 3D z „dwiema warstwami” od tyłu: płetwy i ogon dostawały grubość z sumy sylwetki. Objętość liczona tylko z bryły (`bryla`, domyślnie największa część), płetwy cienkie.
- Kontur ryb: zostaje ten z rysunku (jak w 2D – użytkownik go lubi). Obrysy z kompozycji i otoczka 3D wyglądały gorzej – odrzucone.
  Żeby kontur nie robił kreski na boku, ryba obraca się najwyżej ok. 30° od profilu (`const g = .5` w silniku).
- Rośliny nie mogą wchodzić w siebie (trzciny w grzybienie): kępy stawiaj z odstępem większym niż suma ich rozrzutów; trzciny i pałki w wodzie (0,2–0,6 m), nie na piasku.
- Liście grzybienia z brzegiem wygiętym w dół chowały się pod taflę („zalane” liście) – brzeg tylko do góry, liść y ≥ 0,02.
- Obrys `Shape` z powtórzonym punktem startu psuł triangulację (rysował się tylko klin) – `closePath()` bez dublowania.
- Pale pomostu bez konturu (NOINK) wyglądały na przezroczyste – użytkownik odrzucił. Konstrukcje (pale, filary, kłody) zawsze lite, z konturem; NOINK tylko dla cienkich ogonków roślin, wiech i drobnych kamyczków.
- Górka jako `sm()` dawała płaski stół z prostymi krawędziami – używaj kopca `(1 − d²)²`; siatka terenu 380 oczek.
- Zwrot ryby w makiecie liczony z poprzedniej klatki był błędny – prędkość z `ruch(t − 1/30)`.
- Komentarz `//` wstawiony w środek jednolinijkowego kodu zjada resztę linii – komentarze zawsze w osobnej linii.
- `alphaTest` w częściach postaci ok. 0,35: półprzezroczyste płetwy (alfa 0,8) zostają, cień kontaktowy ma własne ustawienia.

## Pomysły na kolejne filmy (backlog)
- Postacie Amator i Stary wyjadacz (humor, pytania). Gatunki: szczupak, sandacz, karp, sum, kleń, płoć.
- Ujęcie z perspektywy ryby, śledzenie przynęty kamerą, zbliżenie na pracę przynęty z podpisem.
- Pracownia wędkarska (wnętrze 3D), przekroje zestawów (grunt, koszyk zanętowy, przypony).
- Plansza-ściągawka na końcu (podsumowanie do zapisania), ikony w napisach, mapa głębokości.


## Płynność ruchu (zasada stała)
- Ruch NIGDY nie jest przyspieszany ani zwalniany pod lektora: `uruchom({ ruchRzeczywisty: true, ... })` – animacja w czasie rzeczywistym,
  do słów przypinane są tylko chwile (napisy, dźwięki, start akcji przez `T(x)`; `P(r)` – odwrotnie). Za krótka scena → pauza w lektorze.
- Miejsca w tym samym świecie pokazujemy jednym ciągłym ujęciem: `ciagla: n => …` (bez fali), w scenie `ujecie(start_w_ujęciu)`,
  wszystkie obiekty ujęcia budowane w każdej scenie tak samo (czas ruchu = czas całego ujęcia), kamera: klucz 0 = koniec poprzedniej sceny,
  szybki przelot ~1–2 s (łuk `[t, poz, cel, przez]`), obiekty spoza aktualnego miejsca chowane `okno()` tylko poza kadrem.
  Kontrola: `node atlas3d/kadry_scen.mjs <film> <katalog> n:koniec n+1:0` – oba kadry identyczne.
- Każda postać (ryba, mewa, ważka, wędkarz, przynęta) porusza się płynnie: ciągła pozycja i prędkość, bez nagłych zmian kierunku.
- Kierunek: z prędkości w oknie czasu (np. ±0,12 s) albo z limitem prędkości obrotu; nie `lookAt` do punktu, który przeskakuje.
- Pozy (skrzydła, paszcza, płetwy): mieszanie wag 0..1 (`zloz`, `szyb` w `REKWIZYTY.mewa`), nie przełączniki true/false.
- Nurek mewy (`mewy()` w silnik.js): wysokość opada profilem cos na torze krążenia; krąg na wodzie tam, gdzie mewa faktycznie dotknęła wody.
- Kontrola: fragment 10 fps (`fragment.mjs`) w miejscu zwrotu/nurka, obejrzany klatka po klatce.

## Atak na przynętę (`atak()` w silnik.js)
`atak(w, ryba, tor, { ts, typ, dl, odleglosc, zryw = .2, zasadzka, od, dojscie, potem, walkaDo })`
- `tor(t) → [x,y,z]` – prowadzenie przynęty; ryba idzie za nią (pysk `odleglosc` m za przynętą) albo czeka w `zasadzka` do chwili `od`.
- `ts` – chwila chwycenia: ostatnie `zryw` s to przyspieszenie (od prędkości przynęty do kilku m/s), paszcza otwiera się ok. 0,09 s przed `ts`
  (pełne otwarcie ok. 0,05 s), w ostatnich 0,05 s przynęta jest zasysana do paszczy i zostaje w pysku nosem na zewnątrz.
- Żyłka: od oczka przynęty; po `ts` w ok. 0,25 s przechodzi z łuku prowadzenia w napiętą linię holu. Wędkarz od `ts + 0,15` w holu.
- `potem(t)` – tor ryby po chwyceniu (ucieczka, hol); `walkaDo` – jak długo ryba szarpie łbem.
- Test: scena 28 w `szczupak_gdzie.html` (`node atlas3d/render_makieta.mjs szczupak_gdzie 28 --film --skala 0.6667`).

## Kontrola płynności i jakość (od 11.2026)
- `node atlas3d/kontrola_ruchu.mjs <film> <scena>` – klatka po klatce: skoki prędkości i nagłe zwroty ryb, postaci, przynęt i kamery.
  Wyjątek celowy: zassanie przynęty do paszczy (ok. 0,05 s) w `atak()`.
- Render filmu: supersampling (`--ss 1.5`) i rozmycie ruchu (`--rozmycie`: 6 pod-klatek w oknach `ROZMYCIE` i przy szybkim przelocie kamery) tylko na życzenie – wydłużają render;
  dźwięk stłumiony pod wodą, efekty `ogon`/`lyk`/`hamulec` przypięte do ataku.
- Wędkarz 3D kręci kołowrotkiem: `st.korba` (wędka w prawej ręce, kołowrotek pod wędką, lewa dłoń na gałce z IK dwóch kości, pozy `korba`/`korbaHol`
  dobrane pomiarem: dłoń na gałce, dłonie ≥ 16 cm od siebie, dłoń ≥ 12 cm od wędki, wędka ≥ 32 cm od głowy), `st.obrotyKorby` (domyślnie 1,1 obr./s).
- Przynęta w pysku obraca się razem z głową ryby (bez przeskoku przy zawracaniu).

## Zasady użytkownika z filmu o szczupaku (11.2026)
- **Dłonie: kciuk i palce jak w prawdziwej dłoni.** Kciuk od wewnątrz → palce w dół; kciuk w górę → palce do wewnątrz;
  kciuk na zewnątrz → palce w górę. Kciuk zmienia położenie TYLKO obrotem całej dłoni wokół przedramienia
  (`st.ulozL`/`st.ulozP`: 'wew' | 'gora' | 'zew' | 'gw'), nigdy przez przełożenie kciuka w geometrii. Kciuk wyrasta u nasady dłoni
  (przy nadgarstku), a jego koniec jest lekko zagięty w stronę palców. Przedramię i dłoń to osobne bryły dobrze połączone w nadgarstku.
- **Trzymanie przedmiotów:** palce zaciśnięte wokół przedmiotu (`st.chwytL`/`st.chwytP`). Szczypce: między kciukiem a palcem wskazującym
  (`st.chwytKP`), w jednej linii z przedramieniem, nadgarstek lekko zgięty w dół (`st.zgiecieP`), kciuk między pionem a środkiem ciała (`'gw'`).
  Ręce nie przecinają się ani nie wchodzą w ciało; strona L modelu to +x.
- **Chwyt wędki (decyzja użytkownika, 12.2026): ZAWSZE** kciuk wyprostowany wzdłuż wędki w stronę szczytówki, a wędka leży
  między kciukiem a czterema zgiętymi palcami, które obejmują ją od spodu (`st.wzdluzP: true`, `st.chwytP` ≈ .95). Sprawdzaj to
  na zbliżeniu dłoni w każdym filmie z wędką.
- **Zasady z Rybiej Nauki 02 (12.2026)** – każda poprawka użytkownika od razu staje się regułą:
  obrysy tuszu gładkie (wygładzanie w shaderze kompozycji, kontrola zbliżeniem 1:1 dłoni); żyłka od oczka przynęty (`przyneta.nos`), maks. 3 px;
  rośliny nie rosną przez pomost/łódkę (`bezRoslin`, `pomost()` robi to sam); kamera pod wodą nigdy pod dnem (`TEREN` + zapas 0,45);
  oznaczenia skali w wodzie (pasy głębokości) przez całą szerokość kadru; napisy i grafiki nie zasłaniają bohatera.
  Ryba z `userData.ruch` patrzy w punkt tylko, gdy `patrzNa` zwraca sama funkcja `ruch()` (ustawienie `ryba.patrzNa` obok jest nadpisywane); po makiecie sprawdź, czy ryba patrzy tam, gdzie mówi lektor.
- **Przynęta w dłoniach (RN05, decyzja użytkownika):** łokcie zgięte, dłonie przed piersią; prawa trzyma główkę kciukiem i palcem wskazującym (`st.chwytKP`, `ulozP: 'gw'`),
  guma leży na otwartej lewej (`ulozL: 'zew'`, `chwytL` ≈ .05), główka widoczna przed opuszkami; nigdy zaciśnięte pięści przy biodrach. Płynne wejście ułożenia: `st.ulozWL`/`st.ulozWP` 0..1.
  Wyjęcie z kieszeni kamizelki i rzut: wzór `CHWYT_14`, `CHWYT_P`, `DLON_L` w `atlas3d/zapach_film.js`.
- **Podgląd z wyborem scen:** nazwy scen w polu `nazwa` w `data/nauka/<g>.json`; po zmianie `odtwarzacz.js` przetestuj skoki także w czasie odtwarzania.
- **Przedmioty skądś się biorą.** Nic nie pojawia się nagle w rękach ani w kadrze. Rekwizyt (szczypce, mata, podbierak, wędka, ryba)
  leży wcześniej w widocznym miejscu, także w poprzednich scenach tego miejsca. Postać po niego sięga, chwyta go, a po użyciu odkłada.
  Na cięciu między scenami obiekty nie znikają i nie pojawiają się.
- **Ryby pod wodą widziane znad tafli:** ciało, płetwy i ogon jednakowo przygaszone kolorem wody (płetwy nie mogą być jaskrawsze).
- **Ryba wyjęta z wody (mata, miarka):** leży na boku, bokiem do kamery, BEZ animacji pływania (`ryba.spokoj`, `ryba.zamroz`).
- **Wędkarz w łódce (`REKWIZYTY.lodz` na y = .2, `wedkarz3d(..., { siedzi: true })`):** początek postaci = stopy; stawiaj go na y ok. 0 (stopy w kadłubie), nigdy niżej – stopy nie mogą wychodzić przez dno. Sprawdź kadr spod wody.
- **Paszcza z boku:** prześwit między szczękami (nie czarny klin); po chwyceniu przynęty pysk zamknięty przez cały hol.
- **Teleporty ryb:** przy zgłoszeniu skoku wypisz pozycje co 0,1–0,2 s (`window.zbuduj(n)`, `window.klatka(t)`) zamiast poprawiać na oko.
  Bez progów (`if`) w kierunku i pozycji, tylko płynne mieszanie. Po poprawce sceny przerenderuj też następną scenę ciągłą.
- **Komentarz `//` w środku jednolinijkowego kodu połyka resztę linii.** Komentarze na końcu linii albo w `/* */`.

## Lektor i długość scen
- **Lektor płynie scena w scenę (decyzja użytkownika)**: tekst ma brzmieć naturalnie, jak opowieść, a nie jak lista osobnych kart. Każda scena (poza hookiem) zaczyna się łącznikiem, który wynika z poprzedniej („Bo…”, „I to właśnie…”, „A drapieżniki?”, „Tylko że…”, „No dobrze, a…”, „Zresztą…”), a scena może kończyć się pytaniem, na które odpowiada następna. Bez sztywnych wejść typu „Człowiek ma…” po zupełnie innym temacie. Wzór: `data/nauka/kolory.json` (RN03).
- **Fakty na 100% (decyzja użytkownika)**: każda liczba i każde zdanie lektora musi wynikać wprost ze źródła; dane fizyczne (gęstość, prędkość dźwięku, opór akustyczny itp.) bierz z wartości źródłowych w tych samych warunkach (np. 20 °C), przelicz sam i zapisz wyliczenie w scenariuszu (sekcja „Fizyka…”/„Fakty”). Sprawdź też wyjątki (np. „anomalna przezroczystość” tafli – Godin 2006) i czy dotyczą sytuacji z filmu. Słowa zgodne ze źródłem („increased swimming activity” → „bardziej ruchliwe”, nie „niespokojne”); co jest wnioskiem, a nie wynikiem badania – opisz w „Wnioski i uproszczenia”. Wzór: `nauka/scenariusze/sluch.md` (RN04).
- **Tablice i schematy dopracowane (decyzja użytkownika)**: plansze wyjaśniające (przekroje, schematy narządów, porównania liczb) to karta z ciemnym nagłówkiem, gradientami i czytelnymi etykietami bez nachodzenia; elementy wchodzą przy słowach lektora, a zjawisko jest animowane (np. otolit spóźnia się względem woreczka, impuls biegnie kosteczkami Webera). Porównania liczb jako kafle (duża liczba + podpis), nie drobny tekst w wierszu. Wzór: `atlas3d/sluch_film.js` (`UCHO_SVG`, `WEBER_SVG`, `.rownanie`, `.kafle2`).
- **Rekwizyty dopracowane jak postacie (decyzja użytkownika)**: po makiecie przejrzyj kadry i popraw każdy element, który odstaje od reszty (np. silnik zaburtowy: zaokrąglona pokrywa z pasem, kolumna, płyta antykawitacyjna, gondola ze śrubą, imadło na pawęży, rumpel z manetką, obrys `otoczka(g, .008)` – wzór `silnikZaburtowy()` w `atlas3d/sluch_film.js`). Żadnych „klocków” z samych prymitywów bez obrysu.
- **Różne gatunki w kadrze, nazwana ryba wpływa przy swoim słowie (decyzja użytkownika)**: nie tylko okoń i szczupak – w tle pływają inne modele (leszcz3d, karas3d, lin3d, klen3d, wzdrega3d, ukleja3d…), zgodnie z treścią (np. przy aparacie Webera tylko karpiowate). Gdy lektor wymienia gatunek („Karp i płoć”, „Okonie…”, „A szczupaki?”), ta ryba wpływa w kadr albo kamera ją mija dokładnie przy tym słowie (płynny tor, głową naprzód, nad dnem, nie za kafelkiem). Ryby tła spawnuj tylko w scenach, gdzie pasują (żeby nie wpadały w inne ujęcia). Wzór: `plyw()` w `atlas3d/sluch_film.js`.
- **Postać nigdy nie pojawia się ani nie znika (decyzja użytkownika)**: gdy bohater zmienia miejsce (np. z pomostu do łódki), pokaż przejście w kadrze: obrót, chód (`st.chod/st.krok`, trapezowy profil prędkości), krok nad burtą łukiem, klęknięcie (`st.kleczy`). W łódce postać jest DZIECKIEM łódki (`lb.add(w)`, pozycja w układzie łódki, łódka ustawiana funkcją z `.dwa = true` przed postaciami) – kołysze się, przechyla i płynie razem z nią. Kolejne sceny dzieją się tam, gdzie postać jest (kamera jedzie do niej), bez powrotu „z niczego”. Wzór: `BOHATER()` w `atlas3d/sluch_film.js`.
- **Kafle porównań jednoznaczne, bez pustych miejsc (decyzja użytkownika)**: dwa kafle nie mogą mieć tego samego podpisu przy różnych wartościach (np. oba „najlepszy słuch”) – pisz, co liczba znaczy dla każdego („najlepiej słyszy”, a pod spodem różnica: „bardzo czuły…” / „tylko niskie tony…”). 4 kafle z ikonami = siatka 2×2 z dużą ikoną (ok. 104 px) obok tekstu, nie wąski rząd. Siatkę 2×2 zawsze WYŚRODKUJ w poziomie na ekranie (równe marginesy po obu stronach, z zachowaniem prawych 230 px strefy bezpiecznej – np. kafle węższe), nie przy lewej krawędzi jak w RN04 sc. 6 (decyzja użytkownika). Schematy geometrycznie staranne (np. słoje otolitu współśrodkowe).
- Akapity tnij w NAJCICHSZYM punkcie między ostatnim słowem a pierwszym słowem następnego akapitu (okno ±0,12 s, ramki 20 ms),
  a nie według czasów słów ze Scribe (są ok. 0,1 s za późne). Akapit nie może kończyć się sylabą następnego ani ucinać własnej pierwszej głoski.
  Wzór: `narzedzia/lektor_szczupak_v5.py` (punkty cięć w `audio/<film>/ciecia_v5.json`).
- Sceny dopasowane do głosu: kończą się ok. 0,35–0,5 s po lektorze, bez pustej ciszy. Nie skracaj przed końcem akcji
  (atak, podbieranie, chwyt) ani zanim da się przeczytać kartę (ok. 1,8 s od wejścia).
- Jedna generacja ElevenLabs na tekst (limit 5000 znaków → dłuższy tekst w częściach). Nie generuj ponownie, jeśli nagranie jest poprawne.

## Napisy bez skakania
- `.etk` pozycjonowane przez `translate3d` (subpiksele). Podpis przypięty do ryby nie powtarza jej falowania (wygładzanie pionu).
  `rozsunNapisy` przesuwa płynnie z histerezą, karty wchodzą easeOutCubic bez sprężynowania (po wejściu `transform: none`).
- Wersja na telefon: `-preset slower -tune animation`, żeby tekst nie pulsował przy kompresji.

## Wersje filmu
- Oryginał całego filmu zostaje pod swoją nazwą. Poprawki renderuj tylko w zmienionych scenach (`--wznow --popraw <lista>`),
  a wynik zapisuj pod inną nazwą. `render_makieta.mjs` zawsze zapisuje do `wideo/<film>_youtube_<wys>p<fps>.mp4`, więc przed renderem
  fragmentu zrób kopię oryginału i sprawdź, czy wynik jest świeży.
- Testy: 480p (`--skala 0.45`) przy 12 kl./s. Finał: `--poziom --fps 24` (1080p), ok. 0,5–0,9 s na klatkę na GTX 1060.
- Podgląd wysyłany na telefon: poniżej 30 MB.
- **Modele ryb muszą przypominać prawdziwe gatunki (decyzja użytkownika)**: każdy gatunek w `GATUNKI_KARP` (postacie.js) ma własny `obrys` (górna/dolna krawędź ciała z proporcji prawdziwej ryby: wysokość, trzon ogona, długość głowy), własny kształt ogona (`KSZTALT_OGONA`), położenie, wysokość i kształt płetw oraz kolory ze zdjęć (Wikipedia/FishBase). Nowy gatunek: dopisz dane, wyrenderuj `node atlas3d/render_karta.mjs karta_ryby3d` i porównaj sylwetkę ze zdjęciem. W scenach: `leszcz3d, karp3d, lin3d, karas3d, klen3d, wzdrega3d, bolen3d, brzana3d, pstrag3d, sum3d` (lub `ryba3d(gat, wys)`) z `silnik.js`.
- **Kontrola ryby pojedynczo (decyzja użytkownika)**: każdy gatunek sprawdzaj osobno kartą `node atlas3d/render_karta.mjs "karta_ryba?gat=<gat>"` (bok, z góry, 3/4, zbliżenie głowy): ogon musi płynnie przechodzić w trzon (nasada płetwy = wysokość trzonu, bez kreski w poprzek), głowa klinem od pokrywy do pyska (`glowa`, `glowaP` > 1 = tępa), nie kula, bez schodka na karku; proporcje długość/wysokość jak u prawdziwej ryby.
- **Obrys ciała mierzony ze zdjęcia (decyzja użytkownika)**: górna i dolna krawędź tułowia NIE są symetryczne (np. lin ma wygięty grzbiet i prosty brzuch), a pysk bywa szpiczasty. Obrys każdego gatunku mierz z wyciętego zdjęcia: `python3 narzedzia/obrys_ryby.py assets/ryby/<zdj>.png --glowa L|P --podglad o.png` (obejrzyj podgląd: krzywa po ciele, bez płetw; przy wygiętej rybie `--trzon`, przy niepewnym brzegu niższy `--stopien`/`--stopien-dol`) i wpisz wynik jako `obrysZ` + `obrys: [gora, dol]` w `GATUNKI_KARP`. Potem złóż porównanie zdjęcie nad modelem (bok z `karta_ryba?gat=<gat>`) i sprawdź: proporcje, trzon ogona (zwężony jak na zdjęciu), wysokość płetw (płetwy niższe niż „rekinie”, odbytowa leszcza długa), oko wewnątrz głowy, nie na krawędzi.
- **Kształt i płetwy = średnia z kilku prostych zdjęć (decyzja użytkownika)**: obrys ciała i płetwy (G grzbietowa, O odbytowa, B brzuszne, T ogon) bierz tylko ze zdjęć, na których ryba leży w 100% płasko i prosto (zgięcie ≤ 0,03 – `obrys_ryby.py` sam odrzuca wygięte), z co najmniej 5–6 zdjęć, i uśredniaj: `python3 narzedzia/obrys_ryby.py a.png:L b.png:P … --json $S/k.json --podglad $S/g.png`, potem `python3 narzedzia/wpisz_obrys.py <gat> $S/k.json` (wpisuje `obrysZ`, `obrys`, `pletwyZ`; płetwa ze zdjęć tylko, gdy wykryta na ≥ 3 zdjęciach). Płetwę, która na zdjęciach wychodzi źle (złożona grzbietowa karpia/karasia, długa odbytowa suma zrośnięta z ciałem w wycięciu), usuń z JSON – zostaje parametryczna. Porównaj nakładkę średniej z bokiem modelu.
- **Przód i tył ryby zawsze pewne (decyzja użytkownika)**: przy każdym zdjęciu podawaj stronę głowy (`:L`/`:P`) i obejrzyj wycięcie; `obrys_ryby.py` porównuje ją z sylwetką i wypisuje `UWAGA … sprawdź podgląd!` – każde ostrzeżenie wyjaśnij wzrokowo (u suma automat bywa zawodny, ale raz miał rację). Za małe zdjęcia (< ok. 400 px) odrzucaj.
- **Wzór od użytkownika ma pierwszeństwo (decyzja użytkownika)**: gdy użytkownik da ilustrację/zdjęcie gatunku („zrób mocno na tej podstawie”), mierz obrys i płetwy tylko z niego, a kolory (grzbiet, boki, brzuch, płetwy), cętki (`cetkiG` na grzbietowej, `kolGrzb`, `kolTluszcz`), oko i pysk dopasuj do wzoru; wzór zapisz w `assets/ryby/wzory/`, porównanie wzór/model wyślij użytkownikowi. Pstrąg potokowy = `assets/ryby/wzory/pstrag_ilustracja.jpg`.
- **Płetwy = środek między zdjęciami a wzorem anatomicznym (decyzja użytkownika)**: płetwy ze zdjęć bywają złożone lub zniekształcone, ale sam wzór odchodzi za daleko od prawdziwych ryb. Dlatego: `python3 narzedzia/pletwy_wzor.py <gat> --zdjecia $S/m/<gat>/k.json` (waga zdjęć 0,5: położenie nasady ORAZ kształt brzegu uśrednione punkt po punkcie; miejsce płetw jest ważne – bierz je ze zdjęć). Tylko płetwę, która na zdjęciach jest ewidentnie złożona (np. grzbietowa karpia), wyłącz `--bez G`. Wzory w `WZORY` (`pletwa(uf, ur, H, brzeg, sk, rog)`, `brzuszna(uf, L)`, `ogon(...)`): płetwy odchylone do tyłu (przedni brzeg ok. 45–50°, nigdy pionowe „nogi”), brzuszne wachlarzem wzdłuż brzucha, brzeg zgodny z gatunkiem (kleń wypukły, boleń/wzdręga wklęsły). Wynik porównaj z nakładką zdjęć.
- **Obrys części ze wzoru: tułów, głowa i płetwy OSOBNO (decyzja użytkownika)**: gdy model jest „koślawy”, obrysuj wzór (ilustracja/zdjęcie od użytkownika) częściami: `python3 narzedzia/obrys_czesci.py <wyciecie.png> <punkty.json> <podglad.png> wynik.json` – w `punkty.json` nasady płetw (G, A tłuszczowa, T, O, B), wielokąt piersiowej `P` (leży na tułowiu), linia pokrywy skrzelowej `glowa` (→ `c.glowa`), `broda` (zamknięta paszcza, gdy wzór ma otwartą), `nasada_ogona_x`, `os_y`. Podgląd z kolorowymi obrysami pokaż użytkownikowi. Piersiowa z obrysu: `pletwyZ.P` (płasko przy boku, tył odchylony od ciała). Wzór pstrąga: `assets/ryby/wzory/pstrag_punkty.json`.
- **Głowa i pysk bez garbów (decyzja użytkownika)**: wartości obrysu ku pyskowi muszą maleć coraz szybciej (gładki stożek, zaokrąglony tępy pysk), nigdy w górę i w dół; przy ręcznej poprawce sprawdź kolejne różnice.
- **Zwężenie trzonu zaraz za płetwą odbytową (decyzja użytkownika)**: zmierz kolumny maski za odbytową (najwęższe miejsce, u pstrąga ok. połowa wysokości ciała) i wpisz w pierwsze punkty obrysu; przejście płynne, bez „szyjki”.
- **Ogon wyrasta z trzonu łukiem (decyzja użytkownika)**: brzeg płetwy ogonowej przechodzi w krawędź trzonu płynnym wklęsłym łukiem (`zlaczOgon` w `pletwaZ`, start `c.ogonZlacz` ≈ 0,045 SL przed nasadą), bez rogu i bez prostokątnej zakładki wystającej ponad trzon (zakładka ogona zwężona do 75%). Sprawdzaj zbliżeniem nasady ogona.
- **Promienie w płetwach jak w prawdziwych (decyzja użytkownika)**: z nasady do zewnętrznego brzegu, od wierzchołka (przedni promień = przedni brzeg) do tylnego rogu, odchylone do tyłu jak na wzorze – `pletwaZ` robi to sama dla G/O/B/P.

- **Kolory i łuski porównane ze zdjęciami (decyzja użytkownika)**: kolory grzbietu, boku i brzucha każdego gatunku ustawiaj ze zdjęć żywych ryb (lin oliwkowy, leszcz srebrno-beżowy, kleń srebrny z ciemną siateczką, wzdręga mosiężna, boleń szarosrebrny). Wielkość łuski z literatury (FishBase, Kottelat i Freyhof 2007), osobno w dwóch kierunkach: `luskiN` = łuski w linii bocznej (kolumny; `luska = 2048·glowa / (2,86·N)`), `luskiT` = rzędy od grzbietu do brzucha (np. karp 36/12, kleń 45/12, leszcz 53/22, boleń 70/17, lin 105/45) – bez `luskiT` łuski wychodzą spłaszczone; porównanie wielkości: `atlas3d/out/luski_wielkosc_*.jpg`; kontrast siateczki `luskaA` (karp, karaś, kleń, wzdręga wyraźnie; lin i pstrąg drobno i słabo). Łuska = szeroki półksiężyc z ciemnym brzegiem i kieszenią (łuski zachodzą na siebie), nie pionowa kreska. Porównanie: `atlas3d/out/kolory_luski_*.jpg` (2 zdjęcia + model).

- **Płetwy mierzone na rybach z ROZŁOŻONĄ płetwą (decyzja użytkownika)**: u złowionych ryb grzbietowa bywa złożona i wychodzi za krótka. Wysokość i długość płetwy sprawdzaj na zdjęciach spod wody, z akwarium, na białym tle i na rycinach (np. Bloch, domena publiczna; Openverse/iNaturalist) – mierz długość przedniego promienia (jako ułamek SL), kąt i wklęsłość tylnego brzegu. Boleń: przedni promień ok. 0,17 SL pod ok. 47°, wierzchołek ok. 0,12 SL za początkiem nasady, tylny brzeg mocno wklęsły (`atlas3d/out/bolen_grzbietowa.jpg`).
- **Ikony przedmiotów rysuj jak prawdziwy przedmiot (decyzja użytkownika)**: np. przynęta = twister na główce jigowej (oczko na żyłkę u góry główki, oko na główce, grot haka wychodzi grzbietem i celuje w stronę główki, korpus z pierścieniami zwężony ku ogonkowi, ogonek-sierp), wyraźne kolory odcinające się od żółtego tła karty. Porównanie stara/nowa ikona: `atlas3d/out/kolory_film/_ikona_przyneta.png`.
- **Zjawiska pokazuj w wodzie, w świecie 3D, nie na abstrakcyjnej karcie (decyzja użytkownika)**: np. gaśnięcie kolorów z głębokością = kolumna prawdziwych przynęt (twisterów) na żyłce w toni, rzędy na kilku głębokościach z etykietami („1 m”, „3 m”…), kolor gumy zmieszany z barwą wody wg exp(−k·głębokość) (k z absorpcji wody); porównanie dwóch wód = przelot kamery między kolumnami (+ barwny filtr wody), wzór: `atlas3d/kolory_film.js`, sc. 6. Kolory przynęt w takich scenach mają być mocne przy powierzchni (decyzja użytkownika): kamera blisko (ok. 2 jedn.), kolor liczony względem rzędu 1 m, czerwień skompensowana (kompozycja pod wodą mnoży kolor przez 0,78/0,95/1,02); mętną wodę nazywamy „brudna, mętna”, nie „brązowa”.

## Zasady z filmu o słuchu ryb (RN04, poprawki użytkownika)
- **Grafiki objaśniające zawsze na wierzchu (decyzja użytkownika)**: kręgi/łuki dźwięku, strzałki i podobne nakładki w świecie 3D rysuj bez testu głębi (`depthTest: false`, wysoki `renderOrder`, np. `luk(..., true)` w `atlas3d/sluch_film.js`) – nogi, pomost ani łódka nie mogą ich zasłaniać. Wyjątek: zjawisko, które ma być W wodzie/za obiektem (np. kręgi drgań wokół pali). Nakładka idzie na warstwę `NAKLADKA` (`silnik.js`), rysowaną PO kompozycji prosto na obraz – dzięki temu tusz (obrysy drzew, pomostu, postaci) nie przecina kręgów.
- **Linia menisku tylko w ujęciu pół na pół (decyzja użytkownika)**: biała falista linia tafli jest rysowana wyłącznie, gdy obiektyw jest w tafli (|kamera − woda| < 0,12, `silnik.js`); przy zanurzaniu kamery nie może „wychodzić nad wodę” ani „chować się pod nią”. Klucze kamery pół na pół trzymaj blisko tafli (y ≈ 0,06), a nurkowanie sprawdzaj klatka po klatce.
- **Wędka w płynącej łódce leży na dnie (decyzja użytkownika)**: w czasie płynięcia wędkarz nie trzyma wędki – po zajęciu miejsca odkłada ją NA ławki łódki (na wierzch desek siedzeń, nigdy pod nie), a gdy łódka stanie, sięga po nią i podnosi (`st.wedkaNa` = łódka, `st.wedkaNaPoz/Q`, waga `st.wedkaNaW`, dłoń prowadzona `st.celP = postac.wedkaUchwyt(...)`; wzór `ustawW` w `atlas3d/sluch_film.js`). Kręcenie korbką dopiero z wędką w ręku. Sprawdzaj zbliżeniem: `node atlas3d/zblizenie.mjs <film> <scena> <czasy> <dx,dy,dz> wyj.jpg`.
- **Render równoległy: `--watki 2` (decyzja użytkownika: szybciej bez utraty jakości)**: na 4 rdzeniach CPU (bez GPU) dwie przeglądarki liczą sceny na zmianę – obraz identyczny, ok. 1,3–1,5× szybciej (pomiar 12.2026: `atlas3d/test_szybkosc.mjs`; 3 przeglądarki już prawie nic nie dają; `LP_NUM_THREADS=2` na przeglądarkę też nic nie daje – 82 s vs 81 s, pomiar 12.2026). Wyłączenie cieni lub MSAA przyspiesza ok. 20%, ale psuje obraz – NIE wyłączamy. Pełny film: `node atlas3d/render_makieta.mjs <film> --film --watki 2 --lektor audio/<g>/lektor.wav`.

## Podgląd przed renderem
- **Podgląd 3D na żywo PRZED renderem (decyzja użytkownika)**: każdy film 3D (Rybia Nauka, Atlas 3D) najpierw pokazuj jako podgląd w artefakcie – ten sam kod co render, odtwarzany w przeglądarce telefonu w czasie rzeczywistym z lektorem (skala grafiki 0,5, bez efektów dźwiękowych): `node atlas3d/podglad_artefakt.mjs <film> [--lektor audio/<g>/lektor.wav] --tytul "Podgląd RNxx <temat>"`, potem opublikuj `atlas3d/out/<film>/podglad/index.html` z `files` = mapa z `atlas3d/out/<film>/podglad_pliki.json` i `capabilities: {db: {}}`. Jeden artefakt na film (adres w `atlas3d/podglady.json`), każdą nową wersję publikuj pod TEN SAM adres. Użytkownik dodaje w podglądzie uwagi przypięte do sekundy (kolekcja `uwagi`: `t`, `scena`, `wScenie`, `tekst`, `zrobione`, `odp`). „Popraw według uwag” = `ArtifactData list uwagi` → poprawki w kodzie → dla każdej uwagi `zrobione: true` + krótka `odp` → przebuduj i opublikuj podgląd. MP4 renderuj dopiero po wyraźnym OK użytkownika na podglądzie.
- **Podgląd = render, sprawdzony przeze mnie (decyzja użytkownika)**: po zbudowaniu podglądu zawsze `node atlas3d/kontrola_podgladu.mjs <film>` (te same klatki podglądu i renderu w 1080×1920, różnica pikseli < 0,05%, te same czcionki, brak brakujących plików) i obejrzyj stykówkę `atlas3d/out/<film>/podglad_kontrola.jpg` – dopiero potem wysyłaj link. Render jest powtarzalny: `Math.random` ma ziarno sceny (`silnik.js`, `zbuduj(n)`), więc nie używaj innych źródeł losowości (np. `Date.now()`, `crypto`) w scenach. Przycisk HD w podglądzie = pełna rozdzielczość renderu.
- **Podgląd przed lektorem i jedna kontrola (decyzja użytkownika: mniej zasobów)**: zanim wygenerujesz lektora w ElevenLabs, zbuduj podgląd z tekstem `node atlas3d/podglad_artefakt.mjs <film> --tekst data/nauka/<g>.json` – panel pokazuje zdanie lektora z bieżącym słowem (czas szacowany: 3,35 słowa/s, +0,35 s po zdaniu), a skrypt wypisuje sceny za krótkie na tekst. Lektora generuj dopiero po OK na tym podglądzie; potem przebuduj z `--lektor`. Długości scen paczka bierze z `const D = [...]` w kodzie filmu (bez przeglądarki), a `kontrola_podgladu.mjs` porównuje je z `zbuduj(n)` i w tym samym przebiegu sprawdza ruch (skoki, zwroty), nachodzenie napisów i strefę bezpieczną całego filmu (`kontrole.mjs`) – każde zgłoszenie wyjaśnij przed linkiem. `kontrola_ruchu.mjs` zostaje do pojedynczej sceny.
- **Cięcia scen w podglądzie bez przeskoków (decyzja użytkownika)**: budowa sceny i kompilacja shaderów trwa chwilę (na serwerze do 9 s w sc. 6 RN04, na telefonie krócej), więc `odtwarzacz.js` przy cięciu pauzuje lektora, buduje scenę, rysuje jej pierwszą klatkę i wznawia od początku sceny – obraz nigdy nie przeskakuje do przodu. Zegar bierze czas z lektora tylko, gdy różni się od obrazu o < 1 s. Lokalny serwer testowy podglądu musi obsługiwać Range (inaczej dźwięk się nie przewija).
- **Wskaźniki i etykiety na rybie przypinaj do punktu ciała w świecie (decyzja: błąd RN05)**: `przypnij(obj, off)` dodaje `off` w układzie świata (bez obrotu i skali ryby), więc `A.pysk` wskazywał środek ciała. Używaj `przypnij(naRybie(r, fx, fy), [0, 0, 0])` (punkt `A.pysk + f·Lb` przeliczany co klatkę przez `r.userData.wnetrze.localToWorld`) – wzór `atlas3d/zapach_film.js`.
- **Ryby w podwyższonych basenach (przepławka, akwarium nad poziomem wody)**: `userData.bezKolizji = true` i trzymaj je NAD taflą świata (y > 0) – tafla rzeki/jeziora zasłania wszystko pod y = 0 także wewnątrz basenu. Przezroczyste płaszczyzny wody trzymaj w osobnej grupie bez `otoczka()` (inaczej robią się nieprzezroczyste). `ujecie(off)` = globalny początek BIEŻĄCEJ sceny (`S0[n-1]`).
- **Postać w łódce przy burcie**: zbliżaj ją do burty mało (≤ 0,26 m), resztę zasięgu daje pochylenie (`st.schyl` do ok. 1,9) – inaczej kolana wychodzą przez kadłub. Sprawdź kamerą pod wodą przy burcie.

## Zasady z przeglądu wizualnego RN05
- **Długość filmu wynika z tematu (decyzja użytkownika)**: tyle, ile trzeba, żeby w pełni odpowiedzieć na pytanie; nie skracaj i nie proponuj skracania.
- **Hook ma od razu ruch i rybę (decyzja: przegląd wizualny RN05)**: w 1. scenie coś się dzieje (np. przynęta wpada do wody, kamera nurkuje za nią, ryba podpływa i reaguje), nie sam stojący wędkarz. Wzór: `hook()` w `atlas3d/zapach_film.js`.
- **Ryby duże i w środku kadru**: pod wodą kamera blisko, celuje mniej więcej w wysokość ryby (ryba między tytułem a kafelkami, y ok. 500–1000 px), bez połowy kadru z pustym dnem i bez ryb schowanych za tytułem/kafelkami. Woda jaśniejsza: `WODA5` (`wodaC`, `wodaG`, `wodaK`).
- **Bez pustych białych kart**: karta pojawia się razem ze swoim tekstem (każdy wiersz `.lista` to osobna karta), bez zarezerwowanych pustych linii. Podpisy w kafelkach min. ok. 26–30 px, źródło 24 px, liczba z jednostką w jednej linii.
- **Szczegół, o którym mówi lektor, musi istnieć na modelu** (np. `nozdrza` łososia w `GATUNKI_KARP`), a strzałka kończy się tuż przy nim i go nie zasłania. Drobne ciemne elementy ryby przez `matPostaci` z `userData.jasnosc`, nie `MeshBasicMaterial` (pod wodą wychodzi biały).
- **Dłonie „w wodzie” naprawdę zanurzone**: sprawdź zbliżeniem 1:1; w łódce pomaga przechył łódki ku burcie (`LODZ_PRW`), głębsze wychylenie i cel dłoni dalej od burty.
- **Beton, kamień i drewno zawsze lite (decyzja użytkownika)**: żadna budowla nie może wyglądać na przezroczystą, także pod wodą. Daj fakturę (deski szalunkowe, pory, zacieki), kontur `otoczka`, warstwę `POSTACIE` i `renderOrder` 3.5 (po półprzezroczystej tafli), część pod wodą ciemniejszą z pasem glonów. Wzór: `przeplawka()` w `atlas3d/zapach_film.js`.
- **Ryby pływają jak prawdziwe (decyzja użytkownika)**: w każdym nowym filmie ustaw `window.RYBY_SWIAT = true` i podawaj w `ruch` `patrzNa` (kierunek płynięcia). Ryba jest wtedy zwrócona dokładnie tam, dokąd płynie (nie bokiem do kamery), ogon pracuje w tempie zależnym od prędkości (faza całkowana), a ciało wygina się w skręcie (`plywanie3d` w `silnik.js`). Tor: przesunięcie zawsze wzdłuż głowy, płynna prędkość kątowa. Promienie światła tylko w tle (nie przecinają ryby).
- **Człowiek nie zgina się w łuk (decyzja użytkownika)**: skłon robi się w biodrach przy prostych plecach (`st.zBioder` ≈ 0,7, `st.schyl` ≤ 1,3), a do nisko położonych rzeczy (woda za burtą, ziemia) postać klęka (`st.kleczy`); głowa lekko uniesiona (`st.glowaX` < 0), widać twarz.
- **Polskie ryby w roli głównej (decyzja użytkownika, RN05)**: gdy badanie dotyczy obcego gatunku (np. łososia pacyficznego), pokaż je krótko jako dowód, a większą część odcinka poświęć gatunkom z polskich wód (karp, leszcz, lin, karaś, płoć, wzdręga, kleń, okoń, sum…): szukaj badań dokładnie na nich (Europe PMC, Kasumyan – smak karpiowatych), podawaj ich liczby i mów wprost, czego dla nich nie zbadano („takiego badania nie znalazłem”, nie „nikt nie sprawdził”). Wzór: `RYBY_JEZIORA` w `atlas3d/zapach_film.js`.
- **Tablice i kafelki zawsze na środku ekranu (decyzja użytkownika)**: kafelki, tablice i listy mają równe marginesy po obu stronach (blok 230–850 px, więc prawe 230 px zostaje wolne). Teksty (tytuły, etykiety, zdania, źródło) zostają wyrównane do lewej. Trzy kafle = trzy szerokie wiersze jeden pod drugim (nazwa i podpis z lewej, wynik z prawej), nie wąski rząd. Wzór: koniec stylów w `atlas3d/zapach_film.html`.
- **Model wędkarza v2 (decyzja użytkownika: „popraw głowę, dokładniejszy”)**: głowa to bryła z przekrojów (broda, policzki, oczodoły, potylica) z włosami, szyją, uszami z małżowiną, nosem z nozdrzami, powiekami (mruganie płynne, `pow`), wąsem, brwiami i ustami leżącymi na skórze (`naGlowie`, `pasmo`); czapka z klinami, przeszyciami i wygiętym daszkiem, prawdziwy kołnierzyk, buty z cholewką i sznurówkami. Każdą zmianę postaci sprawdzaj kartą zbliżeń `node atlas3d/render_karta.mjs "karta_wedkarz_detal?v=2"` (też `badacz`, `zima`, `mikolaj`; `v=1` = stara wersja z `atlas3d/wzory/wedkarz_v1/`): włosy nie przebijają czapki, daszek nie zasłania oczu i brwi, zamknięte oko ma kreskę rzęs, nogawka nie przebija buta. Przed większą przebudową postaci zapisz starą wersję w `atlas3d/wzory/`.
- **Tytuł nigdy na twarzy bohatera (przegląd RN05)**: gdy wędkarz stoi w górnej części kadru, tytuł sceny idzie pod jego dłonie (ok. y 1090), a etykieta pod tytuł.
- **Ruchy wędkarza sprawdzane pomiarem i klatka po klatce (decyzja użytkownika: „ruchy sprawdź i popraw”)**: nogi liczy IK (`nogaIK`, `cyklStopy` w `postacie.js`) – stopa w podparciu stoi na ziemi (ślizg < 0,1 m/s, buty nigdy pod podłożem), w chodzie biodra i barki skręcają się przeciwnie, ręce pracują na zmianę; klękanie: najpierw jedno kolano, potem drugie; w rzucie zamach wędką za głowę i wyrzut do przodu; pusta ręka zwisa swobodnie (`st.bezWedki` lub wędka odłożona). Ręce: miękki zasięg (`zasieg`), łokieć nigdy nie strzela przy prostowaniu, korekta kolizji nakładana płynnie. Długość kroku mierzy się sama z drogi i `st.krok` (albo `st.dlKroku` w metrach). Po każdej zmianie ruchu: `node atlas3d/render_karta.mjs "karta_wedkarz_ruch?r=chod"` (też stoi, rzut, kreci, hol, kleka, schyl, siega) – przyspieszenie dłoni i łokci (amax) ma być poniżej ok. 25 m/s²; porównanie ze starym modelem: `node atlas3d/render_karta.mjs karta_wedkarz_ruch_film --animacja`.
- **Głowa wędkarza mniejsza (decyzja użytkownika)**: skala głowy 0,97 (`glowa.scale` w `stworzWedkarza3D`), podbródek tuż nad kołnierzykiem – nie powiększaj jej z powrotem.
- **Ubranie i dłonie wędkarza (decyzja użytkownika: „zobacz co jeszcze można poprawić, głowa jest super”)**: głowy nie ruszamy. Barki opadają łagodnie od szyi (bez kul), kamizelka to osobna warstwa z grubością i wypukłymi kieszeniami, kołnierzyk leży na ubraniu (`naTulow` wypycha go z tułowia), spodnie mają szwy, fałdy i kieszenie, na lewym nadgarstku zegarek tarczą na wierzchu dłoni. Chwyt: korek cienki (promień 0,0112 wzrostu), oś wędki i gałka korbki przechodzą przez środek pięści (`PIESC`), palce owijają uchwyt, nic nie przebija dłoni, dłoń obraca się wokół nadgarstka i nigdy się od niego nie odrywa. Po zmianie postaci obejrzyj też zbliżenia dłoni z 5 stron: `node atlas3d/render_karta.mjs "karta_wedkarz_detal?v=2&rece=1"`. Przed/po: `atlas3d/wzory/wedkarz_ubranie_dlonie_przed_po.jpg`.
- **Kamizelka zamknięta na barkach, korbka jak w prawdziwym kołowrotku (decyzja użytkownika)**: przód i tył kamizelki łączą się na górze barku (czerwona koszula widoczna tylko w rozpięciu i rękawach), dolny brzeg równo nad paskiem, wypukłe kieszenie dokładnie pod namalowanymi (współrzędne tekstury = wysokość + 0,07). Gałka wystaje na zewnątrz ramienia korbki, pięść ustawiona wzdłuż gałki krąży OBOK osi i nigdy przez nią nie przechodzi. Sprawdzaj: `karta_wedkarz_detal?v=2&rece=barki` (8 ujęć z góry) i `karta_wedkarz_detal?v=2&rece=kreci --animacja` (film: całość, bok, dłonie; obejrzyj cały obrót w 8 klatkach).
- **Kołowrotek jak prawdziwy (decyzja użytkownika: „uchwyt nieproporcjonalny”)**: spinningowy 2500–3000 z wymiarami w ułamkach wzrostu (1 H ≈ 1,9 m): stopka na korku z dwoma pierścieniami, smukła nóżka, oś szpuli 0,046 H (ok. 9 cm) pod wędką, korpus, rotor z kabłąkiem (obraca się przy kręceniu), szpula z żyłką i hamulcem, krótka oś korbki prostopadła do wędki, ramię ok. 5 cm, profilowana gałka. Rekwizyty zawsze sprawdzaj względem prawdziwych wymiarów i dłoni (pięść ≈ 9 cm). Podgląd: `karta_wedkarz_detal?v=2&rece=kolowrotek`. **Kabłąk przy kręceniu zawsze zamknięty (decyzja użytkownika)**: łuk leży nad czołem szpuli, żyłka idzie przez złotą rolkę kabłąka do przelotek. **Dłoń na korbce przekręcona o 30°, kciukiem w górę (decyzja użytkownika)**: `KCIUK_W_GORE` w `doGalki`, kciuk uniesiony i zgięty nad gałką (`kciukW(w, g)`, `L.kg`), nie zwisa i nie sterczy prosto w kołowrotek. Obejrzyj 8 klatek pełnego obrotu.
- **Ryba zawraca łukiem i zawsze płynie głową naprzód (kontrola RN05)**: gdy tor zmienia kierunek (np. ławica wypływa z kryjówki), kierunek licz przez `gladkiKat(kier, od, doT)` w `atlas3d/zapach_film.js` (kąt uśredniony w oknie czasu, poniżej 220°/s), z drogi całej ławicy (bez ścieśniania się stada), a po zawrocie ryba płynie dalej w nową stronę zamiast dryfować bokiem. Kadr nigdy nie zostaje pusty między gośćmi: poprzednia ryba odpływa dopiero, gdy wpływa następna. Kropla wody w ikonach jest niebieska (`kropla_wody.svg`), pomarańczowa wygląda jak płomień.
- **Profil jednoosobowy: zawsze 1. osoba liczby pojedynczej (decyzja użytkownika, na zawsze)**: @wisnia_wedkuje prowadzi jedna osoba. Lektor, napisy na ekranie, opisy postów, miniatury i odpowiedzi na komentarze: „nie znalazłem takiego badania”, „sprawdzę w następnym odcinku”, „policzyłem” – nigdy „znaleźliśmy”, „sprawdzimy”, „pokażemy”, „nasz zespół”. Dozwolone „my” tylko w znaczeniu wędkarzy/widzów („nasze wody”, „co z tego wynika dla nas”, „wróćmy do smaku”). Przed podglądem przeszukaj teksty odcinka: `grep -niE "liśmy|imy\b|emy\b"`.
- **Każda ryba rusza się po swojemu (uwaga użytkownika, RN05)**: ryby tego samego gatunku nie mogą machać ogonem ani płynąć w tym samym rytmie. `plywanie3d` (`silnik.js`) daje każdej własną fazę, tempo i siłę machnięć; w torach dawaj też różne chwile startu, prędkości, miejsca postoju, bujanie i wielkość (wzór `ZW_L` w `atlas3d/zapach_film.js`). Nie używaj tego samego wzoru ruchu z samym przesunięciem `+ k`.
- **Budowę ryby pokazuj na naszym gatunku (uwaga użytkownika, RN05)**: „jak ryba wącha/widzi/słyszy” = ryba z polskich wód (np. kleń), nie łosoś z badania; podpisz ją na ekranie („na przykład kleń”).
- **Drobne części ryby bez tekstury bieleją pod wodą (błąd RN05, wąsy suma)**: silnik (`tintuj`) nadpisuje kolor materiału bez mapy jasnym odcieniem wody. Wąsy i podobne części rób z jednolitą teksturą (`teksWasy` w `postacie.js`), a czarne obrysy przez `matPostaci` z `jasnosc` .06. Wąsy suma w kolorze ciała; sprawdź zbliżeniem w scenie pod wodą, nie tylko na karcie.
- **Po poprawkach od razu pokaż nowy podgląd (decyzja użytkownika, zawsze)**: gdy poprawki są gotowe i obejrzane na kadrach zmienionych scen, od razu przebuduj i wgraj podgląd pod ten sam adres, odhacz uwagi i daj link – w tej samej odpowiedzi, bez czekania na pełną kontrolę. `kontrola_podgladu.mjs` wszystkich scen puszczaj równolegle w tle; jeśli coś znajdzie, popraw, wgraj ponownie i napisz o tym. Ta zasada ma pierwszeństwo przed „najpierw kontrola, potem link”; przed renderem MP4 pełna kontrola nadal jest obowiązkowa.
- **Historia uwag w podglądzie (decyzja użytkownika)**: wdrożone uwagi nie znikają – lista „Uwagi” ma część „Do poprawy” i „Historia – poprawione” z zielonym ptaszkiem, treścią uwagi i odpowiedzią Claude. Nigdy nie usuwaj wdrożonych uwag z bazy, tylko ustaw `zrobione: true` i `odp`.
- **Losowość w scenach tylko przez `losuj()` (błąd RN05, sc. 2)**: `Math.random` zużywa też Three.js przy tworzeniu tekstur, więc faza postaci zależała od tego, czy scena budowana jest pierwszy raz (podgląd ≠ render). W postaciach, przynętach i scenach używaj `window.losuj()` (`silnik.js`, ziarno sceny).
- **Dopasowanie filmu do nagranego lektora (RN05, automatycznie)**: sceny projektujemy do czasu szacowanego (podgląd z `--tekst`), a po nagraniu `narzedzia/lektor_<g>.py` (wzór `lektor_zapach.py`) wpisuje do kodu filmu długości `D` i kotwice słów `KOTW`; `T(n, t)`, `data-od/do` i `wskaz` zostają w czasie projektu (`DP`) i same trafiają na te same słowa nagrania, a ruchy biegną w czasie rzeczywistym. Potem zawsze obejrzyj kadry przy nazwach ryb i na końcach scen. Głos w podglądzie jest wyrównany do -15 LUFS (`podglad_artefakt.mjs`), surowe nagranie bywa dużo cichsze.
- **Sandacz v2 (decyzja użytkownika: „popraw sam model sandacza”)**: `stworzSandacza3D` stoi teraz na wspólnym kodzie gatunków (`GATUNKI_KARP.sandacz`, `wzor: 'sandacz'`), obrys i płetwy = średnia z 4 prostych ryb (`narzedzia/obrys_sandacz.py`); stara wersja w `atlas3d/wzory/sandacz_v1/`, porównanie `atlas3d/wzory/sandacz_przed_po.jpg`. Wzór dla kolejnych poprawek ryb: części głowy maluj w prawdziwych współrzędnych (`PT(u, y)` w `teksturaSandacza`), nie na oko w teksturze; oko płaskie, ułożone wzdłuż powierzchni głowy (`okoPl`), nie wystająca kula; nasada ogona w barwach płetwy (`nasadaOg` + przejście na trzonie), bez szwu; promienie piersiowej wachlarzem z wąskiej nasady; pasy nieregularne, z plam. Nie mierz z eksponatów na stojaku ani okazów wypchanych.
- **Zmiana wspólnego kodu ryb = porównanie wszystkich gatunków piksel w piksel**: karta `karta_ryba?gat=…` ma stałą fazę (`losuj`), więc karty starej i nowej wersji `postacie.js` muszą być identyczne (0,0%) dla gatunków, których nie poprawiasz. Plansza zdjęcie/model wszystkich ryb: `python3 narzedzia/przeglad_ryb.py <katalog>` (karty muszą być wyrenderowane).
- **Ryby v2 (decyzja użytkownika: „poprawiaj pierwsze 5”)**: wszystkie gatunki stoją na `stworzKarpiowata3D`, dane w `RYBY_V2` (`atlas3d/postacie.js`), poprzednie modele w `atlas3d/wzory/ryby_v1/`, porównanie `atlas3d/wzory/ryby_v2_przed_po.jpg`. Zasady: oko płaskie (nigdy wyłupiaste), bez brwi, trójkątów, różowych plam i pasków za głową; łuski w ukośnej siatce o równych rzędach widzianych z boku (nie „cegły”); trzon przechodzi płynnie w barwę ogona (bez pionowego szwu przy u = 0); piersiowa jako wachlarz za pokrywą; brzuszne rozchylone na boki; pysk bez garbu (`tepy`) i bez „smutnej” kreski; pręgi okonia nieregularne; ogon okonia oliwkowy z czerwonym brzegiem. Obrys z rozłożonych ryb: `narzedzia/obrys_reczny.py`. Otwierana paszcza: pole `paszcza` (okoń, szczupak) z ciemnym wnętrzem, żeby nie prześwitywało tło.
- **Sprawdzanie zmian ryb**: karty wszystkich gatunków `node atlas3d/render_ryby.mjs [gatunki] [--par "paszcza=1&luk=1&zwis=1"]`, plansza ze zdjęciami `python3 narzedzia/przeglad_ryb.py <katalog>`, kadry scen `node atlas3d/kadry_scen.mjs <film> <katalog> <scena:czas,czas>`. Zawsze także pod wodą w scenie (jasność `jasnosc`/`jasno`) – ryba dobra na karcie bywa w wodzie za ciemna. Nie usuwaj `nozdrza` klenia i łososia (wskazuje je strzałka w RN05).
- **Styl ryb: rysunkowy, w połowie między dawnym rysunkiem a zdjęciem (decyzja użytkownika)**: „zachowaj styl jak poprzednio, tylko popraw, nie tak mega w stronę realizmu”. Kształty i płetwy ze zdjęć (gęste promienie) zostają, bo użytkownik je chwali; tekstura ciała ma być rysunkowa: `teksturaRysunkowa` + dane `RYBY_V3` (`atlas3d/postacie.js`) – trzy żywe tony (grzbiet, bok, brzuch), wyraźna równa siatka łusek z jedną ciemną linią i jasnym refleksem, czysta głowa (pokrywa, jedna lekka linia przedpokrywy, nozdrze, prosty pysk), duże okrągłe oko z białym odblaskiem, czyste pręgi. NIE dodawaj: plam „brudu”, cętek na głowie, kości, porów, cieniowania każdej łuski, wyblakłych „muzealnych” kolorów. Szczupak smukły i zielony z plamkami w rzędach. Pod wodą `jasno: .84` (inaczej ryby szarzeją). Sum, pstrąg i łosoś zostają na `teksturaKarp`. Wersja realistyczna w archiwum: `atlas3d/wzory/ryby_v2_realizm/`; porównanie: `atlas3d/wzory/ryby_v3_przed_po.jpg`.
- **Oko ryby we właściwym miejscu (decyzja użytkownika: „sprawdź położenie oczu”)**: położenie mierz na 2 zdjęciach z boku: poziomo = odległość od pyska / długość głowy (do brzegu pokrywy), pionowo = głębokość pod czołem / wysokość głowy w tym miejscu (`th` = acos(1 − 2·pion)/π). `python3 narzedzia/oczy_ryb.py <katalog>` rysuje zdjęcia i model na siatce co 10%. Poziomo ok. 0,3–0,4 (karp, brzana, szczupak 0,4–0,5), pionowo: sandacz, szczupak, boleń ok. 0,22 (tuż pod czołem), lin i kleń ok. 0,27, leszcz, karaś, wzdręga, okoń 0,3–0,37, płoć ok. 0,4, ukleja ok. 0,45 (prawie środek), sum nisko, blisko szczęki. Oko nie wystaje poza obrys. Porównanie: `atlas3d/wzory/ryby_oczy_przed_po.jpg`. Użytkownik zaakceptował styl ryb v3 („super ten nowy styl”) – nie zmieniaj go bez prośby.
- **Każdy gatunek pływa po swojemu (decyzja użytkownika)**: styl ruchu w `STYLE_RYB` (`atlas3d/silnik.js`, używa go `plywanie3d`): tempo i zamach ogona, liczba fal na ciele, serie machnięć i szybowanie (`zryw`, `okres`), praca piersiowych (`piers`), pochylenie głowy (`nos`), kołysanie. Szczupak wisi sztywno i wachluje piersiowymi, okoń: zryw – stop, sandacz: równy patrol, sum: powolna fala przez całe ciało, karp: mocne pchnięcie i szybowanie z głową ku dnu, lin najwolniej, karaś przystaje i wiosłuje, leszcz powoli, płoć i wzdręga seriami, ukleja szybko i drobno, boleń sztywny z pracującym ogonem, kleń, brzana, pstrąg i łosoś równo pod prąd. Nowy gatunek = nowy wpis w `STYLE_RYB`. Pchnięcie nigdy nie cofa ryby. Sprawdzaj kartą `node atlas3d/render_karta.mjs karta_ryby_plyw --animacja --sek 8`. Podstawa: ogólne typy pływania ryb (praca całym ciałem, samym ogonem, napęd i szybowanie: Videler 1993, Li i in. 2021); różnice między naszymi gatunkami są dobrane na oko, nie zmierzone – nie podawaj ich w filmie jako faktów naukowych. Poprzednia wersja: `atlas3d/wzory/ruch_v1/`.
- **Otoczenie rysunkowe jak postacie (decyzja użytkownika: „popraw jeszcze tekstury drzewa itp”)**: drzewa, krzewy, trawa, brzeg i drewno są w `atlas3d/otoczenie.js` (`posadzLas`, `krzewy`, `murawa`, `materialTerenu`, tekstury `TEK`: igly, liscie, kora, brzoza, trawa, dno, drewno, poszycie). Świerk = piętra postrzępionych gałęzi z igliwiem, drzewo liściaste = zachodzące kępy z liśćmi i konarami, brzoza z białą korą, pień z nabiegami; trawa w kępkach z kwiatami, mokry pas piasku przy wodzie, deski ze słojami i małymi sękami. NIE wracaj do gładkich stożków, kul i jednolitych płaszczyzn. Drobny detal rysuj teksturą, nie geometrią (inaczej tusz robi siatkę kresek); drobna trawa na warstwie `NOINK`. Losowość nowych detali własna (`los(ziarno)`), nigdy `R()` – inaczej przesuną się drzewa i ryby w scenach. Każdy nowy rekwizyt z drewna dostaje `TEK.drewno()`. Po zmianie sprawdź lato, zmierzch i zimę (`kadry_scen.mjs okon_gdzie <katalog> 1:1 5:2 8:1`). Poprzednia wersja: `atlas3d/wzory/otoczenie_v1/`, porównanie: `atlas3d/wzory/otoczenie_przed_po.jpg`.
- **Rośliny, kamienie i pomost (decyzja użytkownika: „a rośliny, pomost itp”)**: kamień = gładka bryła z teksturą `TEK.skala()` i miękkim mchem u góry (nigdy trójkątne łaty koloru); grążel ma nerw główny od ogonka do szczytu i nerwy pierzaste (wcięcie po stronie +x tekstury); liście trzciny i pałki z nerwem (`TEK.zdzblo()`), kolanka na źdźbłach, kolba `TEK.kolba()`; rdestnica i rogatek ciemne u dołu, jasne przy wierzchołku. Pomost: deski ze słojami i gwoździami, dwie podłużnice, poprzeczka przy każdej parze pali, pale nie wystają ponad deski. Podgląd: `node atlas3d/kadry_scen.mjs rekwizyty <katalog> 1:1.5 2:1.5 3:1.5 4:1.5 5:1.5 6:1.5`. Zmieniając rekwizyt, zachowaj liczbę wywołań `R()`. Porównanie: `atlas3d/wzory/rosliny_pomost_przed_po.jpg`.
- **Przegląd własny RN05: dno, rośliny denne, tło i cięcia (prośba użytkownika „zobacz co jeszcze poprawić”)**: podwodna trawa to wygięte wstążki (`kepaDenna`), nie stożki; dno ma ostrą teksturę (1024 px) z drobnymi kamykami, a w miejscu akcji wywołaj `drobiazgiDna(TEREN, dodaj, x, z)` (kamyki do ok. 4 cm i muszle; większe i różowe wyglądały jak jajka). Świat nad taflą oglądany spod wody ma delikatny tusz (kompozycja w `silnik.js`), żeby gałęzie nie odciągały wzroku od ryb. Odblaski na wodzie = cienkie falki, nie białe paski. Przy cięciu lub wynurzeniu postać od razu w kadrze w całości: oglądaj też klatki 0,1–1 s po każdym początku sceny, nie tylko środek. Kadr bez ryby najwyżej ok. 1–2 s na początku sceny. Porównanie: `atlas3d/wzory/rn05_dno_kadry_przed_po.jpg`.
- **Łódka i rośliny pod wodą v2 (decyzja użytkownika: „łódka, rośliny podwodne itp”)**: `lodz()` ma wręgi, pawęż z desek, stewę i stępkę, dulki, wiosła z piórem (rączki nie wchodzą w siebie), pięć desek podłogi i pas farby o ostrych brzegach (wiersze siatki leżą na granicach kolorów). Kadłub zanurza się naprawdę, jest rysowany PO tafli (`poTafli`: lity, ciemny pod wodą), ma jasną linię wody; poszycie wewnętrzne zostaje nad taflą, żeby woda nie wchodziła do środka. Wysokość podłogi i ławek bez zmian, bo stoją na nich postacie. Liście grążela i grzybienia od spodu prześwitują i mają nerwy (`MeshBasicMaterial` z mapą), nie czarne plamy; źdźbła trzciny cienkie, nie jak bambus. Rekwizyt pływający zawsze sprawdzaj z 4 stron: z boku, z góry, od rufy i SPOD WODY: `node atlas3d/kadry_scen.mjs karta_lodz <katalog> 1:1 2:1 3:1 4:1 5:1 6:1 7:1`. Poprzednia wersja: `atlas3d/wzory/lodz_v1/`, porównanie: `atlas3d/wzory/lodz_rosliny_przed_po.jpg`.
- **Przynęty v2 (decyzja użytkownika: „popraw przynęty i sprzęt wizualnie”, „pracę przynęt też popraw”, „twister bardziej zakręcony ogonek jak w oryginale”)**: `atlas3d/przynety.js` to bryły 3D z rysunkową teksturą (nie płaskie wycinanki), haki z zadziorem, kotwiczki, oczka. Praca: przynęta obraca się WOKÓŁ oczka na żyłkę (`nos` się nie rusza), stała częstotliwość, a prędkość (`st.predkosc` 0–1,3) zmienia tylko wychylenie; ogonek twistera to zamknięty sierp zawinięty w stronę główki, w spoczynku i w ruchu (nigdy rozprostowany), fala biegnie po nim na boki; ripper kiwa stopką i kołysze korpusem, wahadłówka i blaszki błyskają, skrzydełko obrotówki krąży. W każdej scenie z przynętą wywołuj `userData.przyneta.anim(g, { predkosc })`. Sprawdzaj: `node atlas3d/render_karta.mjs "karta_przynety3d?k=bok" --animacja --sek 2` (też `gora`, `skos`, `przod`, `spod`). Poprzednia wersja: `atlas3d/wzory/przynety_v1/`.
- **Sprzęt v2 (decyzja użytkownika)**: silnik zaburtowy (`REKWIZYTY.silnikZaburtowy`), wędka, kołowrotek, skrzynka, świder, pierzchnia, podbierak mają bryły jak w prawdziwym sprzęcie i rysunkowe materiały (`tMetal`, `tGuma`, `tKorek` w `rekwizyty.js`; `texMetalS`, `texKorek`, `texBlank` w `postacie.js`): korek z pierścieniami, omotki, przelotki na stopkach W POPRZEK żyłki, żyłka nawinięta na szpulę, śruba ze skręconymi łopatami. Wymiary i miejsca chwytu bez zmian. Bryły toczone podawaj od dołu do góry (rosnące y) – inaczej wychodzą czarne. Karta: `node atlas3d/kadry_scen.mjs karta_sprzet <katalog> 1:1 … 8:1`. Poprzednia wersja: `atlas3d/wzory/sprzet_v1/`, porównania: `sprzet_przed_po.jpg`, `kolowrotek_przed_po.jpg`.
- **Bez skoku pozy na cięciu (kontrola RN05, sc. 13–14)**: powrót postaci (wstanie z klęku) kończy się przed końcem sceny w czasie RZECZYWISTYM (`S0[n]`, nie `T(n, DP…)` – po dopasowaniu do lektora mogło zabraknąć czasu), a kamera unosi się razem z nią, żeby głowa była cały czas w kadrze. Oglądaj klatki −1,4…+1 s wokół każdego cięcia.
- **RN04 nieopublikowany (decyzja użytkownika)**: dostaje nowe modele i wyśrodkowane tablice, jak kolejne odcinki.
- **Poprawka jednego zdania lektora = nagrywaj tylko ten akapit (RN04, oszczędność kredytów)**: wygeneruj same poprawione akapity (całe sceny, ten sam głos i model), sprawdź transkrypcją, potem `python3 narzedzia/podmien_akapity.py <g> <nowe.mp3> <nowe_slowa.json> 6,10` i `narzedzia/lektor_<g>.py`; pozostałe sceny zostają co do słowa takie same. W filmach bez `KOTW` przesuń w podmienionych scenach `data-od` i `T(n, …)` na nowe czasy słów. Transkrypcja też kosztuje trochę kredytów (ok. 60% ceny nagrania), więc rób ją raz.
- **Dwa napisy informacyjne nad postacią**: drugi zastępuje pierwszy w tym samym miejscu (`data-do`), nie dokłada się niżej na głowę wędkarza.
- **Zgłoszenia „skok prędkości” ryby zawsze sprawdzaj w liczbach i w kadrze (błąd RN04, sc. 4)**: ryba na brzegu kamienia była podrzucana o 23 cm w jednej klatce; `dnoPod` w `silnik.js` ma teraz łagodne podejście (0,55 m). Ruch wymuszony przez kolizje też musi być ciągły.
- **Szybka kontrola ruchu**: `node atlas3d/kontrola_ruchu_szybka.mjs <film> 1,2,3` (bez rysowania, cały film w ok. 2 min na 2 procesach) – uruchamiaj po każdej zmianie ruchu; `kontrola_podgladu.mjs` z `BEZ_KONTROLI=1` porównuje wtedy same obrazy.
- **Po renderze zawsze obejrzyj arkusz kadrów z całego gotowego MP4 (błąd RN04)**: przy `--watki 2` druga przeglądarka pomijała sceny ze starego renderu i film był zlepkiem dwóch wersji. `render_makieta.mjs` bez `--wznow` odkłada teraz stare sceny do `sceny_*_poprzednie` i liczy wszystko od nowa. Sprawdzaj daty plików scen, kadr z każdej sceny i głośność (ok. -15 LUFS, szczyt poniżej 0 dB; limiter z `level=disabled`).
