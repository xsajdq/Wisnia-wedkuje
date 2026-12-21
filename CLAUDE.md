# Zasady projektu Wiśnia Wędkuje (dla Claude)

## ElevenLabs – oszczędzanie kredytów
- **Lektora generuj zawsze w JEDNYM wariancie**: `creative_generate_speech` z `generations_count: 1`.
  Nie generuj 4 wariantów do wyboru (decyzja użytkownika – za dużo zużytych kredytów).
- Nie ponawiaj generowania „na próbę”. Nową generację rób tylko, jeśli transkrypcja pokaże błąd w czytaniu
  (słowo przekręcone lub pominięte) albo użytkownik o to poprosi.
- Głos: „JA Paweł” (`bHIh6fgsLVytKSOdaWBi`), model `eleven_v4`. Liczby w tekście lektora zapisuj słownie.
- Transkrypcja (Scribe) jest darmowa – zawsze ją rób, żeby sprawdzić tekst i zbudować napisy.

## Rolki
- **Najpierw makieta, potem film (decyzja użytkownika).** Dla każdego odcinka (i każdej poprawki zdjęć/tekstów):
  1. przygotuj dane, zdjęcia i tekst lektora, wyrenderuj statyczną makietę WSZYSTKICH 9 slajdów
     (`node atlas/render.mjs <g>` + `python3 atlas/plansza.py atlas/out/<g>`) i wyślij ją użytkownikowi
     (`_plansza.jpg` + tekst lektora do przeczytania),
  2. **czekaj na potwierdzenie** – bez akceptacji nie generuj lektora w ElevenLabs i nie renderuj MP4,
  3. dopiero po „OK” użytkownika: lektor (1 wariant) → transkrypcja → oś czasu → `render_wideo.mjs`.
- **Elementy na ekranie muszą pasować do słów lektora**: tekst każdego kafelka/punktu ma odpowiadać frazie, przy której
  wchodzi (`przy` = pierwsze słowo tej frazy). Nie łącz w jednym kafelku rzeczy mówionych w różnych momentach.
- **Przed renderem filmu zawsze `python3 narzedzia/kontrola_przy.py <g>`** (po `os_czasu.py`): pokazuje, przy którym słowie
  wejdzie każdy punkt/kafelek. Szablon dopasowuje najpierw dokładne słowo, potem prefiks – unikaj krótkich `przy`
  („nie”, „je”, „w”), jeśli to samo słowo pada wcześniej w scenie; przy powtórzonych liczbach bierz słowo, które się nie powtarza.
- **Napisy w hooku (`hook.napisy_od`)**: pierwsze słowo zdania lektora, które NIE stoi na ekranie jako duży tekst hooka
  (zwykle pierwsze słowo 2. zdania). Za późne `napisy_od` = lektor mówi bez napisów; `kontrola_przy.py` to sprawdza.
- **Nazwa gatunku pada dopiero w scenie 2 („To <gatunek>”)**. W hooku (scena 1) mów „ta ryba”, nigdy nazwy gatunku
  ani jej odmiany (np. „sumy”, „leszcz”), żeby odsłonięcie nazwy miało sens.
- **Rodzaj gatunku**: w `data/gatunki/<g>.json` pole `rodzaj` (`"z"` dla ryby żeńskiej, np. sieja, troć, płoć; `"m"` dla męskiej).
  Szablon dobiera z niego tytuł sceny 3 („Jak ją rozpoznać?” / „Jak go rozpoznać?”). Każdy napis i lektor w formie zgodnej z rodzajem ryby.
- **Liczby w scenie rozmiarów zawsze w jednej linii** (szablon zmniejsza zakresy typu „30–50”); etykieta „średnio” dla średniej długości.
- **Scena rekordu**: pod masą i pod długością osobno rekordzista i rok, każde w nowej linii (szablon robi to sam).
- Format i proces: patrz `README.md` (Atlas Ryb Polski, 9 scen, render `atlas/render_wideo.mjs`).
- Każdy fakt musi mieć źródło (rozporządzenie Dz.U. 2023 poz. 1373, oficjalne rekordy Wiadomości Wędkarskich,
  FishBase, Wikipedia). Wątpliwe fakty → sekcja „Celowo pominięte” w `atlas/scenariusze/<gatunek>.md`.
- Na każdej klatce ze zdjęciem ryba musi być widoczna w całości, a ludzie rozmyci (`narzedzia/przygotuj_zdjecie.py`).
- **Wycinanie ryb**: `przygotuj_zdjecie.py` domyka i zaokrągla kontur (`--wygladz`) i dodaje zapas pikseli (`--rozszerz`).
  Po każdym wycięciu porównaj maskę z oryginałem (cała ryba, wszystkie płetwy, koniec ogona) – brakujące
  fragmenty dopnij dodatkowymi `--punkt`.
- **Szukanie zdjęć w wielu źródłach**: `python3 narzedzia/szukaj_zdjec.py "<Nazwa łacińska>" <katalog> --hasla "<nazwa polska>;<niemiecka>;<angielska>;… underwater"`
  – iNaturalist, GBIF (muzea, observation.org, PlutoF), Wikimedia Commons (kategoria + wyszukiwanie po nazwach) i **Openverse**
  (Flickr, Wikimedia, muzea i inne – najwięcej zdjęć żywych ryb pod wodą). Każde źródło ma osobny limit. Zawsze podawaj `--hasla`
  z nazwami potocznymi w kilku językach. Tylko CC0 / CC BY / CC BY-SA / domena publiczna (bez ND, bez NC).
