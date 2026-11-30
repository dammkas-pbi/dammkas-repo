// Packs all 8 synthetic CSV fixtures into GZip+Base64 inside expressions.tmdl
// so Power BI Desktop refreshes 100% out-of-the-box after git clone with DataFolderPath = "",
// while still allowing an explicit folder override via DataFolderPath.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const scriptPath = fileURLToPath(import.meta.url);
const defaultRoot = path.resolve(path.dirname(scriptPath), '..');

export const SNAPSHOT_CSV_FILES = [
  'dim_location.csv',
  'dim_region.csv',
  'fact_approved_projects.csv',
  'fact_market_listings.csv',
  'fact_open_stores.csv',
  'fact_similar_rent_history.csv',
  'fact_similar_stores.csv',
  'fact_store_rent_history.csv'
];

export function buildExpressionsTmdl(root = defaultRoot) {
  const fields = SNAPSHOT_CSV_FILES.map((name) => {
    const bytes = fs.readFileSync(path.join(root, 'data', name));
    const encoded = gzipSync(bytes, { level: 9 }).toString('base64');
    const chunks = encoded.match(/.{1,8000}/g).map((s) => '\t\t            "' + s + '"');
    return '\t\t        #"' + name + '" = {\n' + chunks.join(',\n') + '\n\t\t        }';
  });

  return [
    '/// Optional folder containing the 8 CSV files. Leave empty ("") to refresh from the bundled snapshot.',
    'expression DataFolderPath = "" meta [IsParameterQuery=true, Type="Text", IsParameterQueryRequired=false]',
    '\tlineageTag: 6d0c0924-c024-4a57-ad3d-9ce98954e97f',
    '',
    '\tannotation PBI_ResultType = Text',
    '',
    '/// Snapshot cutoff date (exclusive end of the 6 closed ledger months May-October 2026).',
    'expression BenchmarkSnapshotDate = #date(2026, 11, 1)',
    '\tlineageTag: 51ee6756-731e-4253-9c35-237e562dbd14',
    '',
    '/// Reads a CSV from the embedded GZip snapshot when DataFolderPath is empty, or from disk when overridden.',
    'expression ReadBenchmarkCsv =',
    '\t\t(filename as text) as binary =>',
    '\t\tlet',
    '\t\t    folder = if DataFolderPath = null then "" else Text.Trim(DataFolderPath),',
    '\t\t    embedded = [',
    fields.join(',\n'),
    '\t\t    ],',
    '\t\t    result = if folder = ""',
    '\t\t        then Binary.Decompress(Binary.FromText(Text.Combine(Record.Field(embedded, filename), ""), BinaryEncoding.Base64), Compression.GZip)',
    '\t\t        else File.Contents(Text.TrimEnd(folder, {"\\", "/"}) & "\\" & filename)',
    '\t\tin',
    '\t\t    result',
    '\tlineageTag: 74bade91-8322-439e-b050-7f0b0d006d84',
    '',
    '\tannotation PBI_ResultType = Function',
    ''
  ].join('\n');
}

export function packSnapshot(root = defaultRoot) {
  const defDir = path.join(root, 'Retail Rent Benchmark.SemanticModel', 'definition');
  fs.mkdirSync(defDir, { recursive: true });
  fs.writeFileSync(path.join(defDir, 'expressions.tmdl'), buildExpressionsTmdl(root), 'utf8');
}

if (process.argv[1] && path.resolve(process.argv[1]) === scriptPath) {
  packSnapshot();
  console.log('Packed embedded CSV snapshot into expressions.tmdl');
}
