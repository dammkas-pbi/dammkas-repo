# Retail Rent Benchmark Platform — End-to-End Snowflake & Power BI Case Study

![Snowflake Geospatial SQL](https://img.shields.io/badge/Snowflake-Geospatial%20SQL-29B5E8?style=flat-square&logo=snowflake&logoColor=white)
![Power BI PBIP](https://img.shields.io/badge/Power%20BI-PBIP%20%7C%20TMDL%20%7C%20PBIR-F2C811?style=flat-square&logo=powerbi&logoColor=black)
![Deneb Vega v5](https://img.shields.io/badge/Deneb-Vega%20v5%20Interactive-14245A?style=flat-square)
![Dynamic RLS](https://img.shields.io/badge/Governance-Dynamic%20RLS%20(UPN)-485754?style=flat-square)

An end-to-end **Retail Real Estate & Expansion Rent Benchmarking Platform** architected from real enterprise Investment Committee (IC) requirements and rebuilt 100% on synthetic **MetroFresh Express** data (60 candidate retail sites, 5,298 multi-cohort peer records) for public technical portfolio review.

> **Executive Presentation Deck:** Download or preview the 10-slide recruitment/stakeholder case study at [`docs/MetroFresh_Retail_Rent_Benchmark_Case_Study.pptx`](docs/MetroFresh_Retail_Rent_Benchmark_Case_Study.pptx).

![Executive Rent Benchmark One-Pager](docs/screenshots/02_executive_one_pager.png)

---

## 1. Business Context & Problem Statement

When a retail chain evaluates new store leases before an **Investment Committee (IC)**, expansion and leasing teams must answer one critical question fast:

> *"Is the proposed monthly rent for this candidate site competitive against our operating stores, nationwide lookalikes, active commercial listings, and recently signed pipeline deals?"*

**Before this platform:**
- Leasing negotiators manually pulled disconnected Excel extracts, GIS radius checks, scraped commercial portals, and pipeline sheets.
- Comparing small high-street units against larger retail parks required ad-hoc recalculations between **Rent per m²** and **Total Monthly Rent**, as well as **Indexed Contract Rent** vs. **Last 6M Actual Ledger Rent**.
- Preparing defensible benchmark packs for a single candidate location took hours of manual analyst effort.

**Solution delivered:**
- A **self-service, 4-cohort 360° benchmark platform** combining **Snowflake Geospatial SQL**, a **26-table Power BI Star Schema (PBIP / TMDL)**, **181 DAX measures**, **interactive Deneb (Vega v5) statistical charts with native bar-level Drillthrough**, and **Power BI Service App delivery with Dynamic `USERPRINCIPALNAME()` RLS**.

---

## 2. End-to-End Architecture

```mermaid
flowchart LR
    A["Source Systems<br/>(ERP Leases, 6M Ledger,<br/>WGS84 GIS, ML Scores,<br/>Scraped CRE Listings)"] --> B["Snowflake DW<br/>4 Geospatial SQL Views<br/>(ST_MAKEPOINT, ST_DWITHIN 10km,<br/>ST_DISTANCE, Dedup CTE)"]
    B --> C["Power BI Semantic Model<br/>(PBIP / TMDL Star Schema:<br/>26 Tables, 181 Measures,<br/>DAX Freedman-Diaconis)"]
    C --> D["Power BI Report Layer<br/>(PBIR JSON, 7 Pages / 9 Views,<br/>Deneb Vega v5 + Bar Drillthrough,<br/>39 Display-Only Bookmarks)"]
    D --> E["Power BI Service App<br/>(Scheduled Refresh,<br/>Audience Segmentation,<br/>Dynamic RLS via UPN)"]
```

---

## 3. Four-Cohort Benchmark Methodology

Every candidate site is triangulated across **four color-coded peer cohorts** with unified variance sign convention (**`Diff = Peer − Selected Site`**: Green ▲ = peer pricier / candidate favorable; Red ▼ = peer cheaper / negotiation alert):

| Cohort | Color Code | Scope & Logic | Business Purpose | Snowflake View |
| :--- | :--- | :--- | :--- | :--- |
| **Open Stores (Nearby)** | Midnight Navy (`#14245A`) | Operating stores within ≤ 10 km (`ST_DWITHIN`), excluding pilot/test sites | Hyper-local neighborhood rent reality | [`01_v_benchmark_open_stores.sql`](sql-views/01_v_benchmark_open_stores.sql) |
| **Similar Stores (Lookalikes)** | Mint Emerald (`#5CC09F`) | Top 25 nationwide stores ranked by `weighted_euclidean` ML similarity | Cross-city format & catchment twins | [`03_v_benchmark_similar_stores.sql`](sql-views/03_v_benchmark_similar_stores.sql) |
| **Market Listings (CRE)** | Sky Cyan (`#61C2D9`) | Active scraped commercial rental listings within ≤ 10 km (deduplicated) | Real-time external landlord asking rents | [`02_v_benchmark_market_listings.sql`](sql-views/02_v_benchmark_market_listings.sql) |
| **Approved Projects (Post-IC)** | Warm Bronze (`#B45309`) | IC-approved & signed pipeline deals within ≤ 10 km (pre-opening) | Forward-looking freshest negotiated leases | [`04_v_benchmark_approved_projects.sql`](sql-views/04_v_benchmark_approved_projects.sql) |

---

## 4. Snowflake Geospatial SQL Highlights

All spatial joins are pushed down to **Snowflake's native `GEOGRAPHY` engine** so Power BI never evaluates cartesian cross-joins in Import memory:

- **10 km Radius Pruning & Exact Meter Distance (`01` & `04`):** Uses `ST_DWITHIN(ST_MAKEPOINT(cand.longitude, cand.latitude), ST_MAKEPOINT(peer.longitude, peer.latitude), 10000)` paired with `ROUND(ST_DISTANCE(...), 0)` to feed Power BI's interactive `Radius Buffer (m)` slider (`500 m – 10,000 m`).
- **Defensive Fan-Out Prevention (`02`):** A `listing_geo_dedup` CTE (`GROUP BY listing_id`) guarantees strict 1:1 grain before `LEFT JOIN`ing territorial enrichment, preventing silent row multiplication in average asking rents.
- **ML Similarity Filtering (`03`):** Filters upstream similarity outputs strictly to `similarity_method = 'weighted_euclidean'` and double-joins master locations to calculate exact inter-city distances.
- **Contract-to-IC Rent Coalescing (`04`):** Uses `CASE WHEN contract_rent IS NULL THEN application_rent ELSE contract_rent END` so newly IC-approved leases pending final signature never drop out with `NULL` values.

---

## 5. Semantic Model, DAX & Visualization Evolution (Python → Deneb/Vega)

### Clean Git-Friendly PBIP Architecture (`TMDL` + `PBIR`)
- **26 active tables** (0 unused tables), **181 DAX measures** (0 dead/orphan measures), **0 PBIR validation errors**.
- **De-duplicated store-level averaging:** Uses `AVERAGEX(VALUES(Fact[PeerStoreCode]), ...)` so physical stores appearing near multiple candidate sites are never double-weighted.
- **Unified Drillthrough Workspace + 2-tier Rent Metric isolation:** `Executive One-Pager`, all 4 `Benchmark Deep-Dive` views, and all 4 `Full Data Table` views run as display-only Bookmarks (`suppressData: true`) on a single drilled-through workspace page so 1-click navigation preserves the exact selected candidate site (`LOC-xxxxx`) and peer cohort with zero filter loss. Separate 2-row parameter tables (`DimRentVariant` + `DimRentVariantDetail`) unified via `[Active Rent Variant]` guarantee infinite toggling between **`Rent per m²`** and **`Total Monthly Rent`**.

### Engineering Upgrade: Static Python Visuals → Interactive Deneb (Vega v5) with Native Drillthrough
In the initial prototype, rent distribution histograms were built using **Python visuals (Matplotlib)**—which rendered static PNGs with no tooltips, no cross-filtering, and limited Power BI Service interactivity.

In the upgraded architecture:
1. Dynamic **Freedman-Diaconis** bin widths (`IQR = P75 − P25`, P95 outlier trimming, 4–8 adaptive bins) were moved into **DAX** over 4 lightweight 10-row `Dim*HistBin` tables.
2. In **Deneb (Vega v5)**, bar `rect` marks bind **directly to the unmutated `dataset`** (zero Vega `aggregate` transforms on `dataset`), preserving Power BI's native `__identity__` per bar.
3. Result: **live hover tooltips, instant recalculation on `Rent per m² ↔ Total Monthly Rent` switches, and native Right-Click (`PPM`) → Drill through on any histogram bar directly to the exact peer rows inside `Detail Table - *`!**

---

## 6. Visual Walkthrough

### 1. Location Selector (Guided Entry & Collapsible Filter Drawers)
Browse all 60 candidate locations, hover **`ⓘ Metrics Guide`** in the header for methodology definitions, open slide-over **`Location Filters`** or **`Peer Filters`**, and click any row to unlock live 4-cohort previews and drill into the Executive One-Pager.

![Location Selector](docs/screenshots/01_location_selector.png)

### 2. Benchmark Deep-Dive — Nearby Open Stores (`LOC-10001`)
Full analytical deep dive featuring `Selected Location Profile` (with highlighted Contract Rent rows), full-width **Deneb Freedman-Diaconis histogram** (dashed Mean + solid amber Selected Site line + right-click bar Drillthrough), **Spatial Rent Deviation Map**, **Monthly Rent vs. Total Area Scatter** (ratio line + diamond peers vs. black-bordered amber circle), and **Peer Comparison Ranking** with pastel diverging **`Var %` Data Bars**.

![Benchmark Open Stores](docs/screenshots/03_benchmark_open_stores.png)

### 3. Benchmark Deep-Dive — Nationwide Similar Stores (ML Lookalikes)
Cross-city lookalike comparison across Poland (`Top 5`, `Top 6-15`, `Top 16-25` similarity bands) with synchronized cohort colors and interactive cross-filtering.

![Benchmark Similar Stores](docs/screenshots/04_benchmark_similar_stores.png)

### 4. Row-Level Detail Table (Full Records or Drilled-Through Histogram Bin)
Accessible via the 1-click **`Full Data Table ->`** button or by **right-clicking any bar on a Deneb histogram** to inspect the exact underlying leases/listings for that rent bracket.

![Detail Table Open Stores](docs/screenshots/05_detail_table_open_stores.png)

---

## 7. Production Deployment, Power BI Service App & Dynamic RLS

In enterprise production, this report is published to a dedicated **Expansion Analytics Workspace** and consumed through a **Power BI Service App** with Audience-based navigation and **Dynamic Row-Level Security (RLS)** via `USERPRINCIPALNAME()`:

- Regional Expansion Managers see only candidate sites within their assigned voivodeships.
- Investment Committee & Leadership members bypass territory restrictions via an `IS_GLOBAL_ACCESS = TRUE` flag.
- Reference Snowflake security view and companion DAX RLS expression are documented in [`sql-views/05_rls_dynamic_security_example.sql`](sql-views/05_rls_dynamic_security_example.sql).

*(Public portfolio `.pbip` ships with RLS disabled on synthetic CSV data so reviewers can inspect all 60 locations immediately.)*

---

## 8. How to Run Locally (100% Offline, No Database Needed)

1. **Clone the repository:**
   ```bash
   git clone https://github.com/dammkas-pbi/dammkas-repo.git
   cd dammkas-repo/retail-rent-benchmark
   ```
2. **Open the PBIP project:** Double-click `Retail Rent Benchmark.pbip` in **Power BI Desktop** (March 2024 or newer with PBIP/PBIR support enabled).
3. **Click `Refresh` once** if prompted on first open—all CSV datasets load automatically from the local `data/` folder using relative paths.

---

## Repository Structure

```text
├── README.md
├── .gitignore
├── Retail Rent Benchmark.pbip
├── Retail Rent Benchmark.Report/           # PBIR report definition (7 pages / 9 workspace views, Deneb Vega v5, theme)
├── Retail Rent Benchmark.SemanticModel/    # TMDL semantic model (26 tables, 181 DAX measures)
├── data/                                   # Synthetic MetroFresh Express CSV datasets
├── sql-views/                              # 4 Snowflake Geospatial SQL views + Dynamic RLS reference
└── docs/
    ├── MetroFresh_Retail_Rent_Benchmark_Case_Study.pptx
    └── screenshots/                        # Cropped 16:9 4K report screenshots
```
