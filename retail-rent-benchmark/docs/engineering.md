# Engineering notes | From lease records to four benchmarks

**English** · [Polski](engineering.pl.md) · [Project](../README.md)

[Metric contract](metric-contract.md) · [Test evidence](validation.md) · [User guide](guide.md)

## 1. Data flow and scope

The public report imports a synthetic snapshot for 1 November 2026. Node.js produces eight CSVs. A build step compresses the snapshot with GZip and encodes it in Base64. Power Query reads the embedded bytes when the data folder parameter is blank. The development path accepts external CSVs with the same schema.

The diagram shows the main filter path and the calculation layer. The full model contains 26 tables and 213 explicit measures, including visual helpers. Model definitions use TMDL and the report layout uses PBIR.

```mermaid
flowchart TD
    C[DimLocation] --> O[FactOpenStores]
    C --> S[FactSimilarStores]
    C --> L[FactMarketListings]
    C --> P[FactApprovedProjects]
    O --> M[DAX]
    S --> M
    L --> M
    P --> M
    M --> V[Power BI · Deneb · SVG]
```

| Layer | Grain | Rows | Design implication |
|---|---|---:|---|
| Candidates and regions | LocationID and region code respectively | 60 + 16 | Select one candidate before comparing. |
| Operating stores | Candidate × nearby store | 1,177 | The same store may appear for several candidates. |
| Similar stores | Candidate × ranked store | 1,500 | Each candidate has 25 national peers before filters. |
| Market listings | Candidate × advertisement | 1,103 | Asking prices represent available alternatives. |
| Approved projects | Candidate × project | 880 | Preserve the basis of rent at the project stage. |
| Rent histories | Store × accounting month across two input files | 1,338 + 1,308 | Aggregate per store before the cohort mean. |

The four comparison tables total **4,660 pairs**. A shop may appear in both local and national comparisons. Pooling the four tables would give overlapping shops extra weight and mix contractual and advertised rents.

## 2. Geographic selection

In the demo I compute great-circle distance using the Haversine formula and round up to a metre. A peer 1,000.1 m away is excluded at a 1,000 m limit. The slider changes the three local groups only.

For a warehouse deployment, this simplified Snowflake SQL pattern assumes two prepared sets of GEOGRAPHY points. It illustrates the distance rule. The demo runs without a Snowflake connection.

```sql
SELECT c.location_id, p.store_code,
       CEIL(ST_DISTANCE(c.geo, p.geo)) AS distance_meters
FROM candidates AS c
JOIN stores AS p
  ON ST_DWITHIN(c.geo, p.geo, 10000)
```

In the reference design, versioned listing events are ranked by listing ID before geographic pairing so an updated price cannot create a second peer. Store identities, listing IDs and project codes retain different meanings.

## 3. Similarity without price leakage

I rank peers by weighted distance. The excerpt below uses two size differences scaled by 100 m² and three categorical mismatches. Rent is the outcome under comparison. Including rent in the ranking would bias the sample toward agreement.

```javascript
const totalAreaGap = (store.TotalAreaSqm - loc.TotalAreaSqm) / 100;
const salesAreaGap = (store.SalesAreaSqm - loc.SalesAreaSqm) / 100;
const dist = Math.sqrt(
  0.30 * totalAreaGap ** 2 +
  0.20 * salesAreaGap ** 2 +
  0.25 * Number(store.LocationType !== loc.LocationType) +
  0.15 * Number(store.PremisesType !== loc.PremisesType) +
  0.10 * Number(store.LocationFunctionCode !== loc.LocationFunctionCode)
);
```

Smaller distance means a closer match. The similarity index is `1 / (1 + distance)`. The top 25 are split into ranks 1–5, 6–10, 11–20 and 21–25. The weights are design assumptions. A real rollout should validate them with leasing specialists.

## 4. DAX and time windows

The operating-store measure iterates distinct peer codes with `AVERAGEX`. Each store contributes one rate after rent source and unit selection. The ledger view uses closed accounting months from May through October 2026. November is excluded because the snapshot begins on its first day.

```dax
Open Stores Avg Diff =
    VAR _Peer = [Open Stores Avg Rent]
    VAR _Bench = [Benchmark Location Rent]
    RETURN IF(ISBLANK(_Peer) || ISBLANK(_Bench), BLANK(), _Peer - _Bench)
```

The difference measure preserves missing values. If a filter removes every local store, the absence of a comparable rate cannot be interpreted as a zero-cost store. The percentage uses `DIVIDE` with the candidate rate as denominator.

## 5. Visual interaction and rendering

* **Context.** Seven report pages include a shared workspace with nine views. Its 31 bookmarks control visibility. They preserve the selected location and filter state. A separate detail metric selector allows the visitor to change units after drillthrough.
* **Distribution.** The Freedman–Diaconis width is `2 × IQR / N^(1/3)`. With positive spread but zero IQR the fallback is range / 6. The regular bin count is rounded and constrained to 4–8. The full range includes the maximum. Empty and single-value groups require separate handling.
* **Selection identity.** DAX supplies the bins to Deneb. Vega binds the bars to the supplied rows without regrouping them, so a selected bar can filter the ranking and preserve its member set for drillthrough.
* **Rendering.** Native DAX SVG range plots replace four embedded charts on the Executive One-Pager. Four Deneb histograms remain there. This reduces embedded visual instances from eight to four on that view. It is not a measured latency improvement.

## 6. Deployment boundary

The synthetic demo exposes all candidates. For real leases I would restrict data by user and region before distribution, test unassigned users and verify access under representative accounts. The reference Snowflake and access-control patterns describe a possible deployment. The public demo does not enforce those roles.
