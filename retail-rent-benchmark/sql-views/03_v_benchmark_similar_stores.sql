-- =============================================================================
-- View:    METROFRESH_DW.EXPANSION.V_BENCHMARK_SIMILAR_STORES
-- Target:  FactSimilarStores (Power BI Semantic Model — Nationwide Lookalikes)
-- Engine:  Snowflake SQL (ML Similarity Scores + Geospatial Distance Enrichment)
-- Author:  Portfolio Case Study — MetroFresh Express Retail Rent Benchmark
-- =============================================================================
-- Business Purpose:
--   Surfaces the top nationwide lookalike operating stores for every candidate
--   location, scored upstream via a weighted-Euclidean feature similarity model
--   (footfall, urban density, catchment demographics, area, and format).
--   Unlike Open Stores (radius-bound), Similar Stores enables cross-city
--   benchmarking while still providing exact inter-store distance in meters.
--
-- Key Engineering Highlights:
--   1. Filters ML scoring table strictly to `similarity_method = 'weighted_euclidean'`
--      so multiple model experiments in the warehouse never duplicate rows.
--   2. Double-joins V_MASTER_LOCATIONS (candidate site + lookalike store) to
--      compute exact ST_DISTANCE between both coordinates on the fly.
--   3. Classifies SimilarityRank into clean UX bands ('Top 5', 'Top 6-15', 'Top 16-25').
-- =============================================================================

CREATE OR REPLACE VIEW METROFRESH_DW.EXPANSION.V_BENCHMARK_SIMILAR_STORES (
    LOCATION_ID,
    SIMILAR_STORE_ID,
    SIMILAR_STORE_CODE,
    SIMILARITY_RANK,
    SIMILARITY_INDEX,
    SIMILARITY_BAND,
    NEAREST_COMPETITOR_DIST_M,
    CITY,
    STREET_ADDRESS,
    TERYT_CODE,
    LATITUDE,
    LONGITUDE,
    CANDIDATE_LATITUDE,
    CANDIDATE_LONGITUDE,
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
    PHOTO_URL,
    MAP_URL,
    CITY_STORE_LABEL
) AS
SELECT
    sim.candidate_location_id                                             AS location_id,
    sim.peer_location_id                                                  AS similar_store_id,
    peer.store_code                                                       AS similar_store_code,
    sim.similarity_rank,
    ROUND(sim.similarity_index, 4)                                        AS similarity_index,
    CASE
        WHEN sim.similarity_rank <= 5  THEN 'Top 5'
        WHEN sim.similarity_rank <= 15 THEN 'Top 6-15'
        ELSE 'Top 16-25'
    END                                                                   AS similarity_band,
    sim.nearest_competitor_dist_m,
    peer.city,
    peer.street_address,
    peer.teryt_code,
    peer.latitude,
    peer.longitude,
    cand.latitude                                                         AS candidate_latitude,
    cand.longitude                                                        AS candidate_longitude,
    ROUND(
        ST_DISTANCE(
            ST_MAKEPOINT(peer.longitude, peer.latitude),
            ST_MAKEPOINT(cand.longitude, cand.latitude)
        ),
        0
    )::NUMBER(10, 0)                                                      AS distance_meters,
    peer.opening_date,
    DATEDIFF('month', peer.opening_date, CURRENT_DATE())                  AS store_age_months,
    ROUND(DATEDIFF('month', peer.opening_date, CURRENT_DATE()) / 12.0, 2) AS store_age_years,
    peer.location_type,
    peer.premises_type,
    peer.location_function_code,
    peer.total_area_sqm,
    peer.sales_area_sqm,
    peer.contract_rent_per_sqm,
    peer.contract_rent_total,
    peer.l6m_avg_rent_total,
    peer.photo_url,
    peer.map_url,
    peer.city || ' - ' || peer.store_code                                 AS city_store_label
FROM METROFRESH_DW.EXPANSION.ML_SIMILARITY_SCORES AS sim
INNER JOIN METROFRESH_DW.EXPANSION.V_MASTER_LOCATIONS AS peer
    ON sim.peer_location_id = peer.location_id
INNER JOIN METROFRESH_DW.EXPANSION.V_MASTER_LOCATIONS AS cand
    ON sim.candidate_location_id = cand.location_id
WHERE sim.similarity_method = 'weighted_euclidean'
  AND sim.similarity_rank <= 25;
