# Retail Rent Benchmark Platform — End-to-End Snowflake & Power BI Case Study

[![Author: Damian Kasperski](https://img.shields.io/badge/Author-Damian%20Kasperski-0A66C2?style=flat-square&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/damian-kasperski-2b4ba0177/)
![Snowflake Geospatial SQL](https://img.shields.io/badge/Snowflake-Geospatial%20SQL-29B5E8?style=flat-square&logo=snowflake&logoColor=white)
![Power BI PBIP](https://img.shields.io/badge/Power%20BI-PBIP%20%7C%20TMDL%20%7C%20PBIR-F2C811?style=flat-square&logo=powerbi&logoColor=black)
![Deneb Vega v5](https://img.shields.io/badge/Deneb-Vega%20v5%20Interactive-14245A?style=flat-square)
![QA Verified](https://img.shields.io/badge/QA-68%2F68%20DAX%20Checks%20Passing-15803D?style=flat-square)

An end-to-end **Retail Real Estate & Expansion Rent Benchmarking Platform** modeled after real Investment Committee (IC) lease approval workflows and rebuilt 100% on synthetic **MetroFresh Express** data (**60 candidate sites**, **4,660 multi-cohort peer pairs**, and **2,646 closed monthly ledger rows** as of the `2026-11-01` snapshot) for public technical portfolio review.

> **Executive Presentation Deck:** Download the 10-slide recruitment & stakeholder case study at [`docs/MetroFresh_Retail_Rent_Benchmark_Case_Study.pptx`](docs/MetroFresh_Retail_Rent_Benchmark_Case_Study.pptx).

![Executive Rent Benchmark One-Pager](docs/screenshots/02_executive_one_pager.png)

---

## 1. Business Context & Concrete Negotiation Case (`LOC-10001`)

Before approving a new retail lease at the **Investment Committee (IC)**, Expansion Managers and Leasing Negotiators need an objective, sub-minute answer to one question:

> *"Is the landlord's proposed rent competitive against our nearby operating stores, nationwide format twins, active commercial asking offers, and recently approved pipeline deals?"*

### Sample Decision Walkthrough — `LOC-10001` (`MF-0001`, Warsaw High Street, `92.19 m²`)
- **Stage & Candidate Rent Basis:** `Under Evaluation` — Landlord Offer = **`174.53 PLN/m²`** (**`16,089.92 PLN/month`**)
- **Instant 4-Cohort Triangulation (`0–10,000 m` horizon):**
  - **Open Stores (Nearby, `30` peers ≤ 10 km / `16` ≤ 5 km / `3` ≤ 1 km):** Mean **`148.16 PLN/m²`** (`-26.37 PLN/m²` | **`-15.1% ▼`**), Median **`143.30 PLN/m²`** (6M Actual Ledger Mean: **`150.31 PLN/m²`**)
  - **Similar Stores (Nationwide Top 25 Lookalikes):** Mean **`123.80 PLN/m²`** (`-50.73 PLN/m²` | **`-29.1% ▼`**), Median **`114.67 PLN/m²`**
  - **Market Listings (`30` active PLN CRE offers ≤ 10 km):** Mean **`155.27 PLN/m²`** (`-19.26 PLN/m²` | **`-11.0% ▼`**), Median **`152.24 PLN/m²`**
  - **Approved Projects (`21` post-IC pipeline deals ≤ 10 km):** Mean **`150.16 PLN/m²`** (`-24.37 PLN/m²` | **`-14.0% ▼`**), Median **`143.66 PLN/m²`**
- **IC Decision Outcome:** All four cohorts sit **11% to 29% below** the landlord's asking rate—giving negotiators immediate peer-level evidence to counter-offer into the **`143–155 PLN/m²`** range before IC sign-off.

---

## 2. End-to-End Architecture & Scope Transparency

```mermaid
flowchart LR
    A["Source Layer<br/>(Store & Pipeline Snapshots,<br/>6M Closed Rent Ledger,<br/>WGS84 Coordinates,<br/>CRE Listing Events)"] --> B["Snowflake DW Reference<br/>4 Geospatial SQL Views<br/>(ST_MAKEPOINT, ST_DWITHIN 10km,<br/>CEIL(ST_DISTANCE), ROW_NUMBER Dedup)"]
    B --> C["Power BI Semantic Model<br/>(PBIP / TMDL Star Schema:<br/>26 Tables, 213 Measures,<br/>Embedded GZip M Snapshot)"]
    C --> D["Power BI Report Layer<br/>(PBIR JSON, 7 Pages / 9 Views,<br/>Deneb Vega v5 + Bar Drillthrough,<br/>31 Display-Only Bookmarks)"]
    D --> E["Enterprise Governance Ref.<br/>(Power BI Service App,<br/>Audience Views,<br/>Dynamic RLS via UPN)"]
```

### Public Demo Implementation vs. Enterprise Production Reference

To keep this repository 100% reproducible offline while documenting the full production architecture, each layer is explicitly scoped:

| Capability | Included & Runnable in Public PBIP Demo | Enterprise Production Reference (`sql-views/`) |
| :--- | :--- | :--- |
| **Data Ingestion & Refresh** | Self-contained `ReadBenchmarkCsv()` M function with **embedded GZip+Base64 CSV snapshot** (`DataFolderPath = ""`) + raw `data/*.csv` files — `Home -> Refresh` works immediately on any machine | Direct Snowflake connector against `METROFRESH_DW.EXPANSION.V_BENCHMARK_*` views |
| **Spatial Radius Filtering (`0–10 km`)** | Exact WGS84 Haversine `Math.ceil` meter distances (`0..10,000 m` `DimBuffer` slider) verified across 900 cohort-radius checks | `ST_DWITHIN(c.geo, p.geo, 10000)` + `CEIL(ST_DISTANCE(c.geo, p.geo))` in [`01`](sql-views/01_v_benchmark_open_stores.sql), [`02`](sql-views/02_v_benchmark_market_listings.sql), [`04`](sql-views/04_v_benchmark_approved_projects.sql) |
| **Similar Stores Scoring** | Transparent, non-rent weighted-Euclidean feature distance (`area`, `sales area`, `location type`, `premises`, `urban zone`) ranked into `Top 5`, `Top 6-10`, `Top 11-20`, `Top 21-25` | [`03_v_benchmark_similar_stores.sql`](sql-views/03_v_benchmark_similar_stores.sql) |
| **Stage-Aware Rent Basis** | `Offer` (`Under Evaluation`), `IC application` (`IC Approved` / `Lease Negotiation`), and `Signed contract` (`Open Store` / `Lease Signed`) | Explicit `benchmark_rent_basis` and `rent_basis` columns in [`01`](sql-views/01_v_benchmark_open_stores.sql) & [`04`](sql-views/04_v_benchmark_approved_projects.sql) |
| **Row-Level Security (RLS)** | Shipped **unlocked** on synthetic data so portfolio reviewers can explore all 60 sites across 16 voivodeships immediately | `V_EXPANSION_RLS_MAPPING` + blank-safe `USERPRINCIPALNAME()` DAX role in [`05_rls_dynamic_security_example.sql`](sql-views/05_rls_dynamic_security_example.sql) |

---

## 3. Four-Cohort Benchmark Methodology

Every candidate site is evaluated across **four color-coded peer cohorts** using a unified variance convention (**`Diff = Peer − Candidate Site`**, **`Var % = (Peer − Candidate) / Candidate`**: Green ▲ = peer pricier / candidate favorable; Red ▼ = peer cheaper / negotiation alert):

| Cohort | Color Code | Scope & Logic | Business Purpose | Snowflake View |
| :--- | :--- | :--- | :--- | :--- |
| **Open Stores (Nearby)** | Midnight Navy (`#14245A`) | Active stores within ≤ 10,000 m (`ST_DWITHIN`), `NOT EXISTS` pilot exclusion | Hyper-local operating rent reality | [`01_v_benchmark_open_stores.sql`](sql-views/01_v_benchmark_open_stores.sql) |
| **Similar Stores (Lookalikes)** | Mint Emerald (`#5CC09F`) | Top 25 nationwide stores ranked by non-rent weighted-Euclidean similarity | Cross-city format & area twins | [`03_v_benchmark_similar_stores.sql`](sql-views/03_v_benchmark_similar_stores.sql) |
| **Market Listings (CRE)** | Sky Cyan (`#61C2D9`) | Active PLN commercial rental offers within ≤ 10,000 m (event-deduplicated) | Real-time external asking rents | [`02_v_benchmark_market_listings.sql`](sql-views/02_v_benchmark_market_listings.sql) |
| **Approved Projects (Post-IC)** | Warm Bronze (`#B45309`) | Post-IC pipeline deals (`IC Approved`, `Lease Signed`, `Fit-Out In Progress`) ≤ 10,000 m | Forward-looking freshest negotiated deals | [`04_v_benchmark_approved_projects.sql`](sql-views/04_v_benchmark_approved_projects.sql) |

---

## 4. Semantic Model, DAX & Visualization Engineering (Python → Deneb/Vega + Native DAX SVG)

### Clean Git-Friendly PBIP Architecture (`TMDL` + `PBIR`)
- **26 tables** (star schema with conformed dimensions + 4 `Dim*HistBin` (`1..8`) & 4 `Dim*Map` helper tables), **213 DAX measures** (0 measure errors), **0 PBIR schema errors or warnings**.
- **De-duplicated store-level averaging:** Uses `AVERAGEX(VALUES(Fact[PeerStoreCode]), ...)` and closed 6-month ledger windows (`2026-05` to `2026-10` prior to the `2026-11-01` snapshot) so physical peers are weighted evenly and partial open months never skew actuals.
- **Unified Single-Site Workspace + 2-Tier Metric Toggle:** `Executive One-Pager`, all 4 `Benchmark Deep-Dive` views, and all 4 `Full Data Table` views run on a single drilled-through workspace page via 31 display-only Bookmarks (`suppressData: true`), preserving `LOC-xxxxx` and all 21 workspace slicers (summarized live inside every filter drawer). Separate 2-row parameter tables (`DimRentVariant` + `DimRentVariantDetail`) allow infinite toggling between **`Rent per m²`** and **`Total Monthly Rent`** without drillthrough filter lockups.
- **Rendering Performance Optimization (8 → 4 Deneb Iframes):** Replaced the 4 Executive One-Pager Dumbbell range plots (`Open Stores`, `Similar Stores`, `Market Listings`, `Approved Projects`) with lightweight **native DAX SVG** (`ImageUrl` rendered inside `cardVisual`), cutting concurrent sandboxed Deneb/Vega iframes on Page 2 in half while trimming `Dim*HistBin` to `1..8`, streamlining `Hist Bin Mean`, and moving bin-label formatting into Vega.
- **Editorial Navigation & Author Attribution:** Full-bleed dark editorial sage (`#485754`) header bar with distinct action roles (ghost Back, conditional filter-count pills, solid cohort CTAs, hover `ⓘ Guide`) and a clickable bottom-rail **Damian Kasperski · LinkedIn** attribution button across report pages.

### Engineering Upgrade: Static Python Visuals → Interactive Deneb (Vega v5) with Full-Range Freedman-Diaconis Bins
Early prototypes used **Python visuals (Matplotlib)**, which rendered static PNGs with no hover tooltips, no cross-filtering, and limited Service interactivity.

In the upgraded Deneb/DAX architecture:
1. **Full-Range `[Min, Max]` Freedman-Diaconis Binning in DAX:** Computes adaptive 4–8 equal-width bins (`2 * IQR / N^(1/3)`) across the full peer `[Min, Max]` range—guaranteeing that every peer (including high-rent outliers beyond P95 and singleton cohorts) renders accurately with `SUM(Bin Counts) == Cohort Count`.
2. **Direct Unmutated `dataset` Binding:** Vega `rect` marks bind directly to the raw Power BI `dataset` without Vega `aggregate` transforms, preserving native Power BI `__identity__` selection keys on every bar.
3. **Dual Bar Interactivity:**
   - **Left-click any bar** on `Benchmark - *` views to cross-filter the `Peer Comparison Ranking` table (rows + `Total` footer) and top KPI cards (`Peers in Selection`, `Mean Rent`, `Median Rent`).
   - **Right-click (`PPM`) any bar → `Drill through`** to inspect the exact underlying peer records on `Detail Table - *`—and switch `Rent per m² ↔ Total Monthly Rent` freely while keeping the exact drilled-through peer set locked!

---

## 5. Visual Walkthrough

### 1. Location Selector (Stage-Based Rent Basis & Collapsible Filter Drawers)
Browse all 60 candidate locations sorted `LOC-10001..LOC-10060` with explicit **`Rent Basis`** (`Offer` / `IC application` / `Signed contract`), hover **`ⓘ Metrics Guide`** for methodology definitions, open slide-over **`Location Filters`** or **`Peer Filters`**, and click any row to unlock 4 live cohort previews.

![Location Selector](docs/screenshots/01_location_selector.png)

### 2. Benchmark Deep-Dive — Nearby Open Stores (`LOC-10001`)
Full analytical deep dive combining `Selected Location Profile` (WCAG AA `#1A1A1A` on `#D9822B` candidate rent highlight), full-range **Deneb Freedman-Diaconis histogram**, **Spatial Rent Deviation Azure Map** (Warsaw street tiles), **Monthly Rent vs. Total Area Scatter**, and **Peer Comparison Ranking** sorted ascending by distance with diverging **`Var %` Data Bars**.

![Benchmark Open Stores](docs/screenshots/03_benchmark_open_stores.png)

### 3. Benchmark Deep-Dive — Nationwide Similar Stores
Cross-city lookalike comparison across Poland (`Top 5`, `Top 6-10`, `Top 11-20`, `Top 21-25` similarity bands) sorted ascending by `Similarity Rank`.

![Benchmark Similar Stores](docs/screenshots/04_benchmark_similar_stores.png)

### 4. Row-Level Detail Table & Histogram Bin Drillthrough
Accessible via the 1-click **`Full Data Table ->`** button or by **right-clicking any Deneb histogram bar** to audit exact store leases, 6M actual ledger averages, commercial offers, or post-IC pipeline deals.

![Detail Table Open Stores](docs/screenshots/05_detail_table_open_stores.png)

---

## 6. Zero-Config Local Setup & Automated QA

### Open & Refresh in Power BI Desktop (No Path Editing Required)
1. Clone the repository and open `Retail Rent Benchmark.pbip` in **Power BI Desktop**:
   ```bash
   git clone https://github.com/dammkas-pbi/dammkas-repo.git
   cd dammkas-repo/retail-rent-benchmark
   ```
2. Double-click **`Retail Rent Benchmark.pbip`** and click **`Home -> Refresh`** if desired:
   - `DataFolderPath` defaults to `""`, which automatically decompresses the embedded GZip+Base64 CSV snapshot inside [`expressions.tmdl`](Retail%20Rent%20Benchmark.SemanticModel/definition/expressions.tmdl) with zero local path configuration.
   - To test modified external CSVs, set `DataFolderPath` to your local `data/` directory path in *Transform Data → Edit Parameters*.

### Run the Automated Validation & DAX Regression Suite
```bash
node scripts/validate-demo.mjs
```
Verifies in ~5 seconds:
- **Deterministic CSV & GZip Snapshot Parity:** Re-runs `generate-data.mjs` in an isolated temp directory and verifies byte-for-byte equality with `data/*.csv` and `expressions.tmdl`.
- **900 Exact Spatial Radius Checks:** Confirms `Math.ceil(Haversine)` distances across all 60 sites × 3 spatial cohorts × 5 radius thresholds (`0`, `500`, `1,000`, `5,000`, `10,000 m`).
- **6,480 Histogram Scenarios:** Verifies full-range `[Min, Max]` bin coverage (including 2,876 right-skewed distributions beyond P95 and 916 singletons).
- **1,138 PBIR–TMDL Field & Bookmark Bindings + WCAG AA Contrast.**
- **68 Live DAX Regression Assertions:** Stored in [`tests/benchmark-regression.dax`](tests/benchmark-regression.dax) with verified live Power BI Desktop execution output in [`tests/dax-results.csv`](tests/dax-results.csv) (`68/68 Pass = True`).

---

## Repository Structure

```text
retail-rent-benchmark/
├── README.md
├── .gitignore
├── Retail Rent Benchmark.pbip
├── Retail Rent Benchmark.Report/           # PBIR report definition (7 pages / 9 workspace views, 31 bookmarks, Deneb Vega v5)
├── Retail Rent Benchmark.SemanticModel/    # TMDL semantic model (26 tables, 213 DAX measures, embedded GZip M snapshot)
├── data/                                   # Deterministic synthetic CSV snapshot (as of 2026-11-01)
├── scripts/                                # Reproducible generators (generate-data, pack-snapshot, build-semantic-model, build-report, validate-demo)
├── sql-views/                              # 4 Snowflake Geospatial SQL views (10 km) + Enterprise Dynamic RLS reference
├── tests/                                  # 68-assertion DAX regression query & verified live results
└── docs/
    ├── MetroFresh_Retail_Rent_Benchmark_Case_Study.pptx
    └── screenshots/                        # 16:9 high-DPI report screenshots
```
