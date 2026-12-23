# RN22 – Zdjęcie z rybą: ile masz czasu?

Hook: „Ile trzymasz rybę do zdjęcia? Z bardzo zmęczonych pstrągów po minucie na powietrzu padło siedem na dziesięć.” (EN 78 pkt, STRONG). Tekst: `data/nauka/zdjecie.json`.

## Fakty
- **Pstrąg tęczowy** (Ferguson i Tufts 1992, streszczenie): ryby zmęczone do wyczerpania; po 12 h żyło 88% samych zmęczonych, 62% po 30 s na powietrzu, 28% po 60 s. W czasie 60 s na powietrzu ciśnienie tlenu i wysycenie hemoglobiny spadły o ponad 80%.
- **Pstrąg źródlany** (Brownscombe i in. 2022, pełny tekst): utrata równowagi bardzo rzadka przy 0–10 s; ryby dłuższe niż 328 mm traciły ją częściej powyżej 10 s. Autorzy popierają „zasadę 10 sekund”.
- **Szczupak** (Arlinghaus i in. 2009, pełny tekst): 0, 60, 180 i 300 s na powietrzu, żadna ryba nie padła w ciągu 3 tygodni; po 300 s w pierwszej godzinie więcej odpoczywał, a mniej pływał. Zalecenie: poniżej 300 s.
- **Karp** (Rapp i in. 2014, streszczenie): 10 min na powietrzu, w badaniu terenowym nic nie padło przez 2 miesiące; ruch mniejszy, w normie do 12 h.
- **Sandacz** (Arlinghaus i Hallermann 2007, streszczenie): 0, 60, 120, 240 s w ok. 10°C; różnice nieistotne, najmniejsza śmiertelność bez powietrza.
- **Bass błękitnoskrzeli** (Gingerich i in. 2007, tab. 1): po 240 s na powietrzu padło 0 z 18 w 18,3°C i 7 z 14 w 27,4°C (48 h).
- **Wędkarze** (Lamansky i Meyer 2016, streszczenie): 280 wędkarzy na pstrągach, najdłuższy ciągły czas na powietrzu średnio 26,1 s (0–160 s).

## Wnioski i uproszczenia
- Hook dotyczy ryb zmęczonych do wyczerpania, hodowlanych, w laboratorium; dlatego „może”, a sc. 2–3 mówią, jakie to były warunki.
- Streszczenie Fergusona i Tuftsa podaje w bazach „10%” przeżycia dla ryb kontrolnych (wygląda na literówkę zamiast 100%); nie używam tej liczby.
- „Szczupak jest twardszy” to porównanie wyników dwóch różnych badań. W sc. 9 przy 27,4°C padło też 3 z 14 ryb kontrolnych złowionych siecią, a z niewyjmowanych złowionych na wędkę żadna z 15.
- Rady (telefon najpierw, w upał zdjęcie w wodzie) to mój wniosek; granica 10 s pochodzi z badań na pstrągach.

## Celowo pominięte
- Worki karpiowe (Rapp i in.), mleczan i pH krwi.

## Modele
- Nowe gatunki w `atlas3d/postacie.js`: `teczowy` (pstrąg tęczowy) i `zrodlany` (pstrąg źródlany), wzór ze zdjęć `assets/ryby/pstrt_*` i `pstrz_*`.
- Ryba na obu dłoniach: `st.podRyba`, `st.celL/celP` pod rybą w 0,3 i 0,7 długości, poza ustawiona przed pierwszą klatką (pętla w `POMOST`).

## Nowy początek (decyzja użytkownika: bez „ta ryba” i odsłony gatunku)
- Sc. 1: Ile trzymasz rybę do zdjęcia? Z bardzo zmęczonych pstrągów po minucie na powietrzu padło siedem na dziesięć.
- Sc. 2: W laboratorium pstrąga tęczowego najpierw zmęczono, jak przy długim holu, a potem wyjęto z wody.