- **Zdjęcia: żywe ryby, dobrze widoczne (decyzja użytkownika)** – najpierw ryby pływające (pod wodą, w akwarium), potem świeżo złowione
  na łowisku. Bez okazów wypchanych/w gablotach, bez ryb chorych, poranionych, rozkładających się i bez „kuchennych”.
  Lepiej przejrzeć więcej wyników niż wziąć słabe zdjęcie; jeśli dobrych nie ma – powiedz o tym użytkownikowi przed makietą.
- **Minimum 4 różne zdjęcia ryby w każdej rolce** (decyzja użytkownika), widoczne na scenach – nie licząc rozmytego tła.
  Jeśli iNaturalist nie wystarcza, szukaj osobno w GBIF (muzea) i Wikimedia Commons (`szukaj_zdjec.py` ma limit `--max`,
  który potrafi zająć sam iNaturalist). Zdjęcie z rybą leżącą pionowo można obrócić, żeby leżała poziomo.
- **Wybieraj zdjęcia, na których ryby nic nie zasłania** – bez dłoni na rybie, trawy/patyków/podbieraka na ciele,
  gałęzi przed rybą. Najlepiej ryba leżąca w całości na czystym tle (deska, kamienie, mata, woda). Zdjęcia „średnie”
  (ryba w dłoniach, przysłonięta) odrzucaj, nawet jeśli trzeba przejrzeć więcej wyników iNaturalist.
  Odrzucaj też zdjęcia „kuchenne” (deska do krojenia, noże, lada sklepowa, lód w sklepie) – atlas pokazuje rybę
  w naturze albo na łowisku; najlepiej żywą ryba pod wodą lub w akwarium (decyzja użytkownika).
- Profil: @wisnia_wedkuje. Do każdego odcinka opis posta w `opisy/<gatunek>.md` i MP4 w `wideo/`.
- **Opis posta**: numer odcinka bez znaku `#` (np. „ATLAS RYB POLSKI 08 – PŁOĆ”), zawsze **dokładnie 5 hashtagów** (te same na IG i TikTok).
- **Przepisy w rolce: dwa poziomy.** (1) wymiar/okres z rozporządzenia (państwowy), (2) typowy wymiar na wodach PZW
  liczony z regulaminów wielu okręgów: `python3 narzedzia/pzw_typowy.py <gatunek>` → wynik do `przepisy.pzw`
  w `data/gatunki/<g>.json` (pokazuje się jako żółta karta „na wodach PZW najczęściej”). Lektor mówi oba,
  np. „według przepisów państwowych 45 cm, ale na wodach PZW najczęściej 50 cm”. Dane okręgów: `data/przepisy_pzw.json`
  – dla nowego gatunku najpierw dopisz wartości z regulaminów okręgów (ze źródłem i rokiem).
- **Lektor płynie scena w scenę (decyzja użytkownika)**: tekst ma brzmieć naturalnie, jak opowieść, a nie jak lista osobnych kart. Każda scena (poza hookiem) zaczyna się łącznikiem, który wynika z poprzedniej („Bo…”, „I to właśnie…”, „A drapieżniki?”, „Tylko że…”, „No dobrze, a…”, „Zresztą…”), a scena może kończyć się pytaniem, na które odpowiada następna. Bez sztywnych wejść typu „Człowiek ma…” po zupełnie innym temacie. Wzór: `data/nauka/kolory.json` (RN03).
- **Fakty na 100% (decyzja użytkownika)**: każda liczba i każde zdanie lektora musi wynikać wprost ze źródła; dane fizyczne (gęstość, prędkość dźwięku, opór akustyczny itp.) bierz z wartości źródłowych w tych samych warunkach (np. 20 °C), przelicz sam i zapisz wyliczenie w scenariuszu (sekcja „Fizyka…”/„Fakty”). Sprawdź też wyjątki (np. „anomalna przezroczystość” tafli – Godin 2006) i czy dotyczą sytuacji z filmu. Słowa zgodne ze źródłem („increased swimming activity” → „bardziej ruchliwe”, nie „niespokojne”); co jest wnioskiem, a nie wynikiem badania – opisz w „Wnioski i uproszczenia”. Wzór: `nauka/scenariusze/sluch.md` (RN04).
- **Tablice i schematy dopracowane (decyzja użytkownika)**: plansze wyjaśniające (przekroje, schematy narządów, porównania liczb) to karta z ciemnym nagłówkiem, gradientami i czytelnymi etykietami bez nachodzenia; elementy wchodzą przy słowach lektora, a zjawisko jest animowane (np. otolit spóźnia się względem woreczka, impuls biegnie kosteczkami Webera). Porównania liczb jako kafle (duża liczba + podpis), nie drobny tekst w wierszu. Wzór: `atlas3d/sluch_film.js` (`UCHO_SVG`, `WEBER_SVG`, `.rownanie`, `.kafle2`).
- **Koniec sceny przepisów**: lektor zawsze mówi dokładnie „Zawsze sprawdź swoje zezwolenie.” (decyzja użytkownika).
- **Słownictwo**: zamiast „krępsza” mów „bardziej krępa” (decyzja użytkownika).
- **Długość filmu wynika z tematu (decyzja użytkownika)**: tak długo, jak trzeba, żeby w pełni odpowiedzieć na pytanie odcinka. Nie skracaj filmu ani tekstu i nie proponuj skracania; lektor przyspieszany ×1,1.

