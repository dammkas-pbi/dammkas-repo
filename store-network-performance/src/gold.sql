-- TABLE dim_month month
WITH states AS (
 SELECT month, count(*) AS stores, sum(if(state='OPEN',1,0)) AS pending
 FROM s_period_control GROUP BY month
), dates AS (
 SELECT b.month, last_day(b.month) AS month_end, year(b.month) AS calendar_year,
 quarter(b.month) AS calendar_quarter, month(b.month) AS month_no, date_format(b.month,'yyyy-MM') AS year_month,
 concat(upper(date_format(b.month,'MMM')),chr(39),date_format(b.month,'yy')) AS axis_en,
 b.target_bp,b.approved_at,b.version AS budget_version,s.stores,s.pending,
 max(if(s.pending=0,b.month,null)) over() AS last_complete
 FROM s_lfl_budget b JOIN states s ON s.month=b.month
)
SELECT *, cast(months_between(month,last_complete) AS int) AS relative_month,
 month BETWEEN add_months(last_complete,-11) AND last_complete AS default_l12,
 year(month)=year(last_complete) AND month<=last_complete AS default_ytd FROM dates

-- TABLE dim_age age_band
SELECT * FROM VALUES (0,'<12','<12',false),(1,'12-23','12-23',true),(2,'24-35','24-35',true),(3,'36+','36+',true)
 AS bands(age_band,label_pl,label_en,mature)

-- TABLE dim_team pe
SELECT DISTINCT pe,me,de,region FROM s_expansion_assignment

-- TABLE dim_operator operator_id
SELECT operator_id,store_id,agreement_id,valid_from,valid_to,fee_rate,minimum_fee,signed_at FROM s_franchise_terms

-- TABLE dim_project project_id
SELECT e.project_id,e.site_id,e.event_at AS submitted_at,r.store_id,
 CASE WHEN r.store_id IS NOT NULL THEN 'OPENED' WHEN i.status='rejected' THEN 'REJECTED' ELSE 'PIPELINE' END AS project_state,
 i.decision_id,i.decided_at,i.capex_plan,r.opened_on,r.closed_exclusive,a.pe AS pe_initial
FROM s_project_event e LEFT JOIN s_store_registry r ON e.project_id=r.project_id
LEFT JOIN s_ic_version i ON i.project_id=e.project_id AND i.revision=1
JOIN s_expansion_assignment a ON a.project_id=e.project_id AND date(e.event_at)>=a.valid_from
 AND date(e.event_at)<coalesce(a.valid_to,DATE '9999-12-31')
WHERE e.kind='submitted'

-- TABLE dim_store store_id
WITH distances AS (
 SELECT r.store_id,c.competitor_id,
 12742000*asin(sqrt(pow(sin(radians(r.latitude-c.latitude)/2),2)+cos(radians(r.latitude))*cos(radians(c.latitude))*pow(sin(radians(r.longitude-c.longitude)/2),2))) AS meters
 FROM s_store_registry r CROSS JOIN s_competitor_site c
 WHERE r.opened_on>=c.valid_from AND r.opened_on<coalesce(c.valid_to,DATE '9999-12-31')
), rivals AS (
 SELECT store_id,sum(if(meters<=500,1,0)) AS competitors_500,
 sum(if(meters<=1000,1,0)) AS competitors_1000,sum(if(meters<=3000,1,0)) AS competitors_3000,
 round(min(meters),1) AS nearest_m FROM distances GROUP BY store_id
)
SELECT r.store_id,r.project_id,r.site_id,r.opened_on,trunc(r.opened_on,'MM') AS cohort,r.closed_exclusive,
 r.decision_id,r.decision_revision,r.decided_at,r.format,r.location_type,r.assortment,r.region_id,
 element_at(array('Dolnośląskie','Kujawsko-pomorskie','Lubelskie','Lubuskie','Łódzkie','Małopolskie','Mazowieckie','Opolskie','Podkarpackie','Podlaskie','Pomorskie','Śląskie','Świętokrzyskie','Warmińsko-mazurskie','Wielkopolskie','Zachodniopomorskie'),cast(r.region_id/2 as int)) AS province,
 r.region_ic,r.de_ic,r.me_ic,r.pe_ic,r.latitude,r.longitude,r.pss_m2,r.pc_m2,r.other_m2,
 CASE WHEN r.pss_m2<70 THEN 1 WHEN r.pss_m2<90 THEN 2 WHEN r.pss_m2<110 THEN 3 ELSE 4 END AS area_group,
 r.self_checkouts,r.staffed_checkouts,coalesce(v.competitors_500,0) AS competitors_500,
 coalesce(v.competitors_1000,0) AS competitors_1000,coalesce(v.competitors_3000,0) AS competitors_3000,v.nearest_m
