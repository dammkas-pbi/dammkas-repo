# Engineering notes | One definition of performance

**English** · [Polski](engineering.pl.md) · [Project](../README.md) · [Case study](https://dammkas-pbi.github.io/dammkas-repo/case-studies/financial-controlling/) · [Modern](https://app.powerbi.com/view?r=eyJrIjoiNjBjZTU0ZTEtNWY1Ni00ZDk2LWE1ODItZGY1Y2U5NzgyNWI0IiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9) · [IBCS](https://app.powerbi.com/view?r=eyJrIjoiNjdjNTlhMGItYmUwOS00MTg2LWI5ODQtZmFlODVhZmY0MDZiIiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9)

Both reports connect to **Financial Controlling** in one Power BI workspace. The imported demo snapshot has 24 tables and 23 relationships. The 450 measures include labels, colours and display helpers. Financial logic lives in the model. Navigation, bookmarks and page layouts belong to each report.

```mermaid
flowchart TD
    D["Date · Scenario · Business Unit · Department<br/>Geography · Product · Customer Segment"] --> F["Financial"]
    D --> I["Invoice Line"]
    D --> O["Operational"]
    A["Account"] --> F
    A --> I
    F --> M["Financial Controlling · DAX"]
    I --> M
    O --> M
    M --> E["Modern Executive Controlling"]
    M --> C["IBCS Financial Controlling"]
```

## Data grain and filter paths

| Fact | What a row represents | What can go wrong |
|---|---|---|
| Financial | One scenario-specific financial record with an account and source ID | Adding income statement subtotals to underlying accounts counts them twice. |
| Invoice Line | An account-specific row for an invoice line | Quantity repeats across account rows. Use the revenue row once. |
| Operational | Operational indicators for a date and dimensional combination | Summing monthly headcounts or active customer counts over time inflates the result. |

Seven shared dimensions filter all three facts. Account filters only Financial and Invoice Line. The facts remain separate. I reconcile amounts at a comparable grain. Joining two fact tables on a non-unique product or date could duplicate records. The remaining tables hold measures, selectors, field parameters and statement layout.

## Selected measures

I intersect the close date with the selected period. Changing from YTD to October therefore retains October. For commissions, I remove the account filter from the sales denominator while keeping the market, department and period. The plan denominator uses the same pattern with Revenue PL.

```dax
Revenue AC =
VAR _reportEnd = [Reporting close]
RETURN
    CALCULATE(
        [Revenue],
        '[Dim] Scenario'[Scenario Name] = "Actual",
        KEEPFILTERS('[Dim] Date'[Date] <= _reportEnd)
    )

Total Quantity =
CALCULATE(
    SUM('[Fact] Invoice Line'[Quantity]),
    KEEPFILTERS('[Dim] Account'[AccountType] = "Revenue")
)
```

```dax
Trace sales actual =
CALCULATE([Revenue AC], REMOVEFILTERS('[Dim] Account'))

Trace plan rate =
DIVIDE([Trace plan amount], [Trace sales plan])

Trace sales effect =
IF(
    NOT ISBLANK([Trace plan rate]) && NOT ISBLANK([Trace sales actual]),
    ([Trace sales actual] - [Trace sales plan]) * [Trace plan rate]
)

Trace mix effect =
IF(
    NOT ISBLANK([Trace sales effect]),
    [Trace cost difference] - [Trace sales effect]
)
```

The internal name *Trace mix effect* is a residual. The report calls it **Remaining variance** because the calculation cannot distinguish a change in rates from mix or timing.

## Presentation and maintenance

- **Modern** uses a Deneb flow diagram to show actual amounts. Separate measures calculate the impact on profit. No width represents a negative amount.
- **IBCS** aligns expense levels, dollar deltas and relative deltas by department. The shared favourable and adverse colours are #006B38 and #B5122B. Signs and labels carry the meaning as well. This is an IBCS-inspired design.
- Both reports use the same import and close date. A new snapshot requires checking source completeness, advancing the close date, rerunning the [controls](validation.md) and checking both reports. Local CSV sources have no scheduled cloud refresh in this demo.

[Calculation rules](metric-contract.md) · [Proposed access controls](security.md)
