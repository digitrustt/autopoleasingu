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
