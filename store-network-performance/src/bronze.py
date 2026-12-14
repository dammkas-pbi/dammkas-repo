import tempfile
with (BASE/'inventory.csv').open(encoding='utf8') as fp:
 entries=list(csv.DictReader(fp))
manifest={e['path']:e for e in entries}
order=list(CUT)
bounds={b:('' if i==0 else CUT[order[i-1]],CUT[b]) for i,b in enumerate(order)}
require(len(entries)==len(manifest)==140 and set(manifest)==set(PROOF)=={b+'/'+filename(f) for b in CUT for f in FEEDS},'Q01.inventory')
require(all(int(e['rows'])==PROOF[p][0] and p==e['batch']+'/'+filename(e['feed']) for p,e in manifest.items()),'Q01.contract')
def checked(path,content):
 e=manifest[path];b=e['batch'];f=e['feed']
 require(digest(content)==e['sha256'],'Q01.hash.'+path)
 with tempfile.TemporaryDirectory() as td:
  local=Path(td)/filename(f)
  local.write_bytes(content)
  records=load(local,f)
 require(len(records)==int(e['rows']),'Q01.rows.'+path)
 start,cut=bounds[b]
 for r in records:
  require(r['scenario_id']=='SIM-314' and r['batch_id']==b and start<r['known_at'][:10]<=cut and r['known_at']<=r['ingested_at'],'Q01.scope')
  key=digest(canonical([f]+[r[k] for k in FEEDS[f]['key']]).encode())
  yield (r['scenario_id'],b,f,key,r['row_hash'],canonical(r),path,e['sha256'],r['known_at'],r['op'],r['schema_version'],r['ingested_at'])
def decode(file):
 path='/'.join(file.path.split('/')[-2:])
 require(path in manifest,'Q01.unexpected.'+path)
 yield from checked(path,bytes(file.content))
