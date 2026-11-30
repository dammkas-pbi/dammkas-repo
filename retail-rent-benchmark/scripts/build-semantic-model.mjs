// Builds the complete rebranded English TMDL semantic model for MetroFresh Express - Retail Rent Benchmark
// Zero Snowflake dependencies, zero legacy cache.abf, clean local CSV sources via DataFolderPath parameter.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildExtraUxMeasuresTmdl } from './extra-ux-measures.mjs';
import { buildExpressionsTmdl } from './pack-snapshot.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const modelRoot = path.join(projectRoot, 'Retail Rent Benchmark.SemanticModel');
const defDir = path.join(modelRoot, 'definition');
const tablesDir = path.join(defDir, 'tables');
const culturesDir = path.join(defDir, 'cultures');

fs.mkdirSync(tablesDir, { recursive: true });
fs.mkdirSync(culturesDir, { recursive: true });

function writeFile(filePath, content) {
  fs.writeFileSync(filePath, content.replace(/\r\n/g, '\n'), 'utf8');
}

// 1. .platform
writeFile(
  path.join(modelRoot, '.platform'),
  JSON.stringify(
    {
      $schema: 'https://developer.microsoft.com/json-schemas/fabric/gitIntegration/platformProperties/2.0.0/schema.json',
      metadata: {
        type: 'SemanticModel',
        displayName: 'Retail Rent Benchmark'
      },
      config: {
        version: '2.0',
        logicalId: 'b4e9c7a1-3f82-4d19-9a6e-5c81e2d4f019'
      }
    },
    null,
    2
  ) + '\n'
);

// 2. definition.pbism
writeFile(
  path.join(modelRoot, 'definition.pbism'),
  JSON.stringify(
    {
      $schema: 'https://developer.microsoft.com/json-schemas/fabric/item/semanticModel/definitionProperties/1.0.0/schema.json',
      version: '4.2',
      settings: {
        qnaEnabled: true
      }
    },
    null,
    2
  ) + '\n'
);

// 3. database.tmdl
writeFile(
  path.join(defDir, 'database.tmdl'),
  `database 9c74e8a2-5b11-48f3-8d9e-1a2b3c4d5e6f
\tcompatibilityLevel: 1702
\tcompatibilityMode: powerBI
\tlanguage: 1033
`
);

// 4. expressions.tmdl (Embedded GZip CSV snapshot with optional DataFolderPath override — refreshes anywhere!)
writeFile(path.join(defDir, 'expressions.tmdl'), buildExpressionsTmdl(projectRoot));

// 4b. .pbi/editorSettings.json (prevents Power Query editor metadata mismatch in Desktop)
const pbiDir = path.join(modelRoot, '.pbi');
fs.mkdirSync(pbiDir, { recursive: true });
writeFile(
  path.join(pbiDir, 'editorSettings.json'),
  JSON.stringify(
    {
      $schema: 'https://developer.microsoft.com/json-schemas/fabric/item/semanticModel/editorSettings/1.0.0/schema.json',
      autodetectRelationships: false,
      parallelQueryLoading: true,
      typeDetectionEnabled: true,
      relationshipImportEnabled: true,
      shouldNotifyUserOfNameConflictResolution: true
    },
    null,
    2
  ) + '\n'
);

// 5. cultures/en-US.tmdl
writeFile(
  path.join(culturesDir, 'en-US.tmdl'),
  `cultureInfo en-US
`
);

// 6. model.tmdl (26 clean, actively-used tables — zero orphan/dead tables!)
const tableNames = [
  'DimLocation',
  'FactOpenStores',
  'FactSimilarStores',
  'FactApprovedProjects',
  'FactMarketListings',
  'DimRegion',
  'DimRentVariant',
  'DimRentVariantDetail',
  'DimRentSource',
  'DimBuffer',
  'DimStoreAge',
  'DimSalesArea',
  'DimSimilarityBand',
  'DimLocationType',
  'DimPremisesType',
  'DimLocationFunction',
  'DimOpenStoresMap',
  'DimSimilarStoresMap',
  'DimProjectsMap',
  'DimListingsMap',
  'DimOpenHistBin',
  'DimSimilarHistBin',
  'DimProjectsHistBin',
  'DimListingsHistBin',
  'DimBenchmarkAttributes',
  '_Measures'
];

// Clean stale .tmdl table files that are no longer part of the model
for (const existing of fs.readdirSync(tablesDir)) {
  if (existing.endsWith('.tmdl') && !tableNames.includes(existing.replace(/\.tmdl$/, ''))) {
    fs.unlinkSync(path.join(tablesDir, existing));
  }
}

writeFile(
  path.join(defDir, 'model.tmdl'),
  `model Model
\tculture: en-US
\tdefaultPowerBIDataSourceVersion: powerBI_V3
\tsourceQueryCulture: en-US
\tdataAccessOptions
\t\tlegacyRedirects
\t\treturnErrorValuesAsNull

annotation __PBI_TimeIntelligenceEnabled = 0

annotation PBI_QueryOrder = ["DataFolderPath","BenchmarkSnapshotDate","ReadBenchmarkCsv","DimLocation","FactOpenStores","FactSimilarStores","FactApprovedProjects","FactMarketListings","DimRegion"]

${tableNames.map((t) => `ref table ${t}`).join('\n')}

ref cultureInfo en-US
`
);

// 7. relationships.tmdl
writeFile(
  path.join(defDir, 'relationships.tmdl'),
  `relationship Rel_OpenStores_Location
\tfromColumn: FactOpenStores.LocationID
\ttoColumn: DimLocation.LocationID

relationship Rel_SimilarStores_Location
\tfromColumn: FactSimilarStores.LocationID
\ttoColumn: DimLocation.LocationID

relationship Rel_ApprovedProjects_Location
\tfromColumn: FactApprovedProjects.LocationID
\ttoColumn: DimLocation.LocationID

relationship Rel_MarketListings_Location
\tfromColumn: FactMarketListings.LocationID
\ttoColumn: DimLocation.LocationID

relationship Rel_OpenStores_Buffer
\tfromColumn: FactOpenStores.DistanceMeters
\ttoColumn: DimBuffer.BufferMeters

relationship Rel_ApprovedProjects_Buffer
\tfromColumn: FactApprovedProjects.DistanceMeters
\ttoColumn: DimBuffer.BufferMeters

relationship Rel_MarketListings_Buffer
\tfromColumn: FactMarketListings.DistanceMeters
\ttoColumn: DimBuffer.BufferMeters

relationship Rel_OpenStores_StoreAge
\tfromColumn: FactOpenStores.StoreAgeMonths
\ttoColumn: DimStoreAge.StoreAgeMonths

relationship Rel_SimilarStores_StoreAge
\tfromColumn: FactSimilarStores.StoreAgeMonths
\ttoColumn: DimStoreAge.StoreAgeMonths

relationship Rel_OpenStores_LocationType
\tfromColumn: FactOpenStores.LocationType
\ttoColumn: DimLocationType.LocationType

relationship Rel_SimilarStores_LocationType
\tfromColumn: FactSimilarStores.LocationType
\ttoColumn: DimLocationType.LocationType

relationship Rel_ApprovedProjects_LocationType
\tfromColumn: FactApprovedProjects.LocationType
\ttoColumn: DimLocationType.LocationType

relationship Rel_OpenStores_PremisesType
\tfromColumn: FactOpenStores.PremisesType
\ttoColumn: DimPremisesType.PremisesType

relationship Rel_SimilarStores_PremisesType
\tfromColumn: FactSimilarStores.PremisesType
\ttoColumn: DimPremisesType.PremisesType

relationship Rel_ApprovedProjects_PremisesType
\tfromColumn: FactApprovedProjects.PremisesType
\ttoColumn: DimPremisesType.PremisesType

relationship Rel_OpenStores_Function
\tfromColumn: FactOpenStores.LocationFunctionCode
\ttoColumn: DimLocationFunction.FunctionCode

relationship Rel_SimilarStores_Function
\tfromColumn: FactSimilarStores.LocationFunctionCode
\ttoColumn: DimLocationFunction.FunctionCode

relationship Rel_ApprovedProjects_Function
\tfromColumn: FactApprovedProjects.LocationFunctionCode
\ttoColumn: DimLocationFunction.FunctionCode

relationship Rel_SimilarStores_Region
\tfromColumn: FactSimilarStores.TerytCode
\ttoColumn: DimRegion.TerytCode

relationship Rel_SimilarStores_Band
\tfromColumn: FactSimilarStores.SimilarityBand
\ttoColumn: DimSimilarityBand.SimilarityBand

relationship Rel_OpenStores_Map
\tfromColumn: FactOpenStores.PeerStoreCode
\ttoColumn: DimOpenStoresMap.PointLabel

relationship Rel_SimilarStores_Map
\tfromColumn: FactSimilarStores.SimilarStoreCode
\ttoColumn: DimSimilarStoresMap.PointLabel

relationship Rel_Projects_Map
\tfromColumn: FactApprovedProjects.ProjectCode
\ttoColumn: DimProjectsMap.PointLabel

relationship Rel_Listings_Map
\tfromColumn: FactMarketListings.ListingID
\ttoColumn: DimListingsMap.PointLabel

relationship Rel_OpenStores_SalesArea
\tfromColumn: FactOpenStores.SalesAreaSqm
\ttoColumn: DimSalesArea.SalesAreaSqm

relationship Rel_SimilarStores_SalesArea
\tfromColumn: FactSimilarStores.SalesAreaSqm
\ttoColumn: DimSalesArea.SalesAreaSqm

relationship Rel_ApprovedProjects_SalesArea
\tfromColumn: FactApprovedProjects.SalesAreaSqm
\ttoColumn: DimSalesArea.SalesAreaSqm
`
);

// Legacy static 15 PLN/m2 bin columns removed (Deneb Vega now computes dynamic Freedman-Diaconis bins!)
function rentBinColumnsTmdl() {
  return '';
}

// Helper for CSV M partition reading from ReadBenchmarkCsv (embedded GZip snapshot or folder override)
function csvPartition(tableName, fileName, typePairs, nullableCols = []) {
  const typesStr = typePairs.map(([col, mType]) => `{"${col}", ${mType}}`).join(', ');
  const cleanStep = nullableCols.length
    ? `\t\t\t\tCleanOptional = Table.ReplaceValue(#"Promoted Headers", "", null, Replacer.ReplaceValue, {${nullableCols.map((c) => `"${c}"`).join(', ')}}),\n\t\t\t\t#"Changed Types" = Table.TransformColumnTypes(CleanOptional, {${typesStr}}, "en-US")`
    : `\t\t\t\t#"Changed Types" = Table.TransformColumnTypes(#"Promoted Headers", {${typesStr}}, "en-US")`;
  return `\tpartition ${tableName} = m
\t\tmode: import
\t\tsource =
\t\t\tlet
\t\t\t\tSource = Csv.Document(ReadBenchmarkCsv("${fileName}"), [Delimiter=",", Encoding=65001, QuoteStyle=QuoteStyle.Csv]),
\t\t\t\t#"Promoted Headers" = Table.PromoteHeaders(Source, [PromoteAllScalars=true]),
${cleanStep}
\t\t\tin
\t\t\t\t#"Changed Types"

\tannotation PBI_NavigationStepName = Navigation

\tannotation PBI_ResultType = Table
`;
}