## Dźwięk i montaż
- **Efekty dźwiękowe w każdej rolce**: biblioteka `audio/sfx/*.wav` (ElevenLabs SFX, wygenerowana raz – nie generuj ponownie).
  `render_wideo.mjs` sam dokłada plusk na start, whoosh przy zmianie sceny, pop/ślizg przy wejściu elementów,
  tykanie przy liczbach i dzwonek przy rekordzie. **Efekty zawsze ciszej niż lektor** (domyślnie `--sfx 0.22` ≈ -13 dB),
  lektor normalizowany do -15 LUFS. Po renderze sprawdź poziom: `ffmpeg -i wideo/<g>.mp4 -af ebur128 -f null -`.
- Muzykę w tle dodaje użytkownik w aplikacji IG/TikTok (licencjonowana biblioteka platformy) – nie wgrywamy cudzej muzyki.

## Skille Instagram (`.claude/skills/ig-*`, github.com/Jakeschincariol/instagram-agent-skill, MIT) – używaj przy każdym odcinku
- **Hook (decyzja użytkownika)**: przygotuj 3–5 wariantów (różne formuły z `ig-reel/hooks.json`), przetłumacz każdy na angielski
  i oceń ANGIELSKĄ wersję: `python3 .claude/skills/ig-reel/hookscore.py hooki_en.txt`. Pokaż użytkownikowi ranking razem z makietą.
  Cel: STRONG (≥70); poniżej 50 – szukaj innego hooka. Wynik to wskazówka (konkret, liczba, stawka, zwrot do widza),
  ale fakty i zasada „ta ryba” bez nazwy gatunku mają pierwszeństwo nad punktami.
- **Lektor**: przed makietą sprawdź tempo `python3 .claude/skills/ig-reel/beats.py <tekst_en.txt> --target 75` (wersja angielska)
  i przepuść tekst przez zasady `ig-human` (bez „AI-owych” zwrotów, krótkie zdania mówione).
- **Opis posta**: zasady `ig-caption` (pierwsza linia przed „… więcej” niesie hook, jedno wezwanie do działania),
  lint `python3 .claude/skills/ig-caption/caption.py` na angielskim tłumaczeniu. Nadal dokładnie 5 hashtagów (nasza zasada).
- **Ikony w napisach: zawsze własne, proste SVG (decyzja użytkownika)** – bez emoji (emoji bywają mylące, np. łyżwy zamiast kolców). Ikony w `atlas3d/ikony/*.svg` (czarny kontur, pomarańcz/niebieski), wielokrotnego użytku; nowa ikona → podgląd użytkownikowi.
- **Ikony przedmiotów rysuj jak prawdziwy przedmiot (decyzja użytkownika)**: np. przynęta = twister na główce jigowej (oczko na żyłkę u góry główki, oko na główce, grot haka wychodzi grzbietem i celuje w stronę główki, korpus z pierścieniami zwężony ku ogonkowi, ogonek-sierp), wyraźne kolory odcinające się od żółtego tła karty. Porównanie stara/nowa ikona: `atlas3d/out/kolory_film/_ikona_przyneta.png`.
- Napisy na ekranie: max ok. 6 słów na kartę, strefa bezpieczna (nic powyżej y=230, poniżej y=1440, prawe 230 px wolne).
- Nic nie publikujemy – skille tylko piszą i oceniają.

## Pluginy social media (używaj przy każdym odcinku)
- `social-media-skills:hook-writer` – 2–3 warianty hooka przed napisaniem lektora; wybierz najmocniejszy zgodny ze źródłami.
- `social-media-skills:reels-script` / `short-form-video-script` – kontrola struktury i tempa scenariusza.
- `social-media-skills:caption-writer` + `hashtag-strategy` + `instagram-seo` – opis posta w `opisy/<g>.md`.
- `social-media-skills:ai-music-and-sound` – zasady dźwięku (licencjonowane źródła, SFX pod lektorem).
- `social-media-skills:instagram-reels-publishing` / `tiktok-video-publishing` – wskazówki publikacji (okładka, pierwsze sekundy).
- Fakty nadal tylko ze źródeł (rozporządzenie, rekordy WW, FishBase, Wikipedia) – pluginy nie zastępują weryfikacji.

## Opublikowane filmy – nie zmieniamy (decyzja użytkownika)
- Rolki Atlasu ze zdjęciami, które użytkownik już ma/opublikował (m.in. głowacica): nie renderujemy ich ponownie,
  nawet po poprawce zdjęcia lub szablonu – poprawki trafiają tylko do kolejnych odcinków.
- Film „Okoń – gdzie i jak łowić” (Atlas 3D, `okon_jak2`, wersje 720p24 i YouTube 1080p24) jest opublikowany: nie poprawiamy go i nie renderujemy ponownie.
- Ulepszenia (atak z przynętą w pysku, płynna paszcza, szybszy render itp.) stosujemy tylko w kolejnych filmach – cel: jak najwyższa jakość w przyszłości.
  Zmiany we wspólnym kodzie (`silnik.js`, `postacie.js`) mogą zmienić wygląd starych plików HTML – to nie szkodzi, bo opublikowanych filmów nie renderujemy ponownie.

