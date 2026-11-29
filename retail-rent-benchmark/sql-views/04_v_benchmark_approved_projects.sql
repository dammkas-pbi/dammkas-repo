-- =============================================================================
-- View:    METROFRESH_DW.EXPANSION.V_BENCHMARK_APPROVED_PROJECTS
-- Target:  FactApprovedProjects (Power BI Semantic Model — Post-IC Pipeline)
-- Engine:  Snowflake SQL (Self-Join Geospatial + Contract-to-IC Rent Fallback)
-- Author:  Portfolio Case Study — MetroFresh Express Retail Rent Benchmark
-- =============================================================================
-- Business Purpose:
--   Benchmarks each candidate site against nearby Investment Committee (IC)-
--   approved pipeline projects within 10 km. Captures forward-looking market
--   rent dynamics (recently negotiated leases not yet open) so expansion
--   committees compare proposed rents against the freshest signed deals.
--
-- Key Engineering Highlights:
--   1. Spatial self-join with `cand.location_id <> proj.location_id` and
--      ST_DWITHIN(..., 10000) + ST_DISTANCE.
--   2. Resilient rent coalescing: falls back from final signed contract rent
--      to IC-application rent whenever a lease is still in signature stage,
--      preventing NULL gaps in benchmark distributions.
--   3. Restricts strictly to active post-IC pipeline stages.
-- =============================================================================

CREATE OR REPLACE VIEW METROFRESH_DW.EXPANSION.V_BENCHMARK_APPROVED_PROJECTS (
    LOCATION_ID,
    PROJECT_ID,
    PROJECT_CODE,
    CITY,
    STREET_ADDRESS,
    LATITUDE,
    LONGITUDE,
    DISTANCE_METERS,
    APPROVAL_DATE,
    PROJECT_STATUS,
    STORE_AGE_MONTHS,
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
    CITY_PROJECT_LABEL
) AS
WITH pipeline_pairs AS (
    SELECT
        cand.location_id,
        proj.location_id                                                   AS project_id,
        proj.project_code,
        proj.city,
        proj.street_address,
        proj.latitude,
        proj.longitude,
        ROUND(
            ST_DISTANCE(
                ST_MAKEPOINT(cand.longitude, cand.latitude),
                ST_MAKEPOINT(proj.longitude, proj.latitude)
            ),
            0
        )::NUMBER(10, 0)                                                   AS distance_meters,
        proj.ic_approval_date                                              AS approval_date,
        proj.store_status                                                  AS project_status,
        DATEDIFF('month', proj.ic_approval_date, CURRENT_DATE())           AS store_age_months,
        proj.location_type,
        proj.premises_type,
        proj.location_function_code,
        proj.total_area_sqm,
        proj.sales_area_sqm,
        -- Fallback to IC-approved application rent while final lease contract is pending signature
        CASE
            WHEN proj.contract_rent_per_sqm IS NULL THEN proj.application_rent_per_sqm
            ELSE proj.contract_rent_per_sqm
        END                                                                AS contract_rent_per_sqm,
        CASE
            WHEN proj.contract_rent_total IS NULL THEN proj.application_rent_total
            ELSE proj.contract_rent_total
        END                                                                AS contract_rent_total,
        proj.l6m_avg_rent_total,
        proj.photo_url,
        proj.map_url,
        proj.city || ' - ' || proj.project_code                            AS city_project_label
    FROM METROFRESH_DW.EXPANSION.V_MASTER_LOCATIONS AS cand
    INNER JOIN METROFRESH_DW.EXPANSION.V_MASTER_LOCATIONS AS proj
        ON cand.location_id <> proj.location_id
       AND ST_DWITHIN(
            ST_MAKEPOINT(cand.longitude, cand.latitude),
            ST_MAKEPOINT(proj.longitude, proj.latitude),
            10000 -- 10 km pipeline benchmark radius
        )
       AND proj.store_status IN (
            'IC Approved',
            'Lease Negotiation',
            'Lease Signed',
            'Handover',
            'Fit-Out'
        )
)
SELECT
    location_id,
    project_id,
    project_code,
    city,
    street_address,
    latitude,
    longitude,
    distance_meters,
    approval_date,
    project_status,
    store_age_months,
    location_type,
    premises_type,
    location_function_code,
    total_area_sqm,
    sales_area_sqm,
    contract_rent_per_sqm,
    contract_rent_total,
    l6m_avg_rent_total,
    photo_url,
    map_url,
    city_project_label
FROM pipeline_pairs;
