# Using MetroFresh in Power BI

**English** · [Polski](guide.pl.md) · [Project](../README.md)

[Case study](../README.md) · [KPI glossary](kpi-glossary.md) · [Expansion](https://app.powerbi.com/view?r=eyJrIjoiZTAxZGZhNzgtMzU4MS00NTJlLWI5NWQtYmQzMTNjZDYyNzE0IiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9) · [Workforce](https://app.powerbi.com/view?r=eyJrIjoiZmQ2OGU5ZGMtMmZmNS00ZmNhLTg4MmMtYTk1Mzg4NTM3NDk2IiwidCI6Ijk4ZWY0ZDJhLTNkMjItNDkxMy05MjJlLWY3NTQwYTc5YjNkYSJ9)

## Five-minute walkthrough

Start in a desktop browser. Both reports open in English for January–December 2025, with all teams included. On a phone, turn the screen sideways or use the screenshots below. If a browser blocks embedded content, follow the direct report links above.

### 1 · Find the gap

In **Expansion**, choose **Expansion overview**. The first check is 1,284 openings against 1,173 planned (109.5%). In **Filters**, set the date range to 1 October through 31 December 2025, then close the panel. You should see 307 openings against 302. Scroll the team table to compare actuals, targets and the counts over 90 days.

* On the openings and attainment cards, switch the small bars between year-on-year and plan comparisons. On the monthly chart, **Show last year** adds the earlier series in the background. Green means above plan and red means below it.
* Selecting a point can narrow other visuals. Click it again to clear the selection. Use the **Filters** panel for a choice you want to carry to another page.

### 2 · Turn a variance into a site list

In **Macroregion / team / hub**, expand the southern region (Południe) and choose **Śląsk**. Close the panel. Expect **16 openings against 25 planned**. Go to **Site pipeline**. The end date still controls the snapshot. Of 34 sites in preparation, four have spent over 90 days there. Select the **Over 90 days** bar for preparation. Look for L04746, L04349, L04554 and L04753. Check days in stage, owner and blocker.

The broader count of **20** includes overdue submissions and qualifications too. A store can take more than 90 days from first contact to opening without ever exceeding the preparation threshold.

### 3 · Check whether the new sites delivered

Clear the team filter and restore the whole of 2025. In **Funnel & IC**, compare qualification rates by lead source and the sales results of mature stores. Of 989 eligible openings, 87.5% reached at least 90% of forecast. Narrowing to Q4 leaves only 12 eligible stores. Keep the sample size visible when drawing conclusions.

### 4 · Reconcile the cost

Open **Workforce** separately. The date and team selections start afresh. In **Pay & productivity**, select the Śląsk point near the upper left of the scatter plot. Its 65 openings and 92.6 representative FTE-months give 0.70 openings per FTE-month. The plot annualises this to about 8.4. The dashed lines mark team medians and bubble size represents openings.

The cost card should show **PLN 17,839**. Use **bonuses earned** in the team table for the reconciliation. The KPI for **bonuses paid** follows payment dates. Select the point again to clear.

### 5 · Review a person in context

Choose **People & territories**. In the directory select one row for **Anna Sikora (PE053)** and click **Open selected profile**. Check her 29 submissions, 8 openings, 66.7% of plan and peer median of 13 per 12 FTE-months. The shaded benchmark range covers the middle half of the peer group. Use **Back** to return. The profile is a drillthrough destination, so it does not appear in the ordinary page list.

Use **Org chart** to expand a reporting line or **Hub map** to find the territory. Bigger map circles indicate more openings and amber rings flag long-running preparation cases. For a manager, the operating figures describe the team while the personal pay chart refers to that manager alone. The Expansion profile focuses on operations.

## Controls and troubleshooting

| Control | Effect |
|---|---|
| EN / PL | Changes report labels and custom text. Some Power BI controls and number separators follow browser or Power BI locale. Polish place and team names can remain unchanged. |
| Date range | Uses whole months. The period end is also the pipeline snapshot date. |
| Field team · DE / ME / PE | Choose an expansion director, manager or representative. |
| Macroregion / team / hub | Select an operating area. Combining both hierarchies keeps their intersection. Clear one if the result is empty. |
| Empty result | Clear active selections, restore the 2025 dates and check the cohort size. A missing comparison can mean insufficient history. Reopen the direct public link for a fresh view. |

## Screen reference

Open any screenshot at full size. These Desktop captures show different examples, including the default full year. They do not update as you filter the live reports.

### Expansion · entry points

![Expansion · entry points](screenshots/Menu%20g%C5%82%C3%B3wne.png)

### Expansion · opening performance

![Expansion · opening performance](screenshots/Przegl%C4%85d%20ekspansji.png)

### Filter panel in Polish

![Filter panel in Polish](screenshots/Filtry.png)

### Expansion · funnel and investment committee

![Expansion · funnel and investment committee](screenshots/Lejek%20i%20komitet.png)

### Expansion · site pipeline

![Expansion · site pipeline](screenshots/Portfel%20lokalizacji.png)

### People · reporting lines

![People · reporting lines](screenshots/Struktura%20i%20terytoria.png)

### People · territories

![People · territories](screenshots/Mapa%20baz.png)

### Expansion · operational profile

![Expansion · operational profile](screenshots/Profil%20osoby.png)

### Workforce · payroll and productivity

![Workforce · payroll and productivity](screenshots/Wynagrodzenia%20i%20efektywno%C5%9B%C4%87.png)

### Workforce · person profile

![Workforce · person profile](screenshots/Profil%20kadrowy.png)
