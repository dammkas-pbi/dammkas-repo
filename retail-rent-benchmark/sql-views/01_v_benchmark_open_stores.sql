-- =============================================================================
-- View:    METROFRESH_DW.EXPANSION.V_BENCHMARK_OPEN_STORES (+ Shared Snapshot Views)
-- Target:  FactOpenStores (Power BI Semantic Model — Nearby Operating Portfolio)
-- Engine:  Snowflake SQL (Native GEOGRAPHY Geospatial Functions)
-- Author:  Portfolio Case Study — MetroFresh Express Retail Rent Benchmark
-- =============================================================================
-- Architecture & Portfolio Note:
--   1. Reference Snowflake implementation for the synthetic 2026-11-01 snapshot.
--      Execute this script before 02–04 in a Snowflake warehouse containing the
--      referenced core tables. The public PBIP project imports its bundled CSV
--      snapshot directly (with embedded GZip fallback in `expressions.tmdl`).
--   2. Pre-computes exact WGS84 great-circle distances within a 10,000 m (10 km)
--      maximum radius via ST_DWITHIN + CEIL(ST_DISTANCE(...)) so a whole-meter
--      slider `<= R` in Power BI includes every pair with raw distance `<= R`.
--   3. Stage-aware candidate rent basis (`Offer` / `IC application` / `Signed contract`),
--      NULL-safe `NOT EXISTS` pilot exclusion, and exact calendar-month store age.
-- =============================================================================

CREATE OR REPLACE VIEW METROFRESH_DW.EXPANSION.V_RENT_BENCHMARK_DATE AS
SELECT DATE '2026-11-01' AS snapshot_date;

CREATE OR REPLACE VIEW METROFRESH_DW.EXPANSION.V_RENT_BENCHMARK_CANDIDATES AS
SELECT
    c.snapshot_date,
    c.location_id,
    c.store_code,
    c.total_area_sqm,
    c.sales_area_sqm,
    c.location_type,
    c.premises_type,
    c.location_function_code,
    c.longitude,
    c.latitude,
    ST_MAKEPOINT(c.longitude, c.latitude) AS geo,
    CASE
        WHEN c.store_status = 'Under Evaluation' THEN 'Offer'
        WHEN c.store_status IN ('IC Approved', 'Lease Negotiation') THEN 'IC application'
        WHEN c.store_status = 'Open Store' THEN 'Signed contract'
    END AS benchmark_rent_basis,
    CASE
        WHEN c.store_status = 'Under Evaluation' THEN c.offer_rent_per_sqm
        WHEN c.store_status IN ('IC Approved', 'Lease Negotiation') THEN c.application_rent_per_sqm
        WHEN c.store_status = 'Open Store' THEN c.contract_rent_per_sqm
    END AS benchmark_rent_per_sqm,
    CASE
        WHEN c.store_status = 'Under Evaluation' THEN c.offer_rent_total
        WHEN c.store_status IN ('IC Approved', 'Lease Negotiation') THEN c.application_rent_total
        WHEN c.store_status = 'Open Store' THEN c.contract_rent_total
    END AS benchmark_rent_total
FROM METROFRESH_DW.CORE.CANDIDATE_SNAPSHOT AS c
INNER JOIN METROFRESH_DW.EXPANSION.V_RENT_BENCHMARK_DATE AS d
    ON d.snapshot_date = c.snapshot_date
WHERE c.location_id IS NOT NULL
  AND c.longitude BETWEEN -180 AND 180
  AND c.latitude BETWEEN -90 AND 90;

CREATE OR REPLACE VIEW METROFRESH_DW.EXPANSION.V_RENT_BENCHMARK_STORES AS
SELECT
    s.snapshot_date,
    s.store_id,
    s.source_location_id,
    s.store_code,
    s.city,
    s.street_address,
    s.teryt_code,
    s.longitude,
    s.latitude,
    ST_MAKEPOINT(s.longitude, s.latitude) AS geo,
    s.opening_date,
    DATEDIFF('month', s.opening_date, d.snapshot_date)
        - CASE WHEN DAY(s.opening_date) > DAY(d.snapshot_date) THEN 1 ELSE 0 END AS store_age_months,
    s.location_type,
    s.premises_type,
    s.location_function_code,
    s.total_area_sqm,
    s.sales_area_sqm,
    s.contract_rent_per_sqm,
    s.contract_rent_total
FROM METROFRESH_DW.CORE.OPERATING_STORE_SNAPSHOT AS s
INNER JOIN METROFRESH_DW.EXPANSION.V_RENT_BENCHMARK_DATE AS d
    ON d.snapshot_date = s.snapshot_date
WHERE s.store_code IS NOT NULL
  AND s.status_code IN ('OPEN_ACTIVE', 'OPERATING', 'REMODELING')
  AND s.opening_date <= d.snapshot_date
  AND s.longitude BETWEEN -180 AND 180
  AND s.latitude BETWEEN -90 AND 90
  AND NOT EXISTS (
      SELECT 1
      FROM METROFRESH_DW.EXPANSION.REF_PILOT_TEST_STORES AS x
      WHERE x.store_code = s.store_code
  );

CREATE OR REPLACE VIEW METROFRESH_DW.EXPANSION.V_BENCHMARK_OPEN_STORES AS
SELECT
    c.location_id,
    c.store_code                        AS candidate_store_code,
    p.store_code                        AS peer_store_code,
    p.city,
    p.street_address,
    p.teryt_code,
    p.latitude,
    p.longitude,
    CEIL(ST_DISTANCE(c.geo, p.geo))     AS distance_meters,
    p.opening_date,
    p.store_age_months,
    ROUND(p.store_age_months / 12.0, 2) AS store_age_years,
    p.location_type,
    p.premises_type,
    p.location_function_code,
    p.total_area_sqm,
    p.sales_area_sqm,
    p.contract_rent_per_sqm,
    p.contract_rent_total,
    p.city || ' - ' || p.store_code     AS city_store_label
FROM METROFRESH_DW.EXPANSION.V_RENT_BENCHMARK_CANDIDATES AS c
INNER JOIN METROFRESH_DW.EXPANSION.V_RENT_BENCHMARK_STORES AS p
    ON p.snapshot_date = c.snapshot_date
   AND p.source_location_id IS DISTINCT FROM c.location_id
   AND p.store_code IS DISTINCT FROM c.store_code
   AND ST_DWITHIN(c.geo, p.geo, 10000); -- 10 km spatial benchmark horizon (0..10,000 m slider in Power BI)
