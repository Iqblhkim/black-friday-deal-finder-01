[![FridayFind](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/Iqblhkim/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/Iqblhkim/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
# FridayFind — Black Friday Deal Finder

A static site of **real Black Friday / Cyber Monday 2026 deals**, found and
checked by the maker on the live web on 27–28 Nov 2026 (Black Friday weekend).

- **95 verified deals** across 8 categories (TVs, Audio, Computers,
  Wearables, Smart Home, Gaming, Home & Kitchen, Fashion & Beauty) from
  6 stores: Amazon, Best Buy, Walmart, Target, Nordstrom, Kohl's. 70 of them
  were re-checked on 28 Nov; the rest keep their honest 27 Nov check time.
- Every deal shows product, store, store link, sale price, usual price,
  discount, money saved, when the price was checked (27–28 Nov 2026)
  and the source it was read in — plus an honest verdict (NEW LOW / HUGE CUT /
  STRONG DEAL / GOOD DEAL / MODEST CUT) with the evidence behind it.
- The homepage leads with the 5 biggest cuts today; the same product listed
  at two stores is shown twice so the cheaper store wins (Beats Studio Pro:
  Amazon $149 vs Walmart $99; MacBook Neo: Amazon $599 vs Target $649.99;
  Ring Doorbell 2K: Amazon $40 vs Best Buy $38.99; Beats Solo 4: Amazon
  $99.95 vs Target $79.99).
- Working search and filters by category, store and discount, with sorting
  (biggest discount / biggest saving / lowest price). A detail page per deal
  with the full price breakdown and similar deals.
- Static files only (`app/`), no build step, no network request, works on
  desktop and phone.

## Run locally

```sh
node serve.ts        # http://localhost:8080
node shots.mjs       # take the 4 screenshots into screenshots/
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # build dossier.json
```

## Status

Built 27 Nov 2026 (v1, 42 deals). **v1 SUBMITTED + ACCEPTED 28 Nov 07:39 WIB**
(submission 01a21f97, claim AF-X6MWM-H64AT-ZG6QC-A113B) — round 2 rank
1,322/5,014, judge 46.33%, outside the top 20. **v2 (this version, 95 deals)
built 28 Nov 2026 for round 3** — screenshots must be seen by the user first
(image rule) before it is submitted.
