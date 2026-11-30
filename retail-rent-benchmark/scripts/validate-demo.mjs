// Repeatable end-to-end validation suite for the MetroFresh Retail Rent Benchmark PBIP snapshot.
// Usage:
//   node scripts/validate-demo.mjs              (verifies CSVs, spatial math, histograms, embedded GZip M snapshot, PBIR/TMDL bindings, WCAG, & DAX parity)
//   node scripts/validate-demo.mjs --write-dax  (regenerates tests/benchmark-regression.dax from the current CSV snapshot, then runs all checks)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { gunzipSync } from 'node:zlib';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = path.join(root, 'data');
const report = path.join(root, 'Retail Rent Benchmark.Report', 'definition');
const model = path.join(root, 'Retail Rent Benchmark.SemanticModel', 'definition');
const text = (file) => fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
const json = (file) => JSON.parse(text(file));
const extension = (dir, suffix) => fs.readdirSync(dir).filter((name) => name.endsWith(suffix)).sort();

function csv(name) {
  const input = text(path.join(data, name + '.csv'));
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (ch === '"' && quoted && input[i + 1] === '"') {
      cell += '"';
      i++;
    } else if (ch === '"') {
      quoted = !quoted;
    } else if (ch === ',' && !quoted) {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' && !quoted) {
      rows.push([...row, cell.replace(/\r$/, '')]);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (row.length || cell.length) rows.push([...row, cell.replace(/\r$/, '')]);
  assert(!quoted, name + ' has an unclosed quoted field');
  const fields = rows.shift();
  return rows.map((values) => {
    assert.equal(values.length, fields.length, name + ': ragged row');
    return Object.fromEntries(fields.map((key, i) => [key, values[i]]));
  });
}

function group(rows, key) {
  const groups = new Map();
  for (const row of rows) {
    const value = row[key];
    if (!groups.has(value)) groups.set(value, []);
    groups.get(value).push(row);
  }
  return groups;
}

const mean = (values) => (values.length ? values.reduce((a, b) => a + b, 0) / values.length : null);
const locations = csv('dim_location');
const regionCodes = new Set(csv('dim_region').map((r) => r.TerytCode));
const siteIDs = new Set(locations.map((r) => r.LocationID));
const cohortTypes = [
  ['Open', 'fact_open_stores', 'PeerStoreCode', 'Open Stores', 'DimOpenHistBin'],
  ['Similar', 'fact_similar_stores', 'SimilarStoreCode', 'Similar Stores', 'DimSimilarHistBin'],
  ['Projects', 'fact_approved_projects', 'ProjectCode', 'Projects', 'DimProjectsHistBin'],
  ['Listings', 'fact_market_listings', 'ListingID', 'Listings', 'DimListingsHistBin']
];
const cohorts = cohortTypes.map(([name, file, key, prefix, bins]) => {
  const rows = csv(file);
  return { name, key, prefix, bins, rows, sites: group(rows, 'LocationID') };
});
const [open, similar, projects, listings] = cohorts;

function eligibleRent(site) {
  const sources = {
    'Under Evaluation': 'Offer',
    'IC Approved': 'Application',
    'Lease Negotiation': 'Application',
    'Open Store': 'Contract'
  };
  const source = sources[site.StoreStatus];
  assert(source, 'Unexpected stage: ' + site.StoreStatus);
  const perSqm = Number(site[source + 'RentPerSqm']);
  const total = Number(site[source + 'RentTotal']);
  assert(
    perSqm > 0 && total > 0 && Math.abs(total - perSqm * Number(site.TotalAreaSqm)) < 0.011,
    site.LocationIDText + ' reference rent'
  );
  if (site.StoreStatus !== 'Open Store') assert.equal(site.ContractRentPerSqm, '', site.LocationIDText + ' unsigned contract');
  if (site.StoreStatus === 'Under Evaluation') {
    assert.equal(site.ApprovalDate, '');
    assert.equal(site.ApplicationRentPerSqm, '');
  } else {
    assert(site.ApprovalDate >= site.CreatedDate && site.ApprovalDate <= '2026-11-01', site.LocationIDText + ' approval date');
  }
  return { perSqm, total };
}

function distanceMeters(a, b) {
  const radians = (d) => (Number(d) * Math.PI) / 180;
  const dLat = radians(b.Latitude - a.Latitude);
  const dLon = radians(b.Longitude - a.Longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(radians(a.Latitude)) * Math.cos(radians(b.Latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(Math.min(1, h)));
}

function spatialChecks() {
  assert.equal(siteIDs.size, locations.length);
  for (const site of locations) {
    eligibleRent(site);
    assert(regionCodes.has(site.TerytCode));
  }
  const stores = new Map();
  const projectMaster = new Map();
  const listingMaster = new Map();
  for (const cohort of cohorts) {
    const master = cohort === projects ? projectMaster : cohort === listings ? listingMaster : stores;
    for (const [site, rows] of cohort.sites) {
      assert(siteIDs.has(site), 'Orphan ' + site);
      assert.equal(new Set(rows.map((row) => row[cohort.key])).size, rows.length, cohort.name + ' duplicate pair ' + site);
      for (const row of rows) {
        const id = row[cohort.key];
        const other = master.get(id);
        const attrs = [
          'City',
          'Latitude',
          'Longitude',
          'TotalAreaSqm',
          'SalesAreaSqm',
          'ContractRentPerSqm',
          'ContractRentTotal',
          'AskingRentPerSqm',
          'AskingRentTotal',
          'StreetAddress',
          'OpeningDate',
          'ApprovalDate',
          'LocationType',
          'PremisesType',
          'LocationFunctionCode',
          'ProjectStatus'
        ];
        if (other) {
          for (const field of attrs) assert.equal(row[field], other[field], id + ': inconsistent ' + field);
        }
        master.set(id, row);
        const unit = Number(row.ContractRentPerSqm || row.AskingRentPerSqm);
        const total = Number(row.ContractRentTotal || row.AskingRentTotal);
        assert(unit > 0 && Math.abs(total - unit * Number(row.TotalAreaSqm)) <= 0.011, id + ': inconsistent total rent');
      }
    }
  }
  let comparisons = 0;
  for (const [cohort, master] of [
    [open, stores],
    [projects, projectMaster],
    [listings, listingMaster]
  ]) {
    for (const site of locations) {
      const rows = cohort.sites.get(site.LocationID) ?? [];
      const distances = new Map(Array.from(master, ([id, peer]) => [id, distanceMeters(site, peer)]));
      for (const row of rows) {
        assert.equal(Number(row.DistanceMeters), Math.ceil(distances.get(row[cohort.key])), row[cohort.key] + ': distance');
      }
      for (const radius of [0, 500, 1000, 5000, 10000]) {
        const expected = [...distances]
          .filter(([id, d]) => Math.ceil(d) <= radius && id !== site.StoreCode)
          .map(([id]) => id)
          .sort();
        const actual = rows
          .filter((r) => Number(r.DistanceMeters) <= radius)
          .map((r) => r[cohort.key])
          .sort();
        assert.deepEqual(actual, expected, cohort.name + ' ' + site.LocationIDText + ' radius ' + radius);
        comparisons++;
      }
    }
  }
  for (const site of locations) {
    const peers = [...similar.sites.get(site.LocationID)].sort((a, b) => Number(a.SimilarityRank) - Number(b.SimilarityRank));
    assert.equal(peers.length, 25);
    peers.forEach((row, i) => {
      assert.equal(Number(row.SimilarityRank), i + 1);
      assert.equal(row.SimilarityBand, i < 5 ? 'Top 5' : i < 10 ? 'Top 6-10' : i < 20 ? 'Top 11-20' : 'Top 21-25');
      if (i) assert(Number(peers[i - 1].SimilarityIndex) >= Number(row.SimilarityIndex));
      assert(regionCodes.has(row.TerytCode));
    });
  }
  return comparisons;
}

function ledger(file) {
  const periods = ['2026-5', '2026-6', '2026-7', '2026-8', '2026-9', '2026-10'];
  return new Map(
    [...group(csv(file), 'PeerStoreCode')].map(([id, rows]) => {
      assert.deepEqual(
        rows.map((r) => r.Year + '-' + Number(r.Month)).sort(),
        [...periods].sort(),
        id + ': periods'
      );
      return [
        id,
        {
          rate: mean(rows.map((r) => Number(r.ActualRentPerSqm))),
          total: mean(rows.map((r) => Number(r.ActualMonthlyRent)))
        }
      ];
    })
  );
}
const openHistory = ledger('fact_store_rent_history');
const similarHistory = ledger('fact_similar_rent_history');
for (const [id, record] of similarHistory) {
  if (openHistory.has(id)) assert.deepEqual(record, openHistory.get(id), 'Shared ledger ' + id);
}

function value(cohort, row, metric, actual) {
  if (actual) {
    const record = (cohort === open ? openHistory : similarHistory).get(row[cohort.key]);
    assert(record, 'Missing ledger ' + row[cohort.key]);
    return record[metric];
  }
  const field = (cohort === listings ? 'AskingRent' : 'ContractRent') + (metric === 'rate' ? 'PerSqm' : 'Total');
  return Number(row[field]);
}

function percentile(values, p) {
  const index = (values.length - 1) * p;
  const lower = Math.floor(index);
  const upper = Math.ceil(index);
  return values[lower] + (values[upper] - values[lower]) * (index - lower);
}

// Independent interval membership check matching full-range [Min, Max] Freedman-Diaconis bins.
function histogram(points) {
  if (!points.length) return [];
  const sorted = points.map((x) => x.v).sort((a, b) => a - b);
  const lo = sorted[0];
  const hi = sorted.at(-1);
  const span = hi - lo;
  if (span === 0) return [{ lo, hi, items: points }];
  const iqr = percentile(sorted, 0.75) - percentile(sorted, 0.25);
  const width = iqr > 0 ? (2 * iqr) / Math.cbrt(points.length) : span / 6;
  const n = Math.min(8, Math.max(4, Math.round(span / width)));
  const bounds = Array.from({ length: n + 1 }, (_, i) => (i === n ? hi : lo + i * (span / n)));
  return bounds.slice(0, -1).map((left, i) => ({
    lo: left,
    hi: bounds[i + 1],
    items: points.filter((p) => p.v >= left && (i === n - 1 ? p.v <= hi : p.v < bounds[i + 1]))
  }));
}

function histogramChecks() {
  const counters = { contexts: 0, empty: 0, singleton: 0, tailBeyondP95: 0 };
  for (const site of locations) {
    for (const cohort of cohorts) {
      const rows = cohort.sites.get(site.LocationID) ?? [];
      const operating = cohort === open || cohort === similar;
      const nearby = (r, radius) => cohort === similar || Number(r.DistanceMeters) <= radius;
      const topFive = (r) => cohort !== similar || Number(r.SimilarityRank) <= 5;
      const young = (r) => !operating || Number(r.StoreAgeMonths) <= 12;
      const smallArea = (r) => cohort === listings || Number(r.SalesAreaSqm) <= 80;
      const scopes = [
        rows,
        rows.filter((r) => nearby(r, 500)),
        rows.filter((r) => nearby(r, 1000)),
        rows.filter((r) => nearby(r, 5000)),
        rows.filter(topFive),
        rows.filter(young),
        rows.filter(smallArea),
        rows.filter((r) => cohort === listings || r.LocationType === 'High Street'),
        rows.filter((r) => nearby(r, 1000) && topFive(r) && young(r) && smallArea(r))
      ];
      for (const scope of scopes) {
        for (const metric of ['rate', 'total']) {
          for (const actual of operating ? [false, true] : [false]) {
            const points = scope.map((row) => ({ id: row[cohort.key], v: value(cohort, row, metric, actual) }));
            const bins = histogram(points);
            const items = bins.flatMap((b) => b.items);
            assert.equal(items.length, points.length);
            assert.equal(new Set(items.map((p) => p.id)).size, points.length, 'Peer belongs to multiple bins');
            counters.contexts++;
            if (!points.length) {
              counters.empty++;
              continue;
            }
            if (points.length === 1) counters.singleton++;
            const amounts = points.map((p) => p.v).sort((a, b) => a - b);
            assert.equal(bins.at(-1).hi, amounts.at(-1), 'Last bar must reach actual maximum');
            if (points.length > 10 && percentile(amounts, 0.95) < amounts.at(-1)) counters.tailBeyondP95++;
          }
        }
      }
    }
  }
  return counters;
}

function embeddedSnapshot() {
  const fileNames = extension(data, '.csv');
  const source = text(path.join(model, 'expressions.tmdl'));
  assert.match(source, /expression DataFolderPath = ""/);
  assert.match(source, /else\s+File\.Contents\(/);
  assert(!/try\s+File\.Contents/i.test(source), 'External-folder failures must be surfaced');
  const fields = [...source.matchAll(/#"([^"]+\.csv)"\s*=\s*\{([^}]*)\}/g)];
  assert.deepEqual(
    fields.map((f) => f[1]).sort(),
    fileNames
  );
  for (const [, name, chunks] of fields) {
    const compressed = [...chunks.matchAll(/"([+/=a-zA-Z0-9]+)"/g)].map((m) => m[1]).join('');
    assert(
      gunzipSync(Buffer.from(compressed, 'base64')).equals(fs.readFileSync(path.join(data, name))),
      name + ': embedded snapshot differs'
    );
  }
  const tables = path.join(model, 'tables');
  const inputs = new Set();
  for (const file of extension(tables, '.tmdl')) {
    const definition = text(path.join(tables, file));
    assert(!definition.includes('File.Contents('), file + ': partition bypasses the shared snapshot reader');
    for (const match of definition.matchAll(/ReadBenchmarkCsv\("([^"]+\.csv)"\)/g)) inputs.add(match[1]);
  }
  assert.deepEqual([...inputs].sort(), fileNames, 'Every bundled CSV must be reached by a partition');
  return fileNames;
}

function regenerate(fileNames) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'retail-rent-check-'));
  try {
    const scripts = path.join(temp, 'scripts');
    fs.mkdirSync(scripts);
    fs.mkdirSync(path.join(temp, 'Retail Rent Benchmark.SemanticModel', 'definition'), { recursive: true });
    for (const name of ['generate-data.mjs', 'pack-snapshot.mjs']) {
      fs.copyFileSync(path.join(root, 'scripts', name), path.join(scripts, name));
    }
    execFileSync(process.execPath, [path.join(scripts, 'generate-data.mjs')], { cwd: temp, stdio: 'pipe' });
    for (const name of fileNames) {
      const fixture = fs.readFileSync(path.join(data, name));
      assert(fixture.equals(fs.readFileSync(path.join(temp, 'data', name))), name + ': regeneration differs');
    }
  } finally {
    assert.equal(path.dirname(path.resolve(temp)), path.resolve(os.tmpdir()));
    assert(path.basename(temp).startsWith('retail-rent-check-'));
    fs.rmSync(temp, { recursive: true, force: true });
  }
}

function contrastRatio(hexA, hexB) {
  const lum = (hex) => {
    const clean = hex.replace('#', '');
    const [r, g, b] = [0, 2, 4].map((idx) => {
      const c = parseInt(clean.slice(idx, idx + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const l1 = lum(hexA);
  const l2 = lum(hexB);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function walk(obj, visit) {
  if (obj && typeof obj === 'object') {
    visit(obj);
    for (const v of Object.values(obj)) walk(v, visit);
  }
}
const unquote = (s) => s?.replace(/^'|'$/g, '').replaceAll("''", "'");
const literal = (obj) => unquote(obj?.expr?.Literal?.Value);

function modelFields() {
  const fields = new Map();
  for (const name of extension(path.join(model, 'tables'), '.tmdl')) {
    const doc = text(path.join(model, 'tables', name));
    const table = unquote(doc.match(/^table (.+)$/m)[1].trim());
    const attrs = new Set();
    for (const m of doc.matchAll(/^\t(?:column|measure)\s+('(?:[^']|'')+'|[^\s=]+)/gm)) attrs.add(unquote(m[1]));
    fields.set(table, attrs);
  }
  return fields;
}

function projectDefinitions() {
  assert(contrastRatio('#1A1A1A', '#D9822B') >= 4.5, 'Amber candidate badge contrast must meet WCAG AA');
  const measuresTmdl = text(path.join(model, 'tables', '_Measures.tmdl'));
  assert(measuresTmdl.includes('"#1A1A1A"'), 'Selected Location Profile Font Color must use WCAG-compliant #1A1A1A');
  const relationshipsTmdl = text(path.join(model, 'relationships.tmdl'));
  assert(!relationshipsTmdl.includes('Rel_ApprovedProjects_StoreAge'), 'Projects must not bind to operating store age slicer');

  const pageFolder = path.join(report, 'pages');
  const bookFolder = path.join(report, 'bookmarks');
  const pageIds = json(path.join(pageFolder, 'pages.json')).pageOrder;
  const defs = modelFields();
  let visualCount = 0;
  let bookmarks = 0;
  let actions = 0;
  let fieldRefs = 0;
  let binSources = 0;
  let binTargets = 0;
  const pages = new Map();
  const bookOwners = new Map();
  const nav = [];
  for (const pageId of pageIds) {
    const dir = path.join(pageFolder, pageId);
    const page = json(path.join(dir, 'page.json'));
    assert.equal(page.name, pageId);
    const visuals = new Set();
    const binPage = page.pageBinding?.parameters?.some((x) => x.fieldExpr?.Column?.Property === 'BinIndex');
    const detailSlicers = [];
    for (const id of fs.readdirSync(path.join(dir, 'visuals'))) {
      const visual = json(path.join(dir, 'visuals', id, 'visual.json'));
      assert.equal(visual.name, id);
      visuals.add(id);
      visualCount++;
      if (binPage && /slicer/i.test(visual.visual?.visualType)) {
        const projections = Object.values(visual.visual.query.queryState).flatMap((role) => role.projections);
        detailSlicers.push(...projections.map((p) => p.queryRef));
      }
      let hasBins = false;
      walk(visual, (node) => {
        for (const key of ['Column', 'Measure']) {
          const bind = node[key];
          const table = bind?.Expression?.SourceRef?.Entity;
          if (table && bind.Property) {
            assert(defs.get(table)?.has(bind.Property), id + ' missing ' + table + '[' + bind.Property + ']');
            assert.notEqual(bind.Property, 'ListingUrl', id + ' must not expose placeholder ListingUrl');
            if (bind.Property === 'BinIndex') hasBins = true;
            fieldRefs++;
          }
        }
        if (node.jsonSpec) {
          const spec = literal(node.jsonSpec);
          if (spec) JSON.parse(spec);
        }
        if (node.bookmark) nav.push([pageId, 'bookmark', literal(node.bookmark)]);
        if (node.drillthroughSection) nav.push([pageId, 'page', literal(node.drillthroughSection)]);
        if (literal(node.type) === 'PageNavigation' && node.navigationSection) {
          nav.push([pageId, 'page', literal(node.navigationSection)]);
        }
      });
      if (hasBins && visual.visual?.visualType.startsWith('deneb')) binSources++;
    }
    pages.set(pageId, visuals);
    if (binPage) {
      binTargets++;
      assert.deepEqual(
        detailSlicers,
        ['DimRentVariantDetail.RentVariant'],
        page.displayName + ': a source-changing slicer would redefine the peer set'
      );
      assert.notEqual(page.pageBinding.acceptsFilterContext, 'None', page.displayName + ': keep source filters');
    }
  }
  for (const file of extension(bookFolder, '.bookmark.json')) {
    const b = json(path.join(bookFolder, file));
    const page = b.explorationState.activeSection;
    assert(pages.has(page), b.name + ': missing active page');
    bookmarks++;
    bookOwners.set(b.name, page);
    for (const id of b.options.targetVisualNames ?? []) assert(pages.get(page).has(id), b.name + ': missing target visual ' + id);
    for (const [sec, state] of Object.entries(b.explorationState.sections)) {
      for (const id of Object.keys(state.visualContainers ?? {})) assert(pages.get(sec)?.has(id), b.name + ': missing state visual ' + id);
    }
  }
  for (const [page, type, id] of nav) {
    if (type === 'page') assert(pages.has(id), 'Missing navigation page ' + id);
    if (type === 'bookmark') assert.equal(bookOwners.get(id), page, 'Missing bookmark for current page: ' + id);
    actions++;
  }
  for (const item of json(path.join(bookFolder, 'bookmarks.json')).items) {
    for (const leaf of item.children ?? [item.name]) assert(bookOwners.has(leaf), 'Missing ordered bookmark ' + leaf);
  }
  assert.equal(binSources, 8, 'Expected four Deneb histogram sources on Executive One-Pager and four on Benchmark views');
  assert.equal(binTargets, 4, 'Expected one histogram-detail target page per cohort');
  return {
    pages: pages.size,
    visuals: visualCount,
    bookmarks,
    actionsWithTarget: actions,
    modelFieldReferences: fieldRefs,
    histogramSources: binSources,
    binDetailPages: binTargets
  };
}

function daxRegression() {
  const site = locations.find((s) => s.LocationID === '10001');
  const rows = (cohort) => cohort.sites.get(site.LocationID) ?? [];
  const expected = [];
  function add(label, expression, answer) {
    expected.push({ label, expression, answer });
  }
  const siteFilter = 'DimLocation[LocationID] = ' + site.LocationID;
  const scope = (expr, ...filters) => 'CALCULATE(' + [expr, siteFilter, ...filters].join(', ') + ')';
  const monthly = 'DimRentVariant[RentVariant] = "Total Monthly Rent"';

  for (const status of ['Under Evaluation', 'IC Approved', 'Lease Negotiation', 'Open Store']) {
    const candidate = locations.find((r) => r.StoreStatus === status);
    assert(candidate, 'Stage without a positive regression case: ' + status);
    const basis = eligibleRent(candidate);
    const loc = 'DimLocation[LocationID] = ' + candidate.LocationID;
    add(candidate.LocationIDText + ' / ' + status + ' / rate', 'CALCULATE([Benchmark Location Rent], ' + loc + ')', basis.perSqm);
    add(
      candidate.LocationIDText + ' / ' + status + ' / total',
      'CALCULATE([Benchmark Location Rent], ' + loc + ', ' + monthly + ')',
      basis.total
    );
  }

  for (const cohort of cohorts) {
    const rents = rows(cohort)
      .map((row) => value(cohort, row, 'rate', false))
      .sort((a, b) => a - b);
    for (const radius of [0, 500, 1000, 5000, 10000]) {
      const n = cohort === similar ? rents.length : rows(cohort).filter((r) => Number(r.DistanceMeters) <= radius).length;
      add(cohort.name + ' / radius ' + radius, scope('[' + cohort.prefix + ' Count]', 'DimBuffer[BufferMeters] <= ' + radius), n);
    }
    add(cohort.name + ' / mean rate', scope('[' + cohort.prefix + ' Avg Rent]'), mean(rents));
    add(cohort.name + ' / median rate', scope('[' + cohort.prefix + ' Median Rent]'), percentile(rents, 0.5));
    add(
      cohort.name + ' / mean monthly',
      scope('[' + cohort.prefix + ' Avg Rent]', monthly),
      mean(rows(cohort).map((row) => value(cohort, row, 'total', false)))
    );
    const index = cohort.bins + '[BinIndex]';
    add(cohort.name + ' / sum of bins', scope('SUMX(VALUES(' + index + '), [' + cohort.prefix + ' Hist Bin Count])'), rents.length);
    add(cohort.name + ' / rightmost bar', scope('MAXX(VALUES(' + index + '), [' + cohort.prefix + ' Hist Bin High])'), rents.at(-1));
    add(
      cohort.name + ' / ranking order blank in Total row',
      'IF(ISBLANK(' + scope('[' + cohort.prefix + ' Ranking Order Value]') + '), 1, 0)',
      1
    );
  }

  for (const cohort of [open, similar]) {
    add(
      cohort.name + ' / ledger rate',
      scope('[' + cohort.prefix + ' Avg Rent]', 'DimRentSource[RentSource] = "Last 6M Actual Rent"'),
      mean(rows(cohort).map((r) => value(cohort, r, 'rate', true)))
    );
  }
  add('Similar / Top 5', scope('[Similar Stores Count]', 'DimSimilarityBand[SimilarityBand] = "Top 5"'), 5);
  add('Projects / operating age has no effect', scope('[Projects Count]', 'DimStoreAge[StoreAgeMonths] >= 36'), rows(projects).length);

  for (const cohort of cohorts) {
    const count = cohort === listings ? rows(cohort).length : rows(cohort).filter((peer) => Number(peer.SalesAreaSqm) <= 80).length;
    add(cohort.name + ' / exact sales area up to 80 m2', scope('[' + cohort.prefix + ' Count]', 'DimSalesArea[SalesAreaSqm] <= 80'), count);
  }

  const listing = rows(listings)[0];
  const listingFilter = 'FactMarketListings[ListingID] = "' + listing.ListingID + '"';
  add('Listing ID alone / drawer count', scope('[Active Workspace Peer Filter Count]', listingFilter), 1);
  add('Listing ID alone / listings remaining', scope('[Listings Count]', listingFilter), 1);
  add('Listing ID alone / corresponding mean', scope('[Listings Avg Rent]', listingFilter), Number(listing.AskingRentPerSqm));
  add('Listing ID alone / Open unaffected', scope('[Open Stores Count]', listingFilter), rows(open).length);

  const points = rows(open).map((row) => ({
    id: row[open.key],
    v: value(open, row, 'rate', false),
    total: value(open, row, 'total', false)
  }));
  const first = histogram(points)[0].items;
  const firstBin = 'DimOpenHistBin[BinIndex] = 1';
  add('Open / first bin count', scope('[Open Stores Detail Count]', firstBin), first.length);
  add('Open / first bin ranking Total rent', scope('[Open Stores Ranking Peer Rent]', firstBin), mean(first.map((p) => p.v)));
  add(
    'Open / original bin shown in monthly PLN',
    scope('[Open Stores Detail Avg Rent]', firstBin, 'DimRentVariantDetail[RentVariant] = "Total Monthly Rent"'),
    mean(first.map((p) => p.total))
  );
  const exactIds = first.map((p) => '"' + p.id + '"').join(', ');
  const compareSets =
    'VAR Peers = CALCULATETABLE(FILTER(SUMMARIZECOLUMNS(FactOpenStores[PeerStoreCode], "KeepRow", [Open Stores In Selected Hist Bin]), [KeepRow] = 1), ' +
    siteFilter +
    ', ' +
    firstBin +
    ')\n' +
    '        VAR ActualIDs = SELECTCOLUMNS(Peers, "ID", FactOpenStores[PeerStoreCode])\n' +
    '        VAR ExpectedIDs = { ' +
    exactIds +
    ' }\n' +
    '        RETURN COALESCE(COUNTROWS(EXCEPT(ActualIDs, ExpectedIDs)), 0) + COALESCE(COUNTROWS(EXCEPT(ExpectedIDs, ActualIDs)), 0)';
  add('Open / bin 1 symmetric difference', compareSets, 0);

  const rowText = expected.map(({ label, expression, answer }, i) => {
    assert(Number.isFinite(answer), label);
    const prefix = String(i + 1).padStart(2, '0') + ' ';
    return '    ROW("Test", "' + prefix + label + '", "Expected", ' + String(Number(answer.toFixed(8))) + ', "Observed", ' + expression + ')';
  });
  return [
    '// Run this read-only query in DAX Query View after refreshing the bundled snapshot.',
    '// Expected values come directly from the CSVs. Numeric tolerance covers four-decimal currency typing.',
    'EVALUATE',
    'VAR Checks = UNION(',
    '  ' + rowText.join(',\n  '),
    ')',
    'RETURN',
    '    ADDCOLUMNS(Checks, "Pass", NOT ISBLANK([Observed]) && ABS([Observed] - [Expected]) < 0.00011)',
    'ORDER BY [Test]',
    ''
  ].join('\n');
}

const args = process.argv.slice(2);
assert(args.every((arg) => arg === '--write-dax'), 'Supported option: --write-dax');
const reference = daxRegression();
const queryPath = path.join(root, 'tests', 'benchmark-regression.dax');
if (args.includes('--write-dax')) {
  fs.mkdirSync(path.dirname(queryPath), { recursive: true });
  fs.writeFileSync(queryPath, reference, 'utf8');
}
assert.equal(text(queryPath).replace(/\r\n/g, '\n'), reference, 'DAX expected values differ; run with --write-dax to sync');
const fileNames = embeddedSnapshot();
regenerate(fileNames);
console.log(
  JSON.stringify(
    {
      candidates: locations.length,
      rows: Object.fromEntries(cohorts.map((c) => [c.name, c.rows.length])),
      exactSpatialComparisons: spatialChecks(),
      histogramScenarios: histogramChecks(),
      embeddedAndRegeneratedCSVs: fileNames.length,
      ...projectDefinitions(),
      preparedDaxChecks: (reference.match(/ROW\("Test"/g) ?? []).length
    },
    null,
    2
  )
);
