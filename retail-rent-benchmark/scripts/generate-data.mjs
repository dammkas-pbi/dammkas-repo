// Deterministic synthetic dataset generator for MetroFresh Express - Retail Rent Benchmark
// Guarantees:
//  - Single immutable physical coordinate & rent master per store, project, and listing
//  - Complete Haversine spatial join within 10,000 m (10 km) matching Snowflake ST_DWITHIN(..., 10000)
//  - Stage-specific candidate Rent Basis (Landlord offer / IC application / Signed contract)
//  - Non-rent weighted Euclidean lookalike ranking (Top 25 nationwide)
//  - 6 closed ledger months (2026-05 .. 2026-10) prior to 2026-11-01 snapshot
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { packSnapshot } from './pack-snapshot.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const outDir = path.join(projectRoot, 'data');
fs.mkdirSync(outDir, { recursive: true });

// Seeded PRNG (Mulberry32) for 100% deterministic byte-for-byte reproducibility
function createRng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rng = createRng(20261126);

function randBetween(min, max) {
  return min + rng() * (max - min);
}
function randInt(min, max) {
  return Math.floor(randBetween(min, max + 1));
}
function pick(arr) {
  return arr[Math.floor(rng() * arr.length)];
}
function randNormal(mean, std) {
  let u = 0;
  let v = 0;
  while (u === 0) u = rng();
  while (v === 0) v = rng();
  const z = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  return mean + z * std;
}
const round2 = (n) => Math.round(n * 100) / 100;
const round4 = (n) => Math.round(n * 10000) / 10000;
const round5 = (n) => Math.round(n * 100000) / 100000;

// Exact Haversine distance in floating-point meters; whole-meter key uses Math.ceil so <= R is exact
function haversineExactMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const toRad = (d) => (Number(d) * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(Math.min(1, a)));
}

function offsetLatLon(lat, lon, distMeters) {
  const bearing = randBetween(0, 2 * Math.PI);
  const dLat = (distMeters * Math.cos(bearing)) / 111320;
  const dLon = (distMeters * Math.sin(bearing)) / (111320 * Math.cos((lat * Math.PI) / 180));
  return { lat: round5(lat + dLat), lon: round5(lon + dLon) };
}

function csvEscape(v) {
  if (v === null || v === undefined) return '';
  const s = String(v);
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return '"' + s.replace(/"/g, '""') + '"';
  }
  return s;
}

function writeCsv(filename, headers, rows) {
  const lines = [headers.join(',')];
  for (const r of rows) {
    lines.push(headers.map((h) => csvEscape(r[h])).join(','));
  }
  fs.writeFileSync(path.join(outDir, filename), lines.join('\n'), 'utf8');
  console.log(`Wrote ${filename}: ${rows.length} rows`);
}

// 1. Regions (all 16 Polish voivodeships with 2-digit TERYT prefixes)
const regions = [
  { TerytCode: '02', Voivodeship: 'Lower Silesia' },
  { TerytCode: '04', Voivodeship: 'Kuyavia-Pomerania' },
  { TerytCode: '06', Voivodeship: 'Lublin' },
  { TerytCode: '08', Voivodeship: 'Lubusz' },
  { TerytCode: '10', Voivodeship: 'Lodz' },
  { TerytCode: '12', Voivodeship: 'Lesser Poland' },
  { TerytCode: '14', Voivodeship: 'Masovia' },
  { TerytCode: '16', Voivodeship: 'Opole' },
  { TerytCode: '18', Voivodeship: 'Subcarpathia' },
  { TerytCode: '20', Voivodeship: 'Podlaskie' },
  { TerytCode: '22', Voivodeship: 'Pomerania' },
  { TerytCode: '24', Voivodeship: 'Silesia' },
  { TerytCode: '26', Voivodeship: 'Swietokrzyskie' },
  { TerytCode: '28', Voivodeship: 'Warmia-Masuria' },
  { TerytCode: '30', Voivodeship: 'Greater Poland' },
  { TerytCode: '32', Voivodeship: 'West Pomerania' }
];
writeCsv('dim_region.csv', ['TerytCode', 'Voivodeship'], regions);

