-- =============================================================================
-- View:    METROFRESH_DW.SECURITY.V_EXPANSION_RLS_MAPPING
-- Target:  Dynamic Row-Level Security (Power BI Service — USERPRINCIPALNAME())
-- Engine:  Snowflake SQL + Power BI DAX Security Role Reference
-- Author:  Portfolio Case Study — MetroFresh Express Retail Rent Benchmark
-- =============================================================================
-- Business Purpose:
--   Enforces territory-scoped lease confidentiality in Power BI Service so
--   Regional Expansion Managers see only candidate sites within their assigned
--   voivodeships, while Investment Committee members receive nationwide access.
--
-- Note for Portfolio Reviewers:
--   Public portfolio data is 100% synthetic and ships unlocked so any reviewer
--   can explore all 60 locations immediately in Power BI Desktop. This script
--   documents the exact Dynamic RLS pattern deployed in production.
-- =============================================================================

CREATE OR REPLACE VIEW METROFRESH_DW.SECURITY.V_EXPANSION_RLS_MAPPING (
    USER_EMAIL,
    ACCESS_ROLE,
    VOIVODESHIP,
    IS_GLOBAL_ACCESS
) AS
SELECT
    LOWER(TRIM(u.corporate_email)) AS user_email,
    u.access_role,
    CASE
        WHEN u.is_global_access = TRUE THEN NULL
        ELSE a.voivodeship
    END                            AS voivodeship,
    u.is_global_access
FROM METROFRESH_DW.SECURITY.DIM_APP_USERS AS u
LEFT JOIN METROFRESH_DW.SECURITY.BRIDGE_USER_TERRITORY AS a
    ON u.user_id = a.user_id
WHERE u.is_active = TRUE;

/* ============================================================================
   COMPANION POWER BI DAX ROLE EXPRESSION (Table Filter on DimLocation)
   Role Name: [Regional_Expansion_RLS]
   ============================================================================

   VAR _CurrentUser = LOWER(USERPRINCIPALNAME())
   VAR _HasGlobalAccess =
       CALCULATE(
           COUNTROWS(DimSecurityAccess),
           LOWER(DimSecurityAccess[UserEmail]) = _CurrentUser,
           DimSecurityAccess[IsGlobalAccess] = TRUE()
       ) > 0
   VAR _AllowedRegions =
       CALCULATETABLE(
           VALUES(DimSecurityAccess[Voivodeship]),
           LOWER(DimSecurityAccess[UserEmail]) = _CurrentUser
       )
   RETURN
       _HasGlobalAccess
       || DimLocation[Voivodeship] IN _AllowedRegions

   ============================================================================ */
