# Metric contract | Rent, comparability and denominators

**English** · [Polski](metric-contract.pl.md) · [Project](../README.md)

The snapshot date is 1 November 2026. All currency amounts are in PLN per month. Choose a single candidate and compare amounts on the same basis. [Technical notes](engineering.md) · [Glossary](glossary.md)

## Candidate and peer definitions

| Measure | Rule | Example or exception |
|---|---|---|
| Candidate rent | Use the landlord offer during evaluation, the investment committee application during approval or negotiation and signed rent for a signed lease or operating unit. | LOC-10001 is under evaluation. PLN 174.53 × 92.19 m² gives PLN 16,089.92 after rounding. |
| Rent per m² | Monthly rate for a unit of total floor area. | Equal rates can mean very different monthly budgets. Sales area is a separate matching feature. |
| Total monthly rent | Monthly amount for each property at its own size. | The mean of peer totals differs from the mean rate applied to the candidate’s size. |
| Indexed contract | Current contractual rent after indexation. | At 10 km the sample mean is 148.164 before display rounding. |
| Last 6M Actual Rent | Average recorded rent per store over closed months May–October 2026, then average the eligible stores. | Nearby stores return 150.3115 per m². This source is relevant to operating stores. |
| Open Stores | Distinct nearby operating stores within the inclusive distance limit. | 0 at 500 m, 3 at 1 km, 16 at 5 km and 30 at 10 km. |
| Similar Stores | Up to 25 highest-ranked national peers by non-price characteristics. | Radius does not change this group. A rank or area filter can narrow it. |
| Market Listings | Active commercial rental offers within the radius, in PLN. | An advertised asking price may change during negotiation. |
| Approved Projects | Local pipeline projects after committee approval. | The approval value and the final signed rate can differ. Keep the stage visible. |
| Arithmetic mean / median | Equal weight for each eligible peer. Median is the middle of the ordered values. | A high mean warrants checking large observations. Do not combine the four groups. |

## Worked reconciliation

* **Signed gap** = peer mean − candidate rate. 148.164 − 174.53 = −26.366 PLN/m². The report rounds this to −26.37.
* **Percentage gap** = signed gap ÷ candidate rate. The peer mean is 15.1% below the offer. With the peer mean as denominator, the offer is 17.8% higher. These are different questions.
* **Monthly scenario** = (offer rate − peer mean) × candidate area. 26.366 × 92.19 ≈ PLN 2,431. The model stores a mean monthly peer total of PLN 15,783.03. Subtracting that total from the offer compares properties of different sizes.
* **No comparable records** means the mean and gap are unavailable. A missing or zero denominator leaves the percentage blank. An empty sample is a reason to revisit filters.
* **Range of PLN 143–155** is a proposed negotiating position informed by two different comparators. It has no statistical confidence level. The case excludes terms such as rent-free months, landlord incentives and service charges from this scenario.

[Reproduce the example](guide.md) · [Check the recorded values](dax-results.csv)