const cities = [
  { city: 'Warsaw', teryt: '14', voiv: 'Masovia', lat: 52.2297, lon: 21.0122, baseRent: 138, count: 10 },
  { city: 'Krakow', teryt: '12', voiv: 'Lesser Poland', lat: 50.0647, lon: 19.9450, baseRent: 114, count: 7 },
  { city: 'Wroclaw', teryt: '02', voiv: 'Lower Silesia', lat: 51.1079, lon: 17.0385, baseRent: 110, count: 6 },
  { city: 'Gdansk', teryt: '22', voiv: 'Pomerania', lat: 54.3520, lon: 18.6466, baseRent: 112, count: 6 },
  { city: 'Poznan', teryt: '30', voiv: 'Greater Poland', lat: 52.4064, lon: 16.9252, baseRent: 102, count: 6 },
  { city: 'Katowice', teryt: '24', voiv: 'Silesia', lat: 50.2649, lon: 19.0238, baseRent: 96, count: 5 },
  { city: 'Lodz', teryt: '10', voiv: 'Lodz', lat: 51.7592, lon: 19.4560, baseRent: 91, count: 5 },
  { city: 'Szczecin', teryt: '32', voiv: 'West Pomerania', lat: 53.4285, lon: 14.5528, baseRent: 93, count: 4 },
  { city: 'Lublin', teryt: '06', voiv: 'Lublin', lat: 51.2465, lon: 22.5684, baseRent: 88, count: 3 },
  { city: 'Bydgoszcz', teryt: '04', voiv: 'Kuyavia-Pomerania', lat: 53.1235, lon: 18.0084, baseRent: 85, count: 3 },
  { city: 'Bialystok', teryt: '20', voiv: 'Podlaskie', lat: 53.1325, lon: 23.1688, baseRent: 83, count: 3 },
  { city: 'Rzeszow', teryt: '18', voiv: 'Subcarpathia', lat: 50.0412, lon: 21.9991, baseRent: 86, count: 2 }
];

const streetNames = [
  'Park Avenue', 'Oak Street', 'Maple Boulevard', 'Riverfront Lane', 'Market Square',
  'Central Avenue', 'Station Road', 'Garden Street', 'Linden Walk', 'Harbor Street',
  'Summit Avenue', 'Meadow Lane', 'Cedar Street', 'Northgate Road', 'Bridge Street',
  'Sunset Boulevard', 'Silver Birch Way', 'University Avenue', 'Mill Street', 'Promenade Walk',
  'Amber Street', 'Emerald Avenue', 'Hillcrest Road', 'Old Town Lane', 'Commerce Street'
];

const expansionManagers = [
  'Alex Kowalski', 'Maya Nowak', 'Lucas Wisniewski', 'Hannah Zielinska',
  'Daniel Mazur', 'Sofia Kaczmarek', 'Mateo Lewandowski', 'Clara Dabrowska'
];
const leasingManagers = [
  'Oliver Kaminski', 'Emma Wojcik', 'Nathan Szymanski', 'Julia Kozlowska',
  'Ethan Jankowski', 'Nina Wojciechowska'
];

const locationTypes = ['High Street', 'Residential Estate', 'Transit Hub', 'Office District', 'Retail Park'];
const locationTypeMultiplier = {
  'High Street': 1.15,
  'Transit Hub': 1.18,
  'Office District': 1.10,
  'Residential Estate': 0.94,
  'Retail Park': 0.88
};
const premisesTypes = ['Ground Floor Corner', 'Ground Floor Inline', 'Standalone Pavilion', 'Mixed-Use Arcade'];
const functionCodes = ['RES_HI', 'COMM_CTR', 'TRANSIT', 'OFFICE', 'SUBURB', 'MIXED'];
const statuses = ['Under Evaluation', 'IC Approved', 'Lease Negotiation', 'Open Store'];

const snapshot = new Date('2026-11-01T00:00:00Z');
const dayMs = 86400000;
const radiusMeters = 10000;
const ledgerMonths = Array.from({ length: 6 }, (_, index) =>
  new Date(Date.UTC(snapshot.getUTCFullYear(), snapshot.getUTCMonth() - 6 + index, 1))
);
const latestEligibleOpening = new Date(ledgerMonths[0].getTime() - dayMs);

const formatDate = (date) => date.toISOString().slice(0, 10);
function randomDate(first, last) {
  return new Date(first.getTime() + randInt(0, Math.floor((last - first) / dayMs)) * dayMs);
}
function monthsSince(date) {
  const months =
    (snapshot.getUTCFullYear() - date.getUTCFullYear()) * 12 +
    snapshot.getUTCMonth() - date.getUTCMonth();
  return months - Number(snapshot.getUTCDate() < date.getUTCDate());
}

