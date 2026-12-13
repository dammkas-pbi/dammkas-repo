# Financial Controlling | One close, two Power BI reports

**English** · [Polski](README.pl.md) · [Case study](https://dammkas-pbi.github.io/dammkas-repo/case-studies/financial-controlling/) · [Modern](https://app.powerbi.com/view?r=eyJrIjoiNjBjZTU0ZTEtNWY1Ni00ZDk2LWE1ODItZGY1Y2U5NzgyNWI0IiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9) · [IBCS](https://app.powerbi.com/view?r=eyJrIjoiNjdjNTlhMGItYmUwOS00MTg2LWI5ODQtZmFlODVhZmY0MDZiIiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9)

**Would you cut commission rates after a $1.09m budget overrun?** I would hold the rates and check which deals drove the increase. In Germany, the Sales department spent $8.09m on commissions through October 2026 against $7.00m planned. The effective rate fell from a planned **4.78%** to **4.49%** of sales.

I built this demonstration around a task I knew from controlling at Volkswagen Group Polska. When a number in the consolidated report looked wrong, I needed to get back to the records quickly. The figures here come from a portfolio dataset and do not describe Volkswagen’s operations.

**[Watch the Modern and IBCS walkthrough (58s)](https://dammkas-pbi.github.io/dammkas-repo/case-studies/financial-controlling/#film)**<br>English audio · optional English and Polish subtitles

[![Modern P&L Flow showing how revenue becomes net profit](docs/screenshots/pnl-flow.png)](https://app.powerbi.com/view?r=eyJrIjoiNjBjZTU0ZTEtNWY1Ni00ZDk2LWE1ODItZGY1Y2U5NzgyNWI0IiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9)

## 1. Start with the management question

Group EBIT came in **$46.69m above plan** for January–October 2026. Gross profit contributed $33.69m and lower operating expenses contributed $12.99m. Totals use unrounded amounts. One favourable group result can hide a cost overrun in a particular market.

| In the meeting | Where I would look | What I would ask |
|---|---|---|
| CFO | Modern → P&L Flow | How did the EBIT gain translate into a $40.11m net profit gain? |
| Department lead | IBCS → 03 Cost Controlling | Is the $8.05m Customer Support underspend sustainable? |
| Sales controller | Modern → OpEx & Cost Centers → Financial Records | Did German commissions outgrow sales? |

## 2. Test the explanation

| Germany · Sales | January–October | October only |
|---|---:|---:|
| Actual records | 525 | 50 |
| Actual commissions | $8,088,274.07 | $778,777.65 |
| Planned commissions | $6,996,977.54 | $533,427.20 |
| **Over budget** | **+$1,091,296.53** | **+$245,350.45** |
| Change in sales × planned rate | +$1,620,362.70 | +$289,794.95 |
| Remaining variance | −$529,066.17 | −$44,444.50 |

I used the planned commission-to-sales ratio to price the change in sales. That explains more than the overrun in both periods. I would check product mix, contract terms and accrual dates with Sales before changing the forecast. The calculation cannot isolate those causes.

[![October drillthrough to 50 sales commission records in Germany](docs/screenshots/commission-records.png)](docs/guide.md)

## 3. Check what the model can support

One semantic model serves both reports. It defines the close date, signs, comparison periods and rules for missing cost allocations. A product selection keeps gross profit visible and suppresses EBIT where central costs cannot be assigned. The two public demos use approved demonstration data without RLS.

| Explore | Evidence |
|---|---|
| [Three-minute walkthrough](docs/guide.md) | Recreate the investigation and inspect invoice lines. |
| [Architecture and DAX](docs/engineering.md) | Follow the shared dimensions, separate fact tables and variance calculations. |
| [KPI definitions and calculation rules](docs/metric-contract.md) | Check scope, units, signs and period boundaries. |
| [Validation and limitations](docs/validation.md) | Compare Desktop and Service results and review the 36,340-group reconciliation. |
| [Proposed row-level security](docs/security.md) | Inspect a simulated access matrix and the tests required before rollout. |
