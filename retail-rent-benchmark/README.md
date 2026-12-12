# Retail Rent Benchmark | MetroFresh Express

**English** · [Polski](README.pl.md) · [Interactive Power BI report](https://app.powerbi.com/view?r=eyJrIjoiMjUxMWU1YTQtZTQ5My00NDZhLTliMzAtMWY2N2UwMDc5MjBhIiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9) · [Illustrated case study](https://dammkas-pbi.github.io/dammkas-repo/case-studies/retail-rent-benchmark/)

**Should we accept a Warsaw landlord’s offer of PLN 174.53 per m² per month?** I would reopen negotiations. Thirty operating stores within 10 km pay an average indexed contract rate of PLN 148.16. Applying that rate to the proposed 92.19 m² unit puts **about PLN 2,431 per month** on the table.

I designed the tool around a retail expansion decision I worked on professionally. For this public case I rebuilt the comparison with synthetic data. All sites, terms and results are illustrative. The difference is a negotiation scenario. No saving has been booked.

[![Executive One-Pager for LOC-10001 with four rent comparisons](docs/screenshots/02_executive_one_pager.png)](https://app.powerbi.com/view?r=eyJrIjoiMjUxMWU1YTQtZTQ5My00NDZhLTliMzAtMWY2N2UwMDc5MjBhIiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9)

## 1. Four different answers to one lease question

Select **LOC-10001** (MF-0001), a high-street unit under evaluation. Use rent per m², indexed contracts and a 10 km radius. Amounts below are monthly PLN per m² at 1 November 2026.

| Group | Records | Mean | Median | Mean vs offer | How I would use it |
|---|---:|---:|---:|---:|---|
| Nearby open stores | 30 | 148.16 | 143.30 | −15.1% | Anchor the discussion in nearby contracts. |
| Similar stores nationwide | 25 | 123.80 | 114.67 | −29.1% | Check whether size and format explain the premium. |
| Market listings | 30 | 155.27 | 152.24 | −11.0% | Test what alternatives landlords currently advertise. |
| Approved projects | 21 | 150.16 | 143.66 | −14.0% | Compare with recent investment decisions at their recorded lease stage. |

I would take **PLN 143–155 per m²** into the negotiation as a working range. Its rounded bounds come from the nearby contract median and local listing mean. Before setting a ceiling, I would review frontage, footfall, fit-out incentives and service charges with the leasing team. The nationwide group is useful for checking format effects, but its locations face different demand.

## 2. Would the recommendation survive a smaller radius?

At 5 km the mean rises to PLN 154.77 across 16 stores. At 1 km it falls to PLN 140.17 across just three. I would inspect those three leases individually before relying on such a small sample. The national comparison stays at 25 across all three settings.

[![Nearby open stores with histogram, map, scatter and ranking](docs/screenshots/03_benchmark_open_stores.png)](docs/guide.md)

## 3. From source records to a committee decision

I used a synthetic snapshot for an interactive Power BI demo. The technical notes also show how I would implement spatial pairing in Snowflake. The public report reads embedded data and makes no live warehouse queries.

| Question | Design choice | Evidence |
|---|---|---|
| How are peers selected? | Separate local distance from nationwide similarity. Exclude rent from the similarity score. | [Architecture and code](docs/engineering.md) |
| What does the gap mean? | Use the candidate as denominator, keep contract and ledger amounts separate. | [Metric contract](docs/metric-contract.md) |
| Can a negotiator explain the result? | Follow a histogram bar to individual records and switch units with the peer set intact. | [Walkthrough and screenshots](docs/guide.md) |
| How was it tested? | Reconcile source data, distances, histogram coverage and report bindings. | [Validation](docs/validation.md) · [68 recorded DAX checks](docs/dax-results.csv) |

**Scope.** The model covers 60 candidates, 4,660 candidate–peer pairs and 2,646 monthly ledger records. The public portfolio includes selected SQL, DAX and JavaScript excerpts. I keep the complete editable project, model, data and build scripts separately.

[Glossary](docs/glossary.md) · [Related case · Expansion & Workforce Analytics](../field-expansion-analytics/) · [Damian Kasperski on LinkedIn](https://www.linkedin.com/in/damian-kasperski-2b4ba0177/)