// Helper for CSV M partition with Power Query grouped merge of the 6 closed calendar months before BenchmarkSnapshotDate
function csvPartitionWithL6m(tableName, fileName, typePairs, joinCol, histFileName) {
  const typesStr = typePairs.map(([col, mType]) => `{"${col}", ${mType}}`).join(', ');
  return `\tpartition ${tableName} = m
\t\tmode: import
\t\tsource =
\t\t\tlet
\t\t\t\tSource = Csv.Document(ReadBenchmarkCsv("${fileName}"), [Delimiter=",", Encoding=65001, QuoteStyle=QuoteStyle.Csv]),
\t\t\t\t#"Promoted Headers" = Table.PromoteHeaders(Source, [PromoteAllScalars=true]),
\t\t\t\t#"Changed Types" = Table.TransformColumnTypes(#"Promoted Headers", {${typesStr}}, "en-US"),
\t\t\t\tHistSource = Csv.Document(ReadBenchmarkCsv("${histFileName}"), [Delimiter=",", Encoding=65001, QuoteStyle=QuoteStyle.Csv]),
\t\t\t\tHistHeaders = Table.PromoteHeaders(HistSource, [PromoteAllScalars=true]),
\t\t\t\tHistTyped = Table.TransformColumnTypes(HistHeaders, {{"Year", Int64.Type}, {"Month", Int64.Type}, {"PeerStoreCode", type text}, {"ActualMonthlyRent", Currency.Type}, {"ActualRentPerSqm", Currency.Type}}, "en-US"),
\t\t\t\tPeriodEnd = Date.StartOfMonth(BenchmarkSnapshotDate),
\t\t\t\tPeriodStart = Date.AddMonths(PeriodEnd, -6),
\t\t\t\tHistWindow = Table.SelectRows(HistTyped, each let period = #date([Year], [Month], 1) in period >= PeriodStart and period < PeriodEnd),
\t\t\t\tHistGrouped = Table.Group(HistWindow, {"PeerStoreCode"}, {{"L6MAvgRentTotal", each List.Average([ActualMonthlyRent]), Currency.Type}, {"L6MAvgRentPerSqm", each List.Average([ActualRentPerSqm]), Currency.Type}}),
\t\t\t\tMerged = Table.NestedJoin(#"Changed Types", {"${joinCol}"}, HistGrouped, {"PeerStoreCode"}, "Hist", JoinKind.LeftOuter),
\t\t\t\tExpanded = Table.ExpandTableColumn(Merged, "Hist", {"L6MAvgRentTotal", "L6MAvgRentPerSqm"}, {"L6MAvgRentTotal", "L6MAvgRentPerSqm"})
\t\t\tin
\t\t\t\tExpanded

\tannotation PBI_NavigationStepName = Navigation

\tannotation PBI_ResultType = Table
`;
}

// 8. DimLocation.tmdl
writeFile(
  path.join(tablesDir, 'DimLocation.tmdl'),
  `/// Candidate and active retail store locations available for rent benchmarking
table DimLocation

\t/// Numeric candidate location identifier
\tcolumn LocationID
\t\tdataType: int64
\t\tformatString: 0
\t\tsummarizeBy: none
\t\tsourceColumn: LocationID

\t/// Search-friendly text location identifier used in slicers
\tcolumn LocationIDText
\t\tdataType: string
\t\tsummarizeBy: none
\t\tsourceColumn: LocationIDText

\t/// Store code assigned to the candidate location
\tcolumn StoreCode
\t\tdataType: string
\t\tsummarizeBy: none
\t\tsourceColumn: StoreCode

\t/// Polish city of the candidate store
\tcolumn City
\t\tdataType: string
\t\tdataCategory: City
\t\tsummarizeBy: none
\t\tsourceColumn: City

\t/// Synthetic street address
\tcolumn StreetAddress
\t\tdataType: string
\t\tsummarizeBy: none
\t\tsourceColumn: StreetAddress

\t/// Administrative voivodeship
\tcolumn Voivodeship
\t\tdataType: string
\t\tdataCategory: StateOrProvince
\t\tsummarizeBy: none
\t\tsourceColumn: Voivodeship

\t/// Two-digit TERYT regional prefix
\tcolumn TerytCode
\t\tdataType: string
\t\tisHidden
\t\tsummarizeBy: none
\t\tsourceColumn: TerytCode

\t/// Latitude coordinate (WGS84)
\tcolumn Latitude
\t\tdataType: double
\t\tdataCategory: Latitude
\t\tformatString: 0.00000
\t\tsummarizeBy: none
\t\tsourceColumn: Latitude

\t/// Longitude coordinate (WGS84)
\tcolumn Longitude
\t\tdataType: double
\t\tdataCategory: Longitude
\t\tformatString: 0.00000
\t\tsummarizeBy: none
\t\tsourceColumn: Longitude

\t/// Date the candidate site was registered
\tcolumn CreatedDate
\t\tdataType: dateTime
\t\tformatString: yyyy-mm-dd
\t\tsummarizeBy: none
\t\tsourceColumn: CreatedDate

\t/// Investment Committee approval date
\tcolumn ApprovalDate
\t\tdataType: dateTime
\t\tformatString: yyyy-mm-dd
\t\tsummarizeBy: none
\t\tsourceColumn: ApprovalDate

\t/// Current expansion lifecycle status
\tcolumn StoreStatus
\t\tdataType: string
\t\tsummarizeBy: none
\t\tsourceColumn: StoreStatus

\t/// Trade-area classification
\tcolumn LocationType
\t\tdataType: string
\t\tsummarizeBy: none
\t\tsourceColumn: LocationType

\t/// Physical premises configuration
\tcolumn PremisesType
\t\tdataType: string
\t\tsummarizeBy: none
\t\tsourceColumn: PremisesType

\t/// Primary micro-location function code
\tcolumn LocationFunctionCode
\t\tdataType: string
\t\tisHidden
\t\tsummarizeBy: none
\t\tsourceColumn: LocationFunctionCode

\t/// Assigned Expansion Manager
\tcolumn ExpansionManager
\t\tdataType: string
\t\tsummarizeBy: none
\t\tsourceColumn: ExpansionManager

\t/// Assigned Leasing Manager
\tcolumn LeasingManager
\t\tdataType: string
\t\tsummarizeBy: none
\t\tsourceColumn: LeasingManager

\t/// Total leased area in square meters
\tcolumn TotalAreaSqm
\t\tdataType: decimal
\t\tformatString: #,##0.0
\t\tsummarizeBy: average
\t\tsourceColumn: TotalAreaSqm

\t/// Net sales floor area in square meters
\tcolumn SalesAreaSqm
\t\tdataType: decimal
\t\tformatString: #,##0.0
\t\tsummarizeBy: average
\t\tsourceColumn: SalesAreaSqm

\t/// Proposed or contracted monthly rent per square meter (PLN/m2)
\tcolumn ContractRentPerSqm
\t\tdataType: decimal
\t\tformatString: #,##0.00
\t\tsummarizeBy: average
\t\tsourceColumn: ContractRentPerSqm

\t/// Proposed or contracted total monthly rent (PLN)
\tcolumn ContractRentTotal
\t\tdataType: decimal
\t\tformatString: #,##0.00
\t\tsummarizeBy: average
\t\tsourceColumn: ContractRentTotal

\t/// Application monthly rent per square meter (PLN/m2)
\tcolumn ApplicationRentPerSqm
\t\tdataType: decimal
\t\tformatString: #,##0.00
\t\tsummarizeBy: average
\t\tsourceColumn: ApplicationRentPerSqm

\t/// Application total monthly rent (PLN)
\tcolumn ApplicationRentTotal
\t\tdataType: decimal
\t\tformatString: #,##0.00
\t\tsummarizeBy: average
\t\tsourceColumn: ApplicationRentTotal

\t/// Initial landlord offer per square meter (PLN/m2)
\tcolumn OfferRentPerSqm
\t\tdataType: decimal
\t\tformatString: #,##0.00
\t\tsummarizeBy: average
\t\tsourceColumn: OfferRentPerSqm

\t/// Initial landlord total monthly offer (PLN)
\tcolumn OfferRentTotal
\t\tdataType: decimal
\t\tformatString: #,##0.00
\t\tsummarizeBy: average
\t\tsourceColumn: OfferRentTotal

\t/// Blended average rent benchmark (PLN)
\tcolumn AvgRentTotal
\t\tdataType: decimal
\t\tformatString: #,##0.00
\t\tsummarizeBy: average
\t\tsourceColumn: AvgRentTotal

\t/// Portfolio placeholder photo link
\tcolumn PhotoUrl
\t\tdataType: string
\t\tdataCategory: WebUrl
\t\tsummarizeBy: none
\t\tsourceColumn: PhotoUrl

\t/// OpenStreetMap external link
\tcolumn MapUrl
\t\tdataType: string
\t\tdataCategory: WebUrl
\t\tsummarizeBy: none
\t\tsourceColumn: MapUrl

\t/// Stage-specific candidate rent basis (Landlord offer / IC application / Signed contract)
\tcolumn BenchmarkRentBasis =
\t\t\tSWITCH(
\t\t\t    DimLocation[StoreStatus],
\t\t\t    "Under Evaluation", "Landlord offer",
\t\t\t    "IC Approved", "IC application",
\t\t\t    "Lease Negotiation", "IC application",
\t\t\t    "Open Store", "Signed contract",
\t\t\t    BLANK()
\t\t\t)
\t\tdataType: string
\t\tsummarizeBy: none

\t/// Stage-specific candidate benchmark monthly rent per m2 (PLN/m2)
\tcolumn BenchmarkRentPerSqm =
\t\t\tSWITCH(
\t\t\t    DimLocation[BenchmarkRentBasis],
\t\t\t    "Landlord offer", DimLocation[OfferRentPerSqm],
\t\t\t    "IC application", DimLocation[ApplicationRentPerSqm],
\t\t\t    "Signed contract", DimLocation[ContractRentPerSqm],
\t\t\t    BLANK()
\t\t\t)
\t\tdataType: decimal
\t\tformatString: #,##0.00
\t\tsummarizeBy: average

\t/// Stage-specific candidate benchmark total monthly rent (PLN)
\tcolumn BenchmarkRentTotal =
\t\t\tSWITCH(
\t\t\t    DimLocation[BenchmarkRentBasis],
\t\t\t    "Landlord offer", DimLocation[OfferRentTotal],
\t\t\t    "IC application", DimLocation[ApplicationRentTotal],
\t\t\t    "Signed contract", DimLocation[ContractRentTotal],
\t\t\t    BLANK()
\t\t\t)
\t\tdataType: decimal
\t\tformatString: #,##0.00
\t\tsummarizeBy: average

${csvPartition('DimLocation', 'dim_location.csv', [
  ['LocationID', 'Int64.Type'],
  ['LocationIDText', 'type text'],
  ['StoreCode', 'type text'],
  ['City', 'type text'],
  ['StreetAddress', 'type text'],
  ['Voivodeship', 'type text'],
  ['TerytCode', 'type text'],
  ['Latitude', 'type number'],
  ['Longitude', 'type number'],
  ['CreatedDate', 'type date'],
  ['ApprovalDate', 'type date'],
  ['StoreStatus', 'type text'],
  ['LocationType', 'type text'],
  ['PremisesType', 'type text'],
  ['LocationFunctionCode', 'type text'],
  ['ExpansionManager', 'type text'],
  ['LeasingManager', 'type text'],
  ['TotalAreaSqm', 'Currency.Type'],
  ['SalesAreaSqm', 'Currency.Type'],
  ['ContractRentPerSqm', 'Currency.Type'],
  ['ContractRentTotal', 'Currency.Type'],
  ['ApplicationRentPerSqm', 'Currency.Type'],
  ['ApplicationRentTotal', 'Currency.Type'],
  ['OfferRentPerSqm', 'Currency.Type'],
  ['OfferRentTotal', 'Currency.Type'],
  ['AvgRentTotal', 'Currency.Type'],
  ['PhotoUrl', 'type text'],
  ['MapUrl', 'type text']
], [
  'ApprovalDate', 'ContractRentPerSqm', 'ContractRentTotal',
  'ApplicationRentPerSqm', 'ApplicationRentTotal', 'OfferRentPerSqm',
  'OfferRentTotal', 'AvgRentTotal', 'PhotoUrl'
])}
`
);

