# A three-minute management review

**English** · [Polski](guide.pl.md) · [Project](../README.md) · [Case study](https://dammkas-pbi.github.io/dammkas-repo/case-studies/financial-controlling/) · [Modern](https://app.powerbi.com/view?r=eyJrIjoiNjBjZTU0ZTEtNWY1Ni00ZDk2LWE1ODItZGY1Y2U5NzgyNWI0IiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9) · [IBCS](https://app.powerbi.com/view?r=eyJrIjoiNjdjNTlhMGItYmUwOS00MTg2LWI5ODQtZmFlODVhZmY0MDZiIiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9)

Use a desktop browser for right-click actions. Start with FY 2026 and all units, regions and departments. Actuals close on 31 October. Menu labels follow the viewer’s language.

## 0:00–0:40 · Explain the result

Open **Modern → P&L Flow** and leave **Plan** selected. Read the widths as actual amounts in USD millions. The bottom row explains the change versus plan. Gross profit and OpEx lifted EBIT by $46.69m. Lower net financing costs added $0.31m and higher income tax reduced the gain by $6.89m. Net profit finished $40.11m ahead.

[![Actual flows and signed changes to net profit](screenshots/pnl-flow.png)](screenshots/pnl-flow.png)

## 0:40–1:25 · Challenge the benchmark

In **IBCS → 03 Cost Controlling**, compare the Sales row under **dPL** and **dFC**. Spending stays at $313.30m. A $2.49m underspend against plan becomes a $0.56m overrun against forecast. A green bar means a favourable impact on earnings. Lower spending has a negative cost variance.

Return to **dPL**. Right-click **Customer Support** in the table below the chart and choose **Drill through → DT Account & Product**. The page should retain Customer Support and $78.35m of expense. Use **Back** and **Reset filters** to start again.

[![Department costs against plan, with differences in dollars and percent](screenshots/cost-controlling.png)](screenshots/cost-controlling.png)

## 1:25–2:30 · Find the exception

In **Modern → OpEx & Cost Centers**, right-click **Germany / Sales / Sales Commissions** in *Cost variance by market*. Choose **Drill through → Financial Records**. The ranking uses thousands of dollars. The records use dollars.

[![Market ranking containing German commissions](screenshots/cost-centers.png)](screenshots/cost-centers.png)

Check **525** actual records. Select **Oct** under Month to get **50**. The $245,350.45 overrun is smaller than the $289,794.95 effect of higher sales. Ask the sales lead which deals changed the effective rate. **Clear refinements** clears local selections. **Back to Report** returns to the source.

[![October records and the sales effect](screenshots/commission-records.png)](screenshots/commission-records.png)

## 2:30–3:00 · Verify the revenue

In **Modern → P&L & Variance**, right-click **Recurring Revenue** under *Account activity* and open **Financial Records**. Check $1,398,057,699.31. For the invoice perspective, open **IBCS → 04 Structure & Drivers** and right-click **SaaS** in the product table to drill through to **Invoice Lines**. Expect 6,102 sales lines and a zero difference. The second screenshot shows the all-product reference total of 11,178 lines.

[![Account activity under the signed income statement](screenshots/pnl-variance.png)](screenshots/pnl-variance.png)

[![Invoice check for all products with zero difference](screenshots/invoice-lines.png)](screenshots/invoice-lines.png)

The financial record ID and invoice line ID belong to separate systems of identification. [See the reconciliation limits](validation.md).
