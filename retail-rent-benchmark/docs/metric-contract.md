# Rent, area and denominators

**English** · [Polski](metric-contract.pl.md) · [Project](../README.md)

## LOC-10002 · Warsaw · 10 km

Each store gets the same weight. The site uses its investment application, the 32 nearby stores use indexed contracts. Monthly values are in PLN. Calculations use unrounded inputs.

| Question | Calculation | Result |
|---|---|---:|
| Is the site rate competitive? | (138.61 - 146.6515625) / 146.6515625 | -5.5% |
| How far above the site is the group mean? | (146.6515625 - 138.61) / 138.61 | +5.8% |
| What if both rates applied to this unit? | (138.61 - 146.6515625) × 132.85 | -1,068.32 |
| What does the budget have to cover? | 18,414.34 - 15,557.1890625 | +2,857.15 |
| What is the relative budget gap? | 2,857.1509375 / 15,557.1890625 | +18.4% |

The decision table uses the **group mean** as its reference. In the detail cards and peer table, **vs site** uses the **site**. Switching perspective changes both the sign and the denominator. The mean monthly bill averages individual totals. Multiplying mean size by mean rate can give a different result.

## Selection rules

- The site uses an offer during evaluation, an application during IC approval or lease negotiation and the signed contract for an open store. At this site the landlord asks 150.41 per m². Using that field instead of the application would change the conclusion.
- The radius includes its boundary. It affects open stores, market offers and approved projects. The national top 25 depend on property characteristics. Treat the four groups separately.
- Indexed rents and six-month actuals concern operating stores. For actuals, average each store’s closed months from May through October 2026, then average the eligible stores. For nearby stores this gives 148.80 per m². Listings remain asking prices. Project values depend on stage.
- A missing group leaves the comparison empty. Nonpositive denominators suppress the rate percentage. With fewer than five observations, inspect individual records.
- Monthly gap at the same area isolates rate. Actual-size monthly gap compares budgets. Neither proves profitability. Review fit-out, incentives, service charges and the margin forecast before signing.

[Power BI](https://app.powerbi.com/view?r=eyJrIjoiMjUxMWU1YTQtZTQ5My00NDZhLTliMzAtMWY2N2UwMDc5MjBhIiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9) · [DAX](engineering.md) · [CSV](dax-results.csv)

## What does one selling metre cost?

Divide each monthly bill by that store’s selling area. Take the unweighted mean of valid ratios. A valid area is positive and cannot exceed total area. Selling share is averaged the same way. The site uses PLN 18,414.34 / 108.67 m². At 10 km the 32 indexed leases yield PLN 188.83 per selling m². The other area is 24.18 m² against 23.95 m². Compute differences before rounding.

A ±10% band includes 90% through 110% of site selling area, applied within each existing group. National matches keep their original rank and are never replenished. Market listings lack selling area. An empty group has no mean.

The landlord asks PLN 19,981.97 per month, PLN 1,567.63 above the investment application. Multiplying by twelve gives PLN 18,811.56 of annual negotiation exposure at constant terms. The PLN 2,857.15 monthly budget gap uses the local average bill instead. Neither amount represents realised savings.

| Selling area vs site | Stores | Mean monthly rent (PLN) | Site vs mean | Mean rent / selling m² (PLN) | Site vs mean |
|---|---:|---:|---:|---:|---:|
| All | 32 | 15,557.19 | +18.4% | 188.83 | -10.3% |
| ±10% | 8 | 19,081.18 | -3.5% | 184.82 | -8.3% |
| ±15% | 15 | 17,012.62 | +8.2% | 170.93 | -0.9% |
| ±20% | 18 | 17,229.77 | +6.9% | 176.27 | -3.9% |
