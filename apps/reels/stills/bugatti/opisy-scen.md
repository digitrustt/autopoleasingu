# bugatti chiron: 9 minut do pustego baku — wizualizacje klatka po klatce (1080x1920)

Stille bez animacji, głosu i renderu. Do zatwierdzenia scena po scenie. Pliki: `scena-N-klatka-K.png` (K = 1 start, 2 środek, 3 koniec), `przejscie-N-N+1.png` (poglądowy kadr w połowie przejścia, nie dokładna klatka), `dodatek-klatka-koncowa.png` (opcjonalnie), `wszystkie-sceny.png` (przegląd: kolumna = scena, wiersz = klatka).

## Wspólny język

- Jedno, stałe tło #0b0d10 (kolor strony) w każdej scenie, żadnych zmian tła między scenami.
- Tekst wyłącznie małymi literami, Geist. Gradient (biel → szary) tylko na najważniejszym słowie lub liczbie, reszta czysta biel.
- Komponenty jak z Apple: pierścień paliwa w stylu Activity Rings (gruby zaokrąglony luk, szklana tarcza), szklane panele z 1 px krawędzią i wewnętrznym błyskiem, prędkościomierz z cienką wskazówką, cyfry tabelaryczne (liczby nie „skaczą" szerokością).
- Jedyny kolor poza szarościami: czerwień w scenie 2 na końcu, bo niesie informację (pusty bak).
- Układ wycentrowany, treść w bezpiecznym polu TikToka (y 260–1560 px, bez dolnych ok. 360 px i prawego paska).
- Ruch (cała rolka): wejścia sprężynowe (spring, lekki overshoot), element wjeżdża z przesunięciem 40–60 px, skalą 0,94→1 i rozmyciem 16→0 px; wyjścia szybsze od wejść (ok. 8 klatek). Liczby zawsze odliczają razem z ruchem wskaźnika. Tempo: nowy element co 0,3–0,5 s.
- Małe etykiety w rogach stilli to adnotacje podglądu (numer klatki, źródło), nie wchodzą do finału.

## Scena 1 (0–3 s) — „bugatti chiron ma bak na sto litrów."

Ekran: zegar 9:00, pierścień paliwa 100 l, napis „100 l / 9 min" („9 min" gradientem).

- Klatka 1 (0,3 s): pierścień rysuje się od zera (tu ok. 34 l), cyfry liczą do góry, zegar 9:00 dopiero wjeżdża z rozmyciem.
- Klatka 2 (1,2 s): pierścień prawie pełny (90), zegar na miejscu, napis „100 l / 9 min" wjeżdża z dołu z rozmyciem.
- Klatka 3 (2,8 s): pierścień pełny, 100 l, napis ostry. Krótki oddech: pierścień „pulsuje" +2% skali.

## Scena 2 (3–9 s) — „przy pełnej prędkości opróżnia go w około dziewięć minut."

Ekran: ten sam pierścień, zegar odlicza w dół, „pełny gaz = pusty bak" („pusty bak" gradientem, na końcu czerwień).

- Klatka 1 (3,2 s): identyczny kadr jak koniec sceny 1 (pierścień pełny, 9:00), napis zmienia się płynnie (stary uciera w górę, nowy wjeżdża), bez cięcia.
- Klatka 2 (6,0 s): 52 l, zegar 4:41. Luk kurczy się równo z odliczaniem (liniowo, bez easingu, to „czas rzeczywisty"). Cyfry w pierścieniu i zegar zmieniają się w tej samej klatce.
- Klatka 3 (8,8 s): 4 l, zegar 0:22, luk i cyfry przechodzą w czerwień (ok. 0,4 s), delikatna poświata, wskaźnik tuż przy zerze.
- Opcjonalny dodatek: linijka „≈ 650 zł paliwa" na końcu, patrz notatka o cenie paliwa.

## Scena 3 (9–14 s) — „chiron sport przekroczył 257 mil na godzinę, czyli około 413 kilometrów na godzinę."

Ekran: prędkościomierz zatrzymuje się na wyniku, napis „257 mph ≈ 413 km/h" („257 mph" gradientem).

