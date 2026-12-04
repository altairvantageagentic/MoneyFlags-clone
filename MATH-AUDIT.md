# Money Flags: math audit

**Files:** `index.html` (your original, unchanged), `engine.js` (the calculation code pulled out so it can be tested), `verify_engine.js` and `verify_independent.py` (the checks).

## Result

The math is correct. Every formula in the calculation engine matches the published formula, and the app's output for the "Shady Co." sample matches an independent recalculation to three decimal places:

| Sample | Score | App engine | Independent recalculation | On the page |
|---|---|---|---|---|
| Shady Co. | Beneish M | -0.837 | -0.8369 | -0.84 |
| Shady Co. | Altman Z | 2.864 | 2.8635 | 2.86 (grey zone) |
| Steady Co. | Beneish M | -2.586 | -2.5856 | (not checked on screen) |
| Steady Co. | Altman Z | 3.242 | 3.2416 | (not checked on screen) |

The independent recalculation covers both samples. The on-screen check covers Shady only.

Run it yourself: `python3 verify_independent.py` prints MATCH for both samples and a PASS line.

## Formula check (Beneish 1999, 8 variables)

| Index | Formula in app | Matches standard? |
|---|---|---|
| DSRI | (receivables ÷ sales) this year ÷ last year | Yes |
| GMI | last year's gross margin ÷ this year's | Yes |
| AQI | (1 − (current assets + PP&E) ÷ assets), this year ÷ last year | Yes |
| SGI | sales this year ÷ last year | Yes |
| DEPI | last year's depreciation rate ÷ this year's | Yes |
| SGAI | (SG&A ÷ sales) this year ÷ last year | Yes |
| LVGI | (liabilities ÷ assets) this year ÷ last year | Yes |
| TATA | (change in working capital − depreciation) ÷ assets | Yes |
| Weights and intercept | −4.84 + 0.920 DSRI + 0.528 GMI + 0.404 AQI + 0.892 SGI + 0.115 DEPI − 0.172 SGAI + 4.679 TATA − 0.327 LVGI | Yes |

## Formula check (Altman 1968 Z)

Z = 1.2 (working capital ÷ assets) + 1.4 (retained earnings ÷ assets) + 3.3 (EBIT ÷ assets) + 0.6 (market value of stock ÷ liabilities) + 1.0 (sales ÷ assets)

Matches. Working capital is current assets minus current liabilities, with cash included.

## Decisions for Kayla (not bugs, but they affect what the page tells people)

1. **Altman Z is built for public manufacturers.** For service or other non-manufacturing companies, the standard alternative is the Altman Z'' (1995) model. The page currently shows the 1968 version for every company. Fix: either label it "manufacturers only," or add Z'' for everyone else.
2. **Beneish cut-off.** The app flags "risk" above −1.78, the cut-off from Beneish's 1999 paper. Many analysts use −2.22, which gives fewer false alarms. Pick one and state it on the page.
3. **Beneish is for non-financial companies.** The page already warns about banks and insurers. Keep that warning.
4. **Sample companies are made up.** "Shady Co." and "Steady Co." are labeled as made-up. Both are now independently recalculated (see Result).

## Not changed

- `index.html` is your original file. No code was changed, because no formula was wrong.
- The expansion you asked for (keeping your pages and popups, ease of use, and new content) has not been built yet.

## Changes made (decisions 1 to 4 applied with defaults)

1. **Altman Z (manufacturers only):** kept the 1968 Z and its label. Added Altman Z'' (1995) for non-manufacturers, shown under the Z card with its own zones (safe above 2.60, grey 1.10 to 2.60, distress below 1.10). Formula added to the Formulas tab.
2. **Beneish cutoff:** kept the paper's -1.78 red cutoff and -1.89 yellow cutoff. The page now says so, and notes that some analysts use -2.22.
3. **Financial companies warning:** already on the page, kept.
4. **Sample companies:** already labeled as made-up, kept.

Verified: `python3 verify_independent.py` prints MATCH for both samples on Z'' too, and VERDICT PASS. Shady Co. under Z'' is 3.60 (safe), while under the 1968 Z it is 2.86 (grey). That is expected: the two versions use different zones and weights.