// 2. Build 60 Candidate Locations (DimLocation) with stage-consistent Rent Basis
const locations = [];
let locIdCounter = 10001;

for (const c of cities) {
  for (let i = 0; i < c.count; i++) {
    const locId = locIdCounter++;
    const storeCode = `MF-${String(locId - 10000).padStart(4, '0')}`;
    const pos = offsetLatLon(c.lat, c.lon, randBetween(300, 4600));
    const locType = pick(locationTypes);
    const premType = pick(premisesTypes);
    const funcCode = pick(functionCodes);
    const status = i === 0 ? 'Under Evaluation' : pick(statuses);
    const totalArea = round2(randBetween(70, 140));
    const salesArea = round2(totalArea * randBetween(0.73, 0.83));
    const mult = locationTypeMultiplier[locType] * randBetween(0.86, 1.20);
    const rentPerSqm = round2(Math.max(58, c.baseRent * mult));
    const rentTotal = round2(rentPerSqm * totalArea);
    const appRentPerSqm = round2(rentPerSqm * randBetween(0.97, 1.03));
    const appRentTotal = round2(appRentPerSqm * totalArea);
    const offerRentPerSqm = round2(rentPerSqm * randBetween(1.02, 1.12));
    const offerRentTotal = round2(offerRentPerSqm * totalArea);
    const hasApproval = status !== 'Under Evaluation';
    const hasSignedLease = status === 'Open Store';
    const approvalLagDays = randInt(15, 75);
    const created = randomDate(
      new Date('2024-01-01T00:00:00Z'),
      new Date(snapshot.getTime() - (hasApproval ? approvalLagDays + 1 : 1) * dayMs)
    );
    const approval = hasApproval ? new Date(created.getTime() + approvalLagDays * dayMs) : null;

    locations.push({
      LocationID: locId,
      LocationIDText: `LOC-${locId}`,
      StoreCode: storeCode,
      City: c.city,
      StreetAddress: `${pick(streetNames)} ${randInt(2, 148)}`,
      Voivodeship: c.voiv,
      TerytCode: c.teryt,
      Latitude: pos.lat,
      Longitude: pos.lon,
      CreatedDate: formatDate(created),
      ApprovalDate: approval ? formatDate(approval) : null,
      StoreStatus: status,
      LocationType: locType,
      PremisesType: premType,
      LocationFunctionCode: funcCode,
      ExpansionManager: pick(expansionManagers),
      LeasingManager: pick(leasingManagers),
      TotalAreaSqm: totalArea,
      SalesAreaSqm: salesArea,
      ContractRentPerSqm: hasSignedLease ? rentPerSqm : null,
      ContractRentTotal: hasSignedLease ? rentTotal : null,
      ApplicationRentPerSqm: hasApproval ? appRentPerSqm : null,
      ApplicationRentTotal: hasApproval ? appRentTotal : null,
      OfferRentPerSqm: offerRentPerSqm,
      OfferRentTotal: offerRentTotal,
      AvgRentTotal: null,
      PhotoUrl: null,
      MapUrl: `https://www.openstreetmap.org/?mlat=${pos.lat}&mlon=${pos.lon}#map=16/${pos.lat}/${pos.lon}`
    });
  }
}

writeCsv(
  'dim_location.csv',
  [
    'LocationID', 'LocationIDText', 'StoreCode', 'City', 'StreetAddress',
    'Voivodeship', 'TerytCode', 'Latitude', 'Longitude', 'CreatedDate',
    'ApprovalDate', 'StoreStatus', 'LocationType', 'PremisesType',
    'LocationFunctionCode', 'ExpansionManager', 'LeasingManager',
    'TotalAreaSqm', 'SalesAreaSqm', 'ContractRentPerSqm', 'ContractRentTotal',
    'ApplicationRentPerSqm', 'ApplicationRentTotal', 'OfferRentPerSqm',
    'OfferRentTotal', 'AvgRentTotal', 'PhotoUrl', 'MapUrl'
  ],
  locations
);

function nearbyPairs(entities) {
  const pairs = [];
  for (const candidate of locations) {
    for (const entity of entities) {
      const exactDist = haversineExactMeters(
        candidate.Latitude,
        candidate.Longitude,
        entity.Latitude,
        entity.Longitude
      );
      if (exactDist <= radiusMeters) {
        pairs.push({ candidate, entity, distance: Math.ceil(exactDist) });
      }
    }
  }
  return pairs;
}