- Klatka 1 (9,4 s): prędkościomierz (0–450 km/h) wjeżdża, wskazówka rusza, 160 km/h.
- Klatka 2 (11,2 s): wskazówka mknie przy ok. 391 km/h, w tle rozmyte poziome smugi prędkości lecące do boków, luk świeci mocniej.
- Klatka 3 (13,4 s): wskazówka dobija do 413, lekko przestrzeliwuje (overshoot ok. 8 km/h) i sprężynuje z powrotem, smugi gasną, napis „257 mph ≈ 413 km/h" wjeżdża na koniec.

## Scena 4 (14–20 s) — „komplet opon kosztuje od kilkunastu do kilkudziesięciu tysięcy dolarów."

Ekran: szklana karta opon i cena, „4 opony: ok. 9 000 £ (do 42 000 $)".

- Klatka 1 (14,4 s): karta wjeżdża z dołu ze sprężyną, opony pojawiają się po jednej (tu dwie), cena odlicza w górę (3 400 £).
- Klatka 2 (16,5 s): wszystkie cztery opony, cena rośnie (7 100 £).
- Klatka 3 (19,0 s): cena staje na „ok. 9 000 £", pod kartą wysuwa się suwak zakresu z dwoma uchwytami i „do 42 000 $" (dolny koniec to Parkers, górny to Supercar Blondie, więc pokazujemy przedział, nie jedną liczbę).

## Scena 5 (20–25 s) — „a producent zaleca wymianę po niecałych dwóch tysiącach mil."

Ekran: karta „co kilka tysięcy mil", „1 875 mil lub 1,5 roku".

- Klatka 1 (20,4 s): karta z opony z poprzedniej sceny (opona zostaje jako wspólny element i wsuwa się w pierścień przebiegu), pierścień pusty, licznik 150 mil.
- Klatka 2 (22,5 s): pierścień przebiegu napełnia się, 1 120 mil.
- Klatka 3 (24,5 s): pierścień pełny, „1 875 mil" gradientem, „lub 1,5 roku" i dopisek „opony do wymiany · chiron pur sport / akcja serwisowa bugatti, 2022".
- UWAGA: patrz niżej. 1 875 mil dotyczy tylko Pur Sport. Nie możemy zostawić tego jako ogólnej zasady dla Chirona, więc dopisek jest w kadrze, a lektor wymaga zmiany.

## Scena 6 (25–28 s) — „dałbyś radę?"

Ekran: pytanie „dałbyś radę utrzymać takie auto?" („radę?" gradientem).

- Klatka 1 (25,3 s): zdjęcie Bugatti wjeżdża z poświatą i odbiciem na „podłodze", „dałbyś" wchodzi.
- Klatka 2 (26,5 s): „radę?" wskakuje powiększone (skala 1,25→1 ze sprężyną).
- Klatka 3 (27,6 s): kompletny kadr, „utrzymać takie auto" wsuwa się pod spodem, auto lekko pulsuje światłem. Ostatnia klatka trzymana ok. 0,6 s.

## Dodatek (opcjonalny, 28–30 s): klatka końcowa

Logo „autopoleasingu.pl" pisane literka po literce jak w rolce Porsche, pod spodem „auta premium po leasingu" (hasło do zmiany). Nie zakładam, że wchodzi: rolka ma kończyć się pytaniem, więc to decyzja użytkownika. Still: `dodatek-klatka-koncowa.png`.

## Przejścia między scenami (płynne, bez twardego cięcia)

Wszystkie ok. 0,5 s (15 klatek), z tym samym tłem. Kadry `przejscie-*.png` są poglądowe (wyjście rozmyte w górę, wejście rozmyte z dołu).

1. **1→2**: bez cięcia. Pierścień i zegar zostają na miejscu (match cut), napis „100 l / 9 min" ucieka w górę z rozmyciem, wjeżdża „pełny gaz = pusty bak", zegar zaczyna odliczać.
2. **2→3**: czerwony, pusty pierścień kurczy się do punktu w środku (skala 1→0,2, 8 klatek) i z tego punktu „rozkwita" prędkościomierz (skala 0,2→1 ze sprężyną). Czerwień wygasa w biel.
3. **3→4**: prędkościomierz zmniejsza się i unosi w górę, liczba 413 odjeżdża w lewo i znika; szklana karta opon wjeżdża z dołu z overshootem, tytuł „4 opony" pojawia się pierwszy.
4. **4→5**: karta opon wysuwa się w górę, jedna opona zostaje jako wspólny element i przechodzi w środek pierścienia przebiegu; nowy tytuł „co kilka tysięcy mil" wjeżdża litera po literze z rozmyciem.
5. **5→6**: karta kurczy się do kropki w środku (skala 1→0), z kropki wypływa światło, w którym wjeżdża zdjęcie auta; „dałbyś" i „radę?" wchodzą z krótkim opóźnieniem, jak pytanie wypowiadane na głos.
6. **6→dodatek (opcjonalnie)**: auto zjeżdża w dół i gaśnie, w jego miejscu logo pisze się literka po literce.

