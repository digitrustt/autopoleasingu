# @auta/reels

Rolki 1080x1920 (Reels / TikTok / Shorts) renderowane w [Remotion](https://www.remotion.dev).
Paleta i logo jak w obrazkach OG (`apps/web/lib/og.tsx`).

## Szablony

| Kompozycja     | Dane                                                  |
| -------------- | ----------------------------------------------------- |
| `DealOfTheDay` | najwyzszy `dealScore` z `listings` (`src/data/top-deal.ts`) |

## Uzycie

```bash
pnpm reels:studio                                   # podglad w przegladarce, przykladowe dane
pnpm reels:deal                                     # najlepsza okazja z bazy -> apps/reels/out/*.mp4
pnpm reels:deal --id 123456                         # konkretna oferta
pnpm reels:deal --sample                            # bez bazy
pnpm reels:deal --still --frame 269                 # jedna klatka PNG
pnpm reels:deal --with-photo                        # ze zdjeciem ze zrodla, patrz nizej
```

Obok MP4 laduje JSON z danymi, z ktorych rolka powstala.

`REMOTION_BROWSER=/sciezka/do/chrome-headless-shell` pozwala uzyc gotowego
Chromium zamiast pobieranego przez Remotion.

## Ktora oferta jest "okazja dnia"

Aktywna, "kup teraz" (licytacje odpadaja — ich cena jeszcze urosnie), z wycena
(koszyk >= 8 porownywalnych, liczony w `apps/worker/src/revalue.ts`) i z
`dealScore <= 0.5`. Wyzsze wartosci to w praktyce bledy danych, nie okazje.

## Zdjecia

Domyslnie rolka jest BEZ zdjecia. Strona i maile hot-linkuja zdjecia zrodel
i celowo ich nie kopiuja; wideo w social mediach to juz kopia. `--with-photo`
wlacza zdjecie, gdy wiadomo, ze wolno.

## BrandReel ("brand + wow", 22-25 s)

Ciemny INK + zielen okazji, szklane obiekty 3D (sam CSS, bez WebGL), Geist z gradientem,
tekst jako element sceny: litery wjezdzaja i uciekaja radialnie, kamera wjezdza w kadr,
nastepna scena odslania sie kolem z tego samego punktu. Scenariusz i czasy: `src/compositions/BrandReel/script.ts`.

```bash
pnpm --filter @auta/reels voiceover            # lektor ElevenLabs -> public/vo/*.mp3 (klucz z ELEVENLABS_API_KEY)
cd apps/reels && npx remotion render src/index.ts BrandReel out/brand-reel.mp4 --props='{"voice":true}'
```

Bez `voice` gra tylko zastepczy podklad (`public/bed.mp3`, syntetyczny). Liczby w scenie 3 to `SAMPLE_DEAL`
(opisane na ekranie jako "przyklad"). Geist: plik z pakietu `geist` (SIL OFL) w `public/fonts`.

## Podglądy rolki Bugatti (stille)

Statyczne klatki kluczowe (bez animacji) rolki „bugatti chiron: 9 minut do pustego baku": `src/compositions/BugattiStills`, opisy ruchu i źródła liczb w `stills/bugatti/opisy-scen.md`.

```bash
# zdjecie auta (od uzytkownika, prawa nieznane) NIE jest w repo: public/stills/ jest w .gitignore
curl -o /tmp/car.webp "https://file.aiquickdraw.com/imgcompressed/img/compressed_16a75d24f420b93e42d98beeaa1a8fcd.webp"
python3 -c "from PIL import Image; Image.open('/tmp/car.webp').save('public/stills/bugatti.png')"
REMOTION_BROWSER=/sciezka/do/chrome-headless-shell npx tsx scripts/render-bugatti-stills.ts   # -> stills/bugatti/*.png
```

## BugattiReel (rolka C, ~29 s)

Animacja ze stilli powyzej: jedna ciagla os czasu, pierscien paliwa przechodzi ze sceny 1 do 2 i zapada sie w punkt,
z ktorego rozkwita predkosciomierz. Czasy, lektor i efekty: `src/compositions/BugattiReel/script.ts`.

```bash
npx tsx scripts/bugatti-audio.ts --list-voices          # wybierz glos
npx tsx scripts/bugatti-audio.ts --voice <id>           # lektor + efekty + podklad -> public/bugatti/
npx remotion render src/index.ts BugattiReel out/bugatti.mp4 --props='{"audio":true,"endCard":false}'
```

W srodowisku z proxy dodaj `NODE_USE_ENV_PROXY=1` (Node fetch inaczej nie przechodzi przez proxy i dostaje 401). Plan darmowy: tylko glosy `premade` (glosy z biblioteki, w tym polskie, dostaja 402), format mp3_44100_128. Po renderze polecany mastering: `ffmpeg -i in.mp4 -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:a aac -b:a 192k out.mp4`.

`endCard: true` dokleja outro z iPhonem (OutroReel, +6,7 s, lektor "sprawdz bugatti na autopoleasingu"). Zdjecie auta: patrz wyzej (`public/stills/bugatti.png`).

## HistoriaReel ("pojebana historia bugatti", ~3:00)

26 scen + outro z iPhonem. Stille do akceptacji: `HistoriaStill` (`scripts/render-historia-stills.ts`), animacja: `src/compositions/HistoriaReel`.
Zdjecia od uzytkownika (prawa niepewne) NIE sa w repo: wrzuc je do `public/historia/` (nazwy plikow w `HistoriaStills.tsx`).

```bash
NODE_USE_ENV_PROXY=1 npx tsx scripts/historia-audio.ts          # lektor (Liam, eleven_v3) -> public/historia-audio/raw, dlugosci -> durations.json
# przyspieszenie 1,2x i ciecie cisz: ffmpeg ... -af "silenceremove...,atempo=1.2" (patrz opis PR), potem --measure
npx remotion render src/index.ts HistoriaReel out/historia.mp4 --props='{"audio":true}' --concurrency=4
ffmpeg -i out/historia.mp4 -c:v libx264 -crf 20 -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:a aac -b:a 192k final.mp4
```