## Render (decyzja użytkownika)
- **Podgląd 3D na żywo PRZED renderem (decyzja użytkownika)**: każdy film 3D (Rybia Nauka, Atlas 3D) najpierw pokazuj jako podgląd w artefakcie – ten sam kod co render, odtwarzany w przeglądarce telefonu w czasie rzeczywistym z lektorem (skala grafiki 0,5, bez efektów dźwiękowych): `node atlas3d/podglad_artefakt.mjs <film> [--lektor audio/<g>/lektor.wav] --tytul "Podgląd RNxx <temat>"`, potem opublikuj `atlas3d/out/<film>/podglad/index.html` z `files` = mapa z `atlas3d/out/<film>/podglad_pliki.json` i `capabilities: {db: {}}`. Jeden artefakt na film (adres w `atlas3d/podglady.json`), każdą nową wersję publikuj pod TEN SAM adres. Użytkownik dodaje w podglądzie uwagi przypięte do sekundy (kolekcja `uwagi`: `t`, `scena`, `wScenie`, `tekst`, `zrobione`, `odp`). „Popraw według uwag” = `ArtifactData list uwagi` → poprawki w kodzie → dla każdej uwagi `zrobione: true` + krótka `odp` → przebuduj i opublikuj podgląd. MP4 renderuj dopiero po wyraźnym OK użytkownika na podglądzie.
- **Podgląd = render, sprawdzony przeze mnie (decyzja użytkownika)**: po zbudowaniu podglądu zawsze `node atlas3d/kontrola_podgladu.mjs <film>` (te same klatki podglądu i renderu w 1080×1920, różnica pikseli < 0,05%, te same czcionki, brak brakujących plików) i obejrzyj stykówkę `atlas3d/out/<film>/podglad_kontrola.jpg` – dopiero potem wysyłaj link. Render jest powtarzalny: `Math.random` ma ziarno sceny (`silnik.js`, `zbuduj(n)`), więc nie używaj innych źródeł losowości (np. `Date.now()`, `crypto`) w scenach. Przycisk HD w podglądzie = pełna rozdzielczość renderu.
- **Podgląd przed lektorem i jedna kontrola (decyzja użytkownika: mniej zasobów)**: zanim wygenerujesz lektora w ElevenLabs, zbuduj podgląd z tekstem `node atlas3d/podglad_artefakt.mjs <film> --tekst data/nauka/<g>.json` – panel pokazuje zdanie lektora z bieżącym słowem (czas szacowany: 3,35 słowa/s, +0,35 s po zdaniu), a skrypt wypisuje sceny za krótkie na tekst. Lektora generuj dopiero po OK na tym podglądzie; potem przebuduj z `--lektor`. Długości scen paczka bierze z `const D = [...]` w kodzie filmu (bez przeglądarki), a `kontrola_podgladu.mjs` porównuje je z `zbuduj(n)` i w tym samym przebiegu sprawdza ruch (skoki, zwroty), nachodzenie napisów i strefę bezpieczną całego filmu (`kontrole.mjs`) – każde zgłoszenie wyjaśnij przed linkiem. `kontrola_ruchu.mjs` zostaje do pojedynczej sceny.
- **Cięcia scen w podglądzie bez przeskoków (decyzja użytkownika)**: budowa sceny i kompilacja shaderów trwa chwilę (na serwerze do 9 s w sc. 6 RN04, na telefonie krócej), więc `odtwarzacz.js` przy cięciu pauzuje lektora, buduje scenę, rysuje jej pierwszą klatkę i wznawia od początku sceny – obraz nigdy nie przeskakuje do przodu. Zegar bierze czas z lektora tylko, gdy różni się od obrazu o < 1 s. Lokalny serwer testowy podglądu musi obsługiwać Range (inaczej dźwięk się nie przewija).
- **Zawsze renderuj przez `atlas3d/przegladarka.mjs`** (wszystkie skrypty `atlas3d/*.mjs` już go używają): Chromium na Xvfb z Mesa llvmpipe
  i szybki zapis klatek przez CDP – ten sam obraz, ok. 5× szybciej niż SwiftShader + `page.screenshot`. Nowe skrypty też tylko przez ten moduł
  (`przegladarka()`, `zrzutnik()` / `zrzutStrony()`), nigdy bezpośrednio `chromium.launch` ze SwiftShaderem.
- **Render równoległy: `--watki 2` (decyzja użytkownika: szybciej bez utraty jakości)**: na 4 rdzeniach CPU (bez GPU) dwie przeglądarki liczą sceny na zmianę – obraz identyczny, ok. 1,3–1,5× szybciej (pomiar 12.2026: `atlas3d/test_szybkosc.mjs`; 3 przeglądarki już prawie nic nie dają; `LP_NUM_THREADS=2` na przeglądarkę też nic nie daje – 82 s vs 81 s, pomiar 12.2026). Wyłączenie cieni lub MSAA przyspiesza ok. 20%, ale psuje obraz – NIE wyłączamy. Pełny film: `node atlas3d/render_makieta.mjs <film> --film --watki 2 --lektor audio/<g>/lektor.wav`.
- Filmy: `node atlas3d/render_makieta.mjs <film> --film ...` renderuje PO SCENACH (od razu jakość końcowa crf 20 / slow / `-tune animation` – bez osobnego przekodowania; sklejanie bez ponownego kodowania), `--wznow` po awarii, `--wznow --popraw 5,7`
  dla poprawek pojedynczych scen. Sprawdzaj wypisaną na końcu kontrolę kadrów (czarne/białe plamy).