// 9. FactOpenStores.tmdl
writeFile(
  path.join(tablesDir, 'FactOpenStores.tmdl'),
  `/// Nearby operating MetroFresh Express stores within radius of each candidate location
table FactOpenStores

\tcolumn LocationID
\t\tdataType: int64
\t\tisHidden
\t\tsummarizeBy: none
\t\tsourceColumn: LocationID

\tcolumn CandidateStoreCode
\t\tdataType: string
\t\tisHidden
\t\tsummarizeBy: none
\t\tsourceColumn: CandidateStoreCode

\t/// Operating peer store code
\tcolumn PeerStoreCode
\t\tdataType: string
\t\tsummarizeBy: none
\t\tsourceColumn: PeerStoreCode

\tcolumn City
\t\tdataType: string
\t\tdataCategory: City
\t\tsummarizeBy: none
\t\tsourceColumn: City

\tcolumn StreetAddress
\t\tdataType: string
\t\tsummarizeBy: none
\t\tsourceColumn: StreetAddress

\tcolumn TerytCode
\t\tdataType: string
\t\tisHidden
\t\tsummarizeBy: none
\t\tsourceColumn: TerytCode

\tcolumn Latitude
\t\tdataType: double
\t\tdataCategory: Latitude
\t\tsummarizeBy: none
\t\tsourceColumn: Latitude

\tcolumn Longitude
\t\tdataType: double
\t\tdataCategory: Longitude
\t\tsummarizeBy: none
\t\tsourceColumn: Longitude

\t/// Straight-line Haversine distance in meters from candidate location
\tcolumn DistanceMeters
\t\tdataType: int64
\t\tformatString: #,##0
\t\tsummarizeBy: none
\t\tsourceColumn: DistanceMeters

\tcolumn OpeningDate
\t\tdataType: dateTime
\t\tformatString: yyyy-mm-dd
\t\tsummarizeBy: none
\t\tsourceColumn: OpeningDate

\t/// Store operating tenure in months
\tcolumn StoreAgeMonths
\t\tdataType: int64
\t\tformatString: #,##0
\t\tsummarizeBy: none
\t\tsourceColumn: StoreAgeMonths

\t/// Store operating tenure in years
\tcolumn StoreAgeYears
\t\tdataType: decimal
\t\tformatString: 0.0
\t\tsummarizeBy: average
\t\tsourceColumn: StoreAgeYears

\tcolumn LocationType
\t\tdataType: string
\t\tsummarizeBy: none
\t\tsourceColumn: LocationType

\tcolumn PremisesType
\t\tdataType: string
\t\tsummarizeBy: none
\t\tsourceColumn: PremisesType

\tcolumn LocationFunctionCode
\t\tdataType: string
\t\tisHidden
\t\tsummarizeBy: none
\t\tsourceColumn: LocationFunctionCode

\t/// Total leased area (m2)
\tcolumn TotalAreaSqm
\t\tdataType: decimal
\t\tformatString: #,##0.0
\t\tsummarizeBy: average
\t\tsourceColumn: TotalAreaSqm

\t/// Net sales area (m2)
\tcolumn SalesAreaSqm
\t\tdataType: decimal
\t\tformatString: #,##0.0
\t\tsummarizeBy: average
\t\tsourceColumn: SalesAreaSqm

\t/// Indexed contract monthly rent per m2 (PLN/m2)
\tcolumn ContractRentPerSqm
\t\tdataType: decimal
\t\tformatString: #,##0.00
\t\tsummarizeBy: average
\t\tsourceColumn: ContractRentPerSqm

\t/// Indexed contract total monthly rent (PLN)
\tcolumn ContractRentTotal
\t\tdataType: decimal
\t\tformatString: #,##0.00
\t\tsummarizeBy: average
\t\tsourceColumn: ContractRentTotal

\t/// Combined City and Store Code display label
\tcolumn CityStoreLabel
\t\tdataType: string
\t\tsummarizeBy: none
\t\tsourceColumn: CityStoreLabel

\t/// Trailing 6-month average actual monthly rent from store ledger
\tcolumn L6MAvgRentTotal
\t\tdataType: decimal
\t\tformatString: #,##0.00
\t\tsummarizeBy: average
\t\tsourceColumn: L6MAvgRentTotal

\t/// Trailing 6-month average actual monthly rent per m2 from store ledger
\tcolumn L6MAvgRentPerSqm
\t\tdataType: decimal
\t\tformatString: #,##0.00
\t\tsummarizeBy: average
\t\tsourceColumn: L6MAvgRentPerSqm

${rentBinColumnsTmdl('FactOpenStores[ContractRentPerSqm]')}

${csvPartitionWithL6m('FactOpenStores', 'fact_open_stores.csv', [
  ['LocationID', 'Int64.Type'],
  ['CandidateStoreCode', 'type text'],
  ['PeerStoreCode', 'type text'],
  ['City', 'type text'],
  ['StreetAddress', 'type text'],
  ['TerytCode', 'type text'],
  ['Latitude', 'type number'],
  ['Longitude', 'type number'],
  ['DistanceMeters', 'Int64.Type'],
  ['OpeningDate', 'type date'],
  ['StoreAgeMonths', 'Int64.Type'],
  ['StoreAgeYears', 'Currency.Type'],
  ['LocationType', 'type text'],
  ['PremisesType', 'type text'],
  ['LocationFunctionCode', 'type text'],
  ['TotalAreaSqm', 'Currency.Type'],
  ['SalesAreaSqm', 'Currency.Type'],
  ['ContractRentPerSqm', 'Currency.Type'],
  ['ContractRentTotal', 'Currency.Type'],
  ['CityStoreLabel', 'type text']
], 'PeerStoreCode', 'fact_store_rent_history.csv')}
`
);

// 10. FactSimilarStores.tmdl
writeFile(
  path.join(tablesDir, 'FactSimilarStores.tmdl'),
  `/// Top-ranked demographically and structurally similar reference stores per candidate location
table FactSimilarStores

\tcolumn LocationID
\t\tdataType: int64
\t\tisHidden
\t\tsummarizeBy: none
\t\tsourceColumn: LocationID

\tcolumn SimilarStoreID
\t\tdataType: int64
\t\tisHidden
\t\tsummarizeBy: none
\t\tsourceColumn: SimilarStoreID

\t/// Reference similar store code
\tcolumn SimilarStoreCode
\t\tdataType: string
\t\tsummarizeBy: none
\t\tsourceColumn: SimilarStoreCode

\t/// Similarity rank (1 = closest lookalike)
\tcolumn SimilarityRank
\t\tdataType: int64
\t\tformatString: 0
\t\tsummarizeBy: none
\t\tsourceColumn: SimilarityRank

\t/// Similarity index score (0.00 to 1.00)
\tcolumn SimilarityIndex
\t\tdataType: decimal
\t\tformatString: 0.00
\t\tsummarizeBy: average
\t\tsourceColumn: SimilarityIndex

\t/// Similarity rank tier (Top 5, Top 6-10, Top 11-20, Top 21-25)
\tcolumn SimilarityBand
\t\tdataType: string
\t\tsummarizeBy: none
\t\tsourceColumn: SimilarityBand

\tcolumn City
\t\tdataType: string
\t\tdataCategory: City
\t\tsummarizeBy: none
\t\tsourceColumn: City

\tcolumn StreetAddress
\t\tdataType: string
\t\tsummarizeBy: none
\t\tsourceColumn: StreetAddress

\tcolumn TerytCode
\t\tdataType: string
\t\tisHidden
\t\tsummarizeBy: none
\t\tsourceColumn: TerytCode

\tcolumn Latitude
\t\tdataType: double
\t\tdataCategory: Latitude
\t\tsummarizeBy: none
\t\tsourceColumn: Latitude

\tcolumn Longitude
\t\tdataType: double
\t\tdataCategory: Longitude
\t\tsummarizeBy: none
\t\tsourceColumn: Longitude

\tcolumn OpeningDate
\t\tdataType: dateTime
\t\tformatString: yyyy-mm-dd
\t\tsummarizeBy: none
\t\tsourceColumn: OpeningDate

\tcolumn StoreAgeMonths
\t\tdataType: int64
\t\tformatString: #,##0
\t\tsummarizeBy: none
\t\tsourceColumn: StoreAgeMonths

\tcolumn StoreAgeYears
\t\tdataType: decimal
\t\tformatString: 0.0
\t\tsummarizeBy: average
\t\tsourceColumn: StoreAgeYears

\tcolumn LocationType
\t\tdataType: string
\t\tsummarizeBy: none
\t\tsourceColumn: LocationType

\tcolumn PremisesType
\t\tdataType: string
\t\tsummarizeBy: none
\t\tsourceColumn: PremisesType

\tcolumn LocationFunctionCode
\t\tdataType: string
\t\tisHidden
\t\tsummarizeBy: none
\t\tsourceColumn: LocationFunctionCode

\tcolumn TotalAreaSqm
\t\tdataType: decimal
\t\tformatString: #,##0.0
\t\tsummarizeBy: average
\t\tsourceColumn: TotalAreaSqm

\tcolumn SalesAreaSqm
\t\tdataType: decimal
\t\tformatString: #,##0.0
\t\tsummarizeBy: average
\t\tsourceColumn: SalesAreaSqm

\tcolumn ContractRentPerSqm
\t\tdataType: decimal
\t\tformatString: #,##0.00
\t\tsummarizeBy: average
\t\tsourceColumn: ContractRentPerSqm

\tcolumn ContractRentTotal
\t\tdataType: decimal
\t\tformatString: #,##0.00
\t\tsummarizeBy: average
\t\tsourceColumn: ContractRentTotal

\tcolumn CityStoreLabel
\t\tdataType: string
\t\tsummarizeBy: none
\t\tsourceColumn: CityStoreLabel

\t/// Trailing 6-month average actual monthly rent for similar store
\tcolumn L6MAvgRentTotal
\t\tdataType: decimal
\t\tformatString: #,##0.00
\t\tsummarizeBy: average
\t\tsourceColumn: L6MAvgRentTotal

\t/// Trailing 6-month average actual monthly rent per m2 for similar store
\tcolumn L6MAvgRentPerSqm
\t\tdataType: decimal
\t\tformatString: #,##0.00
\t\tsummarizeBy: average
\t\tsourceColumn: L6MAvgRentPerSqm

${rentBinColumnsTmdl('FactSimilarStores[ContractRentPerSqm]')}

${csvPartitionWithL6m('FactSimilarStores', 'fact_similar_stores.csv', [
  ['LocationID', 'Int64.Type'],
  ['SimilarStoreID', 'Int64.Type'],
  ['SimilarStoreCode', 'type text'],
  ['SimilarityRank', 'Int64.Type'],
  ['SimilarityIndex', 'Currency.Type'],
  ['SimilarityBand', 'type text'],
  ['City', 'type text'],
  ['StreetAddress', 'type text'],
  ['TerytCode', 'type text'],
  ['Latitude', 'type number'],
  ['Longitude', 'type number'],
  ['OpeningDate', 'type date'],
  ['StoreAgeMonths', 'Int64.Type'],
  ['StoreAgeYears', 'Currency.Type'],
  ['LocationType', 'type text'],
  ['PremisesType', 'type text'],
  ['LocationFunctionCode', 'type text'],
  ['TotalAreaSqm', 'Currency.Type'],
  ['SalesAreaSqm', 'Currency.Type'],
  ['ContractRentPerSqm', 'Currency.Type'],
  ['ContractRentTotal', 'Currency.Type'],
  ['CityStoreLabel', 'type text']
], 'SimilarStoreCode', 'fact_similar_rent_history.csv')}
`
);

