# What was tested

**English** · [Polski](validation.pl.md) · [Project](../README.md)

[Recorded DAX results](dax-results.csv) · [Architecture](engineering.md) · [Manual walkthrough](guide.md)

## Release checks · 13 December 2026

| Layer | Evidence | What it protects against |
|---|---|---|
| Source | 8 embedded inputs, 60 distinct sites in 12 cities, 4,660 site-peer pairs | Incorrect snapshot and duplicate links |
| Geography | 900 coverage checks across three local groups and five boundaries, including zero as a test case | Peers entering the wrong radius |
| Similarity | 1,500 ranks recomputed from 223 operating stores | Ranking errors and price leakage |
| Distribution | 6,480 simulated contexts including 1,054 empty and 916 singleton cases | Empty charts interpreted as zero rent |
| Histogram DAX | 45 bins × 5 statistics across four groups and two units, all 225 within tolerance | Missing extremes or inconsistent membership |
| Report metadata | 17 pages, 535 visual containers, 42 bookmarks, 88 action targets, 1,699 field references | Broken controls and references |

### Independent reconciliation

I compared DAX results with calculations from synthetic source records for 60 sites × 4 radii × 2 rent sources × 2 units × 2 languages. I checked site rate, local count, mean, median, fixed-area gap and the four group means. All **17,280** comparisons passed. Absolute tolerance was PLN 0.01 for the gap and 0.000101 for the remaining numeric comparisons. Empty values had to agree. All 960 language pairs matched.

The [102 recorded DAX checks](dax-results.csv) form a separate regression suite. Tests 01-68 cover stages, filters, groups and the records carried into detail. Tests 69-102 add the decision measures and edge cases. The default fixture for the first-bin check is LOC-10001 with eight stores. The illustrated case uses LOC-10002 with nine stores.

### Selling area reconciliation

All 60 sites, 1,177 local matches, 1,500 national matches and 880 project comparisons have valid selling areas. The 1,103 listing matches provide total area only. I left selling space unavailable for that group.

I independently recalculated 19 outputs for 60 sites × 4 radii × 2 rent sources × 4 selling area settings. All **36,480** comparisons matched within an absolute tolerance of 0.00011, including matching blanks. A separate Power BI Service query returned 169.4519 PLN, -10.26% and eight local stores within ±10% for LOC-10002.

### Public demo

I verified the refresh in Power BI Service and compared published results with the local model. In the public report, LOC-10002 shows 32 nearby stores at 10 km, -5.5% for rate and +18.4% for monthly rent. Switching language preserved the selection. I followed the first rate bin to nine stores averaging 111.57 per m². These tests cover the demo snapshot. They do not measure production latency or forecast sales.