## Animacje 2.5D (Atlas 3D, decyzje użytkownika)
- Proces i assety opisuje skill `wisnia-animacja-2-5d` (`.claude/skills/wisnia-animacja-2-5d/SKILL.md`). Używaj go przy każdej animacji 3D.
  Przed każdą sceną z postacią przeczytaj w nim sekcję „Zasady użytkownika z filmu o szczupaku”: dłonie (kciuk/palce, `st.ulozL/P`),
  chwyt przedmiotów (`st.chwytL/P`, `st.chwytKP`, `st.zgiecieP`), rekwizyty leżą wcześniej w kadrze i postać po nie sięga, ryba poza wodą, paszcza, teleporty.
- **Świat 3D nie może wisieć w powietrzu** (bez wyciętych dioram): brzegi, otoczenie i horyzont. Pod wodę wchodzimy ujęciem pół na pół.
- **Ryby i postacie nieprzezroczyste**, przezroczysta jest tylko woda.
- **Ryby nie wchodzą w dno, kamienie ani ponad taflę.** Płyną głową do przodu.
- **Ruchy WSZYSTKICH postaci zawsze płynne (decyzja użytkownika)**: ryby, ptaki (mewy), ważki, wędkarz, przynęty – bez przeskoków
  pozycji, kierunku i pozy. Tor musi mieć ciągłą prędkość (np. nurek mewy: profil cos, bez zawracania do stałego punktu), kierunek liczony
  z gładkiego okna czasu lub z ograniczoną prędkością obrotu, zmiany pozy (machanie ↔ szybowanie ↔ złożone skrzydła) mieszane wagą 0..1, nigdy przełącznikiem.
  Po każdej zmianie ruchu obejrzyj fragment klatka po klatce (10 fps) w miejscu zmiany kierunku.
- **Nigdy nie przyspieszaj ani nie zwalniaj ruchu, żeby dopasować go do lektora (decyzja użytkownika)**: ryby, mewy, kamera i akcje
  biegną w czasie rzeczywistym (`ruchRzeczywisty: true` w `uruchom`). Do słów lektora przypinamy tylko CHWILE (wejście napisu, dźwięk,
  start akcji: `T(czas projektu)`). Gdy akcja się nie mieści – wydłuż scenę (pauza w lektorze), zamiast ją ściskać.
- **Kolejne miejsca w tym samym świecie = jedno ciągłe ujęcie bez cięć (decyzja użytkownika)**: kamera szybko przelatuje z miejsca
  na miejsce (`ciagla`, `ujecie(off)`, klucze kamery z łukiem `przez`), obiekty żyją w czasie całego ujęcia, bez fali między scenami.
- **Przynęty pod lodem (decyzja użytkownika)**: pozycja spoczynkowa zawsze ok. 10 cm nad dnem (nie na dnie). Każda przynęta prowadzona
  zgodnie z researchem (`atlas3d/scenariusze/okon_lod_research.md`, sekcja „Prowadzenie przynęt”): mormyszka i diabełek – drobne szybkie drgania
  przy powolnym unoszeniu, pauza; blaszka – podbicie 20–30 cm, opad z trzepotaniem łukiem w bok i powrót na oś, pauza; balanser – podbicie ok. 20 cm,
  szeroka ósemka pod przeręblą, pauza. Wymiana przynęty zawsze poza kadrem (przynęta wraca w górę do przerębli).
- **Żyłka bardzo cienka (decyzja użytkownika)**: ok. 1–2 px na ekranie (`zylka` liczy grubość w pikselach, `ustawZylke(px)`), nigdy gruba rura.
- **Ataki na przynętę – dokładnie jak w naturze (decyzja użytkownika)**: każdy atak kończy się przynętą W PYSKU ryby (nie znika, nie mija pyska),
  żyłka biegnie naturalnie od oczka przynęty (przy zacięciu płynnie się napina, bez przeskoku), paszcza otwiera się szybko (ok. 0,05 s) tuż przed
  chwyceniem i zamyka na przynęcie, zryw krótki i szybki (ok. 0,2 s), wszystko w czasie rzeczywistym. Używaj `atak(wedkarz, ryba, tor, { ts, ... })`
  z `silnik.js` (śledzenie albo zasadzka → zryw → przynęta w pysku → hol). Po zmianie obejrzyj atak klatka po klatce (24 kl./s).
- **Wędkarz łowi jak prawdziwy (decyzja użytkownika)**: wędka w PRAWEJ ręce, LEWA kręci korbką kołowrotka przy każdym prowadzeniu i holu
  (`wedkarz3d(..., { st: { korba: true } })` – kołowrotek wisi pod wędką, korbka od strony lewej ręki, dłoń na gałce z IK, wejście/wyjście płynne;
  przy prowadzeniu szczytówka nisko ku wodzie, w holu wyżej). Ręce nie mogą wchodzić w wędkę, siebie nawzajem ani w głowę, ręka zawsze połączona z barkiem.