// 11. FactApprovedProjects.tmdl
writeFile(
  path.join(tablesDir, 'FactApprovedProjects.tmdl'),
  `/// Nearby Investment Committee approved expansion projects within radius
table FactApprovedProjects

\tcolumn LocationID
\t\tdataType: int64
\t\tisHidden
\t\tsummarizeBy: none
\t\tsourceColumn: LocationID

\tcolumn ProjectID
\t\tdataType: int64
\t\tisHidden
\t\tsummarizeBy: none
\t\tsourceColumn: ProjectID

\tcolumn ProjectCode
\t\tdataType: string
\t\tsummarizeBy: none
\t\tsourceColumn: ProjectCode

\tcolumn City
\t\tdataType: string
\t\tdataCategory: City
\t\tsummarizeBy: none
\t\tsourceColumn: City

\tcolumn StreetAddress
\t\tdataType: string
\t\tsummarizeBy: none
\t\tsourceColumn: StreetAddress

\tcolumn Latitude
\t\tdataType: double
\t\tdataCategory: Latitude
\t\tsummarizeBy: none
\t\tsourceColumn: Latitude

\tcolumn Longitude
\t\tdataType: double
\t\tdataCategory: Longitude
\t\tsummarizeBy: none
\t\tsourceColumn: Longitude

\tcolumn DistanceMeters
\t\tdataType: int64
\t\tformatString: #,##0
\t\tsummarizeBy: none
\t\tsourceColumn: DistanceMeters

\tcolumn ApprovalDate
\t\tdataType: dateTime
\t\tformatString: yyyy-mm-dd
\t\tsummarizeBy: none
\t\tsourceColumn: ApprovalDate

\tcolumn ProjectStatus
\t\tdataType: string
\t\tsummarizeBy: none
\t\tsourceColumn: ProjectStatus

\tcolumn StoreAgeMonths
\t\tdataType: int64
\t\tformatString: #,##0
\t\tsummarizeBy: none
\t\tsourceColumn: StoreAgeMonths

\tcolumn LocationType
\t\tdataType: string
\t\tsummarizeBy: none
\t\tsourceColumn: LocationType

\tcolumn PremisesType
\t\tdataType: string
\t\tsummarizeBy: none
\t\tsourceColumn: PremisesType

\tcolumn LocationFunctionCode
\t\tdataType: string
\t\tisHidden
\t\tsummarizeBy: none
\t\tsourceColumn: LocationFunctionCode

\tcolumn TotalAreaSqm
\t\tdataType: decimal
\t\tformatString: #,##0.0
\t\tsummarizeBy: average
\t\tsourceColumn: TotalAreaSqm

\tcolumn SalesAreaSqm
\t\tdataType: decimal
\t\tformatString: #,##0.0
\t\tsummarizeBy: average
\t\tsourceColumn: SalesAreaSqm

\tcolumn ContractRentPerSqm
\t\tdataType: decimal
\t\tformatString: #,##0.00
\t\tsummarizeBy: average
\t\tsourceColumn: ContractRentPerSqm

\tcolumn ContractRentTotal
\t\tdataType: decimal
\t\tformatString: #,##0.00
\t\tsummarizeBy: average
\t\tsourceColumn: ContractRentTotal

\tcolumn CityProjectLabel
\t\tdataType: string
\t\tsummarizeBy: none
\t\tsourceColumn: CityProjectLabel

\t/// Effective project rent basis (IC application before signature vs Signed contract)
\tcolumn RentBasis =
\t\t\tSWITCH(
\t\t\t    FactApprovedProjects[ProjectStatus],
\t\t\t    "IC Approved", "IC application",
\t\t\t    "Lease Signed", "Signed contract",
\t\t\t    "Fit-Out In Progress", "Signed contract",
\t\t\t    BLANK()
\t\t\t)
\t\tdataType: string
\t\tsummarizeBy: none

${rentBinColumnsTmdl('FactApprovedProjects[ContractRentPerSqm]')}

${csvPartition('FactApprovedProjects', 'fact_approved_projects.csv', [
  ['LocationID', 'Int64.Type'],
  ['ProjectID', 'Int64.Type'],
  ['ProjectCode', 'type text'],
  ['City', 'type text'],
  ['StreetAddress', 'type text'],
  ['Latitude', 'type number'],
  ['Longitude', 'type number'],
  ['DistanceMeters', 'Int64.Type'],
  ['ApprovalDate', 'type date'],
  ['ProjectStatus', 'type text'],
  ['StoreAgeMonths', 'Int64.Type'],
  ['LocationType', 'type text'],
  ['PremisesType', 'type text'],
  ['LocationFunctionCode', 'type text'],
  ['TotalAreaSqm', 'Currency.Type'],
  ['SalesAreaSqm', 'Currency.Type'],
  ['ContractRentPerSqm', 'Currency.Type'],
  ['ContractRentTotal', 'Currency.Type'],
  ['CityProjectLabel', 'type text']
])}
`
);

// 12. FactMarketListings.tmdl
writeFile(
  path.join(tablesDir, 'FactMarketListings.tmdl'),
  `/// Nearby active commercial real estate market listings
table FactMarketListings

\tcolumn LocationID
\t\tdataType: int64
\t\tisHidden
\t\tsummarizeBy: none
\t\tsourceColumn: LocationID

\tcolumn ListingID
\t\tdataType: string
\t\tsummarizeBy: none
\t\tsourceColumn: ListingID

\tcolumn City
\t\tdataType: string
\t\tdataCategory: City
\t\tsummarizeBy: none
\t\tsourceColumn: City

\tcolumn Latitude
\t\tdataType: double
\t\tdataCategory: Latitude
\t\tsummarizeBy: none
\t\tsourceColumn: Latitude

\tcolumn Longitude
\t\tdataType: double
\t\tdataCategory: Longitude
\t\tsummarizeBy: none
\t\tsourceColumn: Longitude

\tcolumn DistanceMeters
\t\tdataType: int64
\t\tformatString: #,##0
\t\tsummarizeBy: none
\t\tsourceColumn: DistanceMeters

\tcolumn TotalAreaSqm
\t\tdataType: decimal
\t\tformatString: #,##0.0
\t\tsummarizeBy: average
\t\tsourceColumn: TotalAreaSqm

\tcolumn AskingRentPerSqm
\t\tdataType: decimal
\t\tformatString: #,##0.00
\t\tsummarizeBy: average
\t\tsourceColumn: AskingRentPerSqm

\tcolumn AskingRentTotal
\t\tdataType: decimal
\t\tformatString: #,##0.00
\t\tsummarizeBy: average
\t\tsourceColumn: AskingRentTotal

\tcolumn ListingUrl
\t\tdataType: string
\t\tisHidden
\t\tsummarizeBy: none
\t\tsourceColumn: ListingUrl

\tcolumn CityListingLabel
\t\tdataType: string
\t\tsummarizeBy: none
\t\tsourceColumn: CityListingLabel

${rentBinColumnsTmdl('FactMarketListings[AskingRentPerSqm]')}

${csvPartition('FactMarketListings', 'fact_market_listings.csv', [
  ['LocationID', 'Int64.Type'],
  ['ListingID', 'type text'],
  ['City', 'type text'],
  ['Latitude', 'type number'],
  ['Longitude', 'type number'],
  ['DistanceMeters', 'Int64.Type'],
  ['TotalAreaSqm', 'Currency.Type'],
  ['AskingRentPerSqm', 'Currency.Type'],
  ['AskingRentTotal', 'Currency.Type'],
  ['ListingUrl', 'type text'],
  ['CityListingLabel', 'type text']
])}
`
);

// 15. DimRegion.tmdl (unused FactStoreRentHistory & FactSimilarRentHistory removed for clean model hygiene)
writeFile(
  path.join(tablesDir, 'DimRegion.tmdl'),
  `/// Administrative Polish voivodeships mapped by 2-digit TERYT prefix
table DimRegion

\tcolumn TerytCode
\t\tdataType: string
\t\tisHidden
\t\tsummarizeBy: none
\t\tsourceColumn: TerytCode

\tcolumn Voivodeship
\t\tdataType: string
\t\tdataCategory: StateOrProvince
\t\tsummarizeBy: none
\t\tsourceColumn: Voivodeship

${csvPartition('DimRegion', 'dim_region.csv', [
  ['TerytCode', 'type text'],
  ['Voivodeship', 'type text']
])}
`
);