FROM s_store_registry r LEFT JOIN rivals v ON r.store_id=v.store_id

-- TABLE fact_capex source_key
SELECT c.project_id,p.store_id,p.project_state,c.party,c.cost_code,c.document_id,c.line_no,c.revision,c.net_amount,
 c.posted_at,trunc(c.posted_at,'MM') AS month,c.paid_at,c.known_at,c.record_key AS source_key,c.row_hash,c.bronze_path
FROM s_capex_line c JOIN g_dim_project p ON c.project_id=p.project_id

-- TABLE fact_store_month store_id,month
WITH active AS (
 SELECT p.*,cast(months_between(p.month,trunc(p.opened_on,'MM')) AS int)+1 AS operating_no,
 cast(months_between(p.month,trunc(p.opened_on,'MM')) AS int)+if(dayofmonth(p.opened_on)=1,1,0) AS full_no
 FROM s_period_control p
), plans AS (
 SELECT i.decision_id,i.revision,f.horizon,f.sales_plan,
 cast(round(f.sales_plan*f.rate_plan-i.base_rent_plan-f.net_opex_plan-
 round(greatest(f.sales_plan*f.fee_rate_plan,f.minimum_plan),2),2) AS decimal(19,2)) AS ic_net
 FROM s_ic_version i JOIN s_forecast f ON i.decision_id=f.decision_id AND i.revision=f.revision
 WHERE i.status='approved' AND f.horizon LIKE 'C%'
)
SELECT p.store_id,p.project_id,p.month,p.operator_id,p.age_band,p.age_months,p.operating_no,p.full_no,
 p.de_ic,p.me_ic,p.pe_ic,p.region_ic,p.de_month,p.me_month,p.pe_month,p.region_month,p.assigned_from,
 p.me_month<>p.me_ic AS transferred,p.first_day,p.last_day_active,p.active_days,p.trading_days,p.full_month,p.state,
 p.closed_at,p.close_revision,p.full_month AND p.state='CLOSED' AS complete,
 p.age_months>=12 AND p.full_month AS mature_full,p.sales,p.receipts,p.cogs,p.sales-p.cogs AS gross_profit,
 p.rent,p.net_cost,p.op_cost,p.fee,p.net_result,p.op_result,p.net_result+p.op_result AS combined_result,
 p.agreement_sk,p.lease_sk,p.site_sk,p.decision_sk,p.target_bp,
 h.sales_plan AS ic_sales,if(p.state='CLOSED',h.ic_net,null) AS ic_net,p.net_result-h.ic_net AS variance_ic,
 CASE WHEN p.state='CLOSED' THEN CASE WHEN p.op_cost<=round(t.minimum_fee*p.active_days/dayofmonth(last_day(p.month)),2)
 THEN cast(0 AS decimal(19,2)) WHEN t.fee_rate>0 THEN cast(round(p.op_cost/t.fee_rate,2) AS decimal(19,2)) END END AS operator_break_even
FROM active p
JOIN g_dim_store d ON d.store_id=p.store_id
JOIN g_dim_operator t ON t.operator_id=p.operator_id
LEFT JOIN plans h ON d.decision_id=h.decision_id AND d.decision_revision=h.revision AND p.full_month
 AND p.full_no BETWEEN 1 AND 12 AND h.horizon=concat('C',lpad(cast(p.full_no AS string),2,'0'))

-- TABLE fact_store_day store_id,trade_date
SELECT d.store_id,d.trade_date,m.month,m.pe_month,m.pe_ic,m.age_band,m.operator_id,
 datediff(d.trade_date,m.opened_on)+1 AS day_no,d.status,d.reason,if(d.status='OPEN',1,0) AS trading_day,
 coalesce(p.net_sales,0) AS sales,coalesce(p.transactions,0) AS receipts,coalesce(p.cogs,0) AS cogs,
 p.record_key AS pos_key,d.record_key AS calendar_key,p.bronze_path AS pos_file
