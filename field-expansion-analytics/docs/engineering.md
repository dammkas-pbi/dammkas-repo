# Engineering notes · one model, two audiences

**English** · [Polski](engineering.pl.md) · [Project](../README.md)

[Metric contract](metric-contract.en.md) · [Test evidence](layout-review.en.md) · [Guided tour](guide.md)

## 1. Why two reports?

Expansion managers need to find sites that require intervention. The finance team needs to reconcile payroll against openings. I used two Power BI report definitions (PBIR) over a single Import model (TMDL). A change to the opening definition therefore reaches both workflows. The profile keeps cycle time in Expansion and adds personal pay in Workforce.

**Security boundary.** Splitting a report changes its presentation. Both public demos use synthetic data, including all pay. A production design would require a restricted payroll model or equivalent access controls, identity tests and an authenticated distribution channel.

## 2. Source grain and load path

Python generates five related snapshots with stable identifiers. The build compresses each CSV with GZip, encodes it in Base64 and checks that decoding yields identical bytes. Power Query reads the embedded snapshot when the folder parameter is empty. The alternative path loads a local CSV with the same schema. The embedded design makes a static demonstration portable and should be treated as data distribution.

| Source → table | One row per | Key | Rows including history |
|---|---|---|---:|
| employees → Osoby | Employee | EmployeeID | 113 |
| territories → Terytoria | Operating territory | TerritoryID | 95 |
| sites → Lokalizacje | Candidate site and its milestone dates | SiteID | 8,555 |
| employee_month → Kadry | Active person and month | EmployeeID × MonthStart | 3,717 |
| bonuses → Premie | Opening and recipient | SiteID × EmployeeID | 9,273 |

**Why the grain matters.** L00083 entered preparation in December 2024, opened in January 2025 and generated three payments in February. Joining the bonus rows directly to the site list would repeat its opening and fit-out cost three times. The model calculates those outcomes from sites and recipient payments from bonuses.

[Try the standalone SQL example](opening-grain.sql). One opening has three payments. With these illustrative amounts, the fit-out cost should be PLN 300,000 and bonuses should total PLN 6,000. Run the query in SQLite and look for PASS.

## 3. Relationships and derived tables

Arrows show the eight main filter paths from the one side to the many side. The diagram omits date selectors, measure storage, disconnected helpers and the language layer.

```mermaid
flowchart LR
    E[Osoby] -->|EmployeeID| S[Zakresy]
    E -->|OwnerID| L[Lokalizacje]
    T[Terytoria] -->|TerritoryID| L
    E -->|EmployeeID| K[Kadry]
    E -->|EmployeeID| P[Premie]
    L -->|SiteID| Q[Kolejka]
    A[Etapy] --> Q
    W[Przedziały wieku] --> Q
```

The 16 core tables include helper and measure tables. A further 25 field parameter tables connect to Language for translated captions. The resulting definition has 41 tables, 33 relationships and 244 explicit measures, including interface logic. The model preserves Polish object names across both languages.

**Historical pipeline.** I materialised active site × month-end rows in Kolejka. Each has one current stage, age band and elapsed days. This lets users revisit the December state even if the shop opened in January. The 24 monthly snapshots contain 13,329 rows. Counting them across months would count long-running cases repeatedly, so the queue uses the final snapshot in scope.

## Filter context

The date slider defines whole months. The trend intersects that range with the current axis month. The KPI header uses `ALLSELECTED` to preserve an external point selection while removing the internal grouping of its mini chart. Selecting December 2025 gives 80 openings. Clearing the point restores 1,284 for the year.

**Who contributes to payroll?** The hierarchy and map each select a set of representatives. This fragment uses a previously computed set `geoOwners`. The next step removes supervisors whose remit includes anyone outside the intersection.

```dax
VAR selectedOwners = INTERSECT(VALUES('Gałęzie'[OwnerID]), geoOwners)
VAR allOwners = CALCULATETABLE(VALUES('Gałęzie'[OwnerID]), REMOVEFILTERS('Gałęzie'))
VAR outsideOwners = EXCEPT(allOwners, selectedOwners)
```

Selecting one hub includes its representative. Selecting a whole team adds the manager once. The national card also includes directors. For this reason, summing team payroll does not recover the national total. This inclusion policy avoids allocating a full manager salary to each base.

**Ratios.** These are two selected model expressions. The denominators use the same operational scope as the numerator. A zero denominator yields a blank. The pay measure uses bonuses earned at opening.

```dax
Realizacja planu =
    DIVIDE([Otwarcia], [Plan otwarć])

Koszt wynagrodzeń na otwarcie =
    DIVIDE([Podstawa brutto] + [Premie naliczone], [Otwarcia])
```

## Variance chart

Deneb receives monthly openings and targets. Vega draws each straight segment in one or two pieces. Let `gap0` and `gap1` be actual minus plan at consecutive months. When the sign changes, the fraction below locates the crossing.

```json
{
  "type": "formula",
  "expr": "datum.gap0 * datum.gap1 < 0 ? datum.gap0/(datum.gap0-datum.gap1) : null",
  "as": "cross"
}
```

For a move from +3 to −7 the fill changes colour 30% of the way along the segment. This is visual interpolation between observations. It gives no daily opening date. Equal endpoints have no gap, and touching zero needs no extra split. The optional prior year sits behind the foreground series.

## Delivery and controls

The six Expansion pages contain 135 visual containers and 12 bookmarks. Workforce has three pages, 65 containers and eight bookmarks. These counts include controls and decoration. Thirteen containers use Deneb. The filter drawers preserve selections within a report. A person profile requires a single employee ID.

The release check compared 314 generated files byte for byte with a clean build. [Recorded query timings](queue-timings.csv) cover three local reads of 645 rows. The median was 152 ms. They exclude browser rendering and network latency. See the [validation record](layout-review.en.md) for what the tests cover.