- **Jakość całego filmu bez wydłużania renderu (decyzja użytkownika)**: dopracowujemy ruch, pozy, modele i dźwięk w każdym ujęciu, ale NIE dodajemy
  ulepszeń, które wydłużają render (supersampling `--ss` i rozmycie ruchu `--rozmycie` są tylko opcjami na wyraźne życzenie). Postacie 3D (wędkarz3d,
  okon3d, plotka3d, ukleja3d, szczupak, sandacz), dźwięk przypięty do akcji i stłumiony pod wodą. Przed renderem każdej sceny: `node atlas3d/kontrola_ruchu.mjs <film> <scena>`
  (skoki pozycji i zwroty) – zgłoszenia wyjaśnij albo popraw.
- **Płynne przejścia między scenami** (fala), dynamiczna kamera, detale otoczenia (bąbelki, rośliny, światło, owady).
- **Modele i tekstury rób dokładnie i wielokrotnego użytku**: postacie w `atlas3d/postacie.js`, przynęty w `atlas3d/przynety.js`
  (twister, ripper, wahadłówka, obrotówka, wobler, mormyszka z ochotką; podlodowe: zestaw spławikowy, diabełek, poziomka/balanser, blaszka podlodowa; czerpak i kuchenny cedzak w `rekwizyty.js` – karta `atlas3d/przynety_lod.html`). Wygląd bohaterów nie zmienia się między filmami.
