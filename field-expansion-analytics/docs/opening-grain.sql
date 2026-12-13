-- One site, three payments. Illustrative amounts in PLN, separate from the demo dataset.
-- One row per site is required before adding fit-out costs across sites.
-- Expected: 3 joined rows, 900000 incorrect cost, 1 opening, 300000 correct cost, 6000 bonuses.
WITH sites AS (
    SELECT 'L00083' AS site_id, 300000 AS fit_out
),
payments AS (
    SELECT 'L00083' AS site_id, 1000 AS amount
    UNION ALL SELECT 'L00083', 2000
    UNION ALL SELECT 'L00083', 3000
),
raw_join AS (
    SELECT COUNT(*) AS joined_rows, SUM(s.fit_out) AS duplicated_cost
    FROM sites AS s
    LEFT JOIN payments AS p ON p.site_id = s.site_id
),
payments_by_site AS (
    SELECT site_id, SUM(amount) AS bonus_total
    FROM payments
    GROUP BY site_id
),
reconciled AS (
    SELECT COUNT(*) AS openings, SUM(s.fit_out) AS fit_out_cost,
           SUM(COALESCE(p.bonus_total, 0)) AS bonuses
    FROM sites AS s
    LEFT JOIN payments_by_site AS p ON p.site_id = s.site_id
)
SELECT j.joined_rows, j.duplicated_cost, r.openings, r.fit_out_cost, r.bonuses,
       CASE WHEN r.openings = 1 AND r.fit_out_cost = 300000 AND r.bonuses = 6000
            THEN 'PASS' ELSE 'FAIL' END AS check_result
FROM raw_join AS j CROSS JOIN reconciled AS r;
