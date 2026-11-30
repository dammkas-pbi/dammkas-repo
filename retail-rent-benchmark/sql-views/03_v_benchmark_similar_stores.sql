-- =============================================================================
-- View:    METROFRESH_DW.EXPANSION.V_BENCHMARK_SIMILAR_STORES
-- Target:  FactSimilarStores (Power BI Semantic Model — Nationwide Lookalikes)
-- Engine:  Snowflake SQL (Non-Rent Weighted-Euclidean Lookalike Scoring)
-- Author:  Portfolio Case Study — MetroFresh Express Retail Rent Benchmark
-- =============================================================================
-- Key Engineering Highlights:
--   1. Ranks top 25 nationwide operating peers per candidate site using a
--      transparent, non-rent weighted-Euclidean feature distance (total area,
--      sales area, location format, premises format, and urban zone).
--   2. Rent and geographic distance are intentionally excluded from the
--      similarity score so rent benchmarks remain uncontaminated by target leakage.
--   3. Classifies ranks into 4 UX slicer bands ('Top 5', 'Top 6-10', 'Top 11-20', 'Top 21-25').
-- =============================================================================

CREATE OR REPLACE VIEW METROFRESH_DW.EXPANSION.V_BENCHMARK_SIMILAR_STORES AS
WITH scored_pairs AS (
    SELECT
        c.location_id,
        p.store_code,
        SQRT(
              0.30 * POWER((p.total_area_sqm - c.total_area_sqm) / 100.0, 2)
            + 0.20 * POWER((p.sales_area_sqm - c.sales_area_sqm) / 100.0, 2)
            + 0.25 * CASE WHEN p.location_type = c.location_type THEN 0 ELSE 1 END
            + 0.15 * CASE WHEN p.premises_type = c.premises_type THEN 0 ELSE 1 END
            + 0.10 * CASE WHEN p.location_function_code = c.location_function_code THEN 0 ELSE 1 END
        ) AS feature_distance
    FROM METROFRESH_DW.EXPANSION.V_RENT_BENCHMARK_CANDIDATES AS c
    INNER JOIN METROFRESH_DW.EXPANSION.V_RENT_BENCHMARK_STORES AS p
        ON p.snapshot_date = c.snapshot_date
       AND p.source_location_id IS DISTINCT FROM c.location_id
       AND p.store_code IS DISTINCT FROM c.store_code
    WHERE c.total_area_sqm > 0 AND c.sales_area_sqm > 0
      AND p.total_area_sqm > 0 AND p.sales_area_sqm > 0
      AND c.location_type IS NOT NULL AND p.location_type IS NOT NULL
      AND c.premises_type IS NOT NULL AND p.premises_type IS NOT NULL
      AND c.location_function_code IS NOT NULL AND p.location_function_code IS NOT NULL
),
ranked AS (
    SELECT
        location_id,
        store_code,
        feature_distance,
        ROW_NUMBER() OVER (
            PARTITION BY location_id
            ORDER BY feature_distance ASC, store_code ASC
        ) AS similarity_rank
    FROM scored_pairs
)
SELECT
    r.location_id,
    p.store_id                                  AS similar_store_id,
    p.store_code                                AS similar_store_code,
    r.similarity_rank,
    ROUND(1.0 / (1.0 + r.feature_distance), 4)  AS similarity_index,
    CASE
        WHEN r.similarity_rank <= 5  THEN 'Top 5'
        WHEN r.similarity_rank <= 10 THEN 'Top 6-10'
        WHEN r.similarity_rank <= 20 THEN 'Top 11-20'
        ELSE 'Top 21-25'
    END                                         AS similarity_band,
    p.city,
    p.street_address,
    p.teryt_code,
    p.latitude,
    p.longitude,
    CEIL(ST_DISTANCE(c.geo, p.geo))             AS distance_meters,
    p.opening_date,
    p.store_age_months,
    ROUND(p.store_age_months / 12.0, 2)         AS store_age_years,
    p.location_type,
    p.premises_type,
    p.location_function_code,
    p.total_area_sqm,
    p.sales_area_sqm,
    p.contract_rent_per_sqm,
    p.contract_rent_total,
    p.city || ' - ' || p.store_code             AS city_store_label
FROM ranked AS r
INNER JOIN METROFRESH_DW.EXPANSION.V_RENT_BENCHMARK_CANDIDATES AS c
    ON c.location_id = r.location_id
INNER JOIN METROFRESH_DW.EXPANSION.V_RENT_BENCHMARK_STORES AS p
    ON p.store_code = r.store_code
WHERE r.similarity_rank <= 25;