// 16. Disconnected / Conformed Dictionary & Parameter Tables (Calculated DAX)
for (const [tblName, tblDesc] of [
  ['DimRentVariant', 'Toggle between Rent per m2 and Total Monthly Rent across Page 2 Analytical Workspace'],
  ['DimRentVariantDetail', 'Isolated Rent Metric toggle for Histogram-Bin Drillthrough Detail Pages']
]) {
  writeFile(
    path.join(tablesDir, `${tblName}.tmdl`),
    `/// ${tblDesc}
table ${tblName}

\tcolumn RentVariant
\t\tdataType: string
\t\tsummarizeBy: none
\t\tsourceColumn: [RentVariant]
\t\tsortByColumn: SortOrder

\tcolumn SortOrder
\t\tdataType: int64
\t\tisHidden
\t\tsummarizeBy: none
\t\tsourceColumn: [SortOrder]

\tpartition ${tblName} = calculated
\t\tmode: import
\t\tsource =
\t\t\tDATATABLE(
\t\t\t    "RentVariant", STRING,
\t\t\t    "SortOrder", INTEGER,
\t\t\t    {
\t\t\t        {"Rent per m²", 1},
\t\t\t        {"Total Monthly Rent", 2}
\t\t\t    }
\t\t\t)
`
  );
}

writeFile(
  path.join(tablesDir, 'DimRentSource.tmdl'),
  `/// Toggle between Indexed Contract Rent and Last 6M Actual Ledger Rent
table DimRentSource

\tcolumn RentSource
\t\tdataType: string
\t\tsummarizeBy: none
\t\tsourceColumn: [RentSource]
\t\tsortByColumn: SortOrder

\tcolumn SortOrder
\t\tdataType: int64
\t\tisHidden
\t\tsummarizeBy: none
\t\tsourceColumn: [SortOrder]

\tpartition DimRentSource = calculated
\t\tmode: import
\t\tsource =
\t\t\tDATATABLE(
\t\t\t    "RentSource", STRING,
\t\t\t    "SortOrder", INTEGER,
\t\t\t    {
\t\t\t        {"Indexed Contract Rent", 1},
\t\t\t        {"Last 6M Actual Rent", 2}
\t\t\t    }
\t\t\t)
`
);

writeFile(
  path.join(tablesDir, 'DimBuffer.tmdl'),
  `/// Distance radius filter (meters) conformed across Open Stores, Projects, and Listings
table DimBuffer

\tcolumn BufferMeters
\t\tdataType: int64
\t\tformatString: #,##0
\t\tsummarizeBy: none
\t\tsourceColumn: [Value]

\tpartition DimBuffer = calculated
\t\tmode: import
\t\tsource = GENERATESERIES(0, 10000, 1)
`
);

writeFile(
  path.join(tablesDir, 'DimStoreAge.tmdl'),
  `/// Store operating age filter in months (applies to Open & Similar operating stores)
table DimStoreAge

\tcolumn StoreAgeMonths
\t\tdataType: int64
\t\tformatString: #,##0
\t\tsummarizeBy: none
\t\tsourceColumn: [Value]

\tpartition DimStoreAge = calculated
\t\tmode: import
\t\tsource = GENERATESERIES(0, 120, 1)
`
);

writeFile(
  path.join(tablesDir, 'DimSalesArea.tmdl'),
  `/// Exact decimal sales floor area slicer table (m2) conformed across Open, Similar, and Projects
table DimSalesArea

\tcolumn SalesAreaSqm
\t\tdataType: decimal
\t\tformatString: #,##0.00
\t\tsummarizeBy: none
\t\tsourceColumn: [Value]

\tpartition DimSalesArea = calculated
\t\tmode: import
\t\tsource =
\t\t\tDISTINCT(
\t\t\t    UNION(
\t\t\t        SELECTCOLUMNS(DISTINCT(FactOpenStores[SalesAreaSqm]), "Value", FactOpenStores[SalesAreaSqm]),
\t\t\t        SELECTCOLUMNS(DISTINCT(FactSimilarStores[SalesAreaSqm]), "Value", FactSimilarStores[SalesAreaSqm]),
\t\t\t        SELECTCOLUMNS(DISTINCT(FactApprovedProjects[SalesAreaSqm]), "Value", FactApprovedProjects[SalesAreaSqm])
\t\t\t    )
\t\t\t)
`
);

writeFile(
  path.join(tablesDir, 'DimSimilarityBand.tmdl'),
  `/// Similarity rank bucket for filtering lookalike stores
table DimSimilarityBand

\tcolumn SimilarityBand
\t\tdataType: string
\t\tsummarizeBy: none
\t\tsourceColumn: [SimilarityBand]
\t\tsortByColumn: SortOrder

\tcolumn SortOrder
\t\tdataType: int64
\t\tisHidden
\t\tsummarizeBy: none
\t\tsourceColumn: [SortOrder]

\tpartition DimSimilarityBand = calculated
\t\tmode: import
\t\tsource =
\t\t\tDATATABLE(
\t\t\t    "SimilarityBand", STRING,
\t\t\t    "SortOrder", INTEGER,
\t\t\t    {
\t\t\t        {"Top 5", 1},
\t\t\t        {"Top 6-10", 2},
\t\t\t        {"Top 11-20", 3},
\t\t\t        {"Top 21-25", 4}
\t\t\t    }
\t\t\t)
`
);

writeFile(
  path.join(tablesDir, 'DimLocationType.tmdl'),
  `/// Conformed trade-area location type dimension
table DimLocationType

\tcolumn LocationType
\t\tdataType: string
\t\tsummarizeBy: none
\t\tsourceColumn: [LocationType]

\tpartition DimLocationType = calculated
\t\tmode: import
\t\tsource =
\t\t\tDATATABLE(
\t\t\t    "LocationType", STRING,
\t\t\t    {
\t\t\t        {"High Street"},
\t\t\t        {"Residential Estate"},
\t\t\t        {"Transit Hub"},
\t\t\t        {"Office District"},
\t\t\t        {"Retail Park"}
\t\t\t    }
\t\t\t)
`
);

writeFile(
  path.join(tablesDir, 'DimPremisesType.tmdl'),
  `/// Conformed premises physical format dimension
table DimPremisesType

\tcolumn PremisesType
\t\tdataType: string
\t\tsummarizeBy: none
\t\tsourceColumn: [PremisesType]

\tpartition DimPremisesType = calculated
\t\tmode: import
\t\tsource =
\t\t\tDATATABLE(
\t\t\t    "PremisesType", STRING,
\t\t\t    {
\t\t\t        {"Ground Floor Corner"},
\t\t\t        {"Ground Floor Inline"},
\t\t\t        {"Standalone Pavilion"},
\t\t\t        {"Mixed-Use Arcade"}
\t\t\t    }
\t\t\t)
`
);

const functionRowsDax = `DATATABLE(
\t\t\t    "FunctionCode", STRING,
\t\t\t    "Description", STRING,
\t\t\t    {
\t\t\t        {"RES_HI", "High-Density Residential"},
\t\t\t        {"COMM_CTR", "Commercial Center"},
\t\t\t        {"TRANSIT", "Transit & Commuter Node"},
\t\t\t        {"OFFICE", "Business & Office Hub"},
\t\t\t        {"SUBURB", "Suburban Neighborhood"},
\t\t\t        {"MIXED", "Mixed-Use Urban"}
\t\t\t    }
\t\t\t)`;

for (const fnTbl of ['DimLocationFunction']) {
  writeFile(
    path.join(tablesDir, `${fnTbl}.tmdl`),
    `/// Micro-location functional zone dictionary
table ${fnTbl}

\tcolumn FunctionCode
\t\tdataType: string
\t\tisHidden
\t\tsummarizeBy: none
\t\tsourceColumn: [FunctionCode]

\tcolumn Description
\t\tdataType: string
\t\tsummarizeBy: none
\t\tsourceColumn: [Description]

\tpartition ${fnTbl} = calculated
\t\tmode: import
\t\tsource =
\t\t\t${functionRowsDax}
`
  );
}

// Map helper dimension tables (Peer points + "Selected Location")
const mapDefs = [
  ['DimOpenStoresMap', 'FactOpenStores', 'PeerStoreCode'],
  ['DimSimilarStoresMap', 'FactSimilarStores', 'SimilarStoreCode'],
  ['DimProjectsMap', 'FactApprovedProjects', 'ProjectCode'],
  ['DimListingsMap', 'FactMarketListings', 'ListingID']
];

for (const [mapTbl, factTbl, codeCol] of mapDefs) {
  writeFile(
    path.join(tablesDir, `${mapTbl}.tmdl`),
    `/// Map point dimension combining peer stores with the selected benchmark location
table ${mapTbl}

\tcolumn PointLabel
\t\tdataType: string
\t\tsummarizeBy: none
\t\tsourceColumn: [PointLabel]

\tcolumn PointRole
\t\tdataType: string
\t\tsummarizeBy: none
\t\tsourceColumn: [PointRole]

\tpartition ${mapTbl} = calculated
\t\tmode: import
\t\tsource =
\t\t\tUNION(
\t\t\t    SELECTCOLUMNS(
\t\t\t        DISTINCT(${factTbl}[${codeCol}]),
\t\t\t        "PointLabel", ${factTbl}[${codeCol}],
\t\t\t        "PointRole", "Peer"
\t\t\t    ),
\t\t\t    ROW("PointLabel", "Selected Location", "PointRole", "Benchmark")
\t\t\t)
`
  );
}

// Dynamic histogram bin index tables (1..10) per cohort — preserves native Power BI __identity__ in Deneb
// so right-clicking any Freedman-Diaconis histogram bar opens native Drill through -> Detail Table!
for (const histBinTbl of ['DimOpenHistBin', 'DimSimilarHistBin', 'DimProjectsHistBin', 'DimListingsHistBin']) {
  writeFile(
    path.join(tablesDir, `${histBinTbl}.tmdl`),
    `/// Dynamic Freedman-Diaconis histogram bin index (1..10) for Deneb native right-click drillthrough
table ${histBinTbl}

\tcolumn BinIndex
\t\tdataType: int64
\t\tformatString: 0
\t\tsummarizeBy: none
\t\tsourceColumn: [Value]

\tpartition ${histBinTbl} = calculated
\t\tmode: import
\t\tsource = GENERATESERIES(1, 10, 1)
`
  );
}

// DimBenchmarkAttributes.tmdl
writeFile(
  path.join(tablesDir, 'DimBenchmarkAttributes.tmdl'),
  `/// Key attributes of the selected candidate location displayed in the side panel
table DimBenchmarkAttributes

\tcolumn AttributeName
\t\tdataType: string
\t\tsummarizeBy: none
\t\tsourceColumn: [AttributeName]
\t\tsortByColumn: SortOrder

\tcolumn SortOrder
\t\tdataType: int64
\t\tisHidden
\t\tsummarizeBy: none
\t\tsourceColumn: [SortOrder]

\tpartition DimBenchmarkAttributes = calculated
\t\tmode: import
\t\tsource =
\t\t\tDATATABLE(
\t\t\t    "AttributeName", STRING,
\t\t\t    "SortOrder", INTEGER,
\t\t\t    {
\t\t\t        {"Location ID", 1},
\t\t\t        {"Store Code", 2},
\t\t\t        {"City", 3},
\t\t\t        {"Street Address", 4},
\t\t\t        {"Status", 5},
\t\t\t        {"Location Type", 6},
\t\t\t        {"Premises Type", 7},
\t\t\t        {"Total Area (m²)", 8},
\t\t\t        {"Sales Area (m²)", 9},
\t\t\t        {"Rent Basis", 10},
\t\t\t        {"Benchmark Rent / m²", 11},
\t\t\t        {"Benchmark Total Rent", 12},
\t\t\t        {"Expansion Manager", 13}
\t\t\t    }
\t\t\t)
`
);

