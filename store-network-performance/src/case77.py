"""Rebuild the MetroFresh SIM-314 case study from the release snapshot.
Run python case77.py from the unpacked project. Uses the standard library only.
"""
import base64, json, gzip, re
from collections import Counter, defaultdict
from decimal import Decimal as D, ROUND_HALF_UP
from pathlib import Path

root=Path(__file__).resolve().parent
def read(n):
    raw=root/'Gold'/f'{n}.json.gz'
    if raw.is_file():
        with gzip.open(raw,'rt',encoding='utf-8') as stream:
            return json.load(stream,parse_float=D)
    table=root/'MetroFresh Store Network Performance.SemanticModel/definition/tables'/f'{n}.tmdl'
    block=table.read_text('utf-8-sig').split('Binary.FromText(Text.Combine({')[1].split('}')[0]
    return json.loads(gzip.decompress(base64.b64decode(''.join(re.findall(r'"([^"]+)"',block)))))

def rnd(v):
    return float(D(v).quantize(D('0.01'),rounding=ROUND_HALF_UP))
def pct(n,d):
    return rnd(100*D(n)/d) if d else None

start='2027-12-01'
finish='2028-11-01'
window=('2028-09-01','2028-10-01',finish)
before='2028-08-01'
pf=read('Performance')
growth=read('Growth')
risk=[r for r in read('Risk') if r[1]==finish]
loc={r[0]:r for r in read('Location')}
facts={(r[0],r[1]):r for r in pf}
last={r[0]:r for r in risk}
assert len(pf)==len(facts) and len(risk)==len(last)
assert len({loc[k][2] for k,_ in facts})==len({k for k,_ in facts})
assert all(loc[k][2] for k,_ in facts)
assert all(r[8]==(r[7] and r[10]=='CLOSED') and r[9]==(r[7] and r[6]>=12) for r in pf)
assert all(r[14]>0 for r in pf if r[8])

# Reconcile all November flags from the three individual settlements.
flags={}
for k in last:
    rows=[facts.get((k,m)) for m in window]
    ok=all(r and r[8] for r in rows) and len({r[5] for r in rows})==1
    flags[k]=int(all(r[24]<0<r[23] for r in rows)) if ok else None
    assert flags[k]==last[k][8], k
    if ok:
        assert sum(r[24] for r in rows)==last[k][9]
        assert sum(r[23] for r in rows)==last[k][10]

pairs={}
for r in growth:
    k,m=r[:2]
    if not start<=m<=finish: continue
    a=facts.get((k,m))
    b=facts.get((k,str(int(m[:4])-1)+m[4:]))
    assert (r[6]=='PAIR')==bool(a and b and a[8] and b[8])
    if r[6]=='PAIR':
        assert r[8]==a[15] and r[9]==b[15] and (k,m) not in pairs
        pairs[k,m]=r

def summarize(rows,keys):
    g=[pairs[r[0],r[1]] for r in rows if (r[0],r[1]) in pairs]
    ly=sum(r[9] for r in g)
    assessed=[k for k in keys if flags.get(k) is not None]
    marked=sum(flags[k] for k in assessed)
    exclusions=Counter(last[k][7] if k in last else 'closed_store' for k in keys if flags.get(k) is None)
    for k in set(keys)-last.keys():
        assert loc[k][6] and loc[k][6]<finish
    return dict(stores=len(keys), eligible_months=len(rows),
                monthly_sales=rnd(sum(r[15] for r in rows)/len(rows)),
                monthly_network=rnd(sum(r[23] for r in rows)/len(rows)),
                lfl_pairs=len(g), lfl_pct=pct(sum(r[8] for r in g)-ly,ly),
                lfl_target_pct=rnd(sum(r[9]*r[12] for r in g)/ly/100) if ly else None,
                eligible_nov=len(assessed),flags=marked,flag_pct=pct(marked,len(assessed)),
                excluded=dict(sorted(exclusions.items())))

def group_at(cut):
    # A store is assigned once, based only on sales in its mature months.
    by_store=defaultdict(list)
    for r in pf:
        if start<=r[1]<=cut and r[8] and r[6]>=12:by_store[r[0]].append(r)
    members=defaultdict(list)
    for k,rows in by_store.items():
        total=sum(r[15] for r in rows)
        cls='low' if total<180000*len(rows) else 'high' if total>200000*len(rows) else 'middle'
        members[cls].append(k)
    x={name:summarize([r for k in members[name] for r in by_store[k]],members[name]) for name in ('low','middle','high')}
    assert sum(t['stores'] for t in x.values())==len(by_store)
    assert sum(t['flags'] for t in x.values())==sum(flags[k] or 0 for k in by_store if k in flags)
    return x

def verify(table,expected):
    assert [(r['stores'],r['eligible_nov'],r['flags']) for r in table.values()]==expected

base=[r for r in pf if start<=r[1]<=finish and r[8]]
all_stores=summarize(base,{r[0] for r in base})
assert all_stores['lfl_pairs']==len(pairs)==3847 and all_stores['lfl_pct']==9.26
assert sum(v is not None for v in flags.values())==all_stores['eligible_nov']==420
assert sum(v or 0 for v in flags.values())==all_stores['flags']==30
full=group_at(finish)
verify(full,[(14,14,3),(12,11,4),(340,337,21)])
assert sum(r['lfl_pairs'] for r in full.values())==3847
assert sum(r['eligible_months'] for r in full.values())==3927
frozen=group_at(before)
verify(frozen,[(11,11,2),(13,12,5),(323,320,19)])

store,=[k for k,v in loc.items() if v[2]=='SIM-231']
selected=[r for r in base if r[0]==store and r[6]>=12]
detail=summarize(selected,[store])
assert detail['lfl_pairs']==12 and detail['flags']==1
rows=[facts[store,m] for m in window]
for r in rows:
    assert r[15]-r[17]-r[19]-r[20]-r[22]==r[23]
    assert r[22]-r[21]==r[24]
detail['store']='SIM-231'
detail['format']=loc[store][8]
detail['window']={m:dict(network=rnd(r[23]),operator=rnd(r[24])) for m,r in zip(window,rows)}
detail['total_3m']={name:rnd(sum(r[i] for r in rows)) for name,i in
    [('operator_fee',22),('operator_cost',21),('network',23),('operator',24)]}

out=dict(scenario='SIM-314',checks='PASS',unit='PLN net',start=start,finish=finish,
         bands='Mature months only, per-store mean <180000, 180000 through 200000 inclusive, >200000',
         risk_window=window,full_months_all_ages=all_stores,descriptive=full,
         earlier_cut=before,non_overlapping=frozen,example=detail)
(root/'evidence').mkdir(exist_ok=True)
(root/'evidence'/'case77.json').write_text(json.dumps(out,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
print(out['checks'],detail['store'],detail['lfl_pct'],detail['total_3m'])
