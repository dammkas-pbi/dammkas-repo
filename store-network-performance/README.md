# MetroFresh | Store Network Performance

[Polski](README.pl.md) · [Case study](https://dammkas-pbi.github.io/dammkas-repo/case-studies/store-network-performance/) · [Power BI](https://app.powerbi.com/view?r=eyJrIjoiZDAzY2UwNGUtZmU3Yi00NTk3LWFmMmEtODIyZWRkZDA0YWQ5IiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9) · [Film with subtitles · 56 s](https://dammkas-pbi.github.io/dammkas-repo/case-studies/store-network-performance/#film) · [Download PBIP · ZIP 25 MB](https://dammkas-pbi.github.io/dammkas-repo/store-network-performance/MetroFresh-Report-7A.7.zip)

## Which franchisees need help as sales grow?

Like-for-like sales rose **9.26%** against a **4.84%** plan. In 30 of 420 stores the operator lost money in September, October and November 2028 while the network made a positive contribution each month. I'd check all 30 settlements. Looking only at mature stores below PLN 180,000 in monthly sales would catch just 3 of 28 mature cases.

[![Store network overview](docs/screenshots/cockpit.png)](https://app.powerbi.com/view?r=eyJrIjoiZDAzY2UwNGUtZmU3Yi00NTk3LWFmMmEtODIyZWRkZDA0YWQ5IiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9)

Open **Operator risk** and filter Store ID to **SIM-325** in November 2028. The three-month network contribution is PLN 34,283.04, while the operator lost PLN 14,434.76. [The case study](docs/business-case.md#english) tests the rule on a second store, SIM-231, and separates the share of cases from the risk rate.

## How I built it

I generated synthetic retail records in Python, built a Microsoft Fabric pipeline and Spark transformations, then designed the Power BI semantic model, measures and report. [Architecture diagram and table grain](docs/architecture.md#english).

[Why 30 of 420 stores? Follow the SQL, DAX and Python checks.](docs/operator-risk.md)

| Layer | Source examples from the project |
| --- | --- |
| [Bronze](src/bronze.py) | Check file hashes, delivery windows and row counts. |
| [Silver](src/silver.sql) | Assign the right contract and team to each period. |
| [Gold](src/gold.sql) | Build 17 Delta tables including LfL pairs, payback and operator risk. |
| [DAX](src/monthly.dax) | Check monthly KPIs across eight filter selections. |
| [Python](src/case77.py) | Recompute the case from the Gold snapshot. |

The first three files are extracts from Fabric notebooks and depend on their runtime context. Pipelines ran on demand. The demo uses an Import snapshot. All stores, targets, dates and settlements are simulated.

## Reproduce the analysis

Extract the ZIP to a short path. In the folder containing the two PBIP files, run the commands below with Python 3.11 or later. Open one project at a time in Power BI Desktop and refresh. Desktop includes Key Influencers. Web compares group medians and sample sizes.

```sh
python relocate.py
python case77.py
python audit_monthly77.py evidence/dax-monthly77.json
```

[Check results and limits](docs/validation.md) · [SIM-314 JSON](docs/case77.json)
