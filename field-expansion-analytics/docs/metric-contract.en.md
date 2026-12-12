# Metric contract · time, scope and edge cases

**English** · [Polski](metric-contract.md) · [Project](../README.md)

The date range covers whole months of 2024–2025. The first date expands to the first of its month and the second to month-end. Each point in a trend uses its own month. Snapshots use the last day in scope. Events from January 2023 supply opening balances and payment history.

## Definitions

| Question | Rule and boundary |
|---|---|
| How many sites were submitted or opened? | Count distinct SiteID by SubmittedDate or OpenedDate respectively. Each site belongs to one representative (PE). A January opening may originate in an earlier year. |
| Was the target met? | Divide openings by summed monthly targets of active PE in scope. Gap equals openings minus plan. Zero plan gives a blank percentage. |
| How do I read the shaded variance? | Solid represents actual, dashed represents plan. Labels show signed monthly gaps. The band is green above plan and red below, switching at the intersection of two straight interpolated segments. At equality the band has zero width. The region chart and matrix bars follow the same convention. |
| Which sites are in preparation? | PreparationDate is on or before cut-off and both opening and rejection are either missing or later. Each site counts once regardless of submission period. |
| Which sites are overdue? | Age is cut-off minus entry into the current stage. Flag submitted cases after 14 days, qualified after 35 and preparation after 90. Exactly 90 days still meets the preparation threshold. A simulated blocker can appear after 45 days of preparation if assigned. There is no blocker change history. |
| What does coverage mean? | Scenario volume = 0.84 × preparation + 0.59 × qualification + 0.42 × submission. Divide by the quarterly target pace, three times plan divided by the number of months. The weights do not predict completion dates. |
| What counts as qualified? | Of sites submitted during the period, count those qualified by the end date. Rejections and rejections during preparation use RejectedDate. For stores opened in scope calculate separate median days to qualification, from qualification to preparation and from preparation to opening. |
| How are investment economics calculated? | Rent ratio = summed monthly rents divided by summed investment committee (IC) sales forecasts for qualifying openings. Average fit-out CAPEX = mean CapexFitoutPLN per opening. |
| Which openings have a month-three (M3) result? | Opened during the period at least 90 days before cut-off with recorded M3 sales. M3 / IC divides summed actual sales by summed forecasts. Hit rate counts stores achieving at least 90% of forecast divided by eligible stores. |
| How large are individual forecast errors? | WAPE = sum of absolute store errors divided by summed actual M3 sales. Smaller is better. Aggregate realisation of 100% can mask offsetting errors. An empty cohort gives a blank. Only 12 stores qualify in Q4 2025. |
| Which denominator applies to overdue sites? | Local share = overdue preparations divided by all preparations in scope. For Śląsk that is 4/34 or 11.8%. Its contribution to nationwide overdue preparations is 4/10 or 40%. |
| Did a submission convert within 180 days? | Start with submissions from the period with at least 180 days of follow-up. Count those opened within 180 days of submission. Show cohort size and flag insufficient history for an empty cohort. |
| How long did it take to open? | Median days from submission to opening among sites opened during the period. Active sites have their own age measure. |
| How is staffing measured? | Headcount and FTE refer to the last month. Productivity uses representative FTE-months across the whole period. Employees enter headcount, pay and targets from their start month. |
| Which representatives are comparable? | Annualise openings as 12 × openings divided by FTE-months. Exclude the selected PE. Require at least five other representatives in the same market class with six months of tenure at period start and coverage in every selected month. The bullet chart shows their median and P25–P75 via PERCENTILEX.INC. |
| What does a person receive? | Monthly Workforce profile bars combine FTE-adjusted gross base pay and bonuses paid to that person. The summary shows final-month base pay and payments over the period. The cost page aggregates the selected workforce. |
| How much payroll per store? | Divide base pay plus bonuses earned at opening by distinct openings. Exclude employer on-costs. Divide the result by average fit-out CAPEX for payroll as a percentage of CAPEX. |

## Earned and paid bonuses

The Workforce cost KPI uses OpenedDate. A cash measure uses PaymentDate. In Q4 2025, base pay was PLN 3,437,955 for 307 openings. Bonuses earned were PLN 713,220 and bonuses paid were PLN 794,700. This gives PLN 13,522 per opening on an accrual basis and PLN 13,787 in cash. Team rows include PE and their manager (ME). The national figure also includes directors (DE).