// 3. Immutable Physical Operating Store Pool (shared by Open Stores & Similar Stores!)
const storePool = [];
let openSeq = 1;
for (const c of cities) {
  const anchors = locations.filter((l) => l.City === c.city);
  const poolSize = Math.max(16, Math.round(c.count * 3.2));
  for (let i = 0; i < poolSize; i++) {
    const code = `OPN-${String(openSeq++).padStart(4, '0')}`;
    const anchor = anchors[i % anchors.length];
    const distSpread = i < anchors.length ? randBetween(220, 950) : randBetween(950, 7400);
    const pos = offsetLatLon(anchor.Latitude, anchor.Longitude, distSpread);
    const locType = pick(locationTypes);
    const premType = pick(premisesTypes);
    const funcCode = pick(functionCodes);
    const totalArea = round2(randBetween(62, 148));
    const salesArea = round2(totalArea * randBetween(0.72, 0.84));
    const meanRate = c.baseRent * locationTypeMultiplier[locType];
    const isOutlier = rng() < 0.06;
    const rentPerSqm = round2(
      Math.max(52, isOutlier ? meanRate * randBetween(1.38, 1.65) : randNormal(meanRate, meanRate * 0.14))
    );
    const rentTotal = round2(rentPerSqm * totalArea);
    const openDate = randomDate(new Date('2018-01-01T00:00:00Z'), latestEligibleOpening);
    const ageMonths = monthsSince(openDate);

    storePool.push({
      PeerStoreCode: code,
      City: c.city,
      StreetAddress: `${pick(streetNames)} ${randInt(1, 195)}`,
      TerytCode: c.teryt,
      Voivodeship: c.voiv,
      Latitude: pos.lat,
      Longitude: pos.lon,
      OpeningDate: formatDate(openDate),
      StoreAgeMonths: ageMonths,
      StoreAgeYears: round2(ageMonths / 12),
      LocationType: locType,
      PremisesType: premType,
      LocationFunctionCode: funcCode,
      TotalAreaSqm: totalArea,
      SalesAreaSqm: salesArea,
      ContractRentPerSqm: rentPerSqm,
      ContractRentTotal: rentTotal
    });
  }
}

const factOpenStores = nearbyPairs(storePool).map(({ candidate, entity: store, distance }) => ({
  ...store,
  LocationID: candidate.LocationID,
  CandidateStoreCode: candidate.StoreCode,
  DistanceMeters: distance,
  CityStoreLabel: `${store.City} - ${store.PeerStoreCode}`
}));
const usedOpenStoreCodes = new Set(factOpenStores.map((r) => r.PeerStoreCode));

writeCsv(
  'fact_open_stores.csv',
  [
    'LocationID', 'CandidateStoreCode', 'PeerStoreCode', 'City', 'StreetAddress',
    'TerytCode', 'Latitude', 'Longitude', 'DistanceMeters', 'OpeningDate',
    'StoreAgeMonths', 'StoreAgeYears', 'LocationType', 'PremisesType',
    'LocationFunctionCode', 'TotalAreaSqm', 'SalesAreaSqm',
    'ContractRentPerSqm', 'ContractRentTotal', 'CityStoreLabel'
  ],
  factOpenStores
);

// 4. FactSimilarStores (Top 25 nationwide by non-rent weighted Euclidean distance)
const factSimilarStores = [];
const usedSimilarCodes = new Set();