// 17. _Measures.tmdl (Comprehensive, clean, English, zero legacy clutter!)
const measuresTmdl = `/// Centralized analytical measures for MetroFresh Express Retail Rent Benchmark
table _Measures

\t/// Stage-specific active rent metric of the selected candidate location (Landlord offer / IC application / Signed contract)
\tmeasure 'Benchmark Location Rent' = \`\`\`
\t\t\tIF(
\t\t\t    HASONEVALUE(DimLocation[LocationID]),
\t\t\t    IF(
\t\t\t        [Active Rent Variant] = "Total Monthly Rent",
\t\t\t        SELECTEDVALUE(DimLocation[BenchmarkRentTotal]),
\t\t\t        SELECTEDVALUE(DimLocation[BenchmarkRentPerSqm])
\t\t\t    )
\t\t\t)
\t\t\t\`\`\`
\t\tformatString: #,##0.00
\t\tdisplayFolder: 01 Benchmark Location

\t/// Formatted benchmark rent label with active unit
\tmeasure 'Benchmark Location Rent Formatted' = \`\`\`
\t\t\tVAR _Variant = [Active Rent Variant]
\t\t\tVAR _Val = [Benchmark Location Rent]
\t\t\tRETURN
\t\t\t    IF(
\t\t\t        ISBLANK(_Val),
\t\t\t        BLANK(),
\t\t\t        IF(_Variant = "Rent per m²", FORMAT(_Val, "#,##0.00") & " PLN/m²", FORMAT(_Val, "#,##0") & " PLN")
\t\t\t    )
\t\t\t\`\`\`
\t\tformatString: @
\t\tdisplayFolder: 01 Benchmark Location

\t/// Dynamic attribute value lookup for Selected Location side panel (includes explicit Rent Basis!)
\tmeasure 'Selected Location Attribute Value' = \`\`\`
\t\t\tVAR _Attr = SELECTEDVALUE(DimBenchmarkAttributes[AttributeName])
\t\t\tRETURN
\t\t\t    IF(
\t\t\t        HASONEVALUE(DimLocation[LocationID]),
\t\t\t        SWITCH(
\t\t\t            _Attr,
\t\t\t            "Location ID", SELECTEDVALUE(DimLocation[LocationIDText]),
\t\t\t            "Store Code", SELECTEDVALUE(DimLocation[StoreCode], "-"),
\t\t\t            "City", SELECTEDVALUE(DimLocation[City]),
\t\t\t            "Street Address", SELECTEDVALUE(DimLocation[StreetAddress], "-"),
\t\t\t            "Status", SELECTEDVALUE(DimLocation[StoreStatus], "-"),
\t\t\t            "Location Type", SELECTEDVALUE(DimLocation[LocationType], "-"),
\t\t\t            "Premises Type", SELECTEDVALUE(DimLocation[PremisesType], "-"),
\t\t\t            "Total Area (m²)", FORMAT(SELECTEDVALUE(DimLocation[TotalAreaSqm]), "#,##0.0") & " m²",
\t\t\t            "Sales Area (m²)", FORMAT(SELECTEDVALUE(DimLocation[SalesAreaSqm]), "#,##0.0") & " m²",
\t\t\t            "Rent Basis", SELECTEDVALUE(DimLocation[BenchmarkRentBasis], "-"),
\t\t\t            "Benchmark Rent / m²", FORMAT(SELECTEDVALUE(DimLocation[BenchmarkRentPerSqm]), "#,##0.00") & " PLN",
\t\t\t            "Benchmark Total Rent", FORMAT(SELECTEDVALUE(DimLocation[BenchmarkRentTotal]), "#,##0") & " PLN",
\t\t\t            "Expansion Manager", SELECTEDVALUE(DimLocation[ExpansionManager], "-"),
\t\t\t            BLANK()
\t\t\t        )
\t\t\t    )
\t\t\t\`\`\`
\t\tformatString: @
\t\tdisplayFolder: 01 Benchmark Location

\t/// Conditional background highlight for active Benchmark Rent row in Selected Location Profile
\tmeasure 'Selected Location Profile Bg Color' = \`\`\`
\t\t\tVAR _Attr = SELECTEDVALUE(DimBenchmarkAttributes[AttributeName])
\t\t\tVAR _Variant = [Active Rent Variant]
\t\t\tRETURN
\t\t\t    SWITCH(
\t\t\t        TRUE(),
\t\t\t        _Attr = "Benchmark Rent / m²" && _Variant = "Rent per m²", "#D9822B",
\t\t\t        _Attr = "Benchmark Total Rent" && _Variant = "Total Monthly Rent", "#D9822B",
\t\t\t        _Attr = "Benchmark Rent / m²" || _Attr = "Benchmark Total Rent", "#FDF1E3",
\t\t\t        BLANK()
\t\t\t    )
\t\t\t\`\`\`
\t\tdisplayFolder: 01 Benchmark Location

\t/// High-contrast WCAG AA/AAA dark font (#1A1A1A) on #D9822B amber highlight
\tmeasure 'Selected Location Profile Font Color' = \`\`\`
\t\t\tVAR _Attr = SELECTEDVALUE(DimBenchmarkAttributes[AttributeName])
\t\t\tVAR _Variant = [Active Rent Variant]
\t\t\tRETURN
\t\t\t    SWITCH(
\t\t\t        TRUE(),
\t\t\t        _Attr = "Benchmark Rent / m²" && _Variant = "Rent per m²", "#1A1A1A",
\t\t\t        _Attr = "Benchmark Total Rent" && _Variant = "Total Monthly Rent", "#1A1A1A",
\t\t\t        _Attr = "Benchmark Rent / m²" || _Attr = "Benchmark Total Rent", "#9A5413",
\t\t\t        BLANK()
\t\t\t    )
\t\t\t\`\`\`
\t\tdisplayFolder: 01 Benchmark Location

\t/// Active rent metric for Open Stores deduplicated per unique store (unweighted by multi-site overlap)
\tmeasure 'Open Stores Selected Rent' = \`\`\`
\t\t\tVAR _Source = COALESCE(SELECTEDVALUE(DimRentSource[RentSource]), "Indexed Contract Rent")
\t\t\tVAR _Variant = [Active Rent Variant]
\t\t\tRETURN
\t\t\t    AVERAGEX(
\t\t\t        VALUES(FactOpenStores[PeerStoreCode]),
\t\t\t        IF(
\t\t\t            _Source = "Indexed Contract Rent",
\t\t\t            IF(_Variant = "Rent per m²", CALCULATE(AVERAGE(FactOpenStores[ContractRentPerSqm])), CALCULATE(AVERAGE(FactOpenStores[ContractRentTotal]))),
\t\t\t            IF(_Variant = "Rent per m²", CALCULATE(AVERAGE(FactOpenStores[L6MAvgRentPerSqm])), CALCULATE(AVERAGE(FactOpenStores[L6MAvgRentTotal])))
\t\t\t        )
\t\t\t    )
\t\t\t\`\`\`
\t\tformatString: #,##0.00
\t\tdisplayFolder: 02 Open Stores

\t/// Distinct count of nearby operating stores in active filter context (returns 0 on empty sample)
\tmeasure 'Open Stores Count' = \`\`\`
\t\t\tVAR _Actual = COALESCE(SELECTEDVALUE(DimRentSource[RentSource]), "Indexed Contract Rent") = "Last 6M Actual Rent"
\t\t\tRETURN
\t\t\t    COALESCE(
\t\t\t        IF(
\t\t\t            _Actual,
\t\t\t            CALCULATE(DISTINCTCOUNT(FactOpenStores[PeerStoreCode]), KEEPFILTERS(NOT ISBLANK(FactOpenStores[L6MAvgRentTotal]))),
\t\t\t            CALCULATE(DISTINCTCOUNT(FactOpenStores[PeerStoreCode]), KEEPFILTERS(NOT ISBLANK(FactOpenStores[ContractRentTotal])))
\t\t\t        ),
\t\t\t        0
\t\t\t    )
\t\t\t\`\`\`
\t\tformatString: #,##0
\t\tdisplayFolder: 02 Open Stores

\t/// Mean rent across unique nearby operating stores
\tmeasure 'Open Stores Avg Rent' = [Open Stores Selected Rent]
\t\tformatString: #,##0.00
\t\tdisplayFolder: 02 Open Stores

\t/// Median rent across unique nearby operating stores
\tmeasure 'Open Stores Median Rent' = \`\`\`
\t\t\tVAR _Source = COALESCE(SELECTEDVALUE(DimRentSource[RentSource]), "Indexed Contract Rent")
\t\t\tVAR _Variant = [Active Rent Variant]
\t\t\tRETURN
\t\t\t    MEDIANX(
\t\t\t        VALUES(FactOpenStores[PeerStoreCode]),
\t\t\t        IF(
\t\t\t            _Source = "Indexed Contract Rent",
\t\t\t            IF(_Variant = "Rent per m²", CALCULATE(AVERAGE(FactOpenStores[ContractRentPerSqm])), CALCULATE(AVERAGE(FactOpenStores[ContractRentTotal]))),
\t\t\t            IF(_Variant = "Rent per m²", CALCULATE(AVERAGE(FactOpenStores[L6MAvgRentPerSqm])), CALCULATE(AVERAGE(FactOpenStores[L6MAvgRentTotal])))
\t\t\t        )
\t\t\t    )
\t\t\t\`\`\`
\t\tformatString: #,##0.00
\t\tdisplayFolder: 02 Open Stores

\t/// Minimum rent among nearby operating stores
\tmeasure 'Open Stores Min Rent' = \`\`\`
\t\t\tVAR _Source = COALESCE(SELECTEDVALUE(DimRentSource[RentSource]), "Indexed Contract Rent")
\t\t\tVAR _Variant = [Active Rent Variant]
\t\t\tRETURN
\t\t\t    IF(
\t\t\t        _Source = "Indexed Contract Rent",
\t\t\t        IF(_Variant = "Rent per m²", MIN(FactOpenStores[ContractRentPerSqm]), MIN(FactOpenStores[ContractRentTotal])),
\t\t\t        IF(_Variant = "Rent per m²", MIN(FactOpenStores[L6MAvgRentPerSqm]), MIN(FactOpenStores[L6MAvgRentTotal]))
\t\t\t    )
\t\t\t\`\`\`
\t\tformatString: #,##0.00
\t\tdisplayFolder: 02 Open Stores

\t/// Maximum rent among nearby operating stores
\tmeasure 'Open Stores Max Rent' = \`\`\`
\t\t\tVAR _Source = COALESCE(SELECTEDVALUE(DimRentSource[RentSource]), "Indexed Contract Rent")
\t\t\tVAR _Variant = [Active Rent Variant]
\t\t\tRETURN
\t\t\t    IF(
\t\t\t        _Source = "Indexed Contract Rent",
\t\t\t        IF(_Variant = "Rent per m²", MAX(FactOpenStores[ContractRentPerSqm]), MAX(FactOpenStores[ContractRentTotal])),
\t\t\t        IF(_Variant = "Rent per m²", MAX(FactOpenStores[L6MAvgRentPerSqm]), MAX(FactOpenStores[L6MAvgRentTotal]))
\t\t\t    )
\t\t\t\`\`\`
\t\tformatString: #,##0.00
\t\tdisplayFolder: 02 Open Stores

\t/// Trailing 6-month average actual monthly rent for unique open stores
\tmeasure 'Open Stores L6M Avg Rent' = AVERAGEX(VALUES(FactOpenStores[PeerStoreCode]), CALCULATE(AVERAGE(FactOpenStores[L6MAvgRentTotal])))
\t\tformatString: #,##0.00
\t\tdisplayFolder: 02 Open Stores

\t/// Trailing 6-month average actual monthly rent per m2 for unique open stores
\tmeasure 'Open Stores L6M Rent per Sqm' = AVERAGEX(VALUES(FactOpenStores[PeerStoreCode]), CALCULATE(AVERAGE(FactOpenStores[L6MAvgRentPerSqm])))
\t\tformatString: #,##0.00
\t\tdisplayFolder: 02 Open Stores

\t/// Percentage variance between Open Stores rent and Selected Location rent
\tmeasure 'Open Stores Variance Pct' = \`\`\`
\t\t\tVAR _Peer = [Open Stores Selected Rent]
\t\t\tVAR _Bench = [Benchmark Location Rent]
\t\t\tRETURN IF(ISBLANK(_Peer) || ISBLANK(_Bench), BLANK(), DIVIDE(_Peer - _Bench, _Bench))
\t\t\t\`\`\`
\t\tformatString: +0.0%;-0.0%;0.0%
\t\tdisplayFolder: 02 Open Stores

\t/// Azure Map Latitude for Open Stores + Selected Location
\tmeasure 'Open Map Lat' = \`\`\`
\t\t\tVAR _Pt = SELECTEDVALUE(DimOpenStoresMap[PointLabel])
\t\t\tRETURN
\t\t\t    IF(_Pt = "Selected Location", AVERAGE(DimLocation[Latitude]), AVERAGE(FactOpenStores[Latitude]))
\t\t\t\`\`\`
\t\tformatString: 0.00000
\t\tdisplayFolder: 02 Open Stores

\t/// Azure Map Longitude for Open Stores + Selected Location
\tmeasure 'Open Map Lon' = \`\`\`
\t\t\tVAR _Pt = SELECTEDVALUE(DimOpenStoresMap[PointLabel])
\t\t\tRETURN
\t\t\t    IF(_Pt = "Selected Location", AVERAGE(DimLocation[Longitude]), AVERAGE(FactOpenStores[Longitude]))
\t\t\t\`\`\`
\t\tformatString: 0.00000
\t\tdisplayFolder: 02 Open Stores

\t/// Azure Map bubble size (uniform equal size for Selected Location and peers)
\tmeasure 'Open Map Marker Size' = \`\`\`
\t\t\tVAR _Pt = SELECTEDVALUE(DimOpenStoresMap[PointLabel])
\t\t\tRETURN
\t\t\t    IF(_Pt = "Selected Location", IF(NOT ISBLANK(AVERAGE(DimLocation[Latitude])), 10, BLANK()), IF(NOT ISBLANK(AVERAGE(FactOpenStores[Latitude])), 10, BLANK()))
\t\t\t\`\`\`
\t\tformatString: 0
\t\tdisplayFolder: 02 Open Stores

\t/// Active rent metric for Similar Stores deduplicated per unique store (unweighted by multi-site overlap)
\tmeasure 'Similar Stores Selected Rent' = \`\`\`
\t\t\tVAR _Source = COALESCE(SELECTEDVALUE(DimRentSource[RentSource]), "Indexed Contract Rent")
\t\t\tVAR _Variant = [Active Rent Variant]
\t\t\tRETURN
\t\t\t    AVERAGEX(
\t\t\t        VALUES(FactSimilarStores[SimilarStoreCode]),
\t\t\t        IF(
\t\t\t            _Source = "Indexed Contract Rent",
\t\t\t            IF(_Variant = "Rent per m²", CALCULATE(AVERAGE(FactSimilarStores[ContractRentPerSqm])), CALCULATE(AVERAGE(FactSimilarStores[ContractRentTotal]))),
\t\t\t            IF(_Variant = "Rent per m²", CALCULATE(AVERAGE(FactSimilarStores[L6MAvgRentPerSqm])), CALCULATE(AVERAGE(FactSimilarStores[L6MAvgRentTotal])))
\t\t\t        )
\t\t\t    )
\t\t\t\`\`\`
\t\tformatString: #,##0.00
\t\tdisplayFolder: 03 Similar Stores

\t/// Distinct count of similar lookalike stores (returns 0 on empty sample)
\tmeasure 'Similar Stores Count' = \`\`\`
\t\t\tVAR _Actual = COALESCE(SELECTEDVALUE(DimRentSource[RentSource]), "Indexed Contract Rent") = "Last 6M Actual Rent"
\t\t\tRETURN
\t\t\t    COALESCE(
\t\t\t        IF(
\t\t\t            _Actual,
\t\t\t            CALCULATE(DISTINCTCOUNT(FactSimilarStores[SimilarStoreCode]), KEEPFILTERS(NOT ISBLANK(FactSimilarStores[L6MAvgRentTotal]))),
\t\t\t            CALCULATE(DISTINCTCOUNT(FactSimilarStores[SimilarStoreCode]), KEEPFILTERS(NOT ISBLANK(FactSimilarStores[ContractRentTotal])))
\t\t\t        ),
\t\t\t        0
\t\t\t    )
\t\t\t\`\`\`
\t\tformatString: #,##0
\t\tdisplayFolder: 03 Similar Stores

\t/// Mean rent across unique similar lookalike stores
\tmeasure 'Similar Stores Avg Rent' = [Similar Stores Selected Rent]
\t\tformatString: #,##0.00
\t\tdisplayFolder: 03 Similar Stores

\t/// Median rent across unique similar lookalike stores
\tmeasure 'Similar Stores Median Rent' = \`\`\`
\t\t\tVAR _Source = COALESCE(SELECTEDVALUE(DimRentSource[RentSource]), "Indexed Contract Rent")
\t\t\tVAR _Variant = [Active Rent Variant]
\t\t\tRETURN
\t\t\t    MEDIANX(
\t\t\t        VALUES(FactSimilarStores[SimilarStoreCode]),
\t\t\t        IF(
\t\t\t            _Source = "Indexed Contract Rent",
\t\t\t            IF(_Variant = "Rent per m²", CALCULATE(AVERAGE(FactSimilarStores[ContractRentPerSqm])), CALCULATE(AVERAGE(FactSimilarStores[ContractRentTotal]))),
\t\t\t            IF(_Variant = "Rent per m²", CALCULATE(AVERAGE(FactSimilarStores[L6MAvgRentPerSqm])), CALCULATE(AVERAGE(FactSimilarStores[L6MAvgRentTotal])))
\t\t\t        )
\t\t\t    )
\t\t\t\`\`\`
\t\tformatString: #,##0.00
\t\tdisplayFolder: 03 Similar Stores

\t/// Minimum rent among similar lookalike stores
\tmeasure 'Similar Stores Min Rent' = \`\`\`
\t\t\tVAR _Source = COALESCE(SELECTEDVALUE(DimRentSource[RentSource]), "Indexed Contract Rent")
\t\t\tVAR _Variant = [Active Rent Variant]
\t\t\tRETURN
\t\t\t    IF(
\t\t\t        _Source = "Indexed Contract Rent",
\t\t\t        IF(_Variant = "Rent per m²", MIN(FactSimilarStores[ContractRentPerSqm]), MIN(FactSimilarStores[ContractRentTotal])),
\t\t\t        IF(_Variant = "Rent per m²", MIN(FactSimilarStores[L6MAvgRentPerSqm]), MIN(FactSimilarStores[L6MAvgRentTotal]))
\t\t\t    )
\t\t\t\`\`\`
\t\tformatString: #,##0.00
\t\tdisplayFolder: 03 Similar Stores

\t/// Maximum rent among similar lookalike stores
\tmeasure 'Similar Stores Max Rent' = \`\`\`
\t\t\tVAR _Source = COALESCE(SELECTEDVALUE(DimRentSource[RentSource]), "Indexed Contract Rent")
\t\t\tVAR _Variant = [Active Rent Variant]
\t\t\tRETURN
\t\t\t    IF(
\t\t\t        _Source = "Indexed Contract Rent",
\t\t\t        IF(_Variant = "Rent per m²", MAX(FactSimilarStores[ContractRentPerSqm]), MAX(FactSimilarStores[ContractRentTotal])),
\t\t\t        IF(_Variant = "Rent per m²", MAX(FactSimilarStores[L6MAvgRentPerSqm]), MAX(FactSimilarStores[L6MAvgRentTotal]))
\t\t\t    )
\t\t\t\`\`\`
\t\tformatString: #,##0.00
\t\tdisplayFolder: 03 Similar Stores

\tmeasure 'Similar Stores L6M Avg Rent' = AVERAGEX(VALUES(FactSimilarStores[SimilarStoreCode]), CALCULATE(AVERAGE(FactSimilarStores[L6MAvgRentTotal])))
\t\tformatString: #,##0.00
\t\tdisplayFolder: 03 Similar Stores

\tmeasure 'Similar Stores L6M Rent per Sqm' = AVERAGEX(VALUES(FactSimilarStores[SimilarStoreCode]), CALCULATE(AVERAGE(FactSimilarStores[L6MAvgRentPerSqm])))
\t\tformatString: #,##0.00
\t\tdisplayFolder: 03 Similar Stores

\tmeasure 'Similar Stores Variance Pct' = \`\`\`
\t\t\tVAR _Peer = [Similar Stores Selected Rent]
\t\t\tVAR _Bench = [Benchmark Location Rent]
\t\t\tRETURN IF(ISBLANK(_Peer) || ISBLANK(_Bench), BLANK(), DIVIDE(_Peer - _Bench, _Bench))
\t\t\t\`\`\`
\t\tformatString: +0.0%;-0.0%;0.0%
\t\tdisplayFolder: 03 Similar Stores

\tmeasure 'Similar Map Lat' = \`\`\`
\t\t\tVAR _Pt = SELECTEDVALUE(DimSimilarStoresMap[PointLabel])
\t\t\tRETURN
\t\t\t    IF(_Pt = "Selected Location", AVERAGE(DimLocation[Latitude]), AVERAGE(FactSimilarStores[Latitude]))
\t\t\t\`\`\`
\t\tformatString: 0.00000
\t\tdisplayFolder: 03 Similar Stores

\tmeasure 'Similar Map Lon' = \`\`\`
\t\t\tVAR _Pt = SELECTEDVALUE(DimSimilarStoresMap[PointLabel])
\t\t\tRETURN
\t\t\t    IF(_Pt = "Selected Location", AVERAGE(DimLocation[Longitude]), AVERAGE(FactSimilarStores[Longitude]))
\t\t\t\`\`\`
\t\tformatString: 0.00000
\t\tdisplayFolder: 03 Similar Stores

\tmeasure 'Similar Map Marker Size' = \`\`\`
\t\t\tVAR _Pt = SELECTEDVALUE(DimSimilarStoresMap[PointLabel])
\t\t\tRETURN
\t\t\t    IF(_Pt = "Selected Location", IF(NOT ISBLANK(AVERAGE(DimLocation[Latitude])), 10, BLANK()), IF(NOT ISBLANK(AVERAGE(FactSimilarStores[Latitude])), 10, BLANK()))
\t\t\t\`\`\`
\t\tformatString: 0
\t\tdisplayFolder: 03 Similar Stores

\t/// Active rent metric for Approved Projects deduplicated per unique project
\tmeasure 'Projects Selected Rent' = \`\`\`
\t\t\tVAR _Variant = [Active Rent Variant]
\t\t\tRETURN
\t\t\t    AVERAGEX(
\t\t\t        VALUES(FactApprovedProjects[ProjectCode]),
\t\t\t        IF(_Variant = "Rent per m²", CALCULATE(AVERAGE(FactApprovedProjects[ContractRentPerSqm])), CALCULATE(AVERAGE(FactApprovedProjects[ContractRentTotal])))
\t\t\t    )
\t\t\t\`\`\`
\t\tformatString: #,##0.00
\t\tdisplayFolder: 04 Approved Projects

\tmeasure 'Projects Count' = COALESCE(DISTINCTCOUNT(FactApprovedProjects[ProjectCode]), 0)
\t\tformatString: #,##0
\t\tdisplayFolder: 04 Approved Projects

\tmeasure 'Projects Avg Rent' = [Projects Selected Rent]
\t\tformatString: #,##0.00
\t\tdisplayFolder: 04 Approved Projects

\tmeasure 'Projects Median Rent' = \`\`\`
\t\t\tVAR _Variant = [Active Rent Variant]
\t\t\tRETURN
\t\t\t    MEDIANX(
\t\t\t        VALUES(FactApprovedProjects[ProjectCode]),
\t\t\t        IF(_Variant = "Rent per m²", CALCULATE(AVERAGE(FactApprovedProjects[ContractRentPerSqm])), CALCULATE(AVERAGE(FactApprovedProjects[ContractRentTotal])))
\t\t\t    )
\t\t\t\`\`\`
\t\tformatString: #,##0.00
\t\tdisplayFolder: 04 Approved Projects

\tmeasure 'Projects Min Rent' = \`\`\`
\t\t\tVAR _Variant = [Active Rent Variant]
\t\t\tRETURN
\t\t\t    IF(_Variant = "Rent per m²", MIN(FactApprovedProjects[ContractRentPerSqm]), MIN(FactApprovedProjects[ContractRentTotal]))
\t\t\t\`\`\`
\t\tformatString: #,##0.00
\t\tdisplayFolder: 04 Approved Projects

\tmeasure 'Projects Max Rent' = \`\`\`
\t\t\tVAR _Variant = [Active Rent Variant]
\t\t\tRETURN
\t\t\t    IF(_Variant = "Rent per m²", MAX(FactApprovedProjects[ContractRentPerSqm]), MAX(FactApprovedProjects[ContractRentTotal]))
\t\t\t\`\`\`
\t\tformatString: #,##0.00
\t\tdisplayFolder: 04 Approved Projects

\tmeasure 'Projects Variance Pct' = \`\`\`
\t\t\tVAR _Peer = [Projects Selected Rent]
\t\t\tVAR _Bench = [Benchmark Location Rent]
\t\t\tRETURN IF(ISBLANK(_Peer) || ISBLANK(_Bench), BLANK(), DIVIDE(_Peer - _Bench, _Bench))
\t\t\t\`\`\`
\t\tformatString: +0.0%;-0.0%;0.0%
\t\tdisplayFolder: 04 Approved Projects

\tmeasure 'Projects Map Lat' = \`\`\`
\t\t\tVAR _Pt = SELECTEDVALUE(DimProjectsMap[PointLabel])
\t\t\tRETURN
\t\t\t    IF(_Pt = "Selected Location", AVERAGE(DimLocation[Latitude]), AVERAGE(FactApprovedProjects[Latitude]))
\t\t\t\`\`\`
\t\tformatString: 0.00000
\t\tdisplayFolder: 04 Approved Projects

\tmeasure 'Projects Map Lon' = \`\`\`
\t\t\tVAR _Pt = SELECTEDVALUE(DimProjectsMap[PointLabel])
\t\t\tRETURN
\t\t\t    IF(_Pt = "Selected Location", AVERAGE(DimLocation[Longitude]), AVERAGE(FactApprovedProjects[Longitude]))
\t\t\t\`\`\`
\t\tformatString: 0.00000
\t\tdisplayFolder: 04 Approved Projects

\tmeasure 'Projects Map Marker Size' = \`\`\`
\t\t\tVAR _Pt = SELECTEDVALUE(DimProjectsMap[PointLabel])
\t\t\tRETURN
\t\t\t    IF(_Pt = "Selected Location", IF(NOT ISBLANK(AVERAGE(DimLocation[Latitude])), 10, BLANK()), IF(NOT ISBLANK(AVERAGE(FactApprovedProjects[Latitude])), 10, BLANK()))
\t\t\t\`\`\`
\t\tformatString: 0
\t\tdisplayFolder: 04 Approved Projects

\t/// Active asking rent metric for Market Listings deduplicated per unique listing
\tmeasure 'Listings Selected Rent' = \`\`\`
\t\t\tVAR _Variant = [Active Rent Variant]
\t\t\tRETURN
\t\t\t    AVERAGEX(
\t\t\t        VALUES(FactMarketListings[ListingID]),
\t\t\t        IF(_Variant = "Rent per m²", CALCULATE(AVERAGE(FactMarketListings[AskingRentPerSqm])), CALCULATE(AVERAGE(FactMarketListings[AskingRentTotal])))
\t\t\t    )
\t\t\t\`\`\`
\t\tformatString: #,##0.00
\t\tdisplayFolder: 05 Market Listings

\tmeasure 'Listings Count' = COALESCE(DISTINCTCOUNT(FactMarketListings[ListingID]), 0)
\t\tformatString: #,##0
\t\tdisplayFolder: 05 Market Listings

\tmeasure 'Listings Avg Rent' = [Listings Selected Rent]
\t\tformatString: #,##0.00
\t\tdisplayFolder: 05 Market Listings

\tmeasure 'Listings Median Rent' = \`\`\`
\t\t\tVAR _Variant = [Active Rent Variant]
\t\t\tRETURN
\t\t\t    MEDIANX(
\t\t\t        VALUES(FactMarketListings[ListingID]),
\t\t\t        IF(_Variant = "Rent per m²", CALCULATE(AVERAGE(FactMarketListings[AskingRentPerSqm])), CALCULATE(AVERAGE(FactMarketListings[AskingRentTotal])))
\t\t\t    )
\t\t\t\`\`\`
\t\tformatString: #,##0.00
\t\tdisplayFolder: 05 Market Listings

\tmeasure 'Listings Min Rent' = \`\`\`
\t\t\tVAR _Variant = [Active Rent Variant]
\t\t\tRETURN
\t\t\t    IF(_Variant = "Rent per m²", MIN(FactMarketListings[AskingRentPerSqm]), MIN(FactMarketListings[AskingRentTotal]))
\t\t\t\`\`\`
\t\tformatString: #,##0.00
\t\tdisplayFolder: 05 Market Listings

\tmeasure 'Listings Max Rent' = \`\`\`
\t\t\tVAR _Variant = [Active Rent Variant]
\t\t\tRETURN
\t\t\t    IF(_Variant = "Rent per m²", MAX(FactMarketListings[AskingRentPerSqm]), MAX(FactMarketListings[AskingRentTotal]))
\t\t\t\`\`\`
\t\tformatString: #,##0.00
\t\tdisplayFolder: 05 Market Listings

\tmeasure 'Listings Variance Pct' = \`\`\`
\t\t\tVAR _Peer = [Listings Selected Rent]
\t\t\tVAR _Bench = [Benchmark Location Rent]
\t\t\tRETURN IF(ISBLANK(_Peer) || ISBLANK(_Bench), BLANK(), DIVIDE(_Peer - _Bench, _Bench))
\t\t\t\`\`\`
\t\tformatString: +0.0%;-0.0%;0.0%
\t\tdisplayFolder: 05 Market Listings

\tmeasure 'Listings Map Lat' = \`\`\`
\t\t\tVAR _Pt = SELECTEDVALUE(DimListingsMap[PointLabel])
\t\t\tRETURN
\t\t\t    IF(_Pt = "Selected Location", AVERAGE(DimLocation[Latitude]), AVERAGE(FactMarketListings[Latitude]))
\t\t\t\`\`\`
\t\tformatString: 0.00000
\t\tdisplayFolder: 05 Market Listings

\tmeasure 'Listings Map Lon' = \`\`\`
\t\t\tVAR _Pt = SELECTEDVALUE(DimListingsMap[PointLabel])
\t\t\tRETURN
\t\t\t    IF(_Pt = "Selected Location", AVERAGE(DimLocation[Longitude]), AVERAGE(FactMarketListings[Longitude]))
\t\t\t\`\`\`
\t\tformatString: 0.00000
\t\tdisplayFolder: 05 Market Listings

\tmeasure 'Listings Map Marker Size' = \`\`\`
\t\t\tVAR _Pt = SELECTEDVALUE(DimListingsMap[PointLabel])
\t\t\tRETURN
\t\t\t    IF(_Pt = "Selected Location", IF(NOT ISBLANK(AVERAGE(DimLocation[Latitude])), 10, BLANK()), IF(NOT ISBLANK(AVERAGE(FactMarketListings[Latitude])), 10, BLANK()))
\t\t\t\`\`\`
\t\tformatString: 0
\t\tdisplayFolder: 05 Market Listings

${buildExtraUxMeasuresTmdl()}

\tcolumn Dummy
\t\tdataType: string
\t\tisHidden
\t\tsummarizeBy: none
\t\tsourceColumn: [Dummy]

\tpartition _Measures = calculated
\t\tmode: import
\t\tsource = ROW("Dummy", BLANK())
`;

writeFile(path.join(tablesDir, '_Measures.tmdl'), measuresTmdl);

console.log(`Built complete TMDL semantic model in ${modelRoot} (${tableNames.length} tables).`);
