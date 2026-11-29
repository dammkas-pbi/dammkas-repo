-- =============================================================================
-- View:    METROFRESH_DW.EXPANSION.V_BENCHMARK_MARKET_LISTINGS
-- Target:  FactMarketListings (Power BI Semantic Model — Commercial Asking Rents)
-- Engine:  Snowflake SQL (Native GEOGRAPHY + Defensive Deduplication CTE)
-- Author:  Portfolio Case Study — MetroFresh Express Retail Rent Benchmark
-- =============================================================================
-- Business Purpose:
--   Matches each candidate retail location against active commercial real
--   estate rental listings scraped from external portals within a 10 km radius.
--   Provides external asking-rent market validation alongside internal store
--   and pipeline benchmarks.
--
-- Key Engineering Highlights:
--   1. Defensive `listing_geo_dedup` CTE guarantees 1 row per LISTING_ID before
--      LEFT JOINing territorial enrichment, preventing silent row multiplication
--      that would distort mean/median asking rents in Power BI.
--   2. Uses ST_DWITHIN(..., 10000) + ST_DISTANCE on WGS84 coordinates.
--   3. Filters out archived/hidden listings (`is_visible <> 0`) at source.
-- =============================================================================

CREATE OR REPLACE VIEW METROFRESH_DW.EXPANSION.V_BENCHMARK_MARKET_LISTINGS (
    LOCATION_ID,
    LISTING_ID,
    DATA_SOURCE,
    CITY,
    TERYT_SUBMUNI_CODE,
    LATITUDE,
    LONGITUDE,
    DISTANCE_METERS,
    TOTAL_AREA_SQM,
    ASKING_RENT_PER_SQM,
    ASKING_RENT_TOTAL,
    CURRENCY_CODE,
    LISTING_URL,
    CITY_LISTING_LABEL
) AS
WITH listing_geo_dedup AS (
    -- Guarantee 1 row per LISTING_ID so downstream LEFT JOIN never fans out records
    SELECT
        listing_id,
        MAX(teryt_submuni_code) AS teryt_submuni_code
    FROM METROFRESH_DW.EXTERNAL_CRE.COMMERCIAL_LISTINGS_HISTORY
    GROUP BY listing_id
),
matched_listings AS (
    SELECT
        cand.location_id,
        lst.listing_id,
        lst.data_source,
        lst.city,
        geo.teryt_submuni_code,
        lst.latitude,
        lst.longitude,
        ROUND(
            ST_DISTANCE(
                ST_MAKEPOINT(cand.longitude, cand.latitude),
                ST_MAKEPOINT(lst.longitude, lst.latitude)
            ),
            0
        )::NUMBER(10, 0)                                    AS distance_meters,
        lst.total_area_sqm,
        lst.asking_rent_per_sqm,
        lst.asking_rent_total,
        lst.currency_code,
        lst.listing_url,
        lst.city || ' - ' || lst.listing_id                 AS city_listing_label
    FROM METROFRESH_DW.EXPANSION.V_MASTER_LOCATIONS AS cand
    INNER JOIN METROFRESH_DW.EXTERNAL_CRE.COMMERCIAL_LISTINGS_ACTIVE AS lst
        ON ST_DWITHIN(
            ST_MAKEPOINT(cand.longitude, cand.latitude),
            ST_MAKEPOINT(lst.longitude, lst.latitude),
            10000 -- 10 km spatial search window
        )
    LEFT JOIN listing_geo_dedup AS geo
        ON geo.listing_id = lst.listing_id
    WHERE lst.is_visible <> 0
      AND lst.asking_rent_per_sqm > 0
      AND lst.total_area_sqm > 0
)
SELECT
    location_id,
    listing_id,
    data_source,
    city,
    teryt_submuni_code,
    latitude,
    longitude,
    distance_meters,
    total_area_sqm,
    asking_rent_per_sqm,
    asking_rent_total,
    currency_code,
    listing_url,
    city_listing_label
FROM matched_listings;
