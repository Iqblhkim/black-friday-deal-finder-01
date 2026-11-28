[![FridayFind](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/Iqblhkim/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/Iqblhkim/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
# FridayFind — Black Friday Deal Finder

A static site of **real Black Friday / Cyber Monday 2026 deals**, found and
checked by the maker on the live web on 27 Nov 2026 (Black Friday itself).

- **42 verified deals** across 8 categories (TVs, Audio, Computers,
  Wearables, Smart Home, Gaming, Home & Kitchen, Fashion & Beauty) from
  5 stores: Amazon, Best Buy, Walmart, Target, Nordstrom.
- Every deal shows product, store, store link, sale price, usual price,
  discount, money saved, when the price was checked (27 Nov 2026, 07:25 UTC)
  and the source it was read in — plus an honest verdict (NEW LOW / HUGE CUT /
  STRONG DEAL / GOOD DEAL / MODEST CUT) with the evidence behind it.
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

Built 27 Nov 2026. **NOT submitted** — screenshots must be seen by the user
first (image rule). No repo created, no claim.
