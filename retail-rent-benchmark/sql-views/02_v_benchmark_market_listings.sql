-- =============================================================================
-- View:    METROFRESH_DW.EXPANSION.V_BENCHMARK_MARKET_LISTINGS
-- Target:  FactMarketListings (Power BI Semantic Model — Commercial Asking Rents)
-- Engine:  Snowflake SQL (Native GEOGRAPHY + Deterministic Event Deduplication)
-- Author:  Portfolio Case Study — MetroFresh Express Retail Rent Benchmark
-- =============================================================================
-- Key Engineering Highlights:
--   1. Deterministic ROW_NUMBER() deduplication across versioned listing events
--      and territorial enrichment streams as of the 2026-11-01 snapshot date,
--      preventing silent row fan-out before spatial pairing.
--   2. Restricts strictly to visible PLN-denominated commercial offers within
--      10,000 m (10 km) via ST_DWITHIN + CEIL(ST_DISTANCE(...)).
--   3. Suppresses external portal URLs (`listing_url = NULL`) in the public demo.
-- =============================================================================

CREATE OR REPLACE VIEW METROFRESH_DW.EXPANSION.V_BENCHMARK_MARKET_LISTINGS AS
WITH listing_versions AS (
    SELECT
        e.*,
        ROW_NUMBER() OVER (
            PARTITION BY e.listing_id
            ORDER BY e.observed_at DESC, e.event_id DESC
        ) AS version_rank
    FROM METROFRESH_DW.EXTERNAL_CRE.COMMERCIAL_LISTING_EVENTS AS e
    INNER JOIN METROFRESH_DW.EXPANSION.V_RENT_BENCHMARK_DATE AS d
        ON e.observed_at <= CAST(d.snapshot_date AS TIMESTAMP_NTZ)
    WHERE e.listing_id IS NOT NULL
),
geography_versions AS (
    SELECT
        g.listing_id,
        g.teryt_submuni_code,
        ROW_NUMBER() OVER (
            PARTITION BY g.listing_id
            ORDER BY g.observed_at DESC, g.event_id DESC
        ) AS version_rank
    FROM METROFRESH_DW.EXTERNAL_CRE.COMMERCIAL_LISTING_GEOGRAPHY_EVENTS AS g
    INNER JOIN METROFRESH_DW.EXPANSION.V_RENT_BENCHMARK_DATE AS d
        ON g.observed_at <= CAST(d.snapshot_date AS TIMESTAMP_NTZ)
    WHERE g.listing_id IS NOT NULL
),
active_pln_listings AS (
    SELECT
        l.listing_id,
        l.data_source,
        l.city,
        l.commercial_premises_type,
        l.longitude,
        l.latitude,
        ST_MAKEPOINT(l.longitude, l.latitude) AS geo,
        l.total_area_sqm,
        l.asking_rent_per_sqm,
        l.asking_rent_total,
        g.teryt_submuni_code
    FROM listing_versions AS l
    LEFT JOIN geography_versions AS g
        ON l.listing_id = g.listing_id
       AND g.version_rank = 1
    WHERE l.version_rank = 1
      AND l.is_visible = TRUE
      AND UPPER(TRIM(l.currency_code)) = 'PLN'
      AND l.total_area_sqm > 0
      AND l.asking_rent_per_sqm > 0
      AND l.asking_rent_total > 0
      AND l.longitude BETWEEN -180 AND 180
      AND l.latitude BETWEEN -90 AND 90
)
SELECT
    c.location_id,
    l.listing_id,
    l.data_source,
    l.city,
    l.commercial_premises_type,
    l.latitude,
    l.longitude,
    CEIL(ST_DISTANCE(c.geo, l.geo))     AS distance_meters,
    l.total_area_sqm,
    l.asking_rent_per_sqm,
    l.asking_rent_total,
    CAST(NULL AS VARCHAR)               AS listing_url,
    l.city || ' - ' || l.listing_id     AS city_listing_label,
    l.teryt_submuni_code,
    'PLN'                               AS currency_code
FROM METROFRESH_DW.EXPANSION.V_RENT_BENCHMARK_CANDIDATES AS c
INNER JOIN active_pln_listings AS l
    ON ST_DWITHIN(c.geo, l.geo, 10000); -- 10 km spatial search window
