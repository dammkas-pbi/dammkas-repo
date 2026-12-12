# What was tested

**English** · [Polski](validation.pl.md) · [Project](../README.md)

[Recorded DAX results](dax-results.csv) · [Architecture](engineering.md) · [Manual walkthrough](guide.md)

## Local checks repeated on 12 December 2026

| Layer | Result | Failure this would catch |
|---|---|---|
| Snapshot | Eight regenerated CSVs checked against the embedded copies | Different input and model versions |
| Geography | 900 checks across 60 candidates, three local groups and five radii (0, 500, 1,000, 5,000 and 10,000 m) | Incorrect inclusion at the distance boundary |
| Distribution | 6,480 contexts, including 1,054 empty, 916 singleton and 2,876 with observations beyond P95 | Missing extremes or inconsistent bin totals |
| Report metadata | Seven pages, 426 containers including controls, 31 bookmarks, 50 targeted actions and 1,138 field references | Broken references after changing a field or view |
| Detail navigation | Eight histogram sources and four bin detail pages | Missing route from a cohort chart to its records |

## Recorded Power BI results

The CSV contains 68 earlier Desktop comparisons. All 68 have Pass = True. I checked the saved evidence and reran the local validator. I did not repeat the live DAX execution or run the warehouse SQL as part of this publication.

* Checks 01–08 cover offer, committee application and signed-rent stages.
* Checks 09–52 cover counts, central values, bin totals and ranking across four groups.
* Checks 53–64 cover ledger values, filtered samples and separation between the groups.
* Checks 65–68 follow eight stores from the first histogram bin. Their mean rate is 111.5225 per m² and their mean monthly total is 12,990.985 PLN. The symmetric difference between the two ID sets is zero. Comparing IDs catches substitutions that counts alone can miss.

## Public viewing

I opened the public link without signing in and checked the selector row for LOC-10001. It showed Warsaw, PLN 174.53 per m² and PLN 16,089.92 monthly. This is a check of access and the starting example. Use the [guide](guide.md) for the other interactions.
