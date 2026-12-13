# KPI definitions and calculation rules

**English** · [Polski](metric-contract.pl.md) · [Project](../README.md) · [Case study](https://dammkas-pbi.github.io/dammkas-repo/case-studies/financial-controlling/) · [Modern](https://app.powerbi.com/view?r=eyJrIjoiNjBjZTU0ZTEtNWY1Ni00ZDk2LWE1ODItZGY1Y2U5NzgyNWI0IiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9) · [IBCS](https://app.powerbi.com/view?r=eyJrIjoiNjdjNTlhMGItYmUwOS00MTg2LWI5ODQtZmFlODVhZmY0MDZiIiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9)

**Reference selection** · FY 2026, January through October inclusive, all units, regions and departments. Values below are USD millions. AC is actual, PL plan, FC forecast and PY prior-year actual for the same closed period. The source of the close date is the explicit Reporting close measure, set to 31 October 2026.

| Statement line | AC | PL | Impact vs plan |
|---|---:|---:|---:|
| Revenue | 1,651.53 | 1,603.03 | +48.51 |
| Cost of sales | −501.27 | −486.46 | −14.81 |
| Gross profit | 1,150.26 | 1,116.57 | +33.69 |
| Operating expenses | −462.61 | −475.61 | +12.99 |
| EBIT | 687.65 | 640.96 | +46.69 |
| Profit before tax | 676.07 | 629.07 | +46.99 |
| Income tax | −229.88 | −223.00 | −6.89 |
| Net profit | 446.18 | 406.07 | +40.11 |

Deltas use source precision. Signed gross profit less positive operating expenses gives EBIT. Add financial income and subtract financial expenses to obtain profit before tax. Deduct tax to reach net profit. [Inspect amounts in USD](dax-results.csv).

## How to read an exception

- **Cost view** shows positive spend. dPL, dFC and dPY subtract the selected benchmark from actuals. The cost rate divides the gap by a positive benchmark when actuals are present and non-negative. Group OpEx came in 2.73% below plan. On the signed statement the same gap adds $12.99m to profit.
- **Closed periods** limit actuals and like-for-like comparisons. Monthly charts can keep full-year reference series visible. Empty November and December actuals mean open months. PY is unavailable for 2024.
- **Product and segment** support revenue, cost of sales and gross profit. Central overhead has no defensible product allocation in the dataset. Product and segment cuts therefore suppress EBIT and net profit. Read the changing regional chart title in IBCS.
- **Gross margin** divides gross profit by revenue. The group margin is 69.65%. Recalculate the ratio from totals when aggregating. Unit prices across unlike product categories have no useful combined interpretation.
- **Commission rate** divides commission expense by sales in the same scope. The sales effect uses the unrounded planned ratio. The residual equals the actual cost gap less the sales effect.
- **Record count** counts source rows within the selected scope. The invoice check uses sales lines. A zero sales difference means financial revenue less invoice net sales rounds to zero cents.

[![IBCS monthly benchmarks and revenue variance by business unit](screenshots/summary.png)](screenshots/summary.png)
