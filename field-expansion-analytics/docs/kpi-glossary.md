# How to read the MetroFresh metrics

**English** · [Polski](kpi-glossary.pl.md) · [Project](../README.md)

[Case study](../README.md) · [Guided tour](guide.md) · [Detailed definitions](metric-contract.en.md) · [Technical notes](engineering.md)

**Check the date first.** A flow counts events during the selected months. A snapshot describes sites still active on the last day. A cohort follows the same group of sites long enough to judge an outcome. These three views answer different questions.

## Delivery and pipeline

| Metric | How to read it |
|---|---|
| Submissions / openings | Sites submitted / opened during the period using the respective event date. A store opened in December may have been submitted the previous year. Dividing openings by submissions mixes groups. |
| Gap / target attainment | Actual openings minus planned openings / actual openings divided by planned openings. For Q4, 307 − 302 = +5 and 307 ÷ 302 = 101.7%. Attainment changes use percentage points. |
| Year-on-year | Same months shifted back 12 months. A comparison requires the entire earlier interval to be within 2024–2025. |
| Days in stage | End date minus the date the site entered its current stage. This differs from total elapsed time from submission to opening. |
| Sites over SLA | Active cases beyond the simulated service thresholds of 14 days in submission, 35 in qualification or 90 in preparation. Exactly 90 days in preparation still meets the threshold. |
| Share over 90 days | In the national-share column, a team’s overdue preparations divided by all such cases nationwide. In Śląsk, 4 ÷ 10 = 40%. Within its own preparation workload the fraction is 4 ÷ 34 = 11.8%. |
| Pipeline coverage | Multiply open cases in submission, qualification and preparation by 0.42, 0.59 and 0.84 respectively. Divide their weighted sum by three times the monthly average plan. These scenario weights do not estimate a completion date. |
| Opened within 180 days | Among submissions in the period with at least 180 days of follow-up by period end, the share opened within 180 days of submission. In 2025, 629 of 1,694 opened within the limit (37.1%). An empty denominator gives no rate. |

## Acquisition and investment

| Metric | How to read it |
|---|---|
| Qualification rate | Share of the period’s submitted sites that reached qualification by the cut-off. Compare sources before deciding where to spend sourcing effort. |
| IC / M3 | IC is the investment committee forecast. M3 is sales in month three. Include openings in the period with sales recorded and at least 90 days of observation at the cut-off. |
| M3 / IC | Sum of third-month sales divided by sum of forecast sales for eligible stores. Large stores carry more weight. |
| WAPE | Sum of absolute store-level forecast errors divided by total actual sales. A positive error at one store cannot cancel a negative error at another. Lower is better. |
| Share reaching 90% of forecast | Fraction of eligible stores with sales at least 0.9 times their forecast. A store far above forecast also passes. |
| Fit-out CAPEX | Capital spending on preparing a store. Average fit-out spending per opening is separate from field payroll. |

## Workforce

| Metric | How to read it |
|---|---|
| DE / ME / PE | Expansion director / manager / representative. Targets and operational results roll up from territories. |
| FTE-month | One full-time equivalent for one month. Two half-time representatives working one month provide one FTE-month. |
| Productivity | Openings divided by representative FTE-months. Multiply by 12 for the annualised comparison. This can be volatile over short periods. |
| Peer median | Compare a representative against other representatives in the same market class with at least six months of tenure at period start and coverage in every selected month. A minimum of five peers is required. |
| Earned / paid bonus | Earned follows opening date. Paid follows transfer date. December 2025 generated PLN 182,410 of bonuses while PLN 257,810 was paid for November openings. |
| Payroll per opening | Gross base pay plus earned bonuses, divided by openings. Team rows include direct managers and representatives. The nationwide figure also includes directors. Use comparable rows to investigate differences. This measure omits rent, fit-out and other operating costs. |

The network, contracts, people and thresholds are fictional. Use the comparisons to identify questions for an operating review. They cannot establish why one team performed differently.
