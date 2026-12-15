# Why 420 stores qualify for the risk check

**MetroFresh · Store Network Performance · November 2028 · synthetic data**

I would review 30 operator settlements. Sales growth alone can hide a recurring loss for the person running a store. Before proposing contract changes, I would check fees and costs with each operator.

[Open the analysis](https://dammkas-pbi.github.io/dammkas-repo/case-studies/store-network-performance/#example) · [See the architecture](https://github.com/dammkas-pbi/dammkas-repo/blob/main/store-network-performance/docs/architecture.md#english) · [Download the model and checks](https://dammkas-pbi.github.io/dammkas-repo/store-network-performance/MetroFresh-Report-7A.7.zip)

## 1. Define who can be assessed

440 stores have at least one full, settled trading month in December 2027 through November 2028. I use that history to calculate monthly sales. For operator risk I ask a different question. Did **the same operator** lose money while the network earned a positive contribution **in each of the last three months**?

| November assessment | Stores |
| --- | ---: |
| In the twelve-month sales sample | 440 |
| Already closed | -4 |
| History too short | -7 |
| Incomplete month in the window | -6 |
| Operator changed | -3 |
| Eligible for assessment | **420** |
| Flagged among eligible stores | **30** |

The 30 flags include 28 mature and two younger stores. The sales threshold experiment covers only the 362 eligible mature stores. Of those, 14 averaged below PLN 180,000 in their mature months, and three of the 14 were flagged. Screening only those 14 would miss 25 of the 28 mature cases.

## 2. Store one result per store and month

[Gold SQL, lines 178-195](https://github.com/dammkas-pbi/dammkas-repo/blob/56fc5827a523ab7e87a0e86721213dd4ae04b625/store-network-performance/src/gold.sql#L178-L195) checks calendar continuity, period closure, completeness and operator identity before assigning a flag. A missing or ineligible observation is blank, an eligible store without the pattern is 0, and a flagged store is 1. Counting every row would dilute the rate.

## 3. Calculate the share in the selected month

I take the last month selected. The team filter can follow the person responsible when the investment was approved or the person responsible in the sales month. Both measures apply the same choice. With the default filters the result is 30 / 420 = **7.14%**.

The following measures come from the 7A.7 model, in `definition/tables/Indicators.tmdl`. The table and column names are unchanged. These are measure definitions for that model.

```dax
Risk Eligible =
VAR cutDate = MAX('Period'[Month])
RETURN
    IF(
        SELECTEDVALUE('Basis'[Basis],"IC")="Sales month",
        CALCULATE(
            COUNT('Risk'[Risk]),
            USERELATIONSHIP('Risk'[PE Month], 'Team'[PE]),
            'Period'[Month] = cutDate
        ),
        CALCULATE(
            COUNT('Risk'[Risk]),
            USERELATIONSHIP('Risk'[PE IC], 'Team'[PE]),
            'Period'[Month] = cutDate
        )
    )
```

```dax
Risk Stores =
VAR cutDate = MAX('Period'[Month])
RETURN
    IF(
        SELECTEDVALUE('Basis'[Basis],"IC")="Sales month",
        CALCULATE(
            SUM('Risk'[Risk]),
            USERELATIONSHIP('Risk'[PE Month], 'Team'[PE]),
            'Period'[Month] = cutDate
        ),
        CALCULATE(
            SUM('Risk'[Risk]),
            USERELATIONSHIP('Risk'[PE IC], 'Team'[PE]),
            'Period'[Month] = cutDate
        )
    )
```

```dax
Risk Share =
DIVIDE([Risk Stores],[Risk Eligible])
```

## 4. Check the calculation independently

[Python, lines 40-49](https://github.com/dammkas-pbi/dammkas-repo/blob/56fc5827a523ab7e87a0e86721213dd4ae04b625/store-network-performance/src/case77.py#L40-L49) reconstructs each November flag from the individual monthly settlements and checks both three-month amounts against the Gold risk table. SIM-325 sums to **PLN 34,283.04** for the network and **PLN -14,434.76** for the operator.

Extract the ZIP to a short path. In the directory containing the PBIP files run these commands with Python 3.11 or later.

```sh
python relocate.py
python case77.py
```

Open `evidence/case77.json` and check `full_months_all_ages` against the [reference output](https://github.com/dammkas-pbi/dammkas-repo/blob/main/store-network-performance/docs/case77.json). In the report, leave the default twelve months selected and compare the Operator Risk card.

**Limits.** This is a retrospective rule applied to simulated data. It identifies cases for review. It does not predict failure or establish a minimum viable sales level. The ZIP starts from a validated Gold snapshot and does not recreate a Fabric workspace.
