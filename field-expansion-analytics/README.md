# MetroFresh | Expansion & Workforce Analytics

**Poland exceeded its target by five openings. Why start the quarterly review in Śląsk?**

[Read the illustrated case study](https://dammkas-pbi.github.io/dammkas-repo/case-studies/field-expansion-analytics/) · [Polski](README.pl.md) · [Guided tour](docs/guide.md) · [KPI glossary](docs/kpi-glossary.md)

[Architecture and code](docs/engineering.md) · [Metric contract](docs/metric-contract.en.md) · [Test evidence](docs/layout-review.en.md)

[Watch Expansion](https://dammkas-pbi.github.io/dammkas-repo/case-studies/field-expansion-analytics/#expansion-film) · [Watch Workforce](https://dammkas-pbi.github.io/dammkas-repo/case-studies/field-expansion-analytics/#workforce-film) · 56 seconds each · English audio with optional EN and PL subtitles

I built two Power BI reports for a fictional Polish convenience chain. An expansion director can find the specific projects that need help. Finance and field managers can check how payroll, staffing and delivery compare across teams. Both reports use one semantic model and the same definition of an opening.

| Explore without signing in | Try this first |
|---|---|
| **[MetroFresh Expansion ↗](https://app.powerbi.com/view?r=eyJrIjoiZTAxZGZhNzgtMzU4MS00NTJlLWI5NWQtYmQzMTNjZDYyNzE0IiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9)** | Choose Q4 2025, find the largest team shortfall and inspect the four sites waiting on external decisions or resources. |
| **[MetroFresh Workforce ↗](https://app.powerbi.com/view?r=eyJrIjoiZmQ2OGU5ZGMtMmZmNS00ZmNhLTg4MmMtYTk1Mzg4NTM3NDk2IiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9)** | Select the Śląsk point for 2025. Reconcile payroll per opening, then open a representative’s profile to see the peer comparison. |

[![Expansion overview for the default full year 2025, with monthly openings and regional differences](docs/screenshots/Przegl%C4%85d%20ekspansji.png)](https://app.powerbi.com/view?r=eyJrIjoiZTAxZGZhNzgtMzU4MS00NTJlLWI5NWQtYmQzMTNjZDYyNzE0IiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9)

## The decision I would take into the review

**Escalate four sites before asking for more leads.** In Q4 2025, Poland delivered 307 openings against a target of 302. Śląsk delivered 16 of 25. Its median time from submission to opening was 149 days against 109 days nationally. On 31 December, 4 of its 34 preparations had spent over 90 days in that stage. That is **40% of the ten such cases in Poland**.

| Site | Days in preparation | Owner | What I would ask for |
|---|---:|---|---|
| L04746 | 139 | Anna Sikora | A confirmed date for the grid connection |
| L04349 | 137 | Patrycja Witek | A reserved fit-out crew |
| L04554 | 109 | Agata Konieczna | A list of outstanding approvals and inspection dates |
| L04753 | 94 | Anna Sikora | Agreement on the technical terms of the lease |

In 30 days I would check movement on these four sites and count new breaches. The dataset ends in December 2025. The proposed actions and their impact have yet to be tested.

## What changes when we look beyond opening counts?

* **Cost.** Śląsk opened 65 of 101 planned stores in 2025. Dividing PLN 1,014,690 of team base pay plus PLN 144,860 of earned bonuses by 65 gives **PLN 17,839 per opening**. Cash payments of PLN 150,290 include bonuses earned in other periods. Use earned bonuses to match costs to openings.
* **People.** Anna Sikora delivered 8 openings per 12 full-time equivalent months against a peer median of 13. She also owns two of the four cases above. I would discuss local constraints with her manager before drawing conclusions about performance.
* **Sales quality.** For the 989 stores with 90 days of observation, third-month sales reached **100.4% of forecast** in aggregate. Only 87.5% reached at least 90% of their own forecast. The next step is to review misses by lead source and market.

[![Workforce report comparing team payroll, productivity and openings](docs/screenshots/Wynagrodzenia%20i%20efektywno%C5%9B%C4%87.png)](https://app.powerbi.com/view?r=eyJrIjoiZmQ2OGU5ZGMtMmZmNS00ZmNhLTg4MmMtYTk1Mzg4NTM3NDk2IiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9)


## From five source tables to two decision workflows

`Python` → `Power Query` → `TMDL / DAX` → `Power BI + Deneb / Vega`

I generated synthetic records for 4 directors, 14 managers and 95 representatives. The reporting window covers 6,122 submissions and 2,369 openings in 2024–2025. A 2023 history keeps existing sites and bonus payments visible at the start of 2024.

| Design choice | What it prevents | Technical evidence |
|---|---|---|
| One model for six Expansion pages and three Workforce pages | Conflicting opening counts across departments | [Data flow, keys and relationships](docs/engineering.md) |
| Separate opening, payment and observation dates | Counting three bonuses as three stores or treating recent submissions as failures | [Measures and boundary cases](docs/metric-contract.en.md) |
| Intersect the hierarchy and territory filters | Assigning the manager’s entire pay to a single selected hub | [Filter design and DAX](docs/engineering.md#filter-context) |
| Split the area between the lines at their intersection | Colouring an entire month as above plan when the variance changes sign | [Vega example](docs/engineering.md#variance-chart) |
| Check expected results against the Desktop model | Treating a blank denominator as a genuine zero | [194 recorded checks](docs/dax-results.csv) · [Desktop and Service review](docs/layout-review.en.md) |

## Follow the evidence on screen

| Site pipeline | Workforce profile |
|---|---|
| [![Age, stage and blocker filters above the site list](docs/screenshots/Portfel%20lokalizacji.png)](docs/guide.md) | [![Profile with a payroll trend and a comparison with peers](docs/screenshots/Profil%20kadrowy.png)](docs/guide.md) |
| Select the overdue preparation bar and check the owner and blocker. | In People & territories, select PE053 to compare workload, payroll and results. |

**Scope.** People, sites, pay and forecasts are fictional. All reported results describe this simulation. The public portfolio includes live reports, documentation, selected code and validation evidence. I keep the complete editable projects and generators separately. A real payroll deployment would require restricted access and role tests. Both demos share a model without row or object security.

Related case · [Retail Rent Benchmark](../retail-rent-benchmark/) evaluates a lease using a separate synthetic dataset.