FROM s_store_day d LEFT JOIN s_pos_day p ON d.store_id=p.store_id AND d.trade_date=p.trade_date
JOIN s_period_control m ON d.store_id=m.store_id AND trunc(d.trade_date,'MM')=m.month

-- TABLE fact_ramp store_id,horizon
WITH windows30 AS (
 SELECT d.store_id,concat('D0',cast(ceil(day_no/30.0) AS int)) AS horizon,
 count(*) AS observed,sum(trading_day) AS open_days,sum(sales) AS total_sales,sum(receipts) AS total_receipts
 FROM g_fact_store_day d WHERE d.day_no BETWEEN 1 AND 90 GROUP BY d.store_id,ceil(day_no/30.0)
), base AS (
 SELECT r.store_id,r.pe_ic,r.cohort,r.closed_exclusive,f.horizon,f.sales_plan,
 date_add(r.opened_on,30*cast(right(f.horizon,1) AS int)-1) AS end_date
 FROM g_dim_store r JOIN s_forecast f ON f.decision_id=r.decision_id AND f.revision=r.decision_revision AND f.horizon LIKE 'D%'
)
SELECT a.store_id,a.pe_ic,a.cohort,a.horizon,a.sales_plan,a.end_date,trunc(a.end_date,'MM') AS end_month,
 coalesce(b.open_days,0) AS open_days,coalesce(b.observed,0) AS observed,
 CASE WHEN b.observed=30 THEN 'READY' WHEN a.closed_exclusive<=a.end_date THEN 'EARLY_EXIT' ELSE 'IMMATURE' END AS ramp_status,
 if(b.observed=30,b.total_sales,null) AS sales,if(b.observed=30,b.total_receipts,null) AS receipts
FROM base a LEFT JOIN windows30 b ON a.store_id=b.store_id AND a.horizon=b.horizon

-- TABLE fact_investment_snapshot store_id,month
WITH ledger AS (
 SELECT store_id,month,operating_no,net_result,
 sum(net_result) over(partition by store_id order by month rows unbounded preceding) AS running_net,
 count(net_result) over(partition by store_id order by month rows unbounded preceding) AS settled
 FROM g_fact_store_month
), costs AS (
 SELECT s.store_id,m.month,sum(c.net_amount) AS capex_net
 FROM g_dim_store s JOIN g_dim_month m ON m.month>=s.cohort
 JOIN g_fact_capex c ON c.store_id=s.store_id AND c.party='NET' AND c.month<=m.month
 GROUP BY s.store_id,m.month
), thresholds AS (
 SELECT c.store_id,c.month,c.capex_net,max(l.month) AS last_observed,
 min(CASE WHEN l.running_net>=c.capex_net THEN l.operating_no END) AS first_hit
 FROM costs c JOIN ledger l ON l.store_id=c.store_id AND l.month<=c.month
 GROUP BY c.store_id,c.month,c.capex_net
), history AS (
 SELECT t.store_id,t.month,t.capex_net,t.last_observed,s.project_id,m.age_band,m.pe_ic,m.pe_month,m.me_month,
 m.operating_no AS observed_months,cast(months_between(t.month,trunc(s.opened_on,'MM')) AS int)+1 AS elapsed_months,
 coalesce(s.closed_exclusive<=date_add(last_day(t.month),1),false) AS exited,
 s.capex_plan,t.capex_net-s.capex_plan AS capex_overrun,
 date(s.capex_signed_at)<=last_day(t.month) AS confirmed,
 if(t.capex_net>0 AND l.settled=l.operating_no,l.running_net,null) AS cumulative_net,
 if(t.capex_net>0 AND l.settled=l.operating_no,t.first_hit,null) AS payback_month
 FROM thresholds t JOIN ledger l ON t.store_id=l.store_id AND t.last_observed=l.month
 JOIN s_store_registry s ON t.store_id=s.store_id
 JOIN g_fact_store_month m ON t.store_id=m.store_id AND t.last_observed=m.month
)
SELECT *,CASE WHEN cumulative_net IS NULL THEN 'UNKNOWN' WHEN payback_month IS NOT NULL THEN 'REACHED'
 WHEN exited THEN 'CLOSED_BEFORE' ELSE 'OBSERVING' END AS recovery_state,
 if(cumulative_net IS NULL,null,if(payback_month IS NULL,0,1)) AS recovered