- **Chwyt wędki (decyzja użytkownika)**: zawsze kciuk wzdłuż wędki w stronę szczytówki, wędka między kciukiem a czterema zgiętymi palcami (`st.wzdluzP: true`). Sprawdzaj zbliżeniem dłoni.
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
- **Każda poprawka = nowa zasada (decyzja użytkownika)**: gdy coś poprawiamy po uwadze użytkownika, od razu dopisz regułę tutaj i w skillu `wisnia-animacja-2-5d`, żeby błąd się nie powtórzył.
- **Obrysy (tusz) zawsze gładkie, bez schodków (decyzja użytkownika)**: tusz świata jest wygładzany w shaderze kompozycji (`silnik.js`, krawędź liczona w środku i 4 sąsiednich pikselach). Nie wyłączaj tego. Każdy film sprawdź zbliżeniem 1:1 dłoni wędkarza i krawędzi postaci.
- **Żyłka (decyzja użytkownika)**: zawsze zaczyna się w oczku (początku) przynęty, nigdy w środku ani obok; grubość maks. 3 px na ekranie (domyślnie `ZYLKA_PX` 2,4). Własne żyłki w scenach: `THREE.Line` od `przyneta.nos` w układzie świata.
- **Rośliny nie rosną przez pomost, łódkę ani rekwizyty (decyzja użytkownika)**: `pomost()` sam ukrywa trzciny w swoim obrysie (`bezRoslin`); przy łódce i innych dużych rekwizytach wywołaj `bezRoslin(x0, x1, z0, z1)`. Sprawdzaj w kadrze nad wodą.
- **Kamera nigdy pod dnem ani w zboczu (decyzja użytkownika)**: klucze kamery pod wodą przepuszczaj przez `TEREN` (np. `NAD(p)` = co najmniej 0,45 nad dnem); sprawdź kadr na początku i końcu każdej sceny przy stoku.
- **Zjawiska pokazuj w wodzie, w świecie 3D, nie na abstrakcyjnej karcie (decyzja użytkownika)**: np. gaśnięcie kolorów z głębokością = kolumna prawdziwych przynęt (twisterów) na żyłce w toni, rzędy na kilku głębokościach z etykietami („1 m”, „3 m”…), kolor gumy zmieszany z barwą wody wg exp(−k·głębokość) (k z absorpcji wody); porównanie dwóch wód = przelot kamery między kolumnami (+ barwny filtr wody), wzór: `atlas3d/kolory_film.js`, sc. 6. Kolory przynęt w takich scenach mają być mocne przy powierzchni (decyzja użytkownika): kamera blisko (ok. 2 jedn.), kolor liczony względem rzędu 1 m, czerwień skompensowana (kompozycja pod wodą mnoży kolor przez 0,78/0,95/1,02); mętną wodę nazywamy „brudna, mętna”, nie „brązowa”.
- **Rekwizyty dopracowane jak postacie (decyzja użytkownika)**: po makiecie przejrzyj kadry i popraw każdy element, który odstaje od reszty (np. silnik zaburtowy: zaokrąglona pokrywa z pasem, kolumna, płyta antykawitacyjna, gondola ze śrubą, imadło na pawęży, rumpel z manetką, obrys `otoczka(g, .008)` – wzór `silnikZaburtowy()` w `atlas3d/sluch_film.js`). Żadnych „klocków” z samych prymitywów bez obrysu.
- **Różne gatunki w kadrze, nazwana ryba wpływa przy swoim słowie (decyzja użytkownika)**: nie tylko okoń i szczupak – w tle pływają inne modele (leszcz3d, karas3d, lin3d, klen3d, wzdrega3d, ukleja3d…), zgodnie z treścią (np. przy aparacie Webera tylko karpiowate). Gdy lektor wymienia gatunek („Karp i płoć”, „Okonie…”, „A szczupaki?”), ta ryba wpływa w kadr albo kamera ją mija dokładnie przy tym słowie (płynny tor, głową naprzód, nad dnem, nie za kafelkiem). Ryby tła spawnuj tylko w scenach, gdzie pasują (żeby nie wpadały w inne ujęcia). Wzór: `plyw()` w `atlas3d/sluch_film.js`.
- **Postać nigdy nie pojawia się ani nie znika (decyzja użytkownika)**: gdy bohater zmienia miejsce (np. z pomostu do łódki), pokaż przejście w kadrze: obrót, chód (`st.chod/st.krok`, trapezowy profil prędkości), krok nad burtą łukiem, klęknięcie (`st.kleczy`). W łódce postać jest DZIECKIEM łódki (`lb.add(w)`, pozycja w układzie łódki, łódka ustawiana funkcją z `.dwa = true` przed postaciami) – kołysze się, przechyla i płynie razem z nią. Kolejne sceny dzieją się tam, gdzie postać jest (kamera jedzie do niej), bez powrotu „z niczego”. Wzór: `BOHATER()` w `atlas3d/sluch_film.js`.
- **Kafle porównań jednoznaczne, bez pustych miejsc (decyzja użytkownika)**: dwa kafle nie mogą mieć tego samego podpisu przy różnych wartościach (np. oba „najlepszy słuch”) – pisz, co liczba znaczy dla każdego („najlepiej słyszy”, a pod spodem różnica: „bardzo czuły…” / „tylko niskie tony…”). 4 kafle z ikonami = siatka 2×2 z dużą ikoną (ok. 104 px) obok tekstu, nie wąski rząd. Siatkę 2×2 zawsze WYŚRODKUJ w poziomie na ekranie (równe marginesy po obu stronach, z zachowaniem prawych 230 px strefy bezpiecznej – np. kafle węższe), nie przy lewej krawędzi jak w RN04 sc. 6 (decyzja użytkownika; RN04 zostaje bez zmian). Schematy geometrycznie staranne (np. słoje otolitu współśrodkowe).
- **Grafiki objaśniające zawsze na wierzchu (decyzja użytkownika)**: kręgi/łuki dźwięku, strzałki i podobne nakładki w świecie 3D rysuj bez testu głębi (`depthTest: false`, wysoki `renderOrder`, np. `luk(..., true)` w `atlas3d/sluch_film.js`) – nogi, pomost ani łódka nie mogą ich zasłaniać. Wyjątek: zjawisko, które ma być W wodzie/za obiektem (np. kręgi drgań wokół pali). Nakładka idzie na warstwę `NAKLADKA` (`silnik.js`), rysowaną PO kompozycji prosto na obraz – dzięki temu tusz (obrysy drzew, pomostu, postaci) nie przecina kręgów.
- **Linia menisku tylko w ujęciu pół na pół (decyzja użytkownika)**: biała falista linia tafli jest rysowana wyłącznie, gdy obiektyw jest w tafli (|kamera − woda| < 0,12, `silnik.js`); przy zanurzaniu kamery nie może „wychodzić nad wodę” ani „chować się pod nią”. Klucze kamery pół na pół trzymaj blisko tafli (y ≈ 0,06), a nurkowanie sprawdzaj klatka po klatce.
- **Wędka w płynącej łódce leży na dnie (decyzja użytkownika)**: w czasie płynięcia wędkarz nie trzyma wędki – po zajęciu miejsca odkłada ją NA ławki łódki (na wierzch desek siedzeń, nigdy pod nie), a gdy łódka stanie, sięga po nią i podnosi (`st.wedkaNa` = łódka, `st.wedkaNaPoz/Q`, waga `st.wedkaNaW`, dłoń prowadzona `st.celP = postac.wedkaUchwyt(...)`; wzór `ustawW` w `atlas3d/sluch_film.js`). Kręcenie korbką dopiero z wędką w ręku. Sprawdzaj zbliżeniem: `node atlas3d/zblizenie.mjs <film> <scena> <czasy> <dx,dy,dz> wyj.jpg`.
- **Napisy/grafiki nie zasłaniają bohatera** (twarz, dłonie, ryba): po makiecie sprawdź każdy kadr; przesuwaj kamerę albo element.
- **Kolory i łuski porównane ze zdjęciami (decyzja użytkownika)**: kolory grzbietu, boku i brzucha każdego gatunku ustawiaj ze zdjęć żywych ryb (lin oliwkowy, leszcz srebrno-beżowy, kleń srebrny z ciemną siateczką, wzdręga mosiężna, boleń szarosrebrny). Wielkość łuski z literatury (FishBase, Kottelat i Freyhof 2007), osobno w dwóch kierunkach: `luskiN` = łuski w linii bocznej (kolumny; `luska = 2048·glowa / (2,86·N)`), `luskiT` = rzędy od grzbietu do brzucha (np. karp 36/12, kleń 45/12, leszcz 53/22, boleń 70/17, lin 105/45) – bez `luskiT` łuski wychodzą spłaszczone; porównanie wielkości: `atlas3d/out/luski_wielkosc_*.jpg`; kontrast siateczki `luskaA` (karp, karaś, kleń, wzdręga wyraźnie; lin i pstrąg drobno i słabo). Łuska = szeroki półksiężyc z ciemnym brzegiem i kieszenią (łuski zachodzą na siebie), nie pionowa kreska. Porównanie: `atlas3d/out/kolory_luski_*.jpg` (2 zdjęcia + model).
- **Płetwy mierzone na rybach z ROZŁOŻONĄ płetwą (decyzja użytkownika)**: u złowionych ryb grzbietowa bywa złożona i wychodzi za krótka. Wysokość i długość płetwy sprawdzaj na zdjęciach spod wody, z akwarium, na białym tle i na rycinach (np. Bloch, domena publiczna; Openverse/iNaturalist) – mierz długość przedniego promienia (jako ułamek SL), kąt i wklęsłość tylnego brzegu. Boleń: przedni promień ok. 0,17 SL pod ok. 47°, wierzchołek ok. 0,12 SL za początkiem nasady, tylny brzeg mocno wklęsły (`atlas3d/out/bolen_grzbietowa.jpg`).
- **Wskaźniki i etykiety na rybie przypinaj do punktu ciała w świecie (decyzja: błąd RN05)**: `przypnij(obj, off)` dodaje `off` w układzie świata (bez obrotu i skali ryby), więc `A.pysk` wskazywał środek ciała. Używaj `przypnij(naRybie(r, fx, fy), [0, 0, 0])` (punkt `A.pysk + f·Lb` przeliczany co klatkę przez `r.userData.wnetrze.localToWorld`) – wzór `atlas3d/zapach_film.js`.
- **Ryby w podwyższonych basenach (przepławka, akwarium nad poziomem wody)**: `userData.bezKolizji = true` i trzymaj je NAD taflą świata (y > 0) – tafla rzeki/jeziora zasłania wszystko pod y = 0 także wewnątrz basenu. Przezroczyste płaszczyzny wody trzymaj w osobnej grupie bez `otoczka()` (inaczej robią się nieprzezroczyste). `ujecie(off)` = globalny początek BIEŻĄCEJ sceny (`S0[n-1]`).
- **Postać w łódce przy burcie**: zbliżaj ją do burty mało (≤ 0,26 m), resztę zasięgu daje pochylenie (`st.schyl` do ok. 1,9) – inaczej kolana wychodzą przez kadłub. Sprawdź kamerą pod wodą przy burcie.
- **Hook ma od razu ruch i rybę (decyzja: przegląd wizualny RN05)**: w 1. scenie coś się dzieje (np. przynęta wpada do wody, kamera nurkuje za nią, ryba podpływa i reaguje), nie sam stojący wędkarz. Wzór: `hook()` w `atlas3d/zapach_film.js`.
- **Ryby duże i w środku kadru**: pod wodą kamera blisko, celuje mniej więcej w wysokość ryby (ryba między tytułem a kafelkami, y ok. 500–1000 px), bez połowy kadru z pustym dnem i bez ryb schowanych za tytułem/kafelkami. Woda jaśniejsza: `WODA5` (`wodaC`, `wodaG`, `wodaK`).
- **Bez pustych białych kart**: karta pojawia się razem ze swoim tekstem (każdy wiersz `.lista` to osobna karta), bez zarezerwowanych pustych linii. Podpisy w kafelkach min. ok. 26–30 px, źródło 24 px, liczba z jednostką w jednej linii.
- **Szczegół, o którym mówi lektor, musi istnieć na modelu** (np. `nozdrza` łososia w `GATUNKI_KARP`), a strzałka kończy się tuż przy nim i go nie zasłania. Drobne ciemne elementy ryby przez `matPostaci` z `userData.jasnosc`, nie `MeshBasicMaterial` (pod wodą wychodzi biały).
- **Dłonie „w wodzie” naprawdę zanurzone**: sprawdź zbliżeniem 1:1; w łódce pomaga przechył łódki ku burcie (`LODZ_PRW`), głębsze wychylenie i cel dłoni dalej od burty.
- **Beton, kamień i drewno zawsze lite (decyzja użytkownika)**: żadna budowla nie może wyglądać na przezroczystą, także pod wodą. Daj fakturę (deski szalunkowe, pory, zacieki), kontur `otoczka`, warstwę `POSTACIE` i `renderOrder` 3.5 (po półprzezroczystej tafli), część pod wodą ciemniejszą z pasem glonów. Wzór: `przeplawka()` w `atlas3d/zapach_film.js`.
- **Ryby pływają jak prawdziwe (decyzja użytkownika)**: w każdym nowym filmie ustaw `window.RYBY_SWIAT = true` i podawaj w `ruch` `patrzNa` (kierunek płynięcia). Ryba jest wtedy zwrócona dokładnie tam, dokąd płynie (nie bokiem do kamery), ogon pracuje w tempie zależnym od prędkości (faza całkowana), a ciało wygina się w skręcie (`plywanie3d` w `silnik.js`). Tor: przesunięcie zawsze wzdłuż głowy, płynna prędkość kątowa. Promienie światła tylko w tle (nie przecinają ryby).
- **Człowiek nie zgina się w łuk (decyzja użytkownika)**: skłon robi się w biodrach przy prostych plecach (`st.zBioder` ≈ 0,7, `st.schyl` ≤ 1,3), a do nisko położonych rzeczy (woda za burtą, ziemia) postać klęka (`st.kleczy`); głowa lekko uniesiona (`st.glowaX` < 0), widać twarz.
- **Polskie ryby w roli głównej (decyzja użytkownika, RN05)**: gdy badanie dotyczy obcego gatunku (np. łososia pacyficznego), pokaż je krótko jako dowód, a większą część odcinka poświęć gatunkom z polskich wód (karp, leszcz, lin, karaś, płoć, wzdręga, kleń, okoń, sum…): szukaj badań dokładnie na nich (Europe PMC, Kasumyan – smak karpiowatych), podawaj ich liczby i mów wprost, czego dla nich nie zbadano („takiego badania nie znaleźliśmy”, nie „nikt nie sprawdził”). Wzór: `RYBY_JEZIORA` w `atlas3d/zapach_film.js`.