## Year-on-year cards and interactions

The overview cards aggregate submissions and openings over the period and divide total openings by total plan. Preparation in the matrix is an end-of-period count. The trend shows monthly values. Selecting a month filters headlines, comparisons, bars, regions and matrix. `ALLSELECTED('Kalendarz'[Miesiąc])` keeps the external selection while removing the card’s own monthly split. Click again to clear.

Shift the entire interval back 12 months with the same workforce scope. Show prior volume, signed change and a percentage only when prior volume is nonzero. Express changes in attainment in percentage points. The opening and attainment cards also show differences from plan. Switch their bars between year-on-year and plan. If any prior month falls outside 2024–2025 the year-on-year comparison is unavailable.

## People, territories and reports

The profile receives one EmployeeID. A PE owns their sites. A manager covers all reporting PE and a director covers those of all reporting managers. Targets and FTE-months use the same PE set. Pay on a profile always belongs to one recipient. Expansion shows cycle time and Workforce includes pay. Hierarchies and language sync within each report. Each report opens with its own selection state.

The hierarchy is stable from hire. Before the hire, the territory is vacant. Each employee belongs to a single macroregion even if a team spans provinces. Coordinates represent the hub. Each site has a fixed TerritoryID.

The DE → ME → PE and macroregion → team → hub filters intersect on PE ownership. That population drives openings, plans, capacity and the pipeline. The directory and org chart use active staff at period end. Geographic selections include a supervisor’s pay once only when the entire reporting area is included. Selecting one hub therefore gives its representative’s pay.

## Month-end queue

The key is SiteID × month-end. A site opened or rejected on the cut-off date has already left the queue. The last milestone determines the stage. Rows carry deal type, store format, blocker, SLA status and IC forecast. The 13,329 rows cover 24 months. Counts and summed days were reconciled to source dates across all 72 month and stage combinations. On 31 December 2025 there were 645 active sites, 310 in preparation. [Three local query runs](queue-timings.csv) include reading every row.

## Acceptance examples

| Selection | Expected result |
|---|---|
| Poland Q4 2025 vs Q4 2024 | 307/302 vs 283/280 openings/plan. Openings +8.5%, attainment +0.6 pp. Submissions 875 vs 802 and year-end preparations 310 vs 293. |
| ME08 Q4 2025 | Team openings 16, plan 25, preparations 34. Manager’s December base PLN 17,500 and quarter payments PLN 5,670 in bonuses. |
| Śląsk on 31 December | Four overdue preparations. L04746 entered on 14 August and has waited 139 days. |
| PE053 in 2025 | 8 openings in 12 FTE-months. Median 13 across 45 other PE, P25–P75 of 8.2–18.0. |
| L00083 | Preparation 7 Dec 2024, one opening 21 Jan 2025 and three recipients paid 10 Feb 2025. |
| L00133 | Opened 20 Dec 2025. No bonus had been paid for the store by year-end. |
| PE003 | September 2025 is the first staff and pay record. None in August. |
| Poland conversion | 629 of 1,694 eligible submissions in 2025 opened within 180 days (37.1%). Q4 alone has no mature submissions. |
| Poland investment and funnel, 2025 | Qualification 64.4%, median stage times 14.5 / 30 / 63 days, rent ratio 8.1%, CAPEX PLN 307,579, M3 / IC 100.4% across 989 stores, WAPE 7.2%, hit rate 87.5%. Payroll PLN 12,886 per opening or 4.2% of fit-out CAPEX. |
| Mazowsze and sourcing, 2025 | Qualification 53.3% in Mazowsze. Nationwide web leads qualify at 33.1% and GIS leads at 83.3%. For GIS, 97.1% of eligible openings meet the 90% threshold. |
| Śląsk Q4 2025 | 199.8% coverage (49.9 weighted sites after rounding against 25 planned), 20 breaches across all stages and 78.5 median days from preparation to opening. |

Control values come from the synthetic CSVs. The [Desktop regression record](dax-results.csv) compares Expected with Actual and reports Pass. Blank and zero are distinct.