FROM history

-- TABLE fact_horizon store_id,month,horizon_months
WITH cohort AS (
 SELECT i.*,z.horizon_months FROM g_fact_investment_snapshot i
 CROSS JOIN (SELECT * FROM VALUES (12),(24),(36) AS h(horizon_months)) z
)
SELECT a.store_id,a.project_id,a.month,a.pe_ic,a.pe_month,a.age_band,a.horizon_months,
 CASE WHEN a.elapsed_months<a.horizon_months THEN 'TOO_EARLY' WHEN b.cumulative_net IS NULL THEN 'MISSING'
 WHEN b.recovered=1 THEN 'RECOVERED' WHEN b.exited THEN 'EARLY_EXIT' ELSE 'NOT_REACHED' END AS horizon_state,
 b.recovered AS recovered_by_h,b.capex_net AS capex_at_h,b.cumulative_net AS net_at_h
FROM cohort a LEFT JOIN g_fact_investment_snapshot b ON a.store_id=b.store_id AND b.elapsed_months=a.horizon_months AND b.month<=a.month

-- TABLE fact_lfl_pair store_id,month
WITH both_years AS (
 SELECT coalesce(t.store_id,y.store_id) AS store_id,coalesce(t.month,add_months(y.month,12)) AS month,
 t.sales AS ty,y.sales AS ly,t.receipts AS tickets_ty,y.receipts AS tickets_ly,
 t.age_band AS age_band_ty,y.age_band AS age_band_ly,y.pe_month AS pe_ly,
 CASE WHEN coalesce(t.month,add_months(y.month,12))<DATE '2024-01-01' THEN 'NO_BASE'
 WHEN t.store_id IS NULL THEN 'LOST' WHEN y.store_id IS NULL THEN 'NEW'
 WHEN t.complete AND y.complete THEN 'PAIR' ELSE 'OTHER' END AS pair_class,
 CASE WHEN t.store_id IS NOT NULL AND y.store_id IS NOT NULL THEN
 CASE WHEN t.state='OPEN' OR y.state='OPEN' THEN 'ACCOUNTING_OPEN'
 WHEN NOT t.full_month OR NOT y.full_month THEN 'PARTIAL_MONTH' ELSE 'MATCH' END END AS comparison
 FROM g_fact_store_month t FULL OUTER JOIN g_fact_store_month y ON t.store_id=y.store_id AND t.month=add_months(y.month,12)
)
SELECT a.*,add_months(a.month,-12) AS basis_month,i.pe_ic,i.pe_month,i.me_month,i.age_band,
 coalesce(a.comparison,a.pair_class) AS reason,d.target_bp,d.budget_version,
 CASE WHEN pair_class='PAIR' THEN cast(ly*d.target_bp/10000 AS decimal(22,6)) END AS planned_growth,
 CASE WHEN pair_class<>'NO_BASE' THEN coalesce(ty,0)-coalesce(ly,0) END AS bridge_delta
FROM both_years a JOIN g_dim_month d ON d.month=a.month
JOIN g_fact_investment_snapshot i ON a.store_id=i.store_id AND a.month=i.month

-- TABLE fact_operator_risk store_id,month
WITH w AS (
 SELECT store_id,month,operator_id,age_band,pe_ic,pe_month,me_month,
 min(month) over h AS start_month,count(*) over h AS observed,
 min(operator_id) over h AS op_min,max(operator_id) over h AS op_max,
 min(if(full_month,1,0)) over h AS full_window,min(if(state='CLOSED',1,0)) over h AS settled,
 sum(op_result) over h AS op_total,sum(net_result) over h AS net_total,
 sum(if(net_result>0 AND op_result<0,1,0)) over h AS adverse_months
 FROM g_fact_store_month WINDOW h AS (PARTITION BY store_id ORDER BY month ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)
), e AS (
 SELECT *, CASE WHEN observed<3 OR start_month<>add_months(month,-2) THEN 'SHORT_HISTORY'
 WHEN settled=0 THEN 'OPEN' WHEN full_window=0 THEN 'PARTIAL' WHEN op_min<>op_max THEN 'OPERATOR_CHANGE'
 ELSE 'ELIGIBLE' END AS eligibility FROM w
)
SELECT store_id,month,operator_id,age_band,pe_ic,pe_month,me_month,start_month,eligibility,
 if(eligibility='ELIGIBLE',if(adverse_months=3,1,0),null) AS risk,
 if(eligibility='ELIGIBLE',op_total,null) AS operator_3m,if(eligibility='ELIGIBLE',net_total,null) AS network_3m,
 if(eligibility='ELIGIBLE' AND adverse_months=3,op_total,null) AS exposure
