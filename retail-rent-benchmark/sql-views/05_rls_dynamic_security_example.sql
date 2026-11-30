-- =============================================================================
-- View:    METROFRESH_DW.SECURITY.V_EXPANSION_RLS_MAPPING
-- Target:  Enterprise Production Reference — Dynamic RLS (USERPRINCIPALNAME())
-- Engine:  Snowflake SQL + Power BI DAX Security Role Reference
-- Author:  Portfolio Case Study — MetroFresh Express Retail Rent Benchmark
-- =============================================================================
-- IMPORTANT — Demo vs. Enterprise Production Reference:
--   The bundled public PBIP semantic model contains 100% synthetic data and
--   ships WITHOUT active RLS roles so portfolio reviewers can explore all 60
--   candidate locations across Poland out-of-the-box in Power BI Desktop.
--   This file documents the exact Snowflake entitlement view and companion
--   DAX table-filter pattern used in an authenticated Power BI Service rollout.
-- =============================================================================

CREATE OR REPLACE VIEW METROFRESH_DW.SECURITY.V_EXPANSION_RLS_MAPPING AS
SELECT DISTINCT
    LOWER(TRIM(u.corporate_email))                                      AS "UserEmail",
    CASE WHEN u.is_global_access THEN NULL ELSE TRIM(a.teryt_code) END  AS "TerytCode",
    COALESCE(u.is_global_access, FALSE)                                 AS "IsGlobalAccess"
FROM METROFRESH_DW.SECURITY.DIM_APP_USERS AS u
LEFT JOIN METROFRESH_DW.SECURITY.BRIDGE_USER_TERRITORY AS a
    ON a.user_id = u.user_id
WHERE u.is_active = TRUE
  AND NULLIF(TRIM(u.corporate_email), '') IS NOT NULL
  AND (u.is_global_access = TRUE OR LENGTH(TRIM(a.teryt_code)) = 2);

/* ============================================================================
   ENTERPRISE PRODUCTION DAX ROLE REFERENCE (`Regional_Expansion_RLS`)
   Import `V_EXPANSION_RLS_MAPPING` as disconnected table `DimSecurityAccess`
   and apply both table filter expressions below:

   1. Table filter on `DimSecurityAccess`:
      DimSecurityAccess[UserEmail] = LOWER(TRIM(USERPRINCIPALNAME()))

   2. Table filter on `DimLocation` (blank-safe; never matches blank TerytCode):
      VAR CurrentUPN = LOWER(TRIM(USERPRINCIPALNAME()))
      VAR CandidateRegion = DimLocation[TerytCode]
      RETURN
          NOT ISBLANK(CurrentUPN)
              && COUNTROWS(
                  FILTER(
                      DimSecurityAccess,
                      DimSecurityAccess[UserEmail] = CurrentUPN
                          && (
                              DimSecurityAccess[IsGlobalAccess]
                                  || (
                                      NOT ISBLANK(CandidateRegion)
                                          && DimSecurityAccess[TerytCode] = CandidateRegion
                                  )
                          )
                  )
              ) > 0

   Validate regional, multi-region, unmapped, and global accounts in Power BI
   Desktop ("View as") and Power BI Service ("Test as role" with Viewer access).
   ============================================================================ */