for (const loc of locations) {
  const scored = storePool.map((store) => {
    const totalAreaGap = (store.TotalAreaSqm - loc.TotalAreaSqm) / 100;
    const salesAreaGap = (store.SalesAreaSqm - loc.SalesAreaSqm) / 100;
    const dist = Math.sqrt(
      0.30 * totalAreaGap ** 2 +
      0.20 * salesAreaGap ** 2 +
      0.25 * Number(store.LocationType !== loc.LocationType) +
      0.15 * Number(store.PremisesType !== loc.PremisesType) +
      0.10 * Number(store.LocationFunctionCode !== loc.LocationFunctionCode)
    );
    return { store, dist, simIndex: round4(1 / (1 + dist)) };
  });
  scored.sort((a, b) => a.dist - b.dist || a.store.PeerStoreCode.localeCompare(b.store.PeerStoreCode, 'en'));
  const top25 = scored.slice(0, 25);

  top25.forEach((item, idx) => {
    const rank = idx + 1;
    const s = item.store;
    usedSimilarCodes.add(s.PeerStoreCode);
    const band = rank <= 5 ? 'Top 5' : rank <= 10 ? 'Top 6-10' : rank <= 20 ? 'Top 11-20' : 'Top 21-25';
    factSimilarStores.push({
      LocationID: loc.LocationID,
      SimilarStoreID: 50000 + Number(s.PeerStoreCode.slice(4)),
      SimilarStoreCode: s.PeerStoreCode,
      SimilarityRank: rank,
      SimilarityIndex: item.simIndex,
      SimilarityBand: band,
      City: s.City,
      StreetAddress: s.StreetAddress,
      TerytCode: s.TerytCode,
      Latitude: s.Latitude,
      Longitude: s.Longitude,
      OpeningDate: s.OpeningDate,
      StoreAgeMonths: s.StoreAgeMonths,
      StoreAgeYears: s.StoreAgeYears,
      LocationType: s.LocationType,
      PremisesType: s.PremisesType,
      LocationFunctionCode: s.LocationFunctionCode,
      TotalAreaSqm: s.TotalAreaSqm,
      SalesAreaSqm: s.SalesAreaSqm,
      ContractRentPerSqm: s.ContractRentPerSqm,
      ContractRentTotal: s.ContractRentTotal,
      CityStoreLabel: `${s.City} - ${s.PeerStoreCode}`
    });
  });
}

writeCsv(
  'fact_similar_stores.csv',
  [
    'LocationID', 'SimilarStoreID', 'SimilarStoreCode', 'SimilarityRank',
    'SimilarityIndex', 'SimilarityBand', 'City', 'StreetAddress', 'TerytCode',
    'Latitude', 'Longitude', 'OpeningDate', 'StoreAgeMonths', 'StoreAgeYears',
    'LocationType', 'PremisesType', 'LocationFunctionCode', 'TotalAreaSqm',
    'SalesAreaSqm', 'ContractRentPerSqm', 'ContractRentTotal', 'CityStoreLabel'
  ],
  factSimilarStores
);

// 5. Immutable Approved Projects Pool within 10,000 m
const projectPool = [];
let projSeq = 1;
const projStatuses = ['IC Approved', 'Lease Signed', 'Fit-Out In Progress'];

for (const c of cities) {
  const anchors = locations.filter((l) => l.City === c.city);
  const count = Math.max(12, Math.round(c.count * 2.4));
  for (let i = 0; i < count; i++) {
    const anchor = anchors[i % anchors.length];
    const distSpread = i < anchors.length ? randBetween(220, 950) : randBetween(950, 7400);
    const pt = offsetLatLon(anchor.Latitude, anchor.Longitude, distSpread);
    const projectId = 70000 + projSeq;
    const projectCode = `PRJ-${String(projSeq++).padStart(4, '0')}`;
    const locType = pick(locationTypes);
    const premType = pick(premisesTypes);
    const funcCode = pick(functionCodes);
    const totalArea = round2(randBetween(68, 142));
    const salesArea = round2(totalArea * randBetween(0.74, 0.83));
    const status = pick(projStatuses);
    const meanRate = c.baseRent * 1.03 * locationTypeMultiplier[locType];
    const rentPerSqm = round2(
      Math.max(58, rng() < 0.05 ? meanRate * randBetween(1.35, 1.58) : randNormal(meanRate, meanRate * 0.13))
    );
    const approvalDate = randomDate(new Date('2024-01-01T00:00:00Z'), new Date(snapshot.getTime() - dayMs));
    projectPool.push({
      ProjectID: projectId,
      ProjectCode: projectCode,
      City: c.city,
      StreetAddress: `${pick(streetNames)} ${randInt(3, 180)}`,
      Latitude: pt.lat,
      Longitude: pt.lon,
      ApprovalDate: formatDate(approvalDate),
      ProjectStatus: status,
      StoreAgeMonths: monthsSince(approvalDate),
      LocationType: locType,
      PremisesType: premType,
      LocationFunctionCode: funcCode,
      TotalAreaSqm: totalArea,
      SalesAreaSqm: salesArea,
      ContractRentPerSqm: rentPerSqm,
      ContractRentTotal: round2(rentPerSqm * totalArea),
      CityProjectLabel: `${c.city} - ${projectCode}`
    });
  }
}

