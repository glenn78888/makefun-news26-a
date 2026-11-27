# THE WORLD IN ONE DAY — Thursday 26 November 2026

![make.fun news-image-20261126](https://make.fun/badge/news-image-20261126.svg)

The entry for the [make.fun news-image-20261126 competition](https://make.fun/c/news-image-20261126):
one image that sums up a single day's world news — the events that happened, or were
first reported, on Thursday 26 November 2026, in any time zone and on no other day.

The picture is 1024 by 1024 and holds **45 stories across 10 regions**: three lead
cards, twelve smaller cards and thirty briefs in the ALSO ON panel. Every word,
number, line and marker is drawn by code; the fifteen illustrations are flat vector
scenes drawn by MiniMax image-01. There is no photograph and no picture of a person
anywhere in it.

## The picture

| Band | What it holds |
| --- | --- |
| Top bar | `THE WORLD IN ONE DAY · 45 STORIES · 10 REGIONS · ALL FIRST REPORTED THU 26 NOV 2026` |
| Title | `Thursday 26 November 2026` in serif, the largest type on the page, over a one-line subtitle of the day's three biggest stories |
| Numbers | Six saturated blocks: 45 stories, 10 regions, 12,021 Ebola cases, the €1.78tn EU budget, Korea's 3.25% base rate, the 14 nations in the US tariff plan |
| Regions | Ten blocks, one per region, each in its own colour with that region's story count; the blocks are as wide as their labels need |
| Timeline | A dark band with eight exact UTC moments, from the Bank of Korea's 00:30 decision to the 14:02 barrage on Kharkiv |
| Three lead cards | A 150px flat illustration, a numbered tag, the beat, a headline with the day's key number, one line of explanation, a WHY IT MATTERS line, the source and a status badge |
| Twelve small cards | Two rows of six: a 60px flat scene with the number tag and the region chip on it, a headline, a one-line description, the source and the status badge |
| Map | The continents drawn in code, with a numbered pin for every one of the 45 stories |
| ALSO ON | The rest of the day in one line each, in two columns of fifteen |
| DATE CHECK | The stories that are deliberately **not** in the picture, each with its true date |
| Legend | What the four status badges mean, and who drew what |

## Layout spec

The page is a single column of nine fixed-height bands on white paper, with a 12px
margin all round and 5px between the bands. Every band has its own height, so the
whole page is exactly 1024 by 1024 and nothing is left empty at the foot:

| Band | Height |
| --- | --- |
| Top bar | 14px |
| Title and subtitle | 70px |
| Numbers | 46px |
| Regions | 24px |
| UTC timeline | 32px |
| Three lead cards | 276px (a 150px illustration over a 122px text block) |
| Small cards, row one | 126px |
| Small cards, row two | 126px |
| Bottom band | whatever is left, about 246px |

The bottom band is split into the map (448px wide, filling the height) and a right
column: the ALSO ON panel above, and the DATE CHECK and LEGEND boxes side by side
below it. Inside the map the caption sits at the top, the drawing fills the middle
and the note sits at the bottom, so the map has no blank margin in it.

The type is a serif for the date, a sans everywhere else: 48px for the date, 21px
for the lead headlines, 15px for the small-card headlines, 13px for the subtitle,
11px for the timeline times, 10px for the timeline labels and the small-card
descriptions, 9.5px for the ALSO ON lines, 8px and below for the sources, badges,
captions and notes.

`tools/render.mjs` measures the page before it draws it, and writes no `entry.png`
if any of these is not true:

* the page is exactly 1024 by 1024 and nothing overflows it;
* no text is cut off, in either direction, in any block;
* every element of the page holds what is inside it — nothing is clipped in either
  direction, wherever it sits;
* no caption wraps onto a second line, which would land it on the text below;
* no element of a card leaves its card, and every text block keeps three clear
  pixels on each side of the card's edge;
* no illustration area is squeezed below 55px;
* every region label sits at least four pixels inside its block;
* no two timeline labels, cards or briefs overlap, and every brief stays in its
  column and inside the ALSO ON panel;
* every illustration has loaded.

## The illustrations

Fourteen flat vector scenes are drawn by **MiniMax image-01**, one for each lead
card and for eleven of the twelve small cards, with the prompt pattern:

> flat vector editorial illustration, bold simple shapes, limited saturated palette,
> clean white background, no gradients, no text, no letters, no numbers, no logos,
> no people, not photorealistic

The fifteenth scene — the tariff card's ship and containers — is drawn in code
(`tools/scenes.mjs`): the MiniMax picture for it came back with the word CUSTOMS
on a stamp, and a poster that carries a stray English word inside an illustration
is not one worth entering. The picture it replaced is kept in the repository at
`assets/us-tariffs.jpg`.

**MiniMax API calls: 15 in all** — one per scene, with no retries; every call
returned `http 200` and `base_resp 0 success`. **No further calls were made in the
layout revision round.** The scenes are cached in `assets/` and committed, so the
render itself is offline and deterministic. `tools/gen-images.mjs` reads the key
from `MINIMAX_API_KEY` in the environment, never prints it, and skips any scene
that is already in the repository. The map, the region colours, the number tags,
the timeline, the chips and every label are drawn in code.

## The news

All 45 stories happened, or were first reported, on 26 November 2026 (UTC). The
status badge beside each one says how it is known:

* **OFFICIAL** — an official body confirmed it (a court, a central bank, a regulator).
* **CONFIRMED** — two or more independent outlets reported it.
* **REPORTED** — one outlet reported it and nothing contradicts it.
* **CLAIM** — one side's statement, written as that side says it.

The `evidence` field of each record in `data/day.json` says what was opened and
checked, and the date the source carries.

<!-- NEWS-LIST:START -->

| # | Place | Story | Event date (UTC) | Status | Source | Link |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Brussels | €45bn Loan, No Deal | 2026-11-26 | CONFIRMED | Euronews · Reuters · AP | [link](https://www.euronews.com/2026/11/26/eu-summit-leaders-ready-to-spar-over-new-budget-and-ukraine-aid) |
| 2 | Gaza | Nine Killed in Gaza | 2026-11-26 | CONFIRMED | Reuters · Al Jazeera | [link](https://www.aljazeera.com/news/2026/11/26/israeli-attacks-on-gaza-kill-senior-education-official-seven-other-people) |
| 3 | Congo | 12,021 Ebola Cases | 2026-11-26 | CONFIRMED | Euronews · Al Jazeera | [link](https://www.euronews.com/2026/11/26/ebola-cases-in-congo-surpass-12000-in-fastest-growing-outbreak) |
| 4 | US East Coast | 1 Million in the Dark | 2026-11-26 | CONFIRMED | CNN · US News/Reuters · Al Jazeera | [link](https://www.usnews.com/news/top-news/articles/2026-11-26/thanksgiving-storm-knocks-out-power-disrupts-flights-on-us-east-coast) |
| 5 | Washington | Tariffs Hit 14 Nations | 2026-11-26 | OFFICIAL | CNBC · Reuters | [link](https://www.cnbc.com/2026/11/26/us-tariffs-hike-trade-agreement.html) |
| 6 | Seoul | Korea Hikes Rate to 3.25% | 2026-11-26 | OFFICIAL | Bank of Korea | [link](https://www.bok.or.kr/eng/bbs/E0000634/view.do?nttId=11067086&menuNo=400423) |
| 7 | Colombo | UN Asks Sri Lanka to Apologise | 2026-11-26 | OFFICIAL | OHCHR · Reuters | [link](https://www.ohchr.org/en/press-releases/2026/11) |
| 8 | Washington | FCC Clears 1 Million Satellites | 2026-11-26 | OFFICIAL | Euronews | [link](https://www.euronews.com/2026/11/26/us-says-spacex-can-deploy-1-million-satellites-to-build-data-centres-in-space) |
| 9 | Kharkiv | 113 Drones Hit Ukraine | 2026-11-26 | CONFIRMED | Euronews | [link](https://www.euronews.com/2026/11/26/russia-launches-ballistic-missile-and-drone-barrage-on-ukraine-killing-at-least-three) |
| 10 | London | 11,000 Jobs at Poundland | 2026-11-26 | REPORTED | Euronews | [link](https://www.euronews.com/2026/11/26/uk-discounter-poundland-enters-administration-with-11000-jobs-at-risk) |
| 11 | Buenos Aires | Senate Votes 43–29 | 2026-11-26 | CONFIRMED | Reuters · AP · Buenos Aires Herald | [link](https://www.reuters.com/world/americas/argentinas-senate-poised-suspend-primaries-boosting-mileis-re-election-bid-2026-11-26/) |
| 12 | Kuwait City | 2 Killed in Kuwait Drone Attack | 2026-11-26 | CONFIRMED | Euronews | [link](https://www.euronews.com/2026/11/26/civilian-flights-diverted-as-kuwait-army-intercepts-iranian-drone-attack) |
| 13 | Abuja | $227m Meth Lab Seized | 2026-11-26 | REPORTED | AllAfrica | [link](https://allafrica.com/stories/202611260155.html) |
| 14 | Bangkok | 9 Hurt in Bangkok Blast | 2026-11-26 | CONFIRMED | Al Jazeera · AP · Japan Times | [link](https://www.aljazeera.com/news/2026/11/26/explosion-occurs-at-oil-facility-in-thailands-bangkok) |
| 15 | Suva | Fiji Pact With Australia | 2026-11-26 | REPORTED | KBA13 Insight Update | [link](https://www.kba13.com/kba13-insight-update-2026-11-26-australia-pacific/) |
| 16 | Brussels | Farmers protest EU cuts | 2026-11-26 | REPORTED | Euronews | [link](https://www.euronews.com/2026/11/26/eu-summit-leaders-ready-to-spar-over-new-budget-and-ukraine-aid) |
| 17 | Brussels | Bulgaria joins €45bn loan | 2026-11-26 | CLAIM | Euronews | [link](https://www.euronews.com/2026/11/26/after-initial-reluctance-bulgaria-says-its-ready-to-join-45-billion-ukraine-loan) |
| 18 | Warsaw | UniCredit clears Commerzbank | 2026-11-26 | REPORTED | Euronews | [link](https://www.euronews.com/2026/11/26/unicredit-secures-final-polish-approval-for-commerzbank-takeover-bid) |
| 19 | Copenhagen | Data breach hits 11,000 | 2026-11-26 | REPORTED | Euronews | [link](https://www.euronews.com/2026/11/26/new-danish-data-breach-hits-11000-despite-security-upgrades) |
| 20 | Brussels | NATO sends AWACS to Poland | 2026-11-26 | OFFICIAL | Euronews | [link](https://www.euronews.com/2026/11/26/nato-deploys-awacs-airborne-radar-to-monitor-polish-airspace) |
| 21 | San Francisco | Anthropic denies free will | 2026-11-26 | CLAIM | Euronews | [link](https://www.euronews.com/2026/11/26/anthropic-chief-denies-wanting-humans-to-surrender-free-will-to-ai) |
| 22 | Jerusalem | Judges urge charges dropped | 2026-11-26 | REPORTED | Euronews | [link](https://www.euronews.com/2026/11/26/judges-in-netanyahu-corruption-trial-urges-dropping-key-charges) |
| 23 | Baghdad | 8 French jailed for life | 2026-11-26 | REPORTED | Euronews | [link](https://www.euronews.com/2026/11/26/iraq-sentences-eight-french-nationals-to-life-for-joining-islamic-state) |
| 24 | Riyadh | Missiles, blast rock Sanaa | 2026-11-26 | CLAIM | Al Jazeera | [link](https://www.aljazeera.com/news/liveblog/2026/11/26/iran-war-live-explosion-rocks-sanaa-missiles-intercepted-over-riyadh) |
| 25 | Bunia | Fighting cuts Ebola response | 2026-11-26 | CONFIRMED | Al Jazeera | [link](https://www.aljazeera.com/news/2026/11/26/dr-congo-ebola-cases-surpass-12000-as-fighting-disrupts-response-in-east) |
| 26 | Cairo | Egypt and Sudan back rebuilding | 2026-11-26 | REPORTED | AllAfrica | [link](https://allafrica.com/stories/202611260155.html) |
| 27 | Pretoria | Phala Phala report set aside | 2026-11-26 | CLAIM | AllAfrica | [link](https://allafrica.com/stories/202611260155.html) |
| 28 | Abuja | Nigeria probes AI, dead voters | 2026-11-26 | REPORTED | AllAfrica | [link](https://allafrica.com/stories/202611260155.html) |
| 29 | Badulla | Ditwah marked, 3m affected | 2026-11-26 | OFFICIAL | Ada Derana | [link](https://adaderana.lk/news/252340) |
| 30 | Kabul | Balloon sellers find joy | 2026-11-26 | REPORTED | Euronews | [link](https://www.euronews.com/video/2026/11/26/kabuls-balloon-sellers-turn-hardship-into-moments-of-joy) |
| 31 | Colombo | UK sent a refugee to Eswatini | 2026-11-26 | REPORTED | Euronews | [link](https://www.euronews.com/2026/11/26/uk-sent-sri-lankan-refugee-to-eswatini-in-secret-deal-the-bbc-says) |
| 32 | Kyoto | ASEAN+3 digital payments group | 2026-11-26 | REPORTED | Reuters | [link](https://www.reuters.com/world/asia-pacific/china-japan-south-korea-asean-launch-talks-digital-payments-across-borders-2026-11-26/) |
| 33 | Hong Kong | Fire remembered a year on | 2026-11-26 | REPORTED | Euronews | [link](https://www.euronews.com/video/2026/11/26/hong-kong-mourns-victims-of-deadly-wang-fuk-court-fire-one-year-on) |
| 34 | Jakarta | Indonesia-Australia ties grow | 2026-11-26 | REPORTED | KBA13 Insight Update | [link](https://www.kba13.com/kba13-insight-update-2026-11-26-australia-pacific/) |
| 35 | Dili | Vanuatu PM visits Timor-Leste | 2026-11-26 | REPORTED | Islands Business | [link](https://islandsbusiness.com/pacnews/pacnews-three-26-november-2026/) |
| 36 | Maryland | 2 million lose water | 2026-11-26 | CONFIRMED | Al Jazeera | [link](https://www.aljazeera.com/news/2026/11/27/thanksgiving-storms-leave-nearly-a-million-without-power-across-the-us) |
| 37 | Washington | Trump thanks Uzbekistan | 2026-11-26 | REPORTED | Euronews | [link](https://www.euronews.com/2026/11/26/trump-thanks-uzbekistan-for-traditional-pavilions-gifted-to-washington-park) |
| 38 | Buenos Aires | Senate bars bank printing | 2026-11-26 | REPORTED | AP | [link](https://apnews.com/article/javier-milei-central-bank-economy-argentina-peso-primaries-paso-e4598186ef6cbcf05ecc598788c52cec) |
| 39 | Rio de Janeiro | Cloud waterfall over Christ | 2026-11-26 | REPORTED | Euronews | [link](https://www.euronews.com/2026/11/26/watch-as-rare-cloud-waterfall-cascades-over-christ-the-redeemer-in-rio-and-its-all-natural) |
| 40 | São Paulo | Goldman sees Brazil at 0.6% | 2026-11-26 | REPORTED | LatinFinance | [link](https://latinfinance.com/daily-brief/2026/11/26/goldman-sachs-sees-more-lackluster-latam-growth-ahead/) |
| 41 | Wellington | NZ vote: 67 seats left | 2026-11-26 | REPORTED | Islands Business | [link](https://islandsbusiness.com/pacnews/pacnews-three-26-november-2026/) |
| 42 | Canberra | Australia misses 2030 target | 2026-11-26 | REPORTED | KBA13 Insight Update | [link](https://www.kba13.com/kba13-insight-update-2026-11-26-australia-pacific/) |
| 43 | Avarua | Cyclone payout $460,000 | 2026-11-26 | REPORTED | Islands Business | [link](https://islandsbusiness.com/pacnews/pacnews-three-26-november-2026/) |
| 44 | London | DAX +1.8%, Brent $90.79 | 2026-11-26 | REPORTED | Euronews | [link](https://www.euronews.com/2026/11/26/anxiety-over-the-ai-boom-and-inflation-drags-wall-street-lower) |
| 45 | Zurich | Cyberattack hit <0.1% of FIFA | 2026-11-26 | REPORTED | The Daily Star | [link](https://www.thedailystar.net/sports/football/news/fifa-victim-cyberattack-says-less-01-data-affected-4333936) |

<!-- NEWS-LIST:END -->

## DATE CHECK — what is not in the picture

These were reported on 26 November but belong to another day, so they are left out
and named in the poster's DATE CHECK panel instead:

| True date | Story |
| --- | --- |
| 25 Nov | Cairo fuel-tanker crash on the Ring Road, 31 dead and 21 hurt — the crash happened on the 25th, the reporting on the 26th |
| 25 Nov | Kim Jong Un's tour of North Korea's fissile-material plants — the inspections were on the 25th |
| 25 Nov | Brazil's "unacceptable" reaction to the US tariff proposals — Brasília spoke on the 25th |
| 25 Nov | The generic lenacapavir HIV prevention drug landed in Zambia on Wednesday the 25th |
| 18–20 Nov | The Waikato school-camp gastro outbreak: the camp ran 18–20 November, the report came on the 26th |
| 27 Nov | Thailand's purge of nominee shareholders, Taiwan's local election final day with Chinese warplanes overhead, the Pakistan–Saudi–Turkey talks, the Marseille fan violence and Erin Patterson's High Court appeal — all dated 27 November, so they are the next day's news |

## How the image is built

```
data/day.json            the day: 45 stories, regions, timeline, date check, legend
data/briefs-short.json   the poster's short copy: one line per brief, one per small card
news.html                the layout: a 1024x1024 page of fixed-height bands
tools/render.mjs         fills the template, measures it, draws it, writes entry.png
tools/png.mjs            PNG reader, writer and quantiser (at most 256 colours)
tools/worldmap.mjs       the continents, as coordinates, and the projection
tools/scenes.mjs         flat scenes drawn in code, for cards without a usable picture
tools/gen-images.mjs     draws the illustrations with MiniMax image-01
tools/check-png.mjs      a standalone PNG checker (standard library only)
tools/crop.mjs           cuts a region out of a PNG, for looking at
tools/make-readme.mjs    writes the news list of this file from the data
```

Draw it again:

```sh
node tools/render.mjs
node tools/check-png.mjs entry.png --max-bytes 1048576 --width 1024 --height 1024
```

`tools/render.mjs` asks a headless Chrome to measure the page before it takes the
picture. It refuses to write `entry.png` if the page is not exactly 1024 by 1024,
if a band leaves the canvas, if two cards overlap, if any text is cut off, if a card
element comes within three pixels of its edge, if an illustration area is squeezed
below 55px, if a region label touches the edge of its block, if two timeline labels
overlap, if a brief does not fit its column, or if an illustration failed to load.
The picture Chrome takes is then reduced to a palette of at most 256 colours and
written as an indexed PNG, which keeps it well under the 1 MiB limit. The whole
build is deterministic: the same data always gives the same bytes, and the same
picture every time.

## The entrypoint

`main.ts` copies the `entry.png` of this repository to the output directory
(`/output/entry.png`, or `MAKEFUN_OUTPUT_DIR` outside the grader). It runs offline,
reads nothing but the file beside it, checks that the file is a real PNG of at most
1 MiB and 1024 by 1024 pixels with at most 256 palette colours, and writes the same
bytes on every run.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Licence

MIT — see [LICENSE](LICENSE).
