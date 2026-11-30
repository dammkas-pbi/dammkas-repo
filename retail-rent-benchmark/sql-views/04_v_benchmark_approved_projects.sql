-- =============================================================================
-- View:    METROFRESH_DW.EXPANSION.V_BENCHMARK_APPROVED_PROJECTS
-- Target:  FactApprovedProjects (Power BI Semantic Model — Post-IC Pipeline)
-- Engine:  Snowflake SQL (Geospatial Pipeline Pairing + Stage-Based Rent Basis)
-- Author:  Portfolio Case Study — MetroFresh Express Retail Rent Benchmark
-- =============================================================================
-- Key Engineering Highlights:
--   1. Benchmarks each candidate site against post-IC pipeline projects within
--      10,000 m (10 km) across active rollout stages ('IC Approved',
--      'Lease Signed', 'Fit-Out In Progress').
--   2. Exposes explicit `rent_basis` ('IC application' vs 'Signed contract')
--      alongside coalesced effective rent so Investment Committee reviewers know
--      whether each pipeline peer reflects an IC cap or an executed lease.
-- =============================================================================

CREATE OR REPLACE VIEW METROFRESH_DW.EXPANSION.V_BENCHMARK_APPROVED_PROJECTS AS
WITH projects AS (
    SELECT
        p.*,
        ST_MAKEPOINT(p.longitude, p.latitude) AS geo,
        DATEDIFF('month', p.approval_date, d.snapshot_date)
            - CASE WHEN DAY(p.approval_date) > DAY(d.snapshot_date) THEN 1 ELSE 0 END AS months_since_approval,
        CASE p.project_status
            WHEN 'IC Approved' THEN 'IC application'
            ELSE 'Signed contract'
        END AS rent_basis,
        CASE p.project_status
            WHEN 'IC Approved' THEN p.application_rent_per_sqm
            ELSE p.contract_rent_per_sqm
        END AS effective_rent_per_sqm,
        CASE p.project_status
            WHEN 'IC Approved' THEN p.application_rent_total
            ELSE p.contract_rent_total
        END AS effective_rent_total
    FROM METROFRESH_DW.CORE.APPROVED_PROJECT_SNAPSHOT AS p
    INNER JOIN METROFRESH_DW.EXPANSION.V_RENT_BENCHMARK_DATE AS d
        ON d.snapshot_date = p.snapshot_date
    WHERE p.project_id IS NOT NULL
      AND p.project_status IN ('IC Approved', 'Lease Signed', 'Fit-Out In Progress')
      AND p.approval_date <= d.snapshot_date
      AND p.longitude BETWEEN -180 AND 180
      AND p.latitude BETWEEN -90 AND 90
)
SELECT
    c.location_id,
    p.project_id,
    p.project_code,
    p.city,
    p.street_address,
    p.latitude,
    p.longitude,
    CEIL(ST_DISTANCE(c.geo, p.geo))     AS distance_meters,
    p.approval_date,
    p.project_status,
    p.months_since_approval             AS store_age_months,
    p.location_type,
    p.premises_type,
    p.location_function_code,
    p.total_area_sqm,
    p.sales_area_sqm,
    p.effective_rent_per_sqm            AS contract_rent_per_sqm,
    p.effective_rent_total              AS contract_rent_total,
    p.city || ' - ' || p.project_code   AS city_project_label,
    p.rent_basis
FROM METROFRESH_DW.EXPANSION.V_RENT_BENCHMARK_CANDIDATES AS c
INNER JOIN projects AS p
    ON p.snapshot_date = c.snapshot_date
   AND p.source_location_id IS DISTINCT FROM c.location_id
   AND ST_DWITHIN(c.geo, p.geo, 10000) -- 10 km pipeline benchmark radius
WHERE p.effective_rent_per_sqm > 0
  AND p.effective_rent_total > 0;