const factApprovedProjects = nearbyPairs(projectPool).map(({ candidate, entity, distance }) => ({
  ...entity,
  LocationID: candidate.LocationID,
  DistanceMeters: distance
}));

writeCsv(
  'fact_approved_projects.csv',
  [
    'LocationID', 'ProjectID', 'ProjectCode', 'City', 'StreetAddress',
    'Latitude', 'Longitude', 'DistanceMeters', 'ApprovalDate', 'ProjectStatus',
    'StoreAgeMonths', 'LocationType', 'PremisesType', 'LocationFunctionCode',
    'TotalAreaSqm', 'SalesAreaSqm', 'ContractRentPerSqm', 'ContractRentTotal',
    'CityProjectLabel'
  ],
  factApprovedProjects
);

// 6. Immutable Commercial Market Listings Pool within 10,000 m
const listingPool = [];
let listSeq = 1;

for (const c of cities) {
  const anchors = locations.filter((l) => l.City === c.city);
  const count = Math.max(15, Math.round(c.count * 3.0));
  for (let i = 0; i < count; i++) {
    const anchor = anchors[i % anchors.length];
    const distSpread = i < anchors.length ? randBetween(180, 900) : randBetween(900, 7400);
    const pt = offsetLatLon(anchor.Latitude, anchor.Longitude, distSpread);
    const listingId = `LST-${String(listSeq++).padStart(5, '0')}`;
    const totalArea = round2(randBetween(58, 155));
    const meanRate = c.baseRent * 1.08;
    const askPerSqm = round2(
      Math.max(55, rng() < 0.07 ? meanRate * randBetween(1.4, 1.72) : randNormal(meanRate, meanRate * 0.16))
    );
    listingPool.push({
      ListingID: listingId,
      City: c.city,
      Latitude: pt.lat,
      Longitude: pt.lon,
      TotalAreaSqm: totalArea,
      AskingRentPerSqm: askPerSqm,
      AskingRentTotal: round2(askPerSqm * totalArea),
      ListingUrl: null,
      CityListingLabel: `${c.city} - ${listingId}`
    });
  }
}

const factMarketListings = nearbyPairs(listingPool).map(({ candidate, entity, distance }) => ({
  ...entity,
  LocationID: candidate.LocationID,
  DistanceMeters: distance
}));

writeCsv(
  'fact_market_listings.csv',
  [
    'LocationID', 'ListingID', 'City', 'Latitude', 'Longitude', 'DistanceMeters',
    'TotalAreaSqm', 'AskingRentPerSqm', 'AskingRentTotal', 'ListingUrl',
    'CityListingLabel'
  ],
  factMarketListings
);

// 7 & 8. 6 Closed Ledger Months (May-October 2026) consistent across shared Open & Similar stores
const openRentHistory = [];
const similarRentHistory = [];

for (const s of storePool) {
  const storeActualFactor = randBetween(0.95, 1.07);
  for (const month of ledgerMonths) {
    const monthlyJitter = randBetween(0.985, 1.015);
    const actualRent = round2(s.ContractRentTotal * storeActualFactor * monthlyJitter);
    const actualPerSqm = round2(actualRent / s.TotalAreaSqm);
    const rec = {
      Year: month.getUTCFullYear(),
      Month: month.getUTCMonth() + 1,
      PeerStoreCode: s.PeerStoreCode,
      ActualMonthlyRent: actualRent,
      ActualRentPerSqm: actualPerSqm
    };
    if (usedOpenStoreCodes.has(s.PeerStoreCode)) openRentHistory.push(rec);
    if (usedSimilarCodes.has(s.PeerStoreCode)) similarRentHistory.push(rec);
  }
}

writeCsv('fact_store_rent_history.csv', ['Year', 'Month', 'PeerStoreCode', 'ActualMonthlyRent', 'ActualRentPerSqm'], openRentHistory);
writeCsv('fact_similar_rent_history.csv', ['Year', 'Month', 'PeerStoreCode', 'ActualMonthlyRent', 'ActualRentPerSqm'], similarRentHistory);

packSnapshot(projectRoot);
console.log('Generated 10 km spatial CSV fixtures and embedded Power BI snapshot in expressions.tmdl.');