FROM e

-- TABLE fact_document source_key
WITH lines AS (
 SELECT 'OPEX' AS source_type,store_id,month,party,document_id,line_no,cost_code AS category,net_amount AS amount,revision,posted_at,known_at,record_key AS source_key,row_hash,bronze_path FROM s_opex_line
 UNION ALL SELECT 'RENT',store_id,month,'NET',document_id,line_no,kind,net_amount,revision,posted_at,known_at,record_key,row_hash,bronze_path FROM s_rent_invoice
 UNION ALL SELECT 'FEE',store_id,month,party,document_id,1,'TRANSFER',signed_fee,revision,posted_at,known_at,record_key,row_hash,bronze_path FROM s_fee_statement
)
SELECT d.*,if(d.source_type='FEE',amount,-amount) AS contribution_effect,
 m.pe_ic,m.pe_month,m.operator_id,m.age_band,m.state,m.agreement_sk,m.lease_sk
FROM lines d JOIN g_fact_store_month m ON d.store_id=m.store_id AND d.month=m.month

-- TABLE fact_lease source_key
SELECT l.record_key AS source_key,l.lease_id,p.project_id,p.store_id,l.site_id,l.stage,l.valid_from,l.valid_to,l.signed_at,l.fixed_rent,l.charges,
 s.pc_m2,s.pss_m2,s.area_basis,cast(l.fixed_rent/s.pc_m2 AS decimal(18,6)) AS rate_pc,
 cast(l.fixed_rent/s.pss_m2 AS decimal(18,6)) AS rate_pss,l.bronze_path
FROM s_lease_version l JOIN g_dim_project p ON l.site_id=p.site_id
JOIN s_site_version s ON s.site_id=l.site_id AND l.valid_from>=s.valid_from AND l.valid_from<coalesce(s.valid_to,DATE '9999-12-31')

-- TABLE fact_rent_market store_id,month
WITH distance AS (
 SELECT a.store_id,b.store_id AS peer,
 12742000*asin(sqrt(pow(sin(radians(a.latitude-b.latitude)/2),2)+cos(radians(a.latitude))*cos(radians(b.latitude))*pow(sin(radians(a.longitude-b.longitude)/2),2))) AS meters
 FROM g_dim_store a CROSS JOIN g_dim_store b WHERE a.store_id<>b.store_id
), rates AS (
 SELECT m.store_id,m.month,m.pe_ic,m.pe_month,m.age_band,m.full_month,m.lease_sk,l.fixed_rent,
 cast(l.fixed_rent/s.pss_m2 AS decimal(18,6)) AS rate_pss,cast(l.fixed_rent/s.pc_m2 AS decimal(18,6)) AS rate_pc
 FROM g_fact_store_month m JOIN g_dim_store s ON m.store_id=s.store_id
 JOIN g_fact_lease l ON m.lease_sk=concat(l.lease_id,'@',cast(l.valid_from AS string))
), pool AS (
 SELECT d.store_id,r.month,count(*) AS peers,avg(r.fixed_rent) AS mean_fixed,avg(r.rate_pc) AS mean_pc,avg(r.rate_pss) AS mean_pss
 FROM distance d JOIN rates r ON r.store_id=d.peer WHERE d.meters<=10000 AND r.full_month GROUP BY d.store_id,r.month
)
SELECT a.*,coalesce(p.peers,0) AS peers,p.mean_fixed,p.mean_pc,p.mean_pss
FROM rates a LEFT JOIN pool p ON a.store_id=p.store_id AND a.month=p.month
