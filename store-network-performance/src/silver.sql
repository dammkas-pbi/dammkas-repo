WITH daily AS (
 SELECT coalesce(d.store_id,p.store_id) AS store_id,coalesce(d.trade_date,p.trade_date) AS trade_date,
  coalesce(p.net_sales,0) AS sales,coalesce(p.cogs,0) AS cogs,coalesce(p.transactions,0) AS receipts,
  CASE WHEN d.status='OPEN' THEN 1 ELSE 0 END AS trading,
  CASE WHEN (d.status='OPEN' AND p.store_id IS NOT NULL AND (p.transactions>0 OR p.net_sales<=0))
  OR (d.status='CLOSED' AND p.store_id IS NULL) THEN 0 ELSE 1 END AS invalid
 FROM v_store_day d FULL OUTER JOIN v_pos_day p ON d.store_id=p.store_id AND d.trade_date=p.trade_date
), months AS (
 SELECT store_id,trunc(trade_date,'MM') AS month,min(trade_date) AS first_day,max(trade_date) AS last_day_active,
 count(*) AS active_days,sum(trading) AS trading_days,sum(sales) AS sales,sum(cogs) AS cogs,sum(receipts) AS receipts,sum(invalid) AS invalid
 FROM daily GROUP BY store_id,trunc(trade_date,'MM')
), fees AS (
 SELECT store_id,month,operator_id,agreement_id,sum(signed_fee) AS balance,
 max(CASE WHEN party='OP' THEN signed_fee END) AS fee,count(*) AS fee_lines,max(known_at) AS fee_time
 FROM v_fee_statement GROUP BY store_id,month,operator_id,agreement_id
), rents AS (
 SELECT store_id,month,lease_id,sum(net_amount) AS rent,count(*) AS rent_lines,max(known_at) AS rent_time
 FROM v_rent_invoice GROUP BY store_id,month,lease_id
), costs AS (
 SELECT store_id,month,sum(CASE WHEN party='NET' THEN net_amount END) AS net_cost,
 sum(CASE WHEN party='OP' THEN net_amount END) AS op_cost,count(distinct cost_code) AS codes,max(known_at) AS cost_time
 FROM v_opex_line GROUP BY store_id,month
), joined AS (
 SELECT d.*,r.project_id,r.site_id,r.opened_on,r.region_ic,r.de_ic,r.me_ic,r.pe_ic,
 a.region AS region_month,a.de AS de_month,a.me AS me_month,a.pe AS pe_month,
 a.valid_from AS assigned_from,t.operator_id,t.agreement_id,l.lease_id,
 concat(t.agreement_id,'@',cast(t.valid_from as string)) AS agreement_sk,
 concat(r.site_id,'@',cast(g.valid_from as string)) AS site_sk,
 concat(l.lease_id,'@',cast(l.valid_from as string)) AS lease_sk,
 concat(r.decision_id,'@',cast(r.decision_revision as string)) AS decision_sk,
 d.active_days=dayofmonth(last_day(d.month)) AS full_month,
 (year(d.last_day_active)-year(r.opened_on))*12+month(d.last_day_active)-month(r.opened_on)
 -IF(dayofmonth(d.last_day_active)<least(dayofmonth(r.opened_on),dayofmonth(last_day(d.month))),1,0) AS age_months,
 CASE WHEN z.sales_ok AND z.rent_ok AND z.opex_ok AND z.capex_ok AND z.fee_ok AND z.operator_ok THEN 'CLOSED' ELSE 'OPEN' END AS state,
 z.closed_at,z.revision AS close_revision,b.target_bp,f.fee,n.rent,k.net_cost,k.op_cost,
 (d.invalid=0 AND d.first_day=greatest(d.month,r.opened_on)
 AND d.last_day_active=least(last_day(d.month),date_sub(r.closed_exclusive,1))
 AND d.active_days=datediff(d.last_day_active,d.first_day)+1
 AND f.fee_lines=2 AND f.balance=0 AND n.rent_lines=2 AND k.codes=4
 AND (z.closed_at IS NULL OR greatest(f.fee_time,n.rent_time,k.cost_time)<=z.closed_at)
 AND date(t.signed_at)<=d.first_day AND date(l.signed_at)<=d.first_day AND b.approved_at<d.month) AS period_ok
 FROM months d JOIN v_registry r ON d.store_id=r.store_id
 JOIN v_expansion_assignment a ON r.project_id=a.project_id AND d.last_day_active>=a.valid_from AND d.last_day_active<coalesce(a.valid_to,DATE '9999-12-31')
 JOIN v_site_version g ON r.site_id=g.site_id AND d.first_day>=g.valid_from AND d.first_day<coalesce(g.valid_to,DATE '9999-12-31')
 JOIN v_franchise_terms t ON t.store_id=d.store_id AND d.first_day>=t.valid_from AND d.last_day_active<coalesce(t.valid_to,DATE '9999-12-31')
 JOIN v_lease_version l ON l.store_id=d.store_id AND l.site_id=r.site_id AND l.stage IN ('SIGNED','INDEXED')
 AND d.first_day>=l.valid_from AND d.last_day_active<coalesce(l.valid_to,DATE '9999-12-31')
 JOIN fees f ON d.store_id=f.store_id AND d.month=f.month AND t.agreement_id=f.agreement_id AND t.operator_id=f.operator_id
 JOIN rents n ON d.store_id=n.store_id AND d.month=n.month AND l.lease_id=n.lease_id
 JOIN costs k ON d.store_id=k.store_id AND d.month=k.month
 JOIN v_lfl_budget b ON d.month=b.month
 LEFT JOIN v_close_status z ON d.store_id=z.store_id AND d.month=z.month
)
SELECT *,least(3,cast(floor(age_months/12) AS int)) AS age_band,
 CASE WHEN state='CLOSED' THEN sales-cogs-rent-net_cost-fee END AS net_result,
 CASE WHEN state='CLOSED' THEN fee-op_cost END AS op_result
FROM joined
