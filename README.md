# THE WORLD IN ONE DAY — 26 November 2026

![make.fun news-image-20261126](https://make.fun/badge/news-image-20261126.svg)

A one-day world news infographic for the [make.fun news-image-20261126 competition](https://make.fun/c/news-image-20261126),
drawn entirely in code. The picture is 1024 by 1024, names the day it sums up
(Thursday 26 November 2026, UTC) and lays out 33 stories across 12 regions.

> **草稿，UTC 日结束后再定稿 / DRAFT — to be finalised after the UTC day ends.**
> The UTC day of 26 November 2026 is still running while this skeleton is built, so
> the stories in `data/day.json` are placeholders that fill the layout while the day's
> reporting is verified. Every item carries `"verified": false`. The final entry
> replaces `data/day.json` with the stories that were confirmed to have happened, or
> to have been first reported, on 26 November 2026, and the draft mark in the top
> corner is removed.

## What is in the picture

| Part | What it shows |
| --- | --- |
| Header | The title, the strapline `33 STORIES · 12 REGIONS · ALL FROM THURSDAY 26 NOVEMBER 2026 (UTC)`, and the date as the largest type on the poster |
| Stat boxes | Stories, regions, places named, and the hours between the first and the last report |
| UTC timeline | Every story placed at the hour it broke, with a marker at the time of the print |
| Region bar | The twelve regions of the day, each in its own colour |
| Three lead cards | The stories the day is remembered for |
| Twelve small cards | The next stories, one per region colour |
| World map | The continents drawn in code, with a dot for every place named |
| ALSO ON | The rest of the day in short |
| DATE CHECK | What counts as this day's news |
| REGION KEY | The colour of every region |

Every word, number and line is drawn by code: there is no photograph and no
picture file in this repository, and the flat marks on the cards are drawn from
geometric shapes.

## How it is built

```
data/day.json     the day: stories, regions, timeline, legend
news.html         the layout: a 1024x1024 poster with slots for the data
tools/render.mjs  fills the template, measures the result, draws it, writes entry.png
tools/png.mjs     PNG reader, writer and quantiser (at most 256 colours)
tools/icons.mjs   the flat marks on the cards
tools/worldmap.mjs the continents, as coordinates
tools/check-png.mjs a PNG checker used before any picture is looked at
```

Draw the poster again:

```sh
node tools/render.mjs                      # writes entry.png
node tools/check-png.mjs entry.png --max-bytes 1048576 --width 1024 --height 1024
```

`tools/render.mjs` asks a headless Chrome to measure the page before it takes the
picture: if a panel leaves the canvas, if two panels overlap, or if any text is cut
off, it reports the problem and writes no `entry.png` at all. The picture Chrome
takes is then reduced to a palette of at most 256 colours and written as an indexed
PNG, which keeps the file small and well under the 1 MiB limit. The whole build is
deterministic: the same data always gives the same bytes.

## The entrypoint

`main.ts` copies the `entry.png` of this repository to the output directory
(`/output/entry.png`, or `MAKEFUN_OUTPUT_DIR` outside the grader). It runs offline,
reads nothing but the file beside it, and writes the same bytes on every run.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Licence

MIT — see [LICENSE](LICENSE).