## Zdjęcie auta

Użyto linku od użytkownika (pobranie się udało, PNG 1024x1024 z przezroczystością, plik w `public/stills/bugatti.png`). To obraz z hosta generatorów AI, prawa nieznane, a to, czy naprawdę przedstawia Chirona, jest niezweryfikowane (nadwozie wygląda jak Chiron, ale jest to generacja, nie fotografia). Decyzja o użyciu w finale po stronie użytkownika. Czarne auto na ciemnym tle jest ledwo widoczne, więc dostało miękką poświatę i odbicie.

## Notatka o liczbach i źródłach

| Liczba na ekranie | Źródło | Status |
| --- | --- | --- |
| 100 l (bak) | Autocar, Top Gear (wg użytkownika); Top Gear otwarte i potwierdza 100-litrowy bak | potwierdzone |
| „około 9 min" do pustego baku | Autocar, Top Gear wg użytkownika. Top Gear (otwarty): 6 min 49 s przy pełnym gazie; inne źródła do 11 min | rozrzut 6:49–11, mówimy „około 9", jak ustalono; Autocara nie dało się otworzyć (403) |
| 257 mph ≈ 413 km/h | Motor1 wg użytkownika; przeliczenie mph→km/h sprawdzone (257 mph = 413,6 km/h) | Motor1 nie otworzył się (403), źródło niezweryfikowane. Uwaga: Carscoops i Top Gear podają dla Chirona 261 mph (420 km/h), a Super Sport 300+ to 304 mph. Warto sprawdzić, która wersja ma 257 mph |
| ok. 9 000 £ za cztery opony | Parkers wg użytkownika | niezweryfikowane, nie znalazłem oficjalnej ceny (Bugatti jej nie publikuje) |
| do 42 000 $ (41 919 $) | Supercar Blondie wg użytkownika | niezweryfikowane, to zaokrąglenie 41 919 $ |
| 1 875 mil lub 1,5 roku | Carscoops, 10.01.2022 (otwarte i potwierdzone): wymiana opon w Chiron Pur Sport przy 1 875 mil (3 000 km) lub 1,5 roku, bo pęknięcia opon Michelin mogą pojawić się po 2 500 milach; to akcja serwisowa (recall) NHTSA 21V984 | potwierdzone, ale dotyczy tylko Pur Sport i było środkiem tymczasowym, „dopóki opony zostaną przeprojektowane" |
| ≈ 650 zł za pełny bak (opcjonalnie) | Auto Świat, 29.11.2026, prognoza Reflex na 30.11–4.12.2026: benzyna 98 ok. 6,51 zł/l, benzyna 95 ok. 5,84 zł/l. 100 l x 6,51 zł = 651 zł | liczba z prognozy, nie z rachunku ze stacji; Bugatti wymaga paliwa 98+, więc liczę benzynę 98. Nie weszła do kadrów, tylko wzmianka |

## Uwaga o scenie 5 (decyzja po stronie użytkownika)

Wymiana po 1 875 milach dotyczy wyłącznie Chirona Pur Sport i była akcją serwisową z powodu wad opon, a nie ogólnym zaleceniem dla Chirona. W kadrze jest dopisek „chiron pur sport / akcja serwisowa". Lektor „a producent zaleca wymianę po niecałych dwóch tysiącach mil" brzmi jak reguła dla każdego Chirona, więc proponuję: „w wersji pur sport producent kazał wymieniać opony po niecałych dwóch tysiącach mil." Alternatywa: zastąpić scenę ogólną informacją o drogim serwisie.

Pozostałe uwagi: napis „4 opony: ok. 9 000 £ (do 42 000 $)" miesza dwie waluty z dwóch źródeł (zgodnie z zatwierdzonym scenariuszem), więc w kadrze jest podpis „zakres z dwóch źródeł". Hook mówi o „najdroższym aucie świata": to teza do sprawdzenia, w scenach nie ma na nią żadnej liczby.
