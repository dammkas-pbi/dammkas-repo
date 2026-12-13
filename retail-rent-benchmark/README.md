# MetroFresh | Retail Rent Benchmark

**English** · [Polski](README.pl.md) · [Power BI PL/EN](https://app.powerbi.com/view?r=eyJrIjoiMjUxMWU1YTQtZTQ5My00NDZhLTliMzAtMWY2N2UwMDc5MjBhIiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9) · [Interactive case study](https://dammkas-pbi.github.io/dammkas-repo/case-studies/retail-rent-benchmark/) · [Watch film · 56s](https://dammkas-pbi.github.io/dammkas-repo/case-studies/retail-rent-benchmark/#film)

## Can a lower rate per m² mean higher rent?

The investment application for **LOC-10002** assumes PLN 138.61/m² a month in Warsaw. That is **5.5% below** the indexed rate at 32 nearby stores. The proposed unit is 25.15 m² larger than their average. Its monthly rent comes out **18.4% higher**.

**I would take the site to a full appraisal.** The extra PLN 2,857 per month buys almost entirely selling space. Of 25.15 additional square metres, 24.92 are on the sales floor. At **PLN 169.45 per selling m²**, the proposal is **10.3% below** the local mean. I would negotiate toward the application amount, then check demand, projected sales, contribution margin and occupancy costs as a share of sales before signing.

## Does the choice of stores change the answer?

The proposed unit has 108.67 m² of selling space out of 132.85 m² in total. The local averages are 83.75 and 107.70 m². Comparing only stores within 10% of the proposed selling area reverses the budget gap. That leaves eight stores. Widening the band to 15% reverses it again. The cost per selling m² stays below the local mean across all four samples. The national group puts it **4.6% above** its own mean. The demo contains no sales results.

| Selling area vs site | Stores | Mean monthly rent (PLN) | Site vs mean | Mean rent / selling m² (PLN) | Site vs mean |
|---|---:|---:|---:|---:|---:|
| All | 32 | 15,557.19 | +18.4% | 188.83 | -10.3% |
| ±10% | 8 | 19,081.18 | -3.5% | 184.82 | -8.3% |
| ±15% | 15 | 17,012.62 | +8.2% | 170.93 | -0.9% |
| ±20% | 18 | 17,229.77 | +6.9% | 176.27 | -3.9% |

[![Selling area](docs/screenshots/09_selling_area.png)](docs/screenshots/09_selling_area.png)

[![LOC-10002 · Monthly rent](docs/screenshots/02_executive_one_pager.png)](https://app.powerbi.com/view?r=eyJrIjoiMjUxMWU1YTQtZTQ5My00NDZhLTliMzAtMWY2N2UwMDc5MjBhIiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9)

## Which evidence should guide the negotiation?

| Reference group | Peers | Mean PLN/m² | Site vs mean | Mean PLN/month |
|---|---:|---:|---:|---:|
| Nearby stores | 32 | 146.65 | -5.5% | 15,557.19 |
| Similar stores nationwide | 25 | 125.85 | +10.1% | 16,531.13 |
| Market listings | 30 | 155.27 | -10.7% | 17,042.07 |
| Approved projects | 24 | 148.86 | -6.9% | 16,490.22 |

The local rate is stable at 5 km (22 stores, PLN 146.21/m²) and 10 km. Only one store falls within 1 km. The national comparison excludes rent and distance from the match. I would ask what frontage or footfall justifies the premium. Asking prices and project approvals tell us about alternatives and prior decisions. Three stores appear in both store groups, so I keep their means separate.

**[20 / 60](https://dammkas-pbi.github.io/dammkas-repo/case-studies/retail-rent-benchmark/#sites)** · At six sites the rate is lower and the monthly bill higher. Fourteen show the reverse. Explore the table of 60 sites or filter it to these 20.

## How I built and checked it

- [Walkthrough with 4K screenshots](docs/guide.md) · [Glossary](docs/glossary.md)
- [Metric definitions and worked calculations](docs/metric-contract.md)
- [Model, geographic pairing, similarity ranking and DAX](docs/engineering.md)
- [Validation across 1,920 filter combinations](docs/validation.md) · [102 DAX checks](docs/dax-results.csv)

I rebuilt a retail expansion problem from my professional experience using synthetic data as of 1 November 2026. All sites and values are illustrative. The scenarios do not establish realized savings. The video uses English narration, animated interactions and optional English and Polish subtitles.

[MetroFresh Expansion & Workforce](../field-expansion-analytics/README.md) · [Damian Kasperski](https://www.linkedin.com/in/damian-kasperski-2b4ba0177/)
