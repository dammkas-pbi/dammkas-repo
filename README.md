# Damian Kasperski | Business Intelligence & Analytics

[Portfolio](https://dammkas-pbi.github.io/dammkas-repo/) · [How I work](https://dammkas-pbi.github.io/dammkas-repo/#how-i-work) · [Interactive reports](https://dammkas-pbi.github.io/dammkas-repo/#reports) · [LinkedIn](https://www.linkedin.com/in/damian-kasperski-2b4ba0177/)

I build Microsoft Fabric and Power BI solutions for retail expansion and financial controlling. These four cases use synthetic data. Each starts with a business decision and includes a way to check the numbers.

[Technical walkthrough · How I checked the operator risk denominator in SQL, DAX and Python](store-network-performance/docs/operator-risk.md)

| Business question | What I found | Check the result |
| --- | --- | --- |
| [Which franchisees need help as sales grow?](https://dammkas-pbi.github.io/dammkas-repo/case-studies/store-network-performance/) | A low-sales screen would catch only 3 of 28 mature stores with recurring operator losses. | [Fabric design](store-network-performance/docs/architecture.md) · [Spark SQL](store-network-performance/src/gold.sql) · [Python checks](store-network-performance/src/case77.py) |
| [Why review Śląsk if Poland beat its openings target?](https://dammkas-pbi.github.io/dammkas-repo/case-studies/field-expansion-analytics/) | Poland finished five above plan. Śląsk missed by nine. Four sites had spent more than 90 days in preparation. | [Opening and payroll checks](field-expansion-analytics/docs/layout-review.en.md) · [SQL example](field-expansion-analytics/docs/opening-grain.sql) |
| [Is the Warsaw lease worth a closer look?](https://dammkas-pbi.github.io/dammkas-repo/case-studies/retail-rent-benchmark/) | Monthly rent is 18.4% higher, but cost per selling m² is 10.3% lower. I’d request a full appraisal. | [Rent validation](retail-rent-benchmark/docs/validation.md) · [Compare 60 sites](https://dammkas-pbi.github.io/dammkas-repo/case-studies/retail-rent-benchmark/#sites) |
| [Should we cut sales commissions in Germany?](https://dammkas-pbi.github.io/dammkas-repo/case-studies/financial-controlling/) | Commissions ran $1.09m over plan. Higher sales at the planned rate explain $1.62m. I’d review the mix before changing rates. | [Reconciliation](financial-controlling/docs/validation.md) · [Trace 525 records](https://dammkas-pbi.github.io/dammkas-repo/case-studies/financial-controlling/#trace) |

## Interactive demos and documentation

| Project | Power BI | Films with EN/PL subtitles | Technical notes |
| --- | --- | --- | --- |
| MetroFresh Store Network Performance | [Network](https://app.powerbi.com/view?r=eyJrIjoiZDAzY2UwNGUtZmU3Yi00NTk3LWFmMmEtODIyZWRkZDA0YWQ5IiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9) | [Watch](https://dammkas-pbi.github.io/dammkas-repo/case-studies/store-network-performance/#film) · [Analiza PL](https://dammkas-pbi.github.io/dammkas-repo/case-studies/store-network-performance/pl.html) | [English](store-network-performance/README.md) · [Polski](store-network-performance/README.pl.md) |
| MetroFresh Expansion & Workforce | [Expansion](https://app.powerbi.com/view?r=eyJrIjoiZTAxZGZhNzgtMzU4MS00NTJlLWI5NWQtYmQzMTNjZDYyNzE0IiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9) · [Workforce](https://app.powerbi.com/view?r=eyJrIjoiZmQ2OGU5ZGMtMmZmNS00ZmNhLTg4MmMtYTk1Mzg4NTM3NDk2IiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9) | [Expansion](https://dammkas-pbi.github.io/dammkas-repo/case-studies/field-expansion-analytics/#expansion-film) · [Workforce](https://dammkas-pbi.github.io/dammkas-repo/case-studies/field-expansion-analytics/#workforce-film) | [English](field-expansion-analytics/README.md) · [Polski](field-expansion-analytics/README.pl.md) |
| Retail Rent Benchmark | [Compare rents](https://app.powerbi.com/view?r=eyJrIjoiMjUxMWU1YTQtZTQ5My00NDZhLTliMzAtMWY2N2UwMDc5MjBhIiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9) | [Watch](https://dammkas-pbi.github.io/dammkas-repo/case-studies/retail-rent-benchmark/#film) · [Analiza PL](https://dammkas-pbi.github.io/dammkas-repo/case-studies/retail-rent-benchmark/pl.html) | [English](retail-rent-benchmark/README.md) · [Polski](retail-rent-benchmark/README.pl.md) |
| Financial Controlling | [Modern](https://app.powerbi.com/view?r=eyJrIjoiNjBjZTU0ZTEtNWY1Ni00ZDk2LWE1ODItZGY1Y2U5NzgyNWI0IiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9) · [IBCS](https://app.powerbi.com/view?r=eyJrIjoiNjdjNTlhMGItYmUwOS00MTg2LWI5ODQtZmFlODVhZmY0MDZiIiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9) | [Watch](https://dammkas-pbi.github.io/dammkas-repo/case-studies/financial-controlling/#film) | [English](financial-controlling/README.md) · [Polski](financial-controlling/README.pl.md) |

## How I check the work

- **Microsoft Fabric.** I retained source revisions in Bronze, reconstructed effective dates in Silver and published 17 Gold tables. [Inspect the checks](store-network-performance/docs/validation.md) or [download the reproducible Power BI example](https://dammkas-pbi.github.io/dammkas-repo/store-network-performance/MetroFresh-Report-7A.7.zip).
- **Data modeling.** [One site, three payments](field-expansion-analytics/docs/engineering.md) shows why joining payment rows directly to locations can inflate opening costs. Run the [self-contained SQL example](field-expansion-analytics/docs/opening-grain.sql) in SQLite. It should return one opening, PLN 300,000 in fit-out costs and PLN 6,000 in bonuses. The amounts illustrate the test.
- **Business feedback.** I extended the [lease comparison](https://dammkas-pbi.github.io/dammkas-repo/case-studies/retail-rent-benchmark/#space) to distinguish total floor area from selling space. Select **Show case · LOC-10002** in the demo to follow the same site.
- **Shared definitions.** [Modern and IBCS](financial-controlling/docs/engineering.md) use the same semantic model. The [access design](financial-controlling/docs/security.md) documents the proposed role logic separately. The public demos use synthetic data without RLS.

## Po polsku

Wybierz [wyniki sieci i ryzyko franczyzobiorców](store-network-performance/README.pl.md), [otwarcia i koszty zespołów](field-expansion-analytics/README.pl.md), [porównanie czynszów](retail-rent-benchmark/README.pl.md) lub [controlling finansowy](financial-controlling/README.pl.md). Raporty MetroFresh mają interfejs PL/EN. Raporty finansowe są po angielsku. Wszystkie pięć filmów mają opcjonalne napisy PL/EN.
