-- =============================================================================
-- View:    METROFRESH_DW.EXPANSION.V_BENCHMARK_OPEN_STORES
-- Target:  FactOpenStores (Power BI Semantic Model — Nearby Operating Portfolio)
-- Engine:  Snowflake SQL (Native GEOGRAPHY Geospatial Functions)
-- Author:  Portfolio Case Study — MetroFresh Express Retail Rent Benchmark
-- =============================================================================
-- Business Purpose:
--   Pairs every candidate retail location with all currently operating
--   MetroFresh Express stores located within a 10 km radius. Pre-computing
--   exact great-circle distances in Snowflake via ST_DWITHIN / ST_DISTANCE
--   enables sub-second dynamic radius filtering (500 m – 10,000 m) inside
--   Power BI without shipping cross-joined cartesian pairs to Import memory.
--
-- Key Engineering Highlights:
--   1. Geospatial pruning via ST_DWITHIN(..., 10000) pushes spatial filtering
--      down to Snowflake's geospatial engine before materialization.
--   2. Excludes self-matches (distance_meters > 0) and pilot/flagship test
--      stores that would skew commercial rent benchmarks.
--   3. Matches 1:1 with the Power BI FactOpenStores grain (LocationID x PeerStoreCode).
-- =============================================================================

CREATE OR REPLACE VIEW METROFRESH_DW.EXPANSION.V_BENCHMARK_OPEN_STORES (
    LOCATION_ID,
    CANDIDATE_STORE_CODE,
    PEER_STORE_CODE,
    CITY,
    STREET_ADDRESS,
    TERYT_CODE,
    LATITUDE,
    LONGITUDE,
    DISTANCE_METERS,
    OPENING_DATE,
    STORE_AGE_MONTHS,
    STORE_AGE_YEARS,
    LOCATION_TYPE,
    PREMISES_TYPE,
    LOCATION_FUNCTION_CODE,
    TOTAL_AREA_SQM,
    SALES_AREA_SQM,
    CONTRACT_RENT_PER_SQM,
    CONTRACT_RENT_TOTAL,
    L6M_AVG_RENT_TOTAL,
    CITY_STORE_LABEL
) AS
WITH candidate_sites AS (
    SELECT
        location_id,
        store_code            AS candidate_store_code,
        latitude,
        longitude
    FROM METROFRESH_DW.EXPANSION.V_MASTER_LOCATIONS
    WHERE latitude IS NOT NULL
      AND longitude IS NOT NULL
),
operating_peers AS (
    SELECT
        md.store_code         AS peer_store_code,
        md.city,
        md.street_address,
        md.status_code,
        md.opening_date,
        md.latitude,
        md.longitude,
        loc.teryt_code,
        loc.location_type,
        loc.premises_type,
        loc.location_function_code,
        loc.total_area_sqm,
        loc.sales_area_sqm,
        loc.contract_rent_per_sqm,
        loc.contract_rent_total,
        loc.l6m_avg_rent_total
    FROM METROFRESH_DW.CORE.V_MD_OPERATING_STORES AS md
    LEFT JOIN METROFRESH_DW.EXPANSION.V_MASTER_LOCATIONS AS loc
        ON md.store_code = loc.store_code
    WHERE md.status_code IN ('OPEN_ACTIVE', 'OPERATING', 'REMODELING')
      AND md.latitude IS NOT NULL
      AND md.longitude IS NOT NULL
      AND md.store_code <> ALL (
          SELECT store_code
          FROM METROFRESH_DW.EXPANSION.REF_PILOT_TEST_STORES
      )
),
spatial_pairs AS (
    SELECT
        cand.location_id,
        cand.candidate_store_code,
        peer.peer_store_code,
        peer.city,
        peer.street_address,
        peer.teryt_code,
        peer.latitude,
        peer.longitude,
        ROUND(
            ST_DISTANCE(
                ST_MAKEPOINT(cand.longitude, cand.latitude),
                ST_MAKEPOINT(peer.longitude, peer.latitude)
            ),
            0
        )::NUMBER(10, 0)                                                  AS distance_meters,
        peer.opening_date,
        DATEDIFF('month', peer.opening_date, CURRENT_DATE())              AS store_age_months,
        ROUND(DATEDIFF('month', peer.opening_date, CURRENT_DATE()) / 12.0, 2) AS store_age_years,
        peer.location_type,
        peer.premises_type,
        peer.location_function_code,
        peer.total_area_sqm,
        peer.sales_area_sqm,
        peer.contract_rent_per_sqm,
        peer.contract_rent_total,
        peer.l6m_avg_rent_total,
        peer.city || ' - ' || peer.peer_store_code                        AS city_store_label
    FROM candidate_sites AS cand
    INNER JOIN operating_peers AS peer
        ON ST_DWITHIN(
            ST_MAKEPOINT(cand.longitude, cand.latitude),
            ST_MAKEPOINT(peer.longitude, peer.latitude),
            10000 -- 10 km maximum benchmark radius (refined interactively in Power BI)
        )
    WHERE cand.candidate_store_code <> peer.peer_store_code
)
SELECT
    location_id,
    candidate_store_code,
    peer_store_code,
    city,
    street_address,
    teryt_code,
    latitude,
    longitude,
    distance_meters,
    opening_date,
    store_age_months,
    store_age_years,
    location_type,
    premises_type,
    location_function_code,
    total_area_sqm,
    sales_area_sqm,
    contract_rent_per_sqm,
    contract_rent_total,
    l6m_avg_rent_total,
    city_store_label
FROM spatial_pairs
WHERE distance_meters > 0
ORDER BY location_id, distance_meters;
