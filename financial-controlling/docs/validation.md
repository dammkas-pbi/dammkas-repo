# Validation | What reconciles?

**English** · [Polski](validation.pl.md) · [Project](../README.md) · [Case study](https://dammkas-pbi.github.io/dammkas-repo/case-studies/financial-controlling/) · [Modern](https://app.powerbi.com/view?r=eyJrIjoiNjBjZTU0ZTEtNWY1Ni00ZDk2LWE1ODItZGY1Y2U5NzgyNWI0IiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9) · [IBCS](https://app.powerbi.com/view?r=eyJrIjoiNjdjNTlhMGItYmUwOS00MTg2LWI5ODQtZmFlODVhZmY0MDZiIiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9)

**13 of 13** control queries agreed between Desktop and the published model on 13 December 2026 after normalising row order, numeric formats and rounding to five decimal places. Monetary reconciliation uses cents. [Selected aggregate results](dax-results.csv) use USD unless a unit is specified.

| Test | Result |
|---|---|
| Default period and statement | $1,651,532,377.76 revenue, $687,647,177.98 EBIT and $446,182,293.75 net profit. |
| Product scope | SaaS retained gross profit of $1,054,424,478.10. OpEx, EBIT and net profit returned blank. |
| Sales department | Actual less forecast +$563,294.04. Actual less plan −$2,488,249.46. |
| Germany commissions | 525 actual records and 469 plan records. Sums agree with the corresponding amounts. |
| Invoice sales and costs | Zero mismatches across 36,340 groups from January 2024 through October 2026. |
| Public navigation | Both landing pages loaded without sign-in. Modern opened Recurring Revenue records and IBCS retained Customer Support in department detail. |

## How I checked invoices

I grouped by date, segment, product, department, country and business unit. For each group I compared actual financial revenue to invoice net sales and actual cost of sales to invoice line cost. I rounded each difference to cents before counting mismatches. Comparing only totals could hide offsetting errors. The invoice check covers sales and cost of sales. It does not reconcile all expenses, taxes or ledger adjustments.

[![Product detail and the effect of selection on regional metrics](screenshots/structure.png)](screenshots/structure.png)

## Reproduce the commission test

Run this query against the model. For the October check, add a filter on Month_Name_Short equal to "Oct". The [public walkthrough](guide.md) shows the equivalent report steps without model access.

```dax
EVALUATE
CALCULATETABLE(
    ROW(
        "Actual", [Trace amount], "Plan", [Trace plan amount],
        "Variance", [Trace amount]-[Trace plan amount],
        "Records", [Trace financial rows],
        "Actual rate", [Trace rate], "Plan rate", [Trace plan rate],
        "Sales effect", [Trace sales effect], "Residual", [Trace mix effect]
    ),
    '[Dim] Date'[Year] = 2026,
    '[Dim] Department'[Department Name] = "Sales",
    DimGeography[CountryName] = "Germany",
    '[Dim] Account'[Account Level 3] = "Sales Commissions"
)
```

A financial record has an ID, but there is no shared journal key linking every record to a specific invoice. A complete accounting-to-management reconciliation requires debit and credit entries, mapping rules, adjustments and an independent ledger total. The [access simulation](security.md) is a separate design exercise.
