// Deterministic 1:1 UX + Corporate Cool PBIR generator for MetroFresh Express - Retail Rent Benchmark
// Features:
//  - ONLY Location Selector is visible; all other 10 pages are HiddenInViewMode Drillthrough/Tooltip pages
//  - Collapsible bookmark-driven filter drawers with custom funnel-icon toggle buttons on every page
//  - Strict single-select slicers for Rent Metric & Rent Source (no Ctrl multi-select)
//  - Zero em-dashes or en-dashes anywhere in the report
//  - Executive One-Pager 4 pixel-rounded panels with 1:1 cohort icons, bottom click-drillthrough icons,
//    colored underline bar, Mean/Median KPIs w/ CF pills, 1:1 Dumbbell Range Plots & DAX-SVG Histograms
//  - 4 Benchmark pages: 5 KPIs w/ CF pills, DAX-SVG Histogram, Red/Green/Orange Azure Map, Dual Overlaid Scatters
//  - 4 Full-Width Detail Table Drillthrough pages w/ FillRule gradients & Red/Green variance CF
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ICON_FILES, writeReportIcons } from './generate-icons.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const reportRoot = path.join(projectRoot, 'Retail Rent Benchmark.Report');
const defDir = path.join(reportRoot, 'definition');
const pagesDir = path.join(defDir, 'pages');
const bookmarksDir = path.join(defDir, 'bookmarks');
const regResDir = path.join(reportRoot, 'StaticResources', 'RegisteredResources');

fs.mkdirSync(regResDir, { recursive: true });

// Remove any old theme files before writing fresh cache-busted theme + icons
for (const f of fs.readdirSync(regResDir)) {
  if ((f.startsWith('MetroFreshCorporateCool-') || f.startsWith('MetroFreshSageEditorial-')) && f.endsWith('.json')) {
    fs.unlinkSync(path.join(regResDir, f));
  }
}
const registeredIconFiles = writeReportIcons(regResDir).filter((f) => f !== ICON_FILES.cursorClick);
fs.rmSync(path.join(regResDir, ICON_FILES.cursorClick), { force: true });

const SCHEMAS = {
  report: 'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/report/3.3.0/schema.json',
  pages: 'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/pagesMetadata/1.1.0/schema.json',
  page: 'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/page/2.1.0/schema.json',
  visual: 'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/visualContainer/2.5.0/schema.json',
  bookmarksMeta: 'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/bookmarksMetadata/1.0.0/schema.json',
  bookmark: 'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/bookmark/2.1.0/schema.json'
};

const THEME_FILE = 'MetroFreshSageEditorial-v5d2e904.json';
const DENEB_GUID = 'deneb7E15AEF80B9E4D4F8E12924291ECE89A';

// Editorial Sage & Sand Shell harmonized with BackplateTheme.json + User's 4 Distinct Cohort Colors
const COLORS = {
  frame: '#485754',       // Deep Editorial Sage (outer FYNSEC bezel, dark headers, table headers)
  frameDark: '#364340',   // Dark Sage Pill button fill inside top notch
  frameHover: '#262E2F',  // Charcoal Hover fill
  canvas: '#F3F5F4',      // Inner cutout sheet (soft warm sage-white)
  outspace: '#F0F1F0',    // Exact BackplateTheme.json outspace
  surface: '#FFFFFF',     // Elevated crisp white cards & drawers
  surfaceAlt: '#F7F8F7',  // Subtle sage-tinted alternate table rows & drawer slicer cards
  border: '#D7DEDC',      // Exact BackplateTheme.json hairline border
  borderStrong: '#8E9996',// Exact BackplateTheme.json pill outline
  textPrimary: '#262E2F', // Exact BackplateTheme.json firstLevelElements
  textSecondary: '#727778',// Exact BackplateTheme.json secondLevelElements
  benchmark: '#D9822B',   // Warm Editorial Ochre-Amber (selected benchmark site)
  benchmarkDark: '#9A5413',
  benchmarkTint: '#FDF1E3',
  open: '#14245A',        // Open Stores - Midnight Navy (#14245A)
  openFg: '#FFFFFF',
  openGradMax: '#C7D2FE',
  similar: '#5CC09F',     // Similar Stores - Fresh Mint Emerald (#5CC09F)
  similarFg: '#102A24',
  similarGradMax: '#D1FAE5',
  listings: '#61C2D9',    // Market Listings - Crisp Sky Cyan (#61C2D9)
  listingsFg: '#0B2933',
  listingsGradMax: '#CFFAFE',
  projects: '#B45309',    // Approved Projects - Warm Amber / Bronze (#B45309)
  projectsFg: '#FFFFFF',
  projectsGradMax: '#FDE68A',
  goodText: '#15803D',    // Favorable variance (peer > selected)
  goodBg: '#DCFCE7',
  goodPoint: '#16A34A',
  badText: '#B91C1C',     // Unfavorable variance (peer < selected)
  badBg: '#FEE2E2',
  badPoint: '#DC2626'
};

const PAGE_IDS = {
  selector: '27482a0ef20c439b90f6',
  onePager: 'a0200000000000000001',
  benchOpen: 'a0300000000000000002',
  benchSimilar: 'a0400000000000000003',
  benchListings: 'a0600000000000000005',
  benchProjects: 'a0500000000000000004',
  tableOpen: 'a0700000000000000006',
  tableSimilar: 'a0800000000000000007',
  tableListings: 'a1000000000000000009',
  tableProjects: 'a0900000000000000008',
  tooltipInfo: 'a1100000000000000010'
};

let idSeq = 200;
function vId() {
  return 'c' + (idSeq++).toString(16).padStart(19, '0');
}
function fId() {
  return 'f' + (idSeq++).toString(16).padStart(19, '0');
}
function bId() {
  return 'b' + (idSeq++).toString(16).padStart(19, '0');
}

function writeJson(filePath, obj) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(obj, null, 2) + '\n', 'utf8');
}

// PBIR expression builders
const lit = (val) => ({ expr: { Literal: { Value: val } } });
const strLit = (s) => lit(`'${String(s).replace(/'/g, "''")}'`);
const boolLit = (b) => lit(b ? 'true' : 'false');
const numD = (n) => lit(`${n}D`);
const numL = (n) => lit(`${n}L`);
const solid = (hex) => ({ solid: { color: strLit(hex) } });

function colRef(entity, prop) {
  return { Column: { Expression: { SourceRef: { Entity: entity } }, Property: prop } };
}
function measRef(prop, entity = '_Measures') {
  return { Measure: { Expression: { SourceRef: { Entity: entity } }, Property: prop } };
}
function aggRef(entity, prop, fnCode = 1) {
  return { Aggregation: { Expression: colRef(entity, prop), Function: fnCode } };
}

function colField(entity, prop, displayName = null) {
  const f = { field: colRef(entity, prop), queryRef: `${entity}.${prop}`, nativeQueryRef: prop };
  if (displayName) f.displayName = displayName;
  return f;
}
function aggField(entity, prop, fnCode = 1, fnPrefix = 'Avg', displayName = null) {
  const f = { field: aggRef(entity, prop, fnCode), queryRef: `${fnPrefix}(${entity}.${prop})`, nativeQueryRef: prop };
  if (displayName) f.displayName = displayName;
  return f;
}
function measField(prop, entity = '_Measures', displayName = null) {
  const f = { field: measRef(prop, entity), queryRef: `${entity}.${prop}`, nativeQueryRef: prop };
  if (displayName) f.displayName = displayName;
  return f;
}

// Conditional color expression: Diff > 0 => greenHex (favorable: peer > selected), Diff < 0 => redHex (unfavorable)
function cfDiffColor(diffMeasureName, greenHex, redHex, zeroHex = '#334155', nullHex = null) {
  const cases = [];
  if (nullHex) {
    cases.push({
      Condition: { Comparison: { ComparisonKind: 0, Left: measRef(diffMeasureName), Right: { Literal: { Value: 'null' } } } },
      Value: { Literal: { Value: `'${nullHex}'` } }
    });
  }
  cases.push(
    {
      Condition: { Comparison: { ComparisonKind: 1, Left: measRef(diffMeasureName), Right: { Literal: { Value: '0D' } } } },
      Value: { Literal: { Value: `'${greenHex}'` } }
    },
    {
      Condition: { Comparison: { ComparisonKind: 3, Left: measRef(diffMeasureName), Right: { Literal: { Value: '0D' } } } },
      Value: { Literal: { Value: `'${redHex}'` } }
    },
    {
      Condition: { Comparison: { ComparisonKind: 0, Left: measRef(diffMeasureName), Right: { Literal: { Value: '0D' } } } },
      Value: { Literal: { Value: `'${zeroHex}'` } }
    }
  );
  return { solid: { color: { expr: { Conditional: { Cases: cases } } } } };
}

// FillRule linear gradient2 helper for table columns
function makeFillRuleEntry(inputExpr, queryRefMeta, maxColorHex) {
  return {
    properties: {
      backColor: {
        solid: {
          color: {
            expr: {
              FillRule: {
                Input: inputExpr,
                FillRule: {
                  linearGradient2: {
                    min: { color: { Literal: { Value: "'#FFFFFF'" } } },
                    max: { color: { Literal: { Value: `'${maxColorHex}'` } } },
                    nullColoringStrategy: { strategy: { Literal: { Value: "'noColor'" } } }
                  }
                }
              }
            }
          }
        }
      }
    },
    selector: {
      data: [{ dataViewWildcard: { matchingOption: 1 } }],
      metadata: queryRefMeta
    }
  };
}

// Red/Green conditional font color entry on table variance column
function makeVarianceFontEntry(diffMeasureName, queryRefMeta) {
  return {
    properties: {
      fontColor: cfDiffColor(diffMeasureName, COLORS.goodText, COLORS.badText, COLORS.textSecondary)
    },
    selector: {
      data: [{ dataViewWildcard: { matchingOption: 1 } }],
      metadata: queryRefMeta
    }
  };
}

// 1. Custom Theme (Editorial Sage & Sand harmonized with BackplateTheme.json)
const themeJson = {
  $schema: 'https://raw.githubusercontent.com/microsoft/powerbi-desktop-samples/main/Report%20Theme%20JSON%20Schema/reportThemeSchema-2.153.json',
  name: THEME_FILE,
  dataColors: [
    '#485754',
    '#626E6C',
    '#7D8F8B',
    '#8E9996',
    '#A08267',
    '#ADBAB7',
    '#D7DEDC',
    '#CDBAA8'
  ],
  good: '#65807B',
  neutral: '#626E6C',
  bad: '#A08267',
  maximum: '#65807B',
  center: '#F0F1F0',
  minimum: '#A08267',
  null: '#9CA0A1',
  foreground: COLORS.textPrimary,
  background: COLORS.surface,
  tableAccent: '#7D8F8B',
  textClasses: {
    callout: { fontSize: 24, fontFace: 'Segoe UI Semibold', color: COLORS.textPrimary },
    title: { fontSize: 13, fontFace: 'Segoe UI Semibold', color: COLORS.textPrimary },
    header: { fontSize: 11, fontFace: 'Segoe UI Semibold', color: COLORS.textPrimary },
    label: { fontSize: 10, fontFace: 'Segoe UI', color: COLORS.textSecondary }
  },
  visualStyles: {
    '*': {
      '*': {
        background: [{ show: true, color: { solid: { color: COLORS.surface } }, transparency: 0 }],
        border: [{ show: true, color: { solid: { color: COLORS.border } }, radius: 5, width: 1 }],
        dropShadow: [{ show: false }],
        padding: [{ top: 8, bottom: 8, left: 8, right: 8 }],
        visualHeader: [{ show: false }],
        title: [
          {
            show: true,
            fontFamily: 'Segoe UI Semibold',
            fontSize: 12,
            fontColor: { solid: { color: COLORS.textPrimary } }
          }
        ],
        categoryAxis: [{ gridlineStyle: 'dotted', gridlineColor: { solid: { color: COLORS.border } } }],
        valueAxis: [{ gridlineStyle: 'dotted', gridlineColor: { solid: { color: COLORS.border } } }]
      }
    },
    page: {
      '*': {
        outspace: [{ color: { solid: { color: COLORS.outspace } } }],
        outspacePane: [
          {
            backgroundColor: { solid: { color: COLORS.surface } },
            foregroundColor: { solid: { color: COLORS.textPrimary } },
            border: true,
            borderColor: { solid: { color: COLORS.border } }
          }
        ],
        filterCard: [
          {
            $id: 'Applied',
            backgroundColor: { solid: { color: '#E3ECE9' } },
            foregroundColor: { solid: { color: COLORS.textPrimary } },
            border: true,
            borderColor: { solid: { color: COLORS.frame } }
          },
          {
            $id: 'Available',
            backgroundColor: { solid: { color: COLORS.surface } },
            foregroundColor: { solid: { color: COLORS.textSecondary } },
            border: true,
            borderColor: { solid: { color: COLORS.border } }
          }
        ]
      }
    },
    tableEx: {
      '*': {
        columnHeaders: [
          {
            autoSizeColumnWidth: true,
            columnAdjustment: 'growToFit',
            backColor: { solid: { color: COLORS.frame } },
            fontColor: { solid: { color: '#FFFFFF' } },
            bold: true,
            fontSize: 10
          }
        ],
        values: [
          {
            backColorPrimary: { solid: { color: COLORS.surface } },
            backColorSecondary: { solid: { color: COLORS.surfaceAlt } },
            fontColorPrimary: { solid: { color: COLORS.textPrimary } },
            fontColorSecondary: { solid: { color: COLORS.textPrimary } },
            fontSize: 10
          }
        ]
      }
    },
    pivotTable: {
      '*': {
        columnHeaders: [
          {
            autoSizeColumnWidth: true,
            columnAdjustment: 'growToFit',
            backColor: { solid: { color: COLORS.frame } },
            fontColor: { solid: { color: '#FFFFFF' } },
            bold: true,
            fontSize: 10
          }
        ],
        values: [
          {
            backColorPrimary: { solid: { color: COLORS.surface } },
            backColorSecondary: { solid: { color: COLORS.surfaceAlt } },
            fontColorPrimary: { solid: { color: COLORS.textPrimary } },
            fontColorSecondary: { solid: { color: COLORS.textPrimary } },
            fontSize: 10
          }
        ]
      }
    },
    cardVisual: {
      '*': {
        value: [{ bold: true, $id: 'default', fontColor: { solid: { color: COLORS.textPrimary } } }],
        label: [{ show: true, $id: 'default', fontColor: { solid: { color: COLORS.textSecondary } } }],
        cardCalloutArea: [{ paddingUniform: 0 }],
        title: [{ show: false }]
      }
    },
    textbox: {
      '*': {
        padding: [{ top: 0, bottom: 0, left: 0, right: 0 }],
        background: [{ show: false }],
        border: [{ show: false }]
      }
    },
    slicer: {
      '*': {
        header: [{ fontFamily: 'Segoe UI Semibold', textSize: 9, fontColor: { solid: { color: COLORS.textPrimary } }, outlineStyle: 0 }],
        items: [{ fontFamily: 'Segoe UI', textSize: 9, fontColor: { solid: { color: COLORS.textPrimary } }, outlineStyle: 0, padding: 2 }],
        date: [{ fontFamily: 'Segoe UI', textSize: 9, fontColor: { solid: { color: COLORS.textPrimary } } }],
        slider: [
          {
            show: true,
            color: { solid: { color: COLORS.frame } },
            secondaryLineColor: { solid: { color: '#D7DEDC' } },
            handleFillColor: { solid: { color: COLORS.frame } },
            handleBorderColor: { solid: { color: COLORS.frame } },
            handleWidth: 3,
            handleHeight: 16
          }
        ]
      }
    }
  }
};

writeJson(path.join(regResDir, THEME_FILE), themeJson);

// 2. report.json
writeJson(path.join(defDir, 'report.json'), {
  $schema: SCHEMAS.report,
  themeCollection: {
    baseTheme: {
      name: 'Fluent2-CY26SU10',
      reportVersionAtImport: { visual: '2.11.0', report: '3.4.0', page: '2.3.1' },
      type: 'SharedResources'
    },
    customTheme: {
      name: THEME_FILE,
      reportVersionAtImport: { visual: '2.11.0', report: '3.4.0', page: '2.3.1' },
      type: 'RegisteredResources'
    }
  },
  resourcePackages: [
    {
      name: 'SharedResources',
      type: 'SharedResources',
      items: [{ name: 'Fluent2-CY26SU10', path: 'BaseThemes/Fluent2-CY26SU10.json', type: 'BaseTheme' }]
    },
    {
      name: 'RegisteredResources',
      type: 'RegisteredResources',
      items: [
        { name: THEME_FILE, path: THEME_FILE, type: 'CustomTheme' },
        ...registeredIconFiles.map((fn) => ({ name: fn, path: fn, type: 'Image' }))
      ]
    }
  ],
  publicCustomVisuals: [DENEB_GUID],
  settings: {
    useStylableVisualContainerHeader: true,
    exportDataMode: 'AllowSummarized',
    defaultDrillFilterOtherVisuals: true,
    allowChangeFilterTypes: true,
    useEnhancedTooltips: true,
    useDefaultAggregateDisplayName: true
  }
});

// Clean pages & bookmarks directories
if (fs.existsSync(pagesDir)) {
  fs.rmSync(pagesDir, { recursive: true, force: true });
}
fs.mkdirSync(pagesDir, { recursive: true });
if (fs.existsSync(bookmarksDir)) {
  fs.rmSync(bookmarksDir, { recursive: true, force: true });
}
fs.mkdirSync(bookmarksDir, { recursive: true });

const allBookmarks = []; // { id, displayName, groupName, pageId, showIds, hideIds }

// ============================================================================
// VISUAL BUILDERS
// ============================================================================

function makeShape({
  x,
  y,
  w,
  h,
  z = 500,
  fillHex = COLORS.surface,
  fillTransparency = 0,
  borderHex = COLORS.border,
  borderWeight = 1,
  radiusPx = 5,
  showBorder = true,
  showShadow = false,
  isHidden = false
}) {
  const shapeObj =
    radiusPx > 0
      ? [{ properties: { tileShape: strLit('rectangleRoundedByPixel'), rectangleRoundedCurve: numL(radiusPx) } }]
      : [{ properties: { tileShape: strLit('rectangle') } }];

  const objects = {
    shape: shapeObj,
    fill: [
      {
        properties: { show: boolLit(true), fillColor: solid(fillHex), transparency: numD(fillTransparency) },
        selector: { id: 'default' }
      }
    ],
    outline: showBorder
      ? [
          { properties: { show: boolLit(true) } },
          {
            properties: { lineColor: solid(borderHex), weight: numD(borderWeight) },
            selector: { id: 'default' }
          }
        ]
      : [{ properties: { show: boolLit(false) } }]
  };
  if (showShadow) {
    objects.shadow = [
      { properties: { show: boolLit(true) } },
      {
        properties: {
          color: solid('#0F172A'),
          transparency: numD(78),
          shadowBlur: numD(22),
          shadowPositionPreset: strLit('bottom')
        },
        selector: { id: 'default' }
      }
    ];
  }
  const container = {
    $schema: SCHEMAS.visual,
    name: vId(),
    position: { x, y, z, width: w, height: h, tabOrder: z },
    visual: {
      visualType: 'shape',
      objects,
      visualContainerObjects: {
        background: [{ properties: { show: boolLit(false) } }],
        border: [{ properties: { show: boolLit(false) } }],
        padding: [{ properties: { top: numD(0), bottom: numD(0), left: numD(0), right: numD(0) } }]
      },
      drillFilterOtherVisuals: true
    }
  };
  if (isHidden) container.isHidden = true;
  return container;
}

function makeIconVisual({ x, y, w, h, z = 1700, resourceFileName, altText = 'Icon', isHidden = false }) {
  const container = {
    $schema: SCHEMAS.visual,
    name: vId(),
    position: { x, y, z, width: w, height: h, tabOrder: z },
    visual: {
      visualType: 'image',
      objects: {
        general: [
          {
            properties: {
              imageUrl: {
                expr: {
                  ResourcePackageItem: {
                    PackageName: 'RegisteredResources',
                    PackageType: 1,
                    ItemName: resourceFileName
                  }
                }
              }
            }
          }
        ]
      },
      visualContainerObjects: {
        background: [{ properties: { show: boolLit(false) } }],
        border: [{ properties: { show: boolLit(false) } }],
        padding: [{ properties: { top: numD(0), bottom: numD(0), left: numD(0), right: numD(0) } }],
        general: [{ properties: { altText: strLit(altText) } }]
      },
      drillFilterOtherVisuals: true
    },
    howCreated: 'InsertVisualButton'
  };
  if (isHidden) container.isHidden = true;
  return container;
}

function makeTextbox({ x, y, w, h, z = 1000, title, subtitle = null, titleSize = '20px', subtitleSize = '11px', titleColor = COLORS.textPrimary, subtitleColor = COLORS.textSecondary, align = 'left', isHidden = false }) {
  const paragraphs = [
    {
      textRuns: [{ value: title, textStyle: { fontFamily: 'Segoe UI Semibold', fontSize: titleSize, color: titleColor } }],
      horizontalTextAlignment: align
    }
  ];
  if (subtitle) {
    paragraphs.push({
      textRuns: [{ value: subtitle, textStyle: { fontFamily: 'Segoe UI', fontSize: subtitleSize, color: subtitleColor } }],
      horizontalTextAlignment: align
    });
  }
  const container = {
    $schema: SCHEMAS.visual,
    name: vId(),
    position: { x, y, z, width: w, height: h, tabOrder: z },
    visual: {
      visualType: 'textbox',
      objects: { general: [{ properties: { paragraphs } }] },
      visualContainerObjects: {
        background: [{ properties: { show: boolLit(false) } }],
        border: [{ properties: { show: boolLit(false) } }],
        padding: [{ properties: { top: numD(0), bottom: numD(0), left: numD(0), right: numD(0) } }]
      }
    }
  };
  if (isHidden) container.isHidden = true;
  return container;
}

function makeActionButton({
  x,
  y,
  w,
  h = 44,
  z = 2500,
  label = null,
  labelMeasure = null,
  actionType = 'PageNavigation',
  targetPageId = null,
  bookmarkId = null,
  bgHex = COLORS.frameDark,
  hoverBgHex = COLORS.frameHover,
  disabledBgHex = '#E5E7E6',
  fgHex = '#FFFFFF',
  disabledFgHex = '#727778',
  outlineHex = null,
  roundEdge = 5,
  fontSize = 10.5,
  showArrowIcon = false,
  showFunnelIcon = false,
  funnelColor = 'white',
  tooltip = null,
  disabledTooltip = null,
  isHidden = false
}) {
  const textProp = labelMeasure
    ? { expr: measRef(labelMeasure) }
    : strLit(label || 'Button');

  const visualLinkProps = {
    show: boolLit(true),
    type: strLit(actionType)
  };
  if (actionType === 'PageNavigation' && targetPageId) {
    visualLinkProps.navigationSection = strLit(targetPageId);
  }
  if (actionType === 'Drillthrough' && targetPageId) {
    visualLinkProps.drillthroughSection = strLit(targetPageId);
  }
  if (actionType === 'Bookmark' && bookmarkId) {
    visualLinkProps.bookmark = strLit(bookmarkId);
  }
  if (tooltip) visualLinkProps.tooltip = strLit(tooltip);
  if (disabledTooltip) visualLinkProps.disabledTooltip = strLit(disabledTooltip);

  const fillEntries = [
    { properties: { show: boolLit(true) } },
    { properties: { fillColor: solid(bgHex), transparency: numD(0) }, selector: { id: 'default' } },
    { properties: { fillColor: solid(hoverBgHex), transparency: numD(0) }, selector: { id: 'hover' } }
  ];
  if (actionType === 'Drillthrough') {
    fillEntries.push({ properties: { fillColor: solid(disabledBgHex), transparency: numD(0) }, selector: { id: 'disabled' } });
  }

  const textEntries = [
    { properties: { show: boolLit(true) } },
    {
      properties: {
        text: textProp,
        fontSize: numD(fontSize),
        fontFamily: strLit('Segoe UI Semibold'),
        fontColor: solid(fgHex),
        horizontalAlignment: strLit('center'),
        verticalAlignment: strLit('middle'),
        topMargin: numL(0),
        bottomMargin: numL(0),
        leftMargin: numL(4),
        rightMargin: numL(4)
      },
      selector: { id: 'default' }
    }
  ];
  if (actionType === 'Drillthrough') {
    textEntries.push({
      properties: {
        text: textProp,
        fontSize: numD(fontSize),
        fontFamily: strLit('Segoe UI Semibold'),
        fontColor: solid(disabledFgHex),
        horizontalAlignment: strLit('center'),
        verticalAlignment: strLit('middle'),
        topMargin: numL(0),
        bottomMargin: numL(0),
        leftMargin: numL(4),
        rightMargin: numL(4)
      },
      selector: { id: 'disabled' }
    });
  }

  const outlineEntries = outlineHex
    ? [
        { properties: { show: boolLit(true) } },
        { properties: { lineColor: solid(outlineHex), weight: numD(1.2) }, selector: { id: 'default' } },
        ...(actionType === 'Drillthrough'
          ? [{ properties: { lineColor: solid('#C0C2C2'), weight: numD(1) }, selector: { id: 'disabled' } }]
          : [])
      ]
    : [{ properties: { show: boolLit(false) } }];

  let iconEntries;
  if (showFunnelIcon) {
    const funnelItem = funnelColor === 'sage' ? ICON_FILES.funnelSage : ICON_FILES.funnelWhite;
    iconEntries = [
      { properties: { show: boolLit(true) } },
      {
        properties: {
          shapeType: strLit('custom'),
          placement: strLit('left'),
          iconSize: numD(14),
          rightMargin: numL(6),
          image: {
            image: {
              name: strLit('filter-funnel.png'),
              url: {
                expr: {
                  ResourcePackageItem: {
                    PackageName: 'RegisteredResources',
                    PackageType: 1,
                    ItemName: funnelItem
                  }
                }
              },
              scaling: strLit('Normal')
            }
          }
        },
        selector: { id: 'default' }
      }
    ];
  } else if (showArrowIcon) {
    iconEntries = [
      { properties: { show: boolLit(true) } },
      {
        properties: {
          shapeType: strLit('rightArrow'),
          placement: strLit('right'),
          lineColor: solid(fgHex),
          iconSize: numD(16)
        },
        selector: { id: 'default' }
      }
    ];
  } else {
    iconEntries = [
      { properties: { show: boolLit(false) } },
      { properties: { shapeType: strLit('blank'), placement: strLit('left') }, selector: { id: 'default' } }
    ];
  }

  const container = {
    $schema: SCHEMAS.visual,
    name: vId(),
    position: { x, y, z, width: w, height: h, tabOrder: z },
    visual: {
      visualType: 'actionButton',
      objects: {
        text: textEntries,
        icon: iconEntries,
        fill: fillEntries,
        outline: outlineEntries,
        shape: [
          { properties: { tileShape: strLit('rectangleRounded'), roundEdge: numL(roundEdge) } },
          { properties: { tileShape: strLit('rectangleRounded') }, selector: { id: 'default' } }
        ]
      },
      visualContainerObjects: {
        background: [{ properties: { show: boolLit(false) } }],
        border: [{ properties: { show: boolLit(false) } }],
        padding: [{ properties: { top: numD(0), bottom: numD(0), left: numD(0), right: numD(0) } }],
        visualLink: [{ properties: visualLinkProps }]
      },
      drillFilterOtherVisuals: true
    },
    howCreated: 'InsertVisualButton'
  };
  if (isHidden) container.isHidden = true;
  return container;
}

function makeSlicer({
  x,
  y,
  w,
  h,
  z = 1500,
  entity,
  column,
  label,
  mode = 'Dropdown',
  syncGroup = null,
  defaultValue = null,
  strictSingleSelect = false,
  horizontalTiles = false,
  bgHex = COLORS.surfaceAlt,
  isHidden = false
}) {
  const objects = {
    data: [{ properties: { mode: strLit(horizontalTiles ? 'Basic' : mode) } }],
    header: [{ properties: { show: boolLit(!horizontalTiles), text: strLit(label) } }]
  };
  if (strictSingleSelect) {
    // Classic slicer: singleSelect=true + strictSingleSelect=true is true radio Single Select (allows switching back and forth cleanly!)
    objects.selection = [
      {
        properties: {
          singleSelect: boolLit(true),
          strictSingleSelect: boolLit(true)
        }
      }
    ];
  } else if (mode === 'Dropdown' || mode === 'Basic') {
    objects.selection = [
      {
        properties: {
          singleSelect: boolLit(false),
          strictSingleSelect: boolLit(false)
        }
      }
    ];
  }
  if (mode === 'Between') {
    objects.slider = [
      {
        properties: {
          show: boolLit(true),
          color: solid(COLORS.frame),
          handleWidth: numD(3),
          handleHeight: numD(16)
        }
      }
    ];
  }
  const generalProps = {};
  if (horizontalTiles) {
    generalProps.orientation = numD(1); // Horizontal pill tiles!
    objects.items = [
      {
        properties: {
          fontFamily: strLit('Segoe UI Semibold'),
          textSize: numD(9.5),
          fontColor: solid(COLORS.textPrimary),
          background: solid('#E5E7E6'),
          padding: numD(4)
        }
      }
    ];
  }
  if (defaultValue !== null) {
    generalProps.filter = {
      filter: {
        Version: 2,
        From: [{ Name: 'd', Entity: entity, Type: 0 }],
        Where: [
          {
            Condition: {
              In: {
                Expressions: [{ Column: { Expression: { SourceRef: { Source: 'd' } }, Property: column } }],
                Values: [[{ Literal: { Value: `'${String(defaultValue).replace(/'/g, "''")}'` } }]]
              }
            }
          }
        ]
      }
    };
  }
  if (Object.keys(generalProps).length > 0) {
    objects.general = [{ properties: generalProps }];
  }
  const visual = {
    visualType: 'slicer',
    query: { queryState: { Values: { projections: [colField(entity, column)] } } },
    objects,
    visualContainerObjects: horizontalTiles
      ? {
          background: [{ properties: { show: boolLit(false) } }],
          border: [{ properties: { show: boolLit(false) } }],
          padding: [{ properties: { top: numD(0), bottom: numD(0), left: numD(0), right: numD(0) } }]
        }
      : {
          background: [{ properties: { show: boolLit(true), color: solid(bgHex), transparency: numD(0) } }],
          border: [{ properties: { show: boolLit(true), color: solid(COLORS.border), radius: numD(5), width: numD(1) } }],
          padding: [{ properties: { top: numD(8), bottom: numD(8), left: numD(8), right: numD(8) } }]
        }
  };
  if (syncGroup) visual.syncGroup = { groupName: syncGroup, fieldChanges: true, filterChanges: true };
  const container = { $schema: SCHEMAS.visual, name: vId(), position: { x, y, z, width: w, height: h, tabOrder: z }, visual };
  if (isHidden) container.isHidden = true;
  return container;
}

// Modern Button Slicer (advancedSlicerVisual) for bulletproof infinite radio toggling across synced pages
// No hardcoded general.filter across synced copies; zero Measure Drillthrough anywhere in report!
function makeButtonSlicer({
  x,
  y,
  w,
  h,
  z = 2500,
  entity,
  column,
  label = null,
  syncGroup = null,
  strictSingleSelect = true,
  tileFillMeasure = null,
  tileFontMeasure = null,
  isHidden = false
}) {
  const defaultFill = tileFillMeasure
    ? { solid: { color: { expr: measRef(tileFillMeasure) } } }
    : solid('#E8ECEB');
  const defaultFont = tileFontMeasure
    ? { solid: { color: { expr: measRef(tileFontMeasure) } } }
    : solid(COLORS.textPrimary);
  const objects = {
    selection: [
      {
        properties: {
          singleSelect: boolLit(true),
          strictSingleSelect: boolLit(strictSingleSelect)
        }
      }
    ],
    layout: [
      {
        properties: {
          rowCount: numL(1),
          columnCount: numL(2),
          maxTiles: numL(2),
          cellPadding: numL(6),
          autoGrid: boolLit(false)
        }
      }
    ],
    shapeCustomRectangle: [
      {
        properties: {
          tileShape: strLit('rectangleRoundedByPixel'),
          rectangleRoundedCurve: numL(5)
        }
      }
    ],
    fillCustom: [
      { properties: { show: boolLit(true), fillColor: defaultFill, transparency: numD(0) }, selector: { id: 'default' } },
      { properties: { show: boolLit(true), fillColor: solid('#D7DEDC'), transparency: numD(0) }, selector: { id: 'hover' } },
      { properties: { show: boolLit(true), fillColor: solid(COLORS.frame), transparency: numD(0) }, selector: { id: 'selected' } }
    ],
    value: [
      {
        properties: {
          show: boolLit(true),
          fontFamily: strLit('Segoe UI Semibold'),
          fontSize: numD(9.5),
          fontColor: defaultFont,
          horizontalAlignment: strLit('center'),
          verticalAlignment: strLit('middle')
        },
        selector: { id: 'default' }
      },
      {
        properties: {
          show: boolLit(true),
          fontFamily: strLit('Segoe UI Semibold'),
          fontSize: numD(9.5),
          bold: boolLit(true),
          fontColor: solid('#FFFFFF'),
          horizontalAlignment: strLit('center'),
          verticalAlignment: strLit('middle')
        },
        selector: { id: 'selected' }
      }
    ],
    outline: [
      { properties: { show: boolLit(true), lineColor: solid(COLORS.borderStrong), weight: numD(1) }, selector: { id: 'default' } },
      { properties: { show: boolLit(true), lineColor: solid(COLORS.frame), weight: numD(1) }, selector: { id: 'selected' } }
    ]
  };
  const vco = {
    background: [{ properties: { show: boolLit(Boolean(label)), color: solid(COLORS.surfaceAlt), transparency: numD(0) } }],
    border: label
      ? [{ properties: { show: boolLit(true), color: solid(COLORS.border), radius: numD(5), width: numD(1) } }]
      : [{ properties: { show: boolLit(false) } }],
    title: label
      ? [
          {
            properties: {
              show: boolLit(true),
              text: strLit(label),
              fontSize: numD(10),
              fontFamily: strLit('Segoe UI Semibold'),
              fontColor: solid(COLORS.textPrimary)
            }
          }
        ]
      : [{ properties: { show: boolLit(false) } }],
    padding: [{ properties: { top: numD(label ? 6 : 0), bottom: numD(label ? 6 : 0), left: numD(label ? 8 : 0), right: numD(label ? 8 : 0) } }]
  };
  const visual = {
    visualType: 'advancedSlicerVisual',
    query: { queryState: { Values: { projections: [{ ...colField(entity, column), active: true }] } } },
    objects,
    visualContainerObjects: vco,
    drillFilterOtherVisuals: true
  };
  if (syncGroup) visual.syncGroup = { groupName: syncGroup, fieldChanges: true, filterChanges: true };
  const container = { $schema: SCHEMAS.visual, name: vId(), position: { x, y, z, width: w, height: h, tabOrder: z }, visual };
  if (isHidden) container.isHidden = true;
  return container;
}

// Designer-Grade Full-Height Slide-Over Filter Drawer + Dark Scrim + Dynamic Active-Filter-Count Pill Button
function buildFilterDrawer({
  pageId,
  labelMeasure,
  drawerTitle,
  drawerSubtitle = 'Selections apply live and stay synced across pages',
  accentHex = COLORS.frame,
  buttonPos,
  buttonBgHex = COLORS.frameDark,
  buttonHoverHex = COLORS.frameHover,
  buttonFgHex = '#FFFFFF',
  buttonOutlineHex = COLORS.borderStrong,
  funnelColor = 'white',
  slicerSpecs,
  zBase = 20000
}) {
  const showBmId = bId();
  const hideBmId = bId();
  const previewOpen =
    process.env.PREVIEW_OPEN_DRAWERS === '1' &&
    (drawerTitle === 'Location Filters' || drawerTitle === 'Detail Table - Open Stores Filters');
  const drawerHidden = !previewOpen;

  // Always-visible sleek 5px-rounded button with Funnel Icon + dynamic (N) active filter count!
  const openBtn = makeActionButton({
    x: buttonPos.x,
    y: buttonPos.y,
    w: buttonPos.w,
    h: buttonPos.h || 42,
    z: 3500,
    labelMeasure,
    actionType: 'Bookmark',
    bookmarkId: showBmId,
    bgHex: buttonBgHex,
    hoverBgHex: buttonHoverHex,
    fgHex: buttonFgHex,
    outlineHex: buttonOutlineHex,
    roundEdge: 5,
    fontSize: 10,
    showFunnelIcon: true,
    funnelColor,
    tooltip: `Open ${drawerTitle} panel`
  });

  // Full-height right-docked editorial drawer with semi-transparent dark backdrop scrim
  // NOTE: showShadow is false on panelBg so shape does NOT inset-shrink past panelHeaderBg!
  const dx = 1364;
  const dy = 16;
  const dw = 540;
  const dh = 1048;
  const colGap = 14;
  const padX = 20;
  const colW = Math.floor((dw - padX * 2 - colGap) / 2);

  // Subtle dark scrim behind drawer
  const backdropScrim = makeShape({
    x: 0,
    y: 0,
    w: 1920,
    h: 1080,
    z: zBase - 500,
    fillHex: '#262E2F',
    fillTransparency: 66,
    showBorder: false,
    radiusPx: 0,
    isHidden: drawerHidden
  });

  const panelBg = makeShape({
    x: dx,
    y: dy,
    w: dw,
    h: dh,
    z: zBase,
    fillHex: COLORS.surface,
    borderHex: COLORS.borderStrong,
    borderWeight: 1.2,
    radiusPx: 5,
    showBorder: true,
    showShadow: false,
    isHidden: drawerHidden
  });

  // Flush 5px-rounded top header cap inside drawer (square bottom edge via flush bridge strip)
  const panelHeaderBg = makeShape({
    x: dx + 1,
    y: dy + 1,
    w: dw - 2,
    h: 76,
    z: zBase + 100,
    fillHex: accentHex,
    showBorder: false,
    radiusPx: 5,
    isHidden: drawerHidden
  });
  const panelHeaderSquareBottom = makeShape({
    x: dx + 1,
    y: dy + 67,
    w: dw - 2,
    h: 10,
    z: zBase + 110,
    fillHex: accentHex,
    showBorder: false,
    radiusPx: 0,
    isHidden: drawerHidden
  });

  const panelHeader = makeTextbox({
    x: dx + padX,
    y: dy + 15,
    w: dw - padX * 2 - 96,
    h: 48,
    z: zBase + 200,
    title: drawerTitle,
    subtitle: drawerSubtitle,
    titleSize: '16px',
    subtitleSize: '10.5px',
    titleColor: '#FFFFFF',
    subtitleColor: '#D7DEDC',
    isHidden: drawerHidden
  });

  const closeTopBtn = makeActionButton({
    x: dx + dw - padX - 84,
    y: dy + 19,
    w: 84,
    h: 38,
    z: zBase + 400,
    label: 'Close',
    actionType: 'Bookmark',
    bookmarkId: hideBmId,
    bgHex: '#364340',
    hoverBgHex: '#262E2F',
    fgHex: '#FFFFFF',
    outlineHex: '#8E9996',
    roundEdge: 5,
    fontSize: 9.5,
    tooltip: `Close ${drawerTitle} panel`,
    isHidden: drawerHidden
  });

  // 2-column grid of rich analytical slicers (+ full-width modern Button Slicers for radio parameters!)
  const slicerVisuals = [];
  let curY = dy + 92;
  let i = 0;
  while (i < slicerSpecs.length) {
    const leftSpec = slicerSpecs[i];
    if (leftSpec.buttonSlicer) {
      const hBtn = 76;
      slicerVisuals.push(
        makeButtonSlicer({
          x: dx + padX,
          y: curY,
          w: dw - padX * 2,
          h: hBtn,
          z: zBase + 300 + i * 10,
          entity: leftSpec.entity,
          column: leftSpec.column,
          label: leftSpec.label,
          syncGroup: leftSpec.syncGroup || null,
          isHidden: drawerHidden
        })
      );
      curY += hBtn + 10;
      i += 1;
      continue;
    }
    const nextSpec = slicerSpecs[i + 1] || null;
    const rightSpec = nextSpec && !nextSpec.buttonSlicer ? nextSpec : null;
    const hLeft = leftSpec.mode === 'Between' ? 104 : 80;
    const hRight = rightSpec ? (rightSpec.mode === 'Between' ? 104 : 80) : 0;
    const rowH = Math.max(hLeft, hRight);

    slicerVisuals.push(
      makeSlicer({
        x: dx + padX,
        y: curY,
        w: rightSpec ? colW : dw - padX * 2,
        h: hLeft,
        z: zBase + 300 + i * 10,
        entity: leftSpec.entity,
        column: leftSpec.column,
        label: leftSpec.label,
        mode: leftSpec.mode || 'Dropdown',
        syncGroup: leftSpec.syncGroup || null,
        defaultValue: leftSpec.defaultValue ?? null,
        strictSingleSelect: Boolean(leftSpec.strictSingleSelect),
        bgHex: COLORS.surfaceAlt,
        isHidden: drawerHidden
      })
    );
    if (rightSpec) {
      slicerVisuals.push(
        makeSlicer({
          x: dx + padX + colW + colGap,
          y: curY,
          w: colW,
          h: hRight,
          z: zBase + 305 + i * 10,
          entity: rightSpec.entity,
          column: rightSpec.column,
          label: rightSpec.label,
          mode: rightSpec.mode || 'Dropdown',
          syncGroup: rightSpec.syncGroup || null,
          defaultValue: rightSpec.defaultValue ?? null,
          strictSingleSelect: Boolean(rightSpec.strictSingleSelect),
          bgHex: COLORS.surfaceAlt,
          isHidden: drawerHidden
        })
      );
    }
    curY += rowH + 10;
    i += rightSpec ? 2 : 1;
  }

  // Pinned footer with hairline divider + Reset All + Apply & Close (+ workspace active-filter summary on Page 2!)
  const footerDivY = dy + dh - 74;
  const footerBtnY = dy + dh - 58;
  const filterSummary = [];
  if (pageId === PAGE_IDS.onePager && footerDivY - curY >= 64) {
    const summaryTbl = makeTable({
      x: dx + padX,
      y: curY + 4,
      w: dw - padX * 2,
      h: Math.min(220, footerDivY - curY - 14),
      z: zBase + 370,
      title: null,
      showTotals: false,
      altText: 'Summary of all active peer slicers across the workspace, including other cohort views',
      projections: [measField('Active Peer Filters Summary', '_Measures', 'Active Peer Filters Across All Views')]
    });
    summaryTbl.visual.objects.values[0].properties.wordWrap = boolLit(true);
    summaryTbl.visual.objects.columnHeaders[0].properties.autoSizeColumnWidth = boolLit(false);
    summaryTbl.visual.objects.columnWidth = [
      { properties: { value: numD(dw - padX * 2 - 24) }, selector: { metadata: '_Measures.Active Peer Filters Summary' } }
    ];
    summaryTbl.visual.objects.columnFormatting[0].properties.alignment = strLit('Left');
    summaryTbl.isHidden = drawerHidden;
    filterSummary.push(summaryTbl);
  }
  const footerDivider = makeShape({
    x: dx + padX,
    y: footerDivY,
    w: dw - padX * 2,
    h: 1,
    z: zBase + 150,
    fillHex: COLORS.border,
    showBorder: false,
    radiusPx: 0,
    isHidden: drawerHidden
  });
  const resetBtn = makeActionButton({
    x: dx + padX,
    y: footerBtnY,
    w: 214,
    h: 40,
    z: zBase + 410,
    label: pageId === PAGE_IDS.onePager ? 'Clear Workspace Slicers' : 'Reset All Filters',
    actionType: 'ClearAllSlicers',
    bgHex: COLORS.surfaceAlt,
    hoverBgHex: COLORS.border,
    fgHex: COLORS.textPrimary,
    outlineHex: COLORS.borderStrong,
    roundEdge: 5,
    fontSize: 9.5,
    tooltip: pageId === PAGE_IDS.onePager ? 'Clear active slicers across all workspace views' : 'Clear all active slicer selections on this page',
    isHidden: drawerHidden
  });
  const doneBtn = makeActionButton({
    x: dx + dw - padX - 188,
    y: footerBtnY,
    w: 188,
    h: 40,
    z: zBase + 420,
    label: 'Apply & Close',
    actionType: 'Bookmark',
    bookmarkId: hideBmId,
    bgHex: accentHex,
    hoverBgHex: COLORS.frameHover,
    fgHex: '#FFFFFF',
    roundEdge: 5,
    fontSize: 10,
    tooltip: `Hide ${drawerTitle} panel`,
    isHidden: drawerHidden
  });

  const panelVisuals = [backdropScrim, panelBg, panelHeaderBg, panelHeaderSquareBottom, panelHeader, closeTopBtn, ...slicerVisuals, ...filterSummary, footerDivider, resetBtn, doneBtn];
  const panelVisualIds = panelVisuals.map((v) => v.name);

  return {
    openBtn,
    panelVisuals,
    panelVisualIds,
    slicerStatusIds: [openBtn.name, ...filterSummary.map((v) => v.name)],
    showBmId,
    hideBmId,
    pageId,
    drawerTitle
  };
}

function registerFilterDrawers(pageDisplayName, drawers) {
  // When a page has multiple drawers (like Location Selector), opening one cleanly closes any sibling drawer!
  for (const d of drawers) {
    const siblingIds = drawers.filter((other) => other !== d).flatMap((other) => other.panelVisualIds);
    allBookmarks.push({
      id: d.showBmId,
      displayName: `Show ${d.drawerTitle}`,
      groupName: pageDisplayName,
      pageId: d.pageId,
      showIds: d.panelVisualIds,
      hideIds: siblingIds
    });
    allBookmarks.push({
      id: d.hideBmId,
      displayName: `Hide ${d.drawerTitle}`,
      groupName: pageDisplayName,
      pageId: d.pageId,
      showIds: [],
      hideIds: [...d.panelVisualIds, ...siblingIds]
    });
  }
}

// Single-value KPI card with 1:1 conditionally formatted Green/Red variance pill callout (from original df2cc27b309a4afa9166!)
function makeVarianceKpiCard({
  x,
  y,
  w,
  h,
  z = 1600,
  measureName,
  displayLabel,
  refLabelMeasure,
  diffMeasure,
  accentColor = null,
  valueFontSize = 24,
  frameless = false,
  reportTooltipPageId = null,
  altText = 'KPI with variance vs selected location'
}) {
  const refFieldId = `ref-${measureName.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
  const meta = `_Measures.${measureName}`;
  const objects = {
    value: [
      {
        properties: {
          fontSize: numD(valueFontSize),
          bold: boolLit(true),
          fontColor: solid(COLORS.textPrimary),
          labelDisplayUnits: numD(1),
          horizontalAlignment: strLit('left'),
          showBlankAs: strLit('-')
        },
        selector: { id: 'default' }
      }
    ],
    label: [
      {
        properties: {
          show: boolLit(true),
          fontSize: numD(9.5),
          fontColor: solid(COLORS.textSecondary),
          position: strLit('aboveValue')
        },
        selector: { id: 'default' }
      }
    ],
    referenceLabel: [
      {
        properties: { backgroundShow: boolLit(false) },
        selector: { id: 'default' }
      },
      {
        properties: { value: { expr: measRef(refLabelMeasure) } },
        selector: {
          data: [{ dataViewWildcard: { matchingOption: 0 } }],
          metadata: meta,
          id: refFieldId,
          order: 0
        }
      }
    ],
    referenceLabelTitle: [
      { properties: { show: boolLit(false) }, selector: { metadata: meta } }
    ],
    referenceLabelLayout: [
      {
        properties: {
          style: strLit('sentence'),
          verticalAlignment: strLit('top'),
          horizontalAlignment: strLit('left'),
          arrangement: strLit('rows')
        },
        selector: { id: 'default' }
      }
    ],
    referenceLabelValue: [
      { properties: { show: boolLit(false) }, selector: { metadata: meta, id: refFieldId } }
    ],
    referenceLabelDetail: [
      { properties: { show: boolLit(true), detailTransparency: numD(8) }, selector: { metadata: meta, id: refFieldId } },
      {
        properties: {
          detailValue: { expr: measRef(refLabelMeasure) },
          detailFontSize: numD(8.5),
          detailFontColor: cfDiffColor(diffMeasure, COLORS.goodText, COLORS.badText, COLORS.textSecondary, COLORS.surface),
          detailBackgroundColor: cfDiffColor(diffMeasure, COLORS.goodBg, COLORS.badBg, '#EEF1F0', COLORS.surface)
        },
        selector: {
          data: [{ dataViewWildcard: { matchingOption: 0 } }],
          metadata: meta,
          id: refFieldId
        }
      }
    ],
    divider: [
      { properties: { show: boolLit(false) }, selector: { id: 'default' } }
    ],
    outline: [
      { properties: { show: boolLit(false) }, selector: { id: 'default' } }
    ],
    fillCustom: [
      { properties: { show: boolLit(false) } }
    ],
    padding: [{ properties: { paddingUniform: numD(2) }, selector: { id: 'default' } }],
    layout: [{ properties: { paddingUniform: numD(0), alignment: strLit('middle') }, selector: { id: 'default' } }]
  };

  if (accentColor && !frameless) {
    objects.accentBar = [
      { properties: { show: boolLit(true) } },
      { properties: { color: solid(accentColor), width: numD(4), position: strLit('Left') }, selector: { id: 'default' } }
    ];
  }

  return {
    $schema: SCHEMAS.visual,
    name: vId(),
    position: { x, y, z, width: w, height: h, tabOrder: z },
    visual: {
      visualType: 'cardVisual',
      query: { queryState: { Data: { projections: [measField(measureName, '_Measures', displayLabel)] } } },
      objects,
      visualContainerObjects: {
        title: [{ properties: { show: boolLit(false) } }],
        background: [{ properties: { show: boolLit(!frameless), color: solid(COLORS.surface), transparency: numD(0) } }],
        border: [{ properties: { show: boolLit(!frameless), color: solid(COLORS.border), radius: numD(5), width: numD(1) } }],
        padding: [{ properties: { top: numD(4), bottom: numD(4), left: numD(10), right: numD(8) } }],
        ...(reportTooltipPageId
          ? { visualTooltip: [{ properties: { show: boolLit(true), type: strLit('Canvas'), section: strLit(reportTooltipPageId) } }] }
          : {}),
        general: [{ properties: { altText: strLit(altText) } }]
      },
      drillFilterOtherVisuals: true
    }
  };
}

// 1:1 Invisible Full-Panel Drillthrough Overlay Card (mirrors df2cc27b309a4afa9166 / 46ede9442214d286c27f!)
// Right-clicking ANY pixel of a One-Pager cohort card opens Drillthrough -> Benchmark / Detail Table!
function makeDrillthroughOverlayCard({ x, y, w, h, z = 9000, measureName, altText }) {
  return {
    $schema: SCHEMAS.visual,
    name: vId(),
    position: { x, y, z, width: w, height: h, tabOrder: z },
    visual: {
      visualType: 'cardVisual',
      query: { queryState: { Data: { projections: [measField(measureName, '_Measures', measureName)] } } },
      objects: {
        value: [
          {
            properties: {
              show: boolLit(false),
              transparency: numD(100),
              showBlankAs: strLit('')
            },
            selector: { id: 'default' }
          }
        ],
        label: [{ properties: { show: boolLit(false) }, selector: { id: 'default' } }],
        divider: [{ properties: { show: boolLit(false) }, selector: { id: 'default' } }],
        outline: [{ properties: { show: boolLit(false) }, selector: { id: 'default' } }],
        fillCustom: [{ properties: { show: boolLit(false) } }],
        padding: [{ properties: { paddingUniform: numD(0) }, selector: { id: 'default' } }],
        layout: [{ properties: { paddingUniform: numD(0) }, selector: { id: 'default' } }]
      },
      visualContainerObjects: {
        title: [{ properties: { show: boolLit(false) } }],
        background: [{ properties: { show: boolLit(false) } }],
        border: [{ properties: { show: boolLit(false) } }],
        padding: [{ properties: { top: numD(0), bottom: numD(0), left: numD(0), right: numD(0) } }],
        general: [{ properties: { altText: strLit(altText) } }]
      },
      drillFilterOtherVisuals: true
    }
  };
}

// Simple clean single-measure card (used for dynamic panel titles, status subtitles, Metrics Guide pill, and Peer Count)
function makeSimpleCard({
  x,
  y,
  w,
  h,
  z = 1600,
  measureName,
  displayLabel = null,
  showLabel = false,
  accentColor = null,
  fontSize = 15,
  bold = true,
  fontColor = COLORS.textPrimary,
  align = 'left',
  frameless = false,
  bgHex = COLORS.surface,
  borderHex = COLORS.border,
  reportTooltipPageId = null
}) {
  const objects = {
    value: [
      {
        properties: {
          fontSize: numD(fontSize),
          bold: boolLit(bold),
          fontColor: solid(fontColor),
          labelDisplayUnits: numD(1),
          horizontalAlignment: strLit(align)
        },
        selector: { id: 'default' }
      }
    ],
    label: [
      {
        properties: {
          show: boolLit(showLabel),
          fontSize: numD(10),
          fontColor: solid(COLORS.textSecondary),
          position: strLit('aboveValue')
        },
        selector: { id: 'default' }
      }
    ],
    outline: [{ properties: { show: boolLit(false) }, selector: { id: 'default' } }],
    fillCustom: [{ properties: { show: boolLit(false) } }],
    padding: [{ properties: { paddingUniform: numD(frameless ? 0 : 4) }, selector: { id: 'default' } }],
    layout: [{ properties: { paddingUniform: numD(0), alignment: strLit('middle') }, selector: { id: 'default' } }]
  };
  if (accentColor && !frameless) {
    objects.accentBar = [
      { properties: { show: boolLit(true) } },
      { properties: { color: solid(accentColor), width: numD(4), position: strLit('Left') }, selector: { id: 'default' } }
    ];
  }
  return {
    $schema: SCHEMAS.visual,
    name: vId(),
    position: { x, y, z, width: w, height: h, tabOrder: z },
    visual: {
      visualType: 'cardVisual',
      query: { queryState: { Data: { projections: [measField(measureName, '_Measures', displayLabel || measureName)] } } },
      objects,
      visualContainerObjects: {
        title: [{ properties: { show: boolLit(false) } }],
        background: [{ properties: { show: boolLit(!frameless), color: solid(bgHex), transparency: numD(0) } }],
        border: [{ properties: { show: boolLit(!frameless), color: solid(borderHex), radius: numD(5), width: numD(1) } }],
        padding: [{ properties: { top: numD(frameless ? 0 : 4), bottom: numD(frameless ? 0 : 4), left: numD(frameless ? 0 : 8), right: numD(frameless ? 0 : 8) } }],
        ...(reportTooltipPageId
          ? { visualTooltip: [{ properties: { show: boolLit(true), type: strLit('Canvas'), section: strLit(reportTooltipPageId) } }] }
          : {})
      },
      drillFilterOtherVisuals: true
    }
  };
}

// Museum-grade Deneb (Vega v5) Dumbbell / Range Number-Line Chart
// Horizontal Min-to-Max range line with end-caps + colored Median diamond + amber Selected Location circle
// + dashed Mean vertical line + guaranteed stacked 2-line MIN (outside-left) and MAX (outside-right) labels!
function makeDumbbellRangeChart({ x, y, w, h, z = 1600, prefix, peerColor, altText }) {
  const mMin = `${prefix} Min Rent`;
  const mMax = `${prefix} Max Rent`;
  const mAvg = `${prefix} Avg Rent`;
  const mMed = `${prefix} Median Rent`;
  const mBench = 'Benchmark Location Rent';

  const vegaSpec = {
    $schema: 'https://vega.github.io/schema/vega/v5.json',
    autosize: { type: 'fit', contains: 'padding' },
    background: 'transparent',
    padding: { left: 10, right: 12, top: 4, bottom: 14 },
    data: [
      { name: 'dataset' },
      {
        name: 'stats',
        source: 'dataset',
        transform: [
          { type: 'filter', expr: 'isValid(datum.MinVal) && isValid(datum.MaxVal)' },
          { type: 'formula', expr: "datum.rentVariant === 'Total Monthly Rent'", as: 'isTotal' },
          {
            type: 'formula',
            expr: 'max(datum.MaxVal, isValid(datum.BenchVal) ? datum.BenchVal : datum.MaxVal)',
            as: 'hiVal'
          },
          { type: 'formula', expr: 'datum.hiVal * 1.24', as: 'xDomMax' },
          {
            type: 'formula',
            expr: "datum.isTotal ? format(datum.MinVal, ',.0f') : format(datum.MinVal, ',.2f')",
            as: 'minText'
          },
          {
            type: 'formula',
            expr: "datum.isTotal ? format(datum.MaxVal, ',.0f') : format(datum.MaxVal, ',.2f')",
            as: 'maxText'
          },
          {
            type: 'formula',
            expr: "isValid(datum.MinLbl) ? datum.MinLbl : 'MIN'",
            as: 'minCap'
          },
          {
            type: 'formula',
            expr: "isValid(datum.MaxLbl) ? datum.MaxLbl : 'MAX'",
            as: 'maxCap'
          }
        ]
      }
    ],
    scales: [
      {
        name: 'xScale',
        type: 'linear',
        range: 'width',
        zero: true,
        nice: true,
        domain: { signal: "data('stats').length ? [0, data('stats')[0].xDomMax] : [0, 1]" }
      }
    ],
    axes: [
      {
        orient: 'bottom',
        scale: 'xScale',
        domain: false,
        ticks: false,
        tickCount: 5,
        grid: true,
        gridColor: '#D7DEDC',
        gridDash: [2, 3],
        labelColor: '#626E2C',
        labelFont: 'Segoe UI',
        labelFontSize: 9.5,
        labelPadding: 4,
        encode: {
          labels: { update: { text: { signal: "data('stats').length ? format(datum.value, ',.0f') : ''" }, fill: { value: '#626E6C' } } },
          grid: { update: { opacity: { signal: "data('stats').length ? 1 : 0" } } }
        },
        title: {
          signal:
            "data('stats').length > 0 && isValid(data('stats')[0].AxisTitle) ? data('stats')[0].AxisTitle : 'Rent (PLN / m²)'"
        },
        titleColor: '#262E2F',
        titleFont: 'Segoe UI Semibold',
        titleFontSize: 10,
        titlePadding: 4
      }
    ],
    marks: [
      {
        type: 'text',
        interactive: false,
        encode: {
          update: {
            x: { signal: 'width / 2' },
            y: { signal: 'height / 2' },
            align: { value: 'center' },
            baseline: { value: 'middle' },
            text: { signal: "data('stats').length ? '' : 'No peers match these filters'" },
            font: { value: 'Segoe UI' },
            fontSize: { value: 11 },
            fill: { value: COLORS.textSecondary }
          }
        }
      },
      // Vertical dashed Mean reference line
      {
        type: 'rule',
        interactive: false,
        from: { data: 'stats' },
        encode: {
          update: {
            x: { scale: 'xScale', field: 'MeanVal' },
            y: { value: 4 },
            y2: { signal: 'height - 4' },
            stroke: { value: '#334155' },
            strokeWidth: { value: 1.4 },
            strokeDash: { value: [4, 3] }
          }
        }
      },
      // Horizontal Min-Max range line
      {
        type: 'rule',
        interactive: false,
        from: { data: 'stats' },
        encode: {
          update: {
            x: { scale: 'xScale', field: 'MinVal' },
            x2: { scale: 'xScale', field: 'MaxVal' },
            y: { signal: 'height * 0.50' },
            stroke: { value: peerColor },
            strokeWidth: { value: 2.5 }
          }
        }
      },
      // Min left vertical cap
      {
        type: 'rule',
        interactive: false,
        from: { data: 'stats' },
        encode: {
          update: {
            x: { scale: 'xScale', field: 'MinVal' },
            y: { signal: 'height * 0.50 - 7' },
            y2: { signal: 'height * 0.50 + 7' },
            stroke: { value: peerColor },
            strokeWidth: { value: 2.5 }
          }
        }
      },
      // Max right vertical cap
      {
        type: 'rule',
        interactive: false,
        from: { data: 'stats' },
        encode: {
          update: {
            x: { scale: 'xScale', field: 'MaxVal' },
            y: { signal: 'height * 0.50 - 7' },
            y2: { signal: 'height * 0.50 + 7' },
            stroke: { value: peerColor },
            strokeWidth: { value: 2.5 }
          }
        }
      },
      // Median diamond marker
      {
        type: 'symbol',
        from: { data: 'stats' },
        encode: {
          update: {
            x: { scale: 'xScale', field: 'MedianVal' },
            y: { signal: 'height * 0.50' },
            shape: { value: 'diamond' },
            size: { value: 145 },
            fill: { value: peerColor },
            stroke: { value: '#0F172A' },
            strokeWidth: { value: 1.2 },
            tooltip: {
              signal:
                "{'Median': datum.isTotal ? format(datum.MedianVal, ',.0f') : format(datum.MedianVal, ',.2f'), 'Mean': datum.isTotal ? format(datum.MeanVal, ',.0f') : format(datum.MeanVal, ',.2f'), 'Min': datum.minText, 'Max': datum.maxText}"
            }
          }
        }
      },
      // Selected location amber circle marker
      {
        type: 'symbol',
        from: { data: 'stats' },
        encode: {
          update: {
            x: { scale: 'xScale', field: 'BenchVal' },
            y: { signal: 'height * 0.50' },
            shape: { value: 'circle' },
            size: { value: 135 },
            fill: { value: COLORS.benchmark },
            stroke: { value: '#0F172A' },
            strokeWidth: { value: 1.2 },
            fillOpacity: [{ test: 'isValid(datum.BenchVal)', value: 1 }, { value: 0 }],
            strokeOpacity: [{ test: 'isValid(datum.BenchVal)', value: 1 }, { value: 0 }],
            tooltip: {
              signal:
                "isValid(datum.BenchVal) ? {'Selected Site': datum.isTotal ? format(datum.BenchVal, ',.0f') : format(datum.BenchVal, ',.2f')} : null"
            }
          }
        }
      },
      // MIN numeric value (outside-left of Min cap, top line)
      {
        type: 'text',
        interactive: false,
        from: { data: 'stats' },
        encode: {
          update: {
            x: { signal: "max(24, scale('xScale', datum.MinVal) - 26)" },
            y: { signal: 'height * 0.50 - 2' },
            align: { value: 'center' },
            baseline: { value: 'bottom' },
            font: { value: 'Segoe UI Semibold' },
            fontSize: { value: 10.5 },
            fill: { value: COLORS.textPrimary },
            text: { field: 'minText' }
          }
        }
      },
      // "MIN" caption directly beneath MIN numeric value
      {
        type: 'text',
        interactive: false,
        from: { data: 'stats' },
        encode: {
          update: {
            x: { signal: "max(24, scale('xScale', datum.MinVal) - 26)" },
            y: { signal: 'height * 0.50 + 2' },
            align: { value: 'center' },
            baseline: { value: 'top' },
            font: { value: 'Segoe UI' },
            fontSize: { value: 9.5 },
            fill: { value: COLORS.textSecondary },
            text: { field: 'minCap' }
          }
        }
      },
      // MAX numeric value (outside-right of Max cap, top line)
      {
        type: 'text',
        interactive: false,
        from: { data: 'stats' },
        encode: {
          update: {
            x: { signal: "min(width - 24, scale('xScale', datum.MaxVal) + 26)" },
            y: { signal: 'height * 0.50 - 2' },
            align: { value: 'center' },
            baseline: { value: 'bottom' },
            font: { value: 'Segoe UI Semibold' },
            fontSize: { value: 10.5 },
            fill: { value: COLORS.textPrimary },
            text: { field: 'maxText' }
          }
        }
      },
      // "MAX" caption directly beneath MAX numeric value
      {
        type: 'text',
        interactive: false,
        from: { data: 'stats' },
        encode: {
          update: {
            x: { signal: "min(width - 24, scale('xScale', datum.MaxVal) + 26)" },
            y: { signal: 'height * 0.50 + 2' },
            align: { value: 'center' },
            baseline: { value: 'top' },
            font: { value: 'Segoe UI' },
            fontSize: { value: 9.5 },
            fill: { value: COLORS.textSecondary },
            text: { field: 'maxCap' }
          }
        }
      }
    ]
  };

  return {
    $schema: SCHEMAS.visual,
    name: vId(),
    position: { x, y, z, width: w, height: h, tabOrder: z },
    visual: {
      visualType: DENEB_GUID,
      query: {
        queryState: {
          dataset: {
            projections: [
              measField(mMin, '_Measures', 'MinVal'),
              measField(mMax, '_Measures', 'MaxVal'),
              measField(mAvg, '_Measures', 'MeanVal'),
              measField(mMed, '_Measures', 'MedianVal'),
              measField(mBench, '_Measures', 'BenchVal'),
              measField('Active Rent Axis Label', '_Measures', 'AxisTitle'),
              measField('Min End Label', '_Measures', 'MinLbl'),
              measField('Max End Label', '_Measures', 'MaxLbl'),
              measField('Active Rent Variant', '_Measures', 'rentVariant')
            ]
          }
        }
      },
      objects: {
        vega: [
          {
            properties: {
              provider: strLit('vega'),
              renderMode: strLit('svg'),
              jsonSpec: strLit(JSON.stringify(vegaSpec)),
              jsonConfig: strLit('{}'),
              enableContextMenu: boolLit(true),
              enableSelection: boolLit(false),
              enableTooltips: boolLit(true)
            }
          }
        ]
      },
      visualContainerObjects: {
        title: [{ properties: { show: boolLit(false) } }],
        subTitle: [{ properties: { show: boolLit(false) } }],
        background: [{ properties: { show: boolLit(false) } }],
        border: [{ properties: { show: boolLit(false) } }],
        padding: [{ properties: { top: numD(0), bottom: numD(0), left: numD(4), right: numD(4) } }],
        general: [{ properties: { altText: strLit(altText) } }]
      },
      drillFilterOtherVisuals: true
    }
  };
}

// Interactive Deneb (Vega v5) Dynamic Freedman-Diaconis Distribution Histogram with Native Power BI Drillthrough!
//  - Dynamic Freedman-Diaconis bins are calculated live in DAX per Dim*HistBin[BinIndex] (switches live between Rent/m2 & Total Rent!)
//  - Primary bar rect mark binds DIRECTLY to unmutated `dataset` (ZERO Vega aggregate/filter transforms on dataset!)
//    preserving Power BI's native __identity__ so RIGHT-CLICKING any bar opens Drill through -> Detail Table!
//  - Secondary derived datasets (`bin_axis`, `ref_lines`) handle X-axis labels, headroom, Mean (dashed), and Selected site (solid orange) lines
function makeDenebHistogramVisual({
  x,
  y,
  w,
  h,
  z = 1600,
  binTable,
  prefix,
  barColorHex,
  yAxisTitle = 'Peers Count',
  title = null,
  frameless = false,
  compact = false,
  altText
}) {
  const fAxis = compact ? 9 : 10;
  const fTitle = compact ? 10 : 11;
  const fCount = compact ? 9.5 : 11;
  const fLine = compact ? 9.5 : 10.5;
  const fLegend = compact ? 10 : 11;

  const vegaSpec = {
    $schema: 'https://vega.github.io/schema/vega/v5.json',
    autosize: { type: 'fit', contains: 'padding' },
    background: 'transparent',
    padding: { left: 4, right: 8, top: 26, bottom: 6 },
    data: [
      // Raw Power BI dataset — kept 100% unmutated so rect bars retain native __identity__ for right-click Drillthrough!
      { name: 'dataset' },
      {
        name: 'bin_axis',
        source: 'dataset',
        transform: [
          { type: 'filter', expr: 'isValid(datum.binLow) && isValid(datum.binHigh)' },
          { type: 'formula', expr: '(datum.binLow + datum.binHigh) / 2', as: 'binMid' }
        ]
      },
      {
        name: 'ref_lines',
        source: 'bin_axis',
        transform: [
          {
            type: 'aggregate',
            fields: ['binLow', 'binHigh', 'peerCount', 'meanRent', 'benchVal', 'BinIndex'],
            ops: ['min', 'max', 'max', 'max', 'max', 'count'],
            as: ['minBinLow', 'maxBinHigh', 'maxCount', 'meanRent', 'benchVal', 'nBins']
          },
          { type: 'filter', expr: 'datum.nBins > 0' },
          { type: 'formula', expr: 'max(0, datum.maxBinHigh - datum.minBinLow)', as: 'span' },
          { type: 'formula', expr: 'max(1, datum.span / max(1, datum.nBins))', as: 'step' },
          { type: 'formula', expr: "data('bin_axis')[0].rentVariant === 'Total Monthly Rent'", as: 'isTotal' },
          { type: 'formula', expr: 'isValid(datum.benchVal) ? min(datum.minBinLow, datum.benchVal) : datum.minBinLow', as: 'xMinRaw' },
          { type: 'formula', expr: 'isValid(datum.benchVal) ? max(datum.maxBinHigh, datum.benchVal) : datum.maxBinHigh', as: 'xMaxRaw' },
          { type: 'formula', expr: 'datum.xMinRaw - datum.step * 0.15', as: 'xDomMin' },
          { type: 'formula', expr: 'datum.xMaxRaw + datum.step * 0.15', as: 'xDomMax' },
          { type: 'formula', expr: 'max(1, datum.maxCount)', as: 'safeMaxCount' },
          { type: 'formula', expr: 'datum.safeMaxCount * 1.52', as: 'yHeadroom' },
          { type: 'formula', expr: 'datum.safeMaxCount * 1.22', as: 'meanLineTop' },
          {
            type: 'formula',
            expr: 'isValid(datum.benchVal) && abs(datum.meanRent - datum.benchVal) < max(datum.step * 0.75, (datum.xDomMax - datum.xDomMin) * 0.14)',
            as: 'isClose'
          },
          { type: 'formula', expr: 'datum.isClose ? (datum.safeMaxCount * 1.40) : (datum.safeMaxCount * 1.22)', as: 'siteLineTop' },
          { type: 'formula', expr: "datum.isTotal ? format(datum.meanRent, ',.0f') : format(datum.meanRent, ',.1f')", as: 'meanLabel' },
          {
            type: 'formula',
            expr: "isValid(datum.benchVal) ? (datum.isTotal ? format(datum.benchVal, ',.0f') : format(datum.benchVal, ',.1f')) : ''",
            as: 'siteLabel'
          }
        ]
      }
    ],
    scales: [
      {
        name: 'xScale',
        type: 'linear',
        range: 'width',
        nice: false,
        zero: false,
        domain: { signal: "data('ref_lines').length ? [data('ref_lines')[0].xDomMin, data('ref_lines')[0].xDomMax] : [0, 1]" }
      },
      {
        name: 'yScale',
        type: 'linear',
        range: 'height',
        nice: true,
        zero: true,
        domain: { signal: "data('ref_lines').length ? [0, data('ref_lines')[0].yHeadroom] : [0, 1]" }
      }
    ],
    axes: [
      {
        orient: 'bottom',
        scale: 'xScale',
        values: { signal: "pluck(data('bin_axis'), 'binMid')" },
        grid: false,
        domainColor: '#8E9996',
        tickColor: '#8E9996',
        tickSize: 4,
        labelFont: 'Segoe UI',
        labelFontSize: fAxis,
        labelColor: '#485754',
        labelAngle: -32,
        labelAlign: 'right',
        labelBaseline: 'top',
        labelPadding: 4,
        labelLimit: 100,
        title: { signal: "data('ref_lines').length > 0 && data('ref_lines')[0].isTotal ? 'Rent Range (PLN)' : 'Rent Range (PLN / m²)'" },
        titleFont: 'Segoe UI Semibold',
        titleFontSize: fTitle,
        titleColor: '#262E2F',
        titlePadding: 6,
        encode: {
          labels: {
            update: {
              text: {
                signal:
                  "data('bin_axis')[indexof(pluck(data('bin_axis'), 'binMid'), datum.value)] ? data('bin_axis')[indexof(pluck(data('bin_axis'), 'binMid'), datum.value)].binLabel : ''"
              }
            }
          }
        }
      },
      {
        orient: 'left',
        scale: 'yScale',
        tickMinStep: 1,
        format: ',d',
        grid: true,
        gridColor: '#E5E7E6',
        domainColor: '#8E9996',
        tickColor: '#8E9996',
        labelFont: 'Segoe UI',
        labelFontSize: fAxis,
        labelColor: '#485754',
        title: yAxisTitle,
        titleFont: 'Segoe UI Semibold',
        titleFontSize: fTitle,
        titleColor: '#262E2F',
        titlePadding: 6
      }
    ],
    marks: [
      // Top-centered custom legend with REAL dashed stroke for Mean & solid stroke for Selected site
      {
        type: 'rule',
        interactive: false,
        encode: {
          update: {
            x: { signal: 'width / 2 - 84' },
            x2: { signal: 'width / 2 - 60' },
            y: { value: -14 },
            y2: { value: -14 },
            stroke: { value: '#262E2F' },
            strokeWidth: { value: 2 },
            strokeDash: { value: [4, 3] }
          }
        }
      },
      {
        type: 'text',
        interactive: false,
        encode: {
          update: {
            x: { signal: 'width / 2 - 54' },
            y: { value: -14 },
            baseline: { value: 'middle' },
            align: { value: 'left' },
            text: { value: 'Mean' },
            font: { value: 'Segoe UI Semibold' },
            fontSize: { value: fLegend },
            fill: { value: '#262E2F' }
          }
        }
      },
      {
        type: 'rule',
        interactive: false,
        encode: {
          update: {
            x: { signal: 'width / 2 - 2' },
            x2: { signal: 'width / 2 + 22' },
            y: { value: -14 },
            y2: { value: -14 },
            stroke: { value: '#D9822B' },
            strokeWidth: { value: 2.5 }
          }
        }
      },
      {
        type: 'text',
        interactive: false,
        encode: {
          update: {
            x: { signal: 'width / 2 + 28' },
            y: { value: -14 },
            baseline: { value: 'middle' },
            align: { value: 'left' },
            text: { value: 'Selected site' },
            font: { value: 'Segoe UI Semibold' },
            fontSize: { value: fLegend },
            fill: { value: '#262E2F' }
          }
        }
      },
      // Histogram bars bound DIRECTLY to raw `dataset` (preserves Power BI __identity__ for right-click Drillthrough!)
      // Guard null/empty bins (BinIndex > nBins) to (0,0,0,0) so Vega autosize NEVER stretches left padding to xScale(0)!
      {
        type: 'rect',
        clip: true,
        from: { data: 'dataset' },
        encode: {
          update: {
            x: {
              signal:
                "isValid(datum.binLow) && isValid(datum.binHigh) && isValid(datum.peerCount) && datum.peerCount > 0 ? (datum.binHigh === datum.binLow ? scale('xScale', datum.binLow) - 6 : scale('xScale', datum.binLow + (datum.binHigh - datum.binLow) * 0.04)) : 0"
            },
            x2: {
              signal:
                "isValid(datum.binLow) && isValid(datum.binHigh) && isValid(datum.peerCount) && datum.peerCount > 0 ? (datum.binHigh === datum.binLow ? scale('xScale', datum.binHigh) + 6 : scale('xScale', datum.binHigh - (datum.binHigh - datum.binLow) * 0.04)) : 0"
            },
            y: {
              signal:
                "isValid(datum.binLow) && isValid(datum.binHigh) && isValid(datum.peerCount) && datum.peerCount > 0 ? scale('yScale', datum.peerCount) : 0"
            },
            y2: {
              signal:
                "isValid(datum.binLow) && isValid(datum.binHigh) && isValid(datum.peerCount) && datum.peerCount > 0 ? scale('yScale', 0) : 0"
            },
            stroke: { value: '#FFFFFF' },
            strokeWidth: { value: 1 },
            cornerRadiusTopLeft: { value: 3 },
            cornerRadiusTopRight: { value: 3 },
            fill: { value: barColorHex },
            fillOpacity: [
              { test: '!isValid(datum.binLow) || !isValid(datum.peerCount) || datum.peerCount <= 0', value: 0 },
              { test: "datum.__selected__ === 'off'", value: 0.28 },
              { value: 0.88 }
            ],
            cursor: { value: 'pointer' },
            tooltip: {
              signal:
                "isValid(datum.binLow) && isValid(datum.peerCount) && datum.peerCount > 0 ? {'Rent Range': datum.binLabel, 'Locations in Bin': format(datum.peerCount, ',.0f'), 'Bin Avg Rent': datum.rentVariant === 'Total Monthly Rent' ? format(datum.avgRent, ',.0f') : format(datum.avgRent, ',.2f'), 'Cohort Mean': datum.rentVariant === 'Total Monthly Rent' ? format(datum.meanRent, ',.0f') : format(datum.meanRent, ',.2f'), 'Selected Site': isValid(datum.benchVal) ? (datum.rentVariant === 'Total Monthly Rent' ? format(datum.benchVal, ',.0f') : format(datum.benchVal, ',.2f')) : '-', 'Drillthrough': 'Right-click bar -> Drill through to Detail Table'} : null"
            }
          }
        }
      },
      // Integer counts above non-empty bars
      {
        type: 'text',
        interactive: false,
        from: { data: 'bin_axis' },
        encode: {
          update: {
            x: { scale: 'xScale', field: 'binMid' },
            y: { scale: 'yScale', field: 'peerCount', offset: -5 },
            align: { value: 'center' },
            baseline: { value: 'bottom' },
            font: { value: 'Segoe UI Semibold' },
            fontSize: { value: fCount },
            fill: { value: '#262E2F' },
            text: { signal: "isValid(datum.peerCount) && datum.peerCount > 0 ? format(datum.peerCount, ',.0f') : ''" }
          }
        }
      },
      // Cohort Mean dashed vertical line protruding into headroom
      {
        type: 'rule',
        interactive: false,
        from: { data: 'ref_lines' },
        encode: {
          update: {
            x: { scale: 'xScale', field: 'meanRent' },
            y: { scale: 'yScale', value: 0 },
            y2: { scale: 'yScale', field: 'meanLineTop' },
            stroke: { value: '#262E2F' },
            strokeWidth: { value: 2 },
            strokeDash: { value: [5, 3] }
          }
        }
      },
      {
        type: 'text',
        interactive: false,
        from: { data: 'ref_lines' },
        encode: {
          update: {
            x: { scale: 'xScale', field: 'meanRent' },
            y: { scale: 'yScale', field: 'meanLineTop', offset: -4 },
            align: { value: 'center' },
            baseline: { value: 'bottom' },
            font: { value: 'Segoe UI Semibold' },
            fontSize: { value: fLine },
            fill: { value: '#262E2F' },
            text: { field: 'meanLabel' }
          }
        }
      },
      // Graceful Empty State / Single-Value notice when filters leave 0 or 1 unique peer value
      {
        type: 'text',
        interactive: false,
        encode: {
          update: {
            x: { signal: 'width / 2' },
            y: { signal: 'height / 2 - 8' },
            align: { value: 'center' },
            baseline: { value: 'middle' },
            font: { value: 'Segoe UI Semibold' },
            fontSize: { value: compact ? 11 : 13 },
            fill: { value: '#485754' },
            text: {
              signal:
                "data('ref_lines').length === 0 ? 'No peers match these filters' : ''"
            }
          }
        }
      },
      // Selected site solid orange vertical line protruding into headroom
      {
        type: 'rule',
        interactive: false,
        from: { data: 'ref_lines' },
        encode: {
          update: {
            x: { scale: 'xScale', field: 'benchVal' },
            y: { scale: 'yScale', value: 0 },
            y2: { scale: 'yScale', field: 'siteLineTop' },
            stroke: { value: '#D9822B' },
            strokeWidth: { value: 3 },
            strokeOpacity: [{ test: 'isValid(datum.benchVal)', value: 1 }, { value: 0 }]
          }
        }
      },
      {
        type: 'text',
        interactive: false,
        from: { data: 'ref_lines' },
        encode: {
          update: {
            x: { scale: 'xScale', field: 'benchVal' },
            y: { scale: 'yScale', field: 'siteLineTop', offset: -4 },
            align: { value: 'center' },
            baseline: { value: 'bottom' },
            font: { value: 'Segoe UI Semibold' },
            fontSize: { value: fLine },
            fill: { value: '#B45309' },
            text: { field: 'siteLabel' }
          }
        }
      }
    ]
  };

  return {
    $schema: SCHEMAS.visual,
    name: vId(),
    position: { x, y, z, width: w, height: h, tabOrder: z },
    visual: {
      visualType: DENEB_GUID,
      query: {
        queryState: {
          dataset: {
            projections: [
              { ...colField(binTable, 'BinIndex', 'BinIndex'), active: true },
              measField(`${prefix} Hist Bin Count`, '_Measures', 'peerCount'),
              measField(`${prefix} Hist Bin Low`, '_Measures', 'binLow'),
              measField(`${prefix} Hist Bin High`, '_Measures', 'binHigh'),
              measField(`${prefix} Hist Bin Label`, '_Measures', 'binLabel'),
              measField(`${prefix} Hist Bin Mean`, '_Measures', 'avgRent'),
              measField(`${prefix} Avg Rent`, '_Measures', 'meanRent'),
              measField('Benchmark Location Rent', '_Measures', 'benchVal'),
              measField('Active Rent Variant', '_Measures', 'rentVariant')
            ]
          }
        }
      },
      objects: {
        vega: [
          {
            properties: {
              provider: strLit('vega'),
              renderMode: strLit('svg'),
              jsonSpec: strLit(JSON.stringify(vegaSpec)),
              jsonConfig: strLit('{}'),
              enableContextMenu: boolLit(true),
              enableSelection: boolLit(!compact),
              enableTooltips: boolLit(true)
            }
          }
        ]
      },
      visualContainerObjects: {
        title: title
          ? [
              {
                properties: {
                  show: boolLit(true),
                  text: strLit(title),
                  fontSize: numD(11),
                  fontFamily: strLit('Segoe UI Semibold'),
                  fontColor: solid(COLORS.textPrimary)
                }
              }
            ]
          : [{ properties: { show: boolLit(false) } }],
        subTitle: !frameless
          ? [
              {
                properties: {
                  show: boolLit(true),
                  text: strLit('Equal-width Freedman-Diaconis bins across full peer range  ·  Left-click bar to filter ranking  ·  Right-click -> Drill through'),
                  fontSize: numD(9),
                  italic: boolLit(true),
                  fontColor: solid(COLORS.textSecondary)
                }
              }
            ]
          : [{ properties: { show: boolLit(false) } }],
        background: [{ properties: { show: boolLit(!frameless), color: solid(COLORS.surface), transparency: numD(0) } }],
        border: [{ properties: { show: boolLit(!frameless), color: solid(COLORS.border), radius: numD(5), width: numD(1) } }],
        padding: [{ properties: { top: numD(frameless ? 2 : 8), bottom: numD(frameless ? 2 : 8), left: numD(frameless ? 2 : 8), right: numD(frameless ? 2 : 8) } }],
        general: [{ properties: { altText: strLit(altText) } }]
      },
      drillFilterOtherVisuals: true
    }
  };
}

// 1:1 Conditionally Formatted Cross-Filtering Azure Map (Green = peer > selected, Red = peer < selected, Orange = Selected Location — EQUAL bubble size!)
function makeConditionalAzureMap({ x, y, w, h, z = 1200, title, mapTable, latMeasure, lonMeasure, sizeMeasure, diffMeasure, altText }) {
  const selectedScopeSelector = {
    data: [
      {
        scopeId: {
          Comparison: {
            ComparisonKind: 0,
            Left: colRef(mapTable, 'PointLabel'),
            Right: { Literal: { Value: "'Selected Location'" } }
          }
        }
      }
    ]
  };
  return {
    $schema: SCHEMAS.visual,
    name: vId(),
    position: { x, y, z, width: w, height: h, tabOrder: z },
    visual: {
      visualType: 'azureMap',
      query: {
        queryState: {
          Category: { projections: [{ ...colField(mapTable, 'PointLabel', 'Location'), active: true }] },
          Y: { projections: [measField(latMeasure, '_Measures', 'Latitude')] },
          X: { projections: [measField(lonMeasure, '_Measures', 'Longitude')] },
          Size: { projections: [measField(sizeMeasure, '_Measures', 'Marker Size')] },
          Tooltips: { projections: [measField(diffMeasure, '_Measures', 'Diff vs. Selected Site')] }
        }
      },
      objects: {
        mapControls: [
          {
            properties: {
              autoZoom: boolLit(true),
              defaultStyle: strLit('grayscale_light'),
              showStylePicker: boolLit(false),
              showSelectionControl: boolLit(false)
            }
          }
        ],
        bubbleLayer: [
          {
            properties: {
              show: boolLit(true),
              sizeByValue: boolLit(false),
              bubbleRadius: numL(8),
              bubbleStrokeWidth: numL(1),
              autoStrokeColor: boolLit(false),
              strokeColor: solid('#0F172A'),
              mapTransparency: numD(12)
            }
          },
          {
            properties: {
              fillColor: cfDiffColor(diffMeasure, COLORS.goodPoint, COLORS.badPoint, '#64748B')
            },
            selector: { data: [{ dataViewWildcard: { matchingOption: 1 } }] }
          },
          {
            properties: { fillColor: solid(COLORS.benchmark) },
            selector: selectedScopeSelector
          }
        ],
        dataPoint: [
          {
            properties: {
              fill: cfDiffColor(diffMeasure, COLORS.goodPoint, COLORS.badPoint, '#64748B')
            },
            selector: { data: [{ dataViewWildcard: { matchingOption: 1 } }] }
          },
          {
            properties: { fill: solid(COLORS.benchmark) },
            selector: selectedScopeSelector
          }
        ]
      },
      visualContainerObjects: {
        title: [
          {
            properties: {
              show: boolLit(true),
              text: strLit(title),
              fontSize: numD(11),
              fontFamily: strLit('Segoe UI Semibold'),
              fontColor: solid(COLORS.textPrimary)
            }
          }
        ],
        subTitle: [
          {
            properties: {
              show: boolLit(true),
              text: strLit('Green = peer pricier  ·  Red = peer cheaper  ·  Orange = selected site  ·  Click a point to cross-filter'),
              fontSize: numD(9),
              italic: boolLit(true),
              fontColor: solid(COLORS.textSecondary)
            }
          }
        ],
        background: [{ properties: { show: boolLit(true), color: solid(COLORS.surface), transparency: numD(0) } }],
        border: [{ properties: { show: boolLit(true), color: solid(COLORS.border), radius: numD(5), width: numD(1) } }],
        padding: [{ properties: { top: numD(8), bottom: numD(8), left: numD(8), right: numD(8) } }],
        general: [{ properties: { altText: strLit(altText) } }]
      },
      drillFilterOtherVisuals: true
    }
  };
}

// Single Unified Cross-Filtering Scatter Chart (Peers Green/Red + Selected Location Orange + Ratio Line + Crisp Dark X/Y Axes!)
// Bound to Dim*Map[PointLabel] so clicking ANY peer dot cross-filters the Map, Histogram, KPIs, and Peer Table!
function makeSingleCrossFilterScatter({ x, y, w, h, title, mapTable, xMeasure, yMeasure, diffMeasure, maxXMeasure, maxYMeasure, altText }) {
  const selectedScopeSelector = {
    data: [
      {
        scopeId: {
          Comparison: {
            ComparisonKind: 0,
            Left: colRef(mapTable, 'PointLabel'),
            Right: { Literal: { Value: "'Selected Location'" } }
          }
        }
      }
    ]
  };
  return {
    $schema: SCHEMAS.visual,
    name: vId(),
    position: { x, y, z: 1200, width: w, height: h, tabOrder: 1200 },
    visual: {
      visualType: 'scatterChart',
      query: {
        queryState: {
          Category: { projections: [{ ...colField(mapTable, 'PointLabel', 'Location'), active: true }] },
          X: { projections: [measField(xMeasure, '_Measures', 'Total Area (m²)')] },
          Y: { projections: [measField(yMeasure, '_Measures', 'Monthly Rent (PLN)')] },
          Tooltips: { projections: [measField(diffMeasure, '_Measures', 'Diff vs. Selected Site')] }
        }
      },
      objects: {
        categoryLabels: [{ properties: { show: boolLit(false) } }],
        dataPoint: [
          {
            properties: { fill: cfDiffColor(diffMeasure, COLORS.goodPoint, COLORS.badPoint, '#64748B') },
            selector: { data: [{ dataViewWildcard: { matchingOption: 1 } }] }
          },
          {
            properties: { fill: solid(COLORS.benchmark) },
            selector: selectedScopeSelector
          }
        ],
        bubbles: [
          { properties: { markerShape: strLit('diamond'), bubbleSize: numL(-2) } },
          {
            properties: { markerShape: strLit('circle'), bubbleSize: numL(-2) },
            selector: selectedScopeSelector
          }
        ],
        markers: [
          {
            properties: {
              borderShow: boolLit(true),
              borderColorMatchFill: boolLit(false),
              borderColor: solid('#1A1A1A'),
              borderTransparency: numD(0),
              borderWidth: numD(1)
            },
            selector: selectedScopeSelector
          }
        ],
        categoryAxis: [
          {
            properties: {
              show: boolLit(true),
              start: numD(0),
              end: { expr: measRef(maxXMeasure) },
              showAxisTitle: boolLit(true),
              titleText: strLit('Total Area (m²)'),
              labelColor: solid(COLORS.textSecondary),
              titleColor: solid(COLORS.textPrimary),
              fontSize: numD(9),
              gridlineShow: boolLit(true),
              gridlineColor: solid('#E5E7E6')
            }
          }
        ],
        valueAxis: [
          {
            properties: {
              show: boolLit(true),
              start: numD(0),
              end: { expr: measRef(maxYMeasure) },
              showAxisTitle: boolLit(true),
              titleText: strLit('Monthly Rent (PLN)'),
              labelColor: solid(COLORS.textSecondary),
              titleColor: solid(COLORS.textPrimary),
              fontSize: numD(9),
              gridlineShow: boolLit(true),
              gridlineColor: solid('#E5E7E6')
            }
          }
        ],
        ratioLine: [
          {
            properties: {
              show: boolLit(true),
              displayName: strLit('Average Rent / m² Slope'),
              width: numD(2),
              transparency: numD(45)
            }
          }
        ],
        legend: [{ properties: { show: boolLit(false) } }]
      },
      visualContainerObjects: {
        title: [
          {
            properties: {
              show: boolLit(true),
              text: strLit(title),
              fontSize: numD(11),
              fontFamily: strLit('Segoe UI Semibold'),
              fontColor: solid(COLORS.textPrimary)
            }
          }
        ],
        subTitle: [
          {
            properties: {
              show: boolLit(true),
              text: strLit('Y-axis = monthly rent (PLN)  ·  Ratio line = avg rent/m²  ·  Color compares active unit (Green = peer pricier · Red = peer cheaper · Orange = site)'),
              fontSize: numD(9),
              italic: boolLit(true),
              fontColor: solid(COLORS.textSecondary)
            }
          }
        ],
        background: [{ properties: { show: boolLit(true), color: solid(COLORS.surface), transparency: numD(0) } }],
        border: [{ properties: { show: boolLit(true), color: solid(COLORS.border), radius: numD(5), width: numD(1) } }],
        padding: [{ properties: { top: numD(8), bottom: numD(8), left: numD(8), right: numD(8) } }],
        general: [{ properties: { altText: strLit(altText) } }]
      },
      drillFilterOtherVisuals: true
    }
  };
}

// Detect street address or person full-name columns (header-only centering per UX spec)
function isHeaderOnlyCenterColumn(proj) {
  const ref = String(proj.queryRef || '');
  const label = String(proj.displayName || proj.nativeQueryRef || '');
  return /StreetAddress|ExpansionManager|LeasingManager/i.test(ref) || /Street Address|^Address$|Manager/i.test(label);
}

function makeTable({
  x,
  y,
  w,
  h,
  z = 1200,
  title,
  projections,
  sortFields = [],
  altText,
  showTotals = true,
  extraValuesObjects = [],
  dataBarsMap = {},
  requireSingleLocation = false,
  measureEqualsOneFilter = null,
  headerBgHex = COLORS.frame,
  headerFgHex = '#FFFFFF'
}) {
  const columnFormatting = projections.map((proj) => {
    const headerOnly = isHeaderOnlyCenterColumn(proj);
    const props = {
      styleHeader: boolLit(true),
      styleTotal: boolLit(!headerOnly),
      styleValues: boolLit(!headerOnly),
      alignment: strLit('Center')
    };
    const db = dataBarsMap[proj.queryRef];
    if (db) {
      props.dataBars = {
        positiveColor: solid(db.positiveColor),
        negativeColor: solid(db.negativeColor),
        axisColor: solid(db.axisColor || '#94A3B8'),
        reverseDirection: boolLit(false),
        hideText: boolLit(false)
      };
    }
    return {
      properties: props,
      selector: { metadata: proj.queryRef }
    };
  });
  const objects = {
    columnHeaders: [
      {
        properties: {
          columnAdjustment: strLit('growToFit'),
          autoSizeColumnWidth: boolLit(true),
          backColor: solid(headerBgHex),
          fontColor: solid(headerFgHex),
          bold: boolLit(true),
          alignment: strLit('Center')
        }
      }
    ],
    values: [
      {
        properties: {
          backColorPrimary: solid(COLORS.surface),
          backColorSecondary: solid(COLORS.surfaceAlt),
          fontColorPrimary: solid(COLORS.textPrimary),
          fontColorSecondary: solid(COLORS.textPrimary),
          urlIcon: boolLit(true)
        }
      },
      ...extraValuesObjects
    ],
    columnFormatting
  };
  if (!showTotals) {
    objects.total = [{ properties: { totals: boolLit(false) } }];
  }
  const container = {
    $schema: SCHEMAS.visual,
    name: vId(),
    position: { x, y, z, width: w, height: h, tabOrder: z },
    visual: {
      visualType: 'tableEx',
      query: {
        queryState: { Values: { projections } },
        ...(sortFields.length > 0 ? { sortDefinition: { sort: sortFields.map((field) => ({ field, direction: 'Ascending' })) } } : {})
      },
      objects,
      visualContainerObjects: {
        stylePreset: [{ properties: { name: strLit('None') } }],
        title: [
          {
            properties: {
              show: boolLit(Boolean(title)),
              text: strLit(title || ''),
              fontSize: numD(11),
              fontFamily: strLit('Segoe UI Semibold'),
              fontColor: solid(COLORS.textPrimary)
            }
          }
        ],
        background: [{ properties: { show: boolLit(true), color: solid(COLORS.surface), transparency: numD(0) } }],
        border: [{ properties: { show: boolLit(true), color: solid(COLORS.border), radius: numD(5), width: numD(1) } }],
        padding: [{ properties: { top: numD(8), bottom: numD(8), left: numD(8), right: numD(8) } }],
        general: [{ properties: { altText: strLit(altText) } }]
      },
      drillFilterOtherVisuals: true
    }
  };
  const visualFilters = [];
  if (requireSingleLocation) {
    visualFilters.push({
      name: fId(),
      field: measRef('Has Single Location Selected'),
      type: 'Advanced',
      filter: {
        Version: 2,
        From: [{ Name: 'm', Entity: '_Measures', Type: 0 }],
        Where: [
          {
            Condition: {
              Comparison: {
                ComparisonKind: 0,
                Left: { Measure: { Expression: { SourceRef: { Source: 'm' } }, Property: 'Has Single Location Selected' } },
                Right: { Literal: { Value: '1L' } }
              }
            }
          }
        ]
      },
      howCreated: 'User',
      isLockedInViewMode: true,
      isHiddenInViewMode: true
    });
  }
  if (measureEqualsOneFilter) {
    visualFilters.push({
      name: fId(),
      field: measRef(measureEqualsOneFilter),
      type: 'Advanced',
      filter: {
        Version: 2,
        From: [{ Name: 'm', Entity: '_Measures', Type: 0 }],
        Where: [
          {
            Condition: {
              Comparison: {
                ComparisonKind: 0,
                Left: { Measure: { Expression: { SourceRef: { Source: 'm' } }, Property: measureEqualsOneFilter } },
                Right: { Literal: { Value: '1L' } }
              }
            }
          }
        ]
      },
      howCreated: 'User',
      isLockedInViewMode: true,
      isHiddenInViewMode: true
    });
  }
  if (visualFilters.length > 0) {
    container.filterConfig = { filters: visualFilters };
  }
  return container;
}

function makeAttributesMatrix({ x, y, w, h, z = 1200 }) {
  return {
    $schema: SCHEMAS.visual,
    name: vId(),
    position: { x, y, z, width: w, height: h, tabOrder: z },
    visual: {
      visualType: 'pivotTable',
      query: {
        queryState: {
          Rows: { projections: [colField('DimBenchmarkAttributes', 'AttributeName', 'Attribute')] },
          Values: { projections: [measField('Selected Location Attribute Value', '_Measures', 'Selected Site')] }
        }
      },
      objects: {
        columnHeaders: [
          {
            properties: {
              columnAdjustment: strLit('growToFit'),
              autoSizeColumnWidth: boolLit(true),
              backColor: solid(COLORS.frame),
              fontColor: solid('#FFFFFF'),
              bold: boolLit(true),
              alignment: strLit('Center')
            }
          }
        ],
        rowHeaders: [
          {
            properties: {
              alignment: strLit('Center')
            }
          }
        ],
        subTotals: [
          {
            properties: {
              columnSubtotals: boolLit(false),
              rowSubtotals: boolLit(false)
            }
          }
        ],
        values: [
          {
            properties: {
              backColorPrimary: solid(COLORS.surface),
              backColorSecondary: solid(COLORS.surfaceAlt),
              fontColorPrimary: solid(COLORS.textPrimary),
              fontColorSecondary: solid(COLORS.textPrimary)
            }
          },
          {
            properties: {
              backColor: { solid: { color: { expr: measRef('Selected Location Profile Bg Color') } } },
              fontColor: { solid: { color: { expr: measRef('Selected Location Profile Font Color') } } }
            },
            selector: {
              data: [{ dataViewWildcard: { matchingOption: 1 } }],
              metadata: '_Measures.Selected Location Attribute Value'
            }
          }
        ],
        columnFormatting: [
          {
            properties: {
              styleHeader: boolLit(true),
              styleTotal: boolLit(true),
              styleValues: boolLit(true),
              alignment: strLit('Center')
            },
            selector: { metadata: 'DimBenchmarkAttributes.AttributeName' }
          },
          {
            properties: {
              styleHeader: boolLit(true),
              styleTotal: boolLit(true),
              styleValues: boolLit(true),
              alignment: strLit('Center')
            },
            selector: { metadata: '_Measures.Selected Location Attribute Value' }
          }
        ]
      },
      visualContainerObjects: {
        stylePreset: [{ properties: { name: strLit('None') } }],
        title: [
          {
            properties: {
              show: boolLit(true),
              text: strLit('Selected Location Profile'),
              fontSize: numD(11),
              fontFamily: strLit('Segoe UI Semibold'),
              fontColor: solid(COLORS.textPrimary)
            }
          }
        ],
        background: [{ properties: { show: boolLit(true), color: solid(COLORS.surface), transparency: numD(0) } }],
        border: [{ properties: { show: boolLit(true), color: solid(COLORS.border), radius: numD(5), width: numD(1) } }],
        padding: [{ properties: { top: numD(8), bottom: numD(8), left: numD(8), right: numD(8) } }],
        general: [{ properties: { altText: strLit('Key attributes of the selected candidate location') } }]
      },
      drillFilterOtherVisuals: true
    }
  };
}

// Helper to build Drillthrough filterConfig + pageBinding on hidden pages
function makeDrillthroughBinding(fieldExprs, defaultColFilter = null, acceptsFilterContext = 'Default') {
  const filters = [];
  const parameters = [];
  for (let i = 0; i < fieldExprs.length; i++) {
    const fe = fieldExprs[i];
    const fltName = fId();
    const fltObj = {
      name: fltName,
      field: fe,
      type: 'Categorical',
      howCreated: 'Drillthrough'
    };
    if (i === 0 && defaultColFilter && fe.Column) {
      const entity = fe.Column.Expression.SourceRef.Entity;
      const prop = fe.Column.Property;
      fltObj.filter = {
        Version: 2,
        From: [{ Name: 'd', Entity: entity, Type: 0 }],
        Where: [
          {
            Condition: {
              In: {
                Expressions: [{ Column: { Expression: { SourceRef: { Source: 'd' } }, Property: prop } }],
                Values: [[{ Literal: { Value: `'${defaultColFilter}'` } }]]
              }
            }
          }
        ]
      };
    }
    filters.push(fltObj);
    parameters.push({
      name: fId(),
      boundFilter: fltName,
      fieldExpr: fe
    });
  }
  const pageBinding = {
    name: fId(),
    type: 'Drillthrough',
    parameters
  };
  if (acceptsFilterContext && acceptsFilterContext !== 'Default') {
    pageBinding.acceptsFilterContext = acceptsFilterContext;
  }
  return {
    filterConfig: { filters },
    pageBinding
  };
}

function writePage({
  id,
  displayName,
  width = 1920,
  height = 1080,
  bgColor = COLORS.canvas,
  bgImageFile = null,
  visibility = null,
  pageType = null,
  drillthroughFields = null,
  defaultDrillthroughValue = null,
  acceptsFilterContext = 'Default',
  visualInteractions = null,
  visuals = []
}) {
  const pDir = path.join(pagesDir, id);
  const vDir = path.join(pDir, 'visuals');
  fs.mkdirSync(vDir, { recursive: true });

  const backgroundProps = bgImageFile
    ? {
        image: {
          image: {
            name: strLit(bgImageFile),
            url: {
              expr: {
                ResourcePackageItem: {
                  PackageName: 'RegisteredResources',
                  PackageType: 1,
                  ItemName: bgImageFile
                }
              }
            },
            scaling: strLit('Fit')
          }
        },
        transparency: numD(0)
      }
    : { color: solid(bgColor), transparency: numD(0) };

  const pageJson = {
    $schema: SCHEMAS.page,
    name: id,
    displayName,
    displayOption: pageType === 'Tooltip' ? 'ActualSize' : 'FitToPage',
    height,
    width,
    objects: {
      background: [{ properties: backgroundProps }],
      outspace: [{ properties: { color: solid(COLORS.outspace), transparency: numD(0) } }]
    }
  };
  if (visibility) pageJson.visibility = visibility;
  if (pageType === 'Tooltip') pageJson.type = 'Tooltip';
  if (drillthroughFields && drillthroughFields.length > 0) {
    const dt = makeDrillthroughBinding(drillthroughFields, defaultDrillthroughValue, acceptsFilterContext);
    pageJson.filterConfig = dt.filterConfig;
    pageJson.pageBinding = dt.pageBinding;
  }
  if (visualInteractions && visualInteractions.length > 0) {
    pageJson.visualInteractions = visualInteractions;
  }

  writeJson(path.join(pDir, 'page.json'), pageJson);
  for (const v of visuals) {
    writeJson(path.join(vDir, v.name, 'visual.json'), v);
  }
}

// ============================================================================
// PAGE 1: Location Selector (THE ONLY VISIBLE PAGE!)
// FYNSEC x BackplateTheme Architectural Notched Canvas + 2 Dynamic-Count Filter Drawers
// ============================================================================
const selectorLocDrawer = buildFilterDrawer({
  pageId: PAGE_IDS.selector,
  labelMeasure: 'Location Filters Button Label',
  drawerTitle: 'Location Filters',
  drawerSubtitle: 'Filter candidate retail sites by geography, format, manager, status, or Location ID',
  accentHex: COLORS.frame,
  buttonPos: { x: 1650, y: 18, w: 238, h: 42 },
  buttonBgHex: COLORS.frameDark,
  buttonHoverHex: COLORS.frameHover,
  buttonFgHex: '#FFFFFF',
  buttonOutlineHex: COLORS.borderStrong,
  funnelColor: 'white',
  zBase: 20000,
  slicerSpecs: [
    { entity: 'DimLocation', column: 'City', label: 'City', syncGroup: 'Sync_City' },
    { entity: 'DimLocation', column: 'Voivodeship', label: 'Voivodeship', syncGroup: 'Sync_Voivodeship' },
    { entity: 'DimLocation', column: 'LocationType', label: 'Candidate Site Type', syncGroup: 'Sync_CandLocType' },
    { entity: 'DimLocation', column: 'PremisesType', label: 'Candidate Premises', syncGroup: 'Sync_CandPremType' },
    { entity: 'DimLocation', column: 'ExpansionManager', label: 'Expansion Manager', syncGroup: 'Sync_Manager' },
    { entity: 'DimLocation', column: 'StoreStatus', label: 'Approval Status', syncGroup: 'Sync_Status' },
    { entity: 'DimLocation', column: 'LocationIDText', label: 'Location ID', syncGroup: 'Sync_LocationID' }
  ]
});

const selectorPeerDrawer = buildFilterDrawer({
  pageId: PAGE_IDS.selector,
  labelMeasure: 'Peer Filters Button Label',
  drawerTitle: 'Peer Cohort Filters',
  drawerSubtitle: 'Control radius, store age, sales area, similarity band, and zone',
  accentHex: COLORS.frame,
  buttonPos: { x: 1212, y: 511, w: 236, h: 46 },
  buttonBgHex: COLORS.surface,
  buttonHoverHex: '#E5E7E6',
  buttonFgHex: COLORS.textPrimary,
  buttonOutlineHex: COLORS.frame,
  funnelColor: 'sage',
  zBase: 22000,
  slicerSpecs: [
    { entity: 'DimBuffer', column: 'BufferMeters', label: 'Radius Buffer (m)', mode: 'Between', syncGroup: 'Sync_Buffer' },
    { entity: 'DimStoreAge', column: 'StoreAgeMonths', label: 'Store Age (Months)', mode: 'Between', syncGroup: 'Sync_StoreAge' },
    { entity: 'DimSalesArea', column: 'SalesAreaSqm', label: 'Sales Area (m²)', mode: 'Between', syncGroup: 'Sync_SalesArea' },
    { entity: 'DimSimilarityBand', column: 'SimilarityBand', label: 'Similarity Band', syncGroup: 'Sync_SimBand' },
    { entity: 'DimLocationType', column: 'LocationType', label: 'Peer Location Type', syncGroup: 'Sync_LocType' },
    { entity: 'DimPremisesType', column: 'PremisesType', label: 'Peer Premises Type', syncGroup: 'Sync_PremType' },
    { entity: 'DimLocationFunction', column: 'Description', label: 'Urban Zone', syncGroup: 'Sync_Zone' }
  ]
});

registerFilterDrawers('Location Selector', [selectorLocDrawer, selectorPeerDrawer]);

const selectorDirTable = makeTable({
  x: 32,
  y: 94,
  w: 1856,
  h: 400,
  title: 'Candidate Retail Locations Directory (Click a row to select location for benchmarking)',
  altText: 'Searchable directory of 60 candidate store locations with stage-based rent basis, rate, area, city, address, and status',
  showTotals: false,
  sortFields: [colRef('DimLocation', 'LocationIDText')],
  headerBgHex: COLORS.frame,
  headerFgHex: '#FFFFFF',
  projections: [
    colField('DimLocation', 'LocationIDText', 'Location ID'),
    colField('DimLocation', 'BenchmarkRentBasis', 'Rent Basis'),
    colField('DimLocation', 'BenchmarkRentPerSqm', 'Rent / m²'),
    colField('DimLocation', 'BenchmarkRentTotal', 'Total Rent'),
    colField('DimLocation', 'TotalAreaSqm', 'Area (m²)'),
    colField('DimLocation', 'SalesAreaSqm', 'Sales (m²)'),
    colField('DimLocation', 'StoreCode', 'Store Code'),
    colField('DimLocation', 'LocationType', 'Location Type'),
    colField('DimLocation', 'City', 'City'),
    colField('DimLocation', 'StreetAddress', 'Street Address'),
    colField('DimLocation', 'MapUrl', 'Map'),
    colField('DimLocation', 'ApprovalDate', 'IC Date'),
    colField('DimLocation', 'StoreStatus', 'Status')
  ]
});

const previewOpenTbl = makeTable({
  x: 32,
  y: 576,
  w: 448,
  h: 470,
  title: 'Open Stores (Nearby)',
  altText: 'Conditionally formatted preview of nearby open stores; populates once one candidate location is selected',
  showTotals: false,
  requireSingleLocation: true,
  sortFields: [colRef('FactOpenStores', 'PeerStoreCode')],
  headerBgHex: COLORS.open,
  headerFgHex: '#FFFFFF',
  projections: [
    colField('FactOpenStores', 'PeerStoreCode', 'Store'),
    colField('FactOpenStores', 'ContractRentTotal', 'Total Rent'),
    measField('Open Stores Selected Rent', '_Measures', 'Active Rent'),
    colField('FactOpenStores', 'TotalAreaSqm', 'Area'),
    measField('Open Stores Diff vs Benchmark', '_Measures', 'Diff')
  ],
  extraValuesObjects: [
    makeFillRuleEntry(aggRef('FactOpenStores', 'ContractRentTotal', 1), 'FactOpenStores.ContractRentTotal', COLORS.openGradMax),
    makeFillRuleEntry(measRef('Open Stores Selected Rent'), '_Measures.Open Stores Selected Rent', COLORS.openGradMax),
    makeFillRuleEntry(aggRef('FactOpenStores', 'TotalAreaSqm', 1), 'FactOpenStores.TotalAreaSqm', COLORS.openGradMax),
    makeVarianceFontEntry('Open Stores Diff vs Benchmark', '_Measures.Open Stores Diff vs Benchmark')
  ]
});

const previewSimilarTbl = makeTable({
  x: 496,
  y: 576,
  w: 448,
  h: 470,
  title: 'Similar Stores (Lookalikes)',
  altText: 'Conditionally formatted preview of similar lookalike stores; populates once one candidate location is selected',
  showTotals: false,
  requireSingleLocation: true,
  sortFields: [colRef('FactSimilarStores', 'SimilarStoreCode')],
  headerBgHex: COLORS.similar,
  headerFgHex: COLORS.similarFg,
  projections: [
    colField('FactSimilarStores', 'SimilarStoreCode', 'Store'),
    colField('FactSimilarStores', 'ContractRentTotal', 'Total Rent'),
    measField('Similar Stores Selected Rent', '_Measures', 'Active Rent'),
    colField('FactSimilarStores', 'TotalAreaSqm', 'Area'),
    measField('Similar Stores Diff vs Benchmark', '_Measures', 'Diff')
  ],
  extraValuesObjects: [
    makeFillRuleEntry(aggRef('FactSimilarStores', 'ContractRentTotal', 1), 'FactSimilarStores.ContractRentTotal', COLORS.similarGradMax),
    makeFillRuleEntry(measRef('Similar Stores Selected Rent'), '_Measures.Similar Stores Selected Rent', COLORS.similarGradMax),
    makeFillRuleEntry(aggRef('FactSimilarStores', 'TotalAreaSqm', 1), 'FactSimilarStores.TotalAreaSqm', COLORS.similarGradMax),
    makeVarianceFontEntry('Similar Stores Diff vs Benchmark', '_Measures.Similar Stores Diff vs Benchmark')
  ]
});

const previewListingsTbl = makeTable({
  x: 960,
  y: 576,
  w: 448,
  h: 470,
  title: 'Market Listings (Commercial)',
  altText: 'Conditionally formatted preview of nearby commercial listings; populates once one candidate location is selected',
  showTotals: false,
  requireSingleLocation: true,
  sortFields: [colRef('FactMarketListings', 'ListingID')],
  headerBgHex: COLORS.listings,
  headerFgHex: COLORS.listingsFg,
  projections: [
    colField('FactMarketListings', 'ListingID', 'Listing'),
    colField('FactMarketListings', 'AskingRentTotal', 'Total Rent'),
    measField('Listings Selected Rent', '_Measures', 'Active Rent'),
    colField('FactMarketListings', 'TotalAreaSqm', 'Area'),
    measField('Listings Diff vs Benchmark', '_Measures', 'Diff')
  ],
  extraValuesObjects: [
    makeFillRuleEntry(aggRef('FactMarketListings', 'AskingRentTotal', 1), 'FactMarketListings.AskingRentTotal', COLORS.listingsGradMax),
    makeFillRuleEntry(measRef('Listings Selected Rent'), '_Measures.Listings Selected Rent', COLORS.listingsGradMax),
    makeFillRuleEntry(aggRef('FactMarketListings', 'TotalAreaSqm', 1), 'FactMarketListings.TotalAreaSqm', COLORS.listingsGradMax),
    makeVarianceFontEntry('Listings Diff vs Benchmark', '_Measures.Listings Diff vs Benchmark')
  ]
});

const previewProjectsTbl = makeTable({
  x: 1424,
  y: 576,
  w: 464,
  h: 470,
  title: 'Approved Projects (Post-IC)',
  altText: 'Conditionally formatted preview of approved pipeline projects; populates once one candidate location is selected',
  showTotals: false,
  requireSingleLocation: true,
  sortFields: [colRef('FactApprovedProjects', 'ProjectCode')],
  headerBgHex: COLORS.projects,
  headerFgHex: '#FFFFFF',
  projections: [
    colField('FactApprovedProjects', 'ProjectCode', 'Project'),
    colField('FactApprovedProjects', 'ContractRentTotal', 'Total Rent'),
    measField('Projects Selected Rent', '_Measures', 'Active Rent'),
    colField('FactApprovedProjects', 'TotalAreaSqm', 'Area'),
    measField('Projects Diff vs Benchmark', '_Measures', 'Diff')
  ],
  extraValuesObjects: [
    makeFillRuleEntry(aggRef('FactApprovedProjects', 'ContractRentTotal', 1), 'FactApprovedProjects.ContractRentTotal', COLORS.projectsGradMax),
    makeFillRuleEntry(measRef('Projects Selected Rent'), '_Measures.Projects Selected Rent', COLORS.projectsGradMax),
    makeFillRuleEntry(aggRef('FactApprovedProjects', 'TotalAreaSqm', 1), 'FactApprovedProjects.TotalAreaSqm', COLORS.projectsGradMax),
    makeVarianceFontEntry('Projects Diff vs Benchmark', '_Measures.Projects Diff vs Benchmark')
  ]
});

const selectorTableIds = [
  selectorDirTable.name,
  previewOpenTbl.name,
  previewSimilarTbl.name,
  previewListingsTbl.name,
  previewProjectsTbl.name
];
const selectorFilterTargets = [...selectorLocDrawer.slicerStatusIds, ...selectorPeerDrawer.slicerStatusIds];

writePage({
  id: PAGE_IDS.selector,
  displayName: 'Location Selector',
  bgImageFile: ICON_FILES.bgNotchedStandard,
  visualInteractions: selectorTableIds.flatMap((source) =>
    selectorFilterTargets.map((target) => ({ source, target, type: 'NoFilter' }))
  ),
  visuals: [
    // Top-left dark sage notch: Crisp white brand mark
    makeTextbox({
      x: 32,
      y: 16,
      w: 244,
      h: 48,
      title: 'METROFRESH',
      subtitle: 'Rent Intelligence',
      titleSize: '18px',
      subtitleSize: '10px',
      titleColor: '#FFFFFF',
      subtitleColor: '#D7DEDC'
    }),
    // Top-center rising light tab: Clean Page Title & Subtitle
    makeTextbox({
      x: 324,
      y: 20,
      w: 1080,
      h: 52,
      title: 'MetroFresh Express - Rent Benchmark',
      subtitle: 'Click a candidate location row below to unlock Executive One-Pager and peer previews',
      titleSize: '19px',
      subtitleSize: '10.5px'
    }),
    // Top-right dark sage notch: Metrics Guide hover pill + Location Filters (N) pill button
    makeSimpleCard({
      x: 1480,
      y: 18,
      w: 158,
      h: 42,
      z: 3000,
      measureName: 'Metrics Guide Badge',
      fontSize: 10,
      bold: true,
      fontColor: '#FFFFFF',
      align: 'center',
      bgHex: COLORS.frameDark,
      borderHex: COLORS.borderStrong,
      reportTooltipPageId: PAGE_IDS.tooltipInfo
    }),
    selectorLocDrawer.openBtn,

    // Main Candidate Retail Locations Directory (y=94..494, h=400)
    selectorDirTable,

    // Middle Action Band (y=506..562): Centered Drillthrough Button + Peer Filters
    makeActionButton({
      x: 472,
      y: 506,
      w: 724,
      h: 56,
      z: 3000,
      labelMeasure: 'One Pager Button Label',
      actionType: 'Drillthrough',
      targetPageId: PAGE_IDS.onePager,
      bgHex: COLORS.benchmarkTint,
      hoverBgHex: '#F9E0C0',
      fgHex: COLORS.textPrimary,
      outlineHex: COLORS.benchmark,
      roundEdge: 5,
      fontSize: 14,
      showArrowIcon: true,
      tooltip: 'Click a location row above, then click here to open Executive One-Pager'
    }),
    selectorPeerDrawer.openBtn,

    // Bottom 4-Column Peer Previews (HIDDEN UNTIL SINGLE LOCATION ROW CLICKED + FillRule Gradients + Red/Green Variance CF!)
    previewOpenTbl,
    previewSimilarTbl,
    previewListingsTbl,
    previewProjectsTbl,

    // Collapsible Slide-Over Filter Drawers (hidden by default!)
    ...selectorLocDrawer.panelVisuals,
    ...selectorPeerDrawer.panelVisuals
  ]
});

// ============================================================================
// PAGE 2: Unified Single-Site Analytical Workspace (HiddenInViewMode, Column-Only Drillthrough on LocationIDText)
// Hosts 9 seamless 1-click display-only Bookmark views sharing the exact drilled-through LOC-xxxxx context:
//   - Executive One-Pager (default visible)
//   - 4 Benchmark Deep-Dive views (Open Stores, Similar Stores, Market Listings, Approved Projects)
//   - 4 Full Data Table views (exact same filtered cohort for the selected candidate site!)
// Plus 1 persistent Rent Metric toggle (DimRentVariant) that switches infinitely with zero Drillthrough conflict!
// ============================================================================
const VIEW_BMS = {
  onePager: bId(),
  benchOpen: bId(),
  benchSimilar: bId(),
  benchListings: bId(),
  benchProjects: bId(),
  tableOpen: bId(),
  tableSimilar: bId(),
  tableListings: bId(),
  tableProjects: bId()
};

function hideVisuals(arr) {
  for (const v of arr) v.isHidden = true;
  return arr;
}

const page2Drawers = [];
const page2Views = {};

const onePagerDrawer = buildFilterDrawer({
  pageId: PAGE_IDS.onePager,
  labelMeasure: 'One Pager Filters Button Label',
  drawerTitle: 'Benchmark Filters',
  drawerSubtitle: 'Adjust peer radius, store age, sales area, zone, and rent source',
  accentHex: COLORS.frame,
  buttonPos: { x: 1480, y: 18, w: 204, h: 42 },
  buttonBgHex: COLORS.frameDark,
  buttonHoverHex: COLORS.frameHover,
  buttonFgHex: '#FFFFFF',
  buttonOutlineHex: COLORS.borderStrong,
  funnelColor: 'white',
  zBase: 20000,
  slicerSpecs: [
    { entity: 'DimBuffer', column: 'BufferMeters', label: 'Radius Buffer (m)', mode: 'Between', syncGroup: 'Sync_Buffer' },
    { entity: 'DimStoreAge', column: 'StoreAgeMonths', label: 'Store Age (Months)', mode: 'Between', syncGroup: 'Sync_StoreAge' },
    { entity: 'DimSalesArea', column: 'SalesAreaSqm', label: 'Sales Area (m²)', mode: 'Between', syncGroup: 'Sync_SalesArea' },
    { entity: 'DimSimilarityBand', column: 'SimilarityBand', label: 'Similarity Band', syncGroup: 'Sync_SimBand' },
    { entity: 'DimLocationType', column: 'LocationType', label: 'Peer Location Type', syncGroup: 'Sync_LocType' },
    { entity: 'DimPremisesType', column: 'PremisesType', label: 'Peer Premises Type', syncGroup: 'Sync_PremType' },
    { entity: 'DimLocationFunction', column: 'Description', label: 'Urban Zone', syncGroup: 'Sync_Zone' },
    { entity: 'DimRentSource', column: 'RentSource', label: 'Operating Store Rent Source (Open & Similar Stores)', syncGroup: 'Sync_RentSource', buttonSlicer: true }
  ]
});
page2Drawers.push(onePagerDrawer);

// Shared persistent Rent Metric toggle (always visible across all 9 views on Page 2; never locked by Drillthrough!)
const page2RentToggle = makeButtonSlicer({
  x: 1068,
  y: 22,
  w: 368,
  h: 44,
  z: 2500,
  entity: 'DimRentVariant',
  column: 'RentVariant',
  syncGroup: 'Sync_RentVariant',
  strictSingleSelect: true
});

const onePagerPanels = [
  { x: 32, prefix: 'Open Stores', binTable: 'DimOpenHistBin', benchKey: 'benchOpen', btnLabel: 'Open Stores Deep Dive ->', color: COLORS.open, fgColor: COLORS.openFg, icon: ICON_FILES.openStores, legend: ICON_FILES.legendOpen, yAxisTitle: 'Open Stores' },
  { x: 496, prefix: 'Similar Stores', binTable: 'DimSimilarHistBin', benchKey: 'benchSimilar', btnLabel: 'Similar Stores Deep Dive ->', color: COLORS.similar, fgColor: COLORS.similarFg, icon: ICON_FILES.similarStores, legend: ICON_FILES.legendSimilar, yAxisTitle: 'Similar Stores' },
  { x: 960, prefix: 'Listings', binTable: 'DimListingsHistBin', benchKey: 'benchListings', btnLabel: 'Market Listings Deep Dive ->', color: COLORS.listings, fgColor: COLORS.listingsFg, icon: ICON_FILES.marketListings, legend: ICON_FILES.legendListings, yAxisTitle: 'Listings' },
  { x: 1424, prefix: 'Projects', binTable: 'DimProjectsHistBin', benchKey: 'benchProjects', btnLabel: 'Approved Projects Deep Dive ->', color: COLORS.projects, fgColor: COLORS.projectsFg, icon: ICON_FILES.approvedProjects, legend: ICON_FILES.legendProjects, yAxisTitle: 'Projects' }
];

const onePagerVisuals = [
  // Top-left dark sage notch: Back to Location Selector + Executive One-Pager label
  makeActionButton({
    x: 28,
    y: 18,
    w: 112,
    h: 42,
    label: '← Back',
    actionType: 'Back',
    bgHex: COLORS.frameDark,
    hoverBgHex: COLORS.frameHover,
    outlineHex: COLORS.borderStrong,
    roundEdge: 5,
    fontSize: 10,
    tooltip: 'Return to Location Selector'
  }),
  makeTextbox({
    x: 152,
    y: 22,
    w: 134,
    h: 38,
    title: 'One-Pager',
    subtitle: '4 Peer Cohorts',
    titleSize: '13px',
    subtitleSize: '9.5px',
    titleColor: '#FFFFFF',
    subtitleColor: '#D7DEDC'
  }),

  // Top-center rising light tab: Clean Executive Title + Active Metric/Source Status
  makeTextbox({
    x: 324,
    y: 14,
    w: 730,
    h: 30,
    title: 'Executive Rent Benchmark One-Pager',
    titleSize: '17px'
  }),
  makeSimpleCard({
    x: 324,
    y: 44,
    w: 730,
    h: 24,
    z: 1600,
    measureName: 'Active Metric Status Operating',
    fontSize: 9.5,
    bold: false,
    fontColor: COLORS.frame,
    align: 'left',
    frameless: true
  }),

  // Top-right dark sage notch: Filters (N) pill button + MetroFresh brand mark
  onePagerDrawer.openBtn,
  makeTextbox({
    x: 1700,
    y: 18,
    w: 188,
    h: 44,
    title: 'METROFRESH',
    subtitle: 'Rent Benchmark',
    titleSize: '15px',
    subtitleSize: '9.5px',
    titleColor: '#FFFFFF',
    subtitleColor: '#D7DEDC',
    align: 'right'
  }),

  // Selected Location 1-Row Summary Bar with warm amber highlight on Benchmark Rent (y=90..170)
  makeTable({
    x: 32,
    y: 90,
    w: 1856,
    h: 80,
    title: null,
    altText: 'Selected benchmark location single-row summary with highlighted benchmark rent',
    showTotals: false,
    headerBgHex: COLORS.frame,
    headerFgHex: '#FFFFFF',
    projections: [
      colField('DimLocation', 'LocationIDText', 'Location ID'),
      measField('Benchmark Location Rent Formatted', '_Measures', 'Candidate Rent'),
      colField('DimLocation', 'BenchmarkRentBasis', 'Rent Basis'),
      colField('DimLocation', 'TotalAreaSqm', 'Total Area (m²)'),
      colField('DimLocation', 'SalesAreaSqm', 'Sales Area (m²)'),
      colField('DimLocation', 'ExpansionManager', 'Expansion Manager'),
      colField('DimLocation', 'LeasingManager', 'Leasing Manager'),
      colField('DimLocation', 'City', 'City'),
      colField('DimLocation', 'StreetAddress', 'Street Address'),
      colField('DimLocation', 'LocationType', 'Location Type'),
      colField('DimLocation', 'PremisesType', 'Premises Type'),
      colField('DimLocation', 'MapUrl', 'Map')
    ],
    extraValuesObjects: [
      {
        properties: {
          backColor: solid(COLORS.benchmark),
          fontColor: solid('#1A1A1A')
        },
        selector: {
          data: [{ dataViewWildcard: { matchingOption: 1 } }],
          metadata: '_Measures.Benchmark Location Rent Formatted'
        }
      }
    ]
  })
];

for (const panel of onePagerPanels) {
  const px = panel.x;
  const pw = 448;
  onePagerVisuals.push(
    // Crisp 5px pixel-rounded white card container
    makeShape({ x: px, y: 182, w: pw, h: 866, z: 500, fillHex: COLORS.surface, borderHex: COLORS.border, borderWeight: 1, radiusPx: 5 }),

    // 1) Dynamic Panel Header ("Open Stores (24)") + 1:1 Cohort Vector Icon on top-right
    makeSimpleCard({
      x: px + 14,
      y: 192,
      w: pw - 78,
      h: 44,
      z: 1500,
      measureName: `${panel.prefix} Panel Title`,
      fontSize: 15.5,
      align: 'center',
      frameless: true
    }),
    makeIconVisual({
      x: px + pw - 58,
      y: 194,
      w: 40,
      h: 40,
      z: 1700,
      resourceFileName: panel.icon,
      altText: `${panel.prefix} cohort icon`
    }),

    // Colored peer accent bar sitting flush right under the title & icon
    makeShape({ x: px + 2, y: 242, w: pw - 4, h: 4, z: 700, fillHex: panel.color, showBorder: false, radiusPx: 0 }),

    // 2) Mean Rent KPI with Red/Green conditional variance pill (zero clipping!)
    makeVarianceKpiCard({
      x: px + 10,
      y: 250,
      w: pw - 20,
      h: 112,
      z: 1600,
      measureName: `${panel.prefix} Avg Rent`,
      displayLabel: 'Mean Rent',
      refLabelMeasure: `${panel.prefix} Avg Ref Label`,
      diffMeasure: `${panel.prefix} Avg Diff`,
      valueFontSize: 20,
      frameless: true,
      reportTooltipPageId: PAGE_IDS.tooltipInfo,
      altText: `${panel.prefix} mean rent with conditional variance vs selected location`
    }),

    // Subtle middle divider
    makeShape({ x: px + 16, y: 364, w: pw - 32, h: 1, z: 700, fillHex: COLORS.border, showBorder: false, radiusPx: 0 }),

    // 3) Median Rent KPI with Red/Green conditional variance pill (zero clipping!)
    makeVarianceKpiCard({
      x: px + 10,
      y: 368,
      w: pw - 20,
      h: 112,
      z: 1600,
      measureName: `${panel.prefix} Median Rent`,
      displayLabel: 'Median Rent',
      refLabelMeasure: `${panel.prefix} Median Ref Label`,
      diffMeasure: `${panel.prefix} Median Diff`,
      valueFontSize: 20,
      frameless: true,
      reportTooltipPageId: PAGE_IDS.tooltipInfo,
      altText: `${panel.prefix} median rent with conditional variance vs selected location`
    }),

    // Subtle divider between Median Rent KPI card and Dumbbell Legend + Chart (Item 2!)
    makeShape({ x: px + 16, y: 482, w: pw - 32, h: 1, z: 700, fillHex: COLORS.border, showBorder: false, radiusPx: 0 }),

    // 4) Crisp Vector SVG Legend for Dumbbell Range Chart (Item 4!)
    makeIconVisual({
      x: px + 16,
      y: 488,
      w: pw - 32,
      h: 20,
      z: 1700,
      resourceFileName: panel.legend,
      altText: `${panel.prefix} dumbbell range legend: selected location, median, mean, min-max`
    }),

    // 5) 1:1 Dumbbell / Range Number-Line Chart
    makeDumbbellRangeChart({
      x: px + 8,
      y: 508,
      w: pw - 16,
      h: 162,
      z: 1600,
      prefix: panel.prefix,
      peerColor: panel.color,
      altText: `${panel.prefix} Min-Max dumbbell range plot with Median diamond, Mean dashed line, and Selected Location orange dot`
    }),

    // Subtle divider between Dumbbell Range Chart and Deneb Histogram (matching KPI middle divider!)
    makeShape({ x: px + 16, y: 676, w: pw - 32, h: 1, z: 700, fillHex: COLORS.border, showBorder: false, radiusPx: 0 }),

    // 6) Interactive Deneb (Vega v5) Dynamic Freedman-Diaconis Histogram with native right-click Drillthrough to Detail Table!
    makeDenebHistogramVisual({
      x: px + 8,
      y: 682,
      w: pw - 16,
      h: 312,
      z: 1600,
      binTable: panel.binTable,
      prefix: panel.prefix,
      barColorHex: panel.color,
      yAxisTitle: panel.yAxisTitle,
      frameless: true,
      compact: true,
      altText: `${panel.prefix} interactive Deneb Vega dynamic Freedman-Diaconis rent distribution histogram`
    }),

    // 7) 1-Click Bookmark Deep-Dive Button (switches to Benchmark view on Page 2 preserving exact LOC-xxxxx!)
    makeActionButton({
      x: px + 14,
      y: 1002,
      w: pw - 28,
      h: 36,
      z: 2500,
      label: panel.btnLabel,
      actionType: 'Bookmark',
      bookmarkId: VIEW_BMS[panel.benchKey],
      bgHex: panel.color,
      hoverBgHex: COLORS.frameHover,
      fgHex: panel.fgColor,
      outlineHex: COLORS.border,
      roundEdge: 5,
      fontSize: 10,
      tooltip: `Open ${panel.prefix} Benchmark deep-dive for the selected location`
    })
  );
}

page2Views.onePager = onePagerVisuals;

// ============================================================================
// PAGE 2 VIEWS 2-5: 4 Benchmark Deep-Dive Views (Hidden by default; 1-click Bookmark switch preserving exact LOC-xxxxx!)
// ============================================================================
const BENCH_VIEW_KEYS = {
  [PAGE_IDS.benchOpen]: { benchKey: 'benchOpen', tableKey: 'tableOpen' },
  [PAGE_IDS.benchSimilar]: { benchKey: 'benchSimilar', tableKey: 'tableSimilar' },
  [PAGE_IDS.benchListings]: { benchKey: 'benchListings', tableKey: 'tableListings' },
  [PAGE_IDS.benchProjects]: { benchKey: 'benchProjects', tableKey: 'tableProjects' }
};
const benchmarkConfigs = [
  {
    pageId: PAGE_IDS.benchOpen,
    detailTablePageId: PAGE_IDS.tableOpen,
    displayName: 'Benchmark - Open Stores',
    shortBadge: 'Open Stores',
    title: 'Open Stores Benchmark - Nearby Operating Portfolio',
    subtitle: 'Spatial, distributional, and area-scaled comparison vs. active stores in radius buffer',
    prefix: 'Open Stores',
    filterBtnMeasure: 'Open Bench Filters Button Label',
    color: COLORS.open,
    fgColor: COLORS.openFg,
    gradMax: COLORS.openGradMax,
    mapTable: 'DimOpenStoresMap',
    latMeasure: 'Open Map Lat',
    lonMeasure: 'Open Map Lon',
    sizeMeasure: 'Open Map Marker Size',
    factTable: 'FactOpenStores',
    binTable: 'DimOpenHistBin',
    idCol: 'PeerStoreCode',
    labelCol: 'CityStoreLabel',
    extraCol: 'DistanceMeters',
    extraLabel: 'Distance (m)',
    slicerSpecs: [
      { entity: 'DimBuffer', column: 'BufferMeters', label: 'Radius Buffer (m)', mode: 'Between', syncGroup: 'Sync_Buffer' },
      { entity: 'DimStoreAge', column: 'StoreAgeMonths', label: 'Store Age (Months)', mode: 'Between', syncGroup: 'Sync_StoreAge' },
      { entity: 'DimSalesArea', column: 'SalesAreaSqm', label: 'Sales Area (m²)', mode: 'Between', syncGroup: 'Sync_SalesArea' },
      { entity: 'DimLocationType', column: 'LocationType', label: 'Location Type', syncGroup: 'Sync_LocType' },
      { entity: 'DimPremisesType', column: 'PremisesType', label: 'Premises Type', syncGroup: 'Sync_PremType' },
      { entity: 'DimLocationFunction', column: 'Description', label: 'Urban Zone', syncGroup: 'Sync_Zone' },
      { entity: 'DimRentSource', column: 'RentSource', label: 'Operating Store Rent Source (Open & Similar Stores)', syncGroup: 'Sync_RentSource', buttonSlicer: true }
    ]
  },
  {
    pageId: PAGE_IDS.benchSimilar,
    detailTablePageId: PAGE_IDS.tableSimilar,
    displayName: 'Benchmark - Similar Stores',
    shortBadge: 'Similar Stores',
    title: 'Similar Stores Benchmark - Nationwide Lookalike Peers',
    subtitle: 'Top-ranked lookalike store comparison by Similarity Index across Poland',
    prefix: 'Similar Stores',
    filterBtnMeasure: 'Similar Bench Filters Button Label',
    color: COLORS.similar,
    fgColor: COLORS.similarFg,
    gradMax: COLORS.similarGradMax,
    mapTable: 'DimSimilarStoresMap',
    latMeasure: 'Similar Map Lat',
    lonMeasure: 'Similar Map Lon',
    sizeMeasure: 'Similar Map Marker Size',
    factTable: 'FactSimilarStores',
    binTable: 'DimSimilarHistBin',
    idCol: 'SimilarStoreCode',
    labelCol: 'CityStoreLabel',
    extraCol: 'SimilarityRank',
    extraLabel: 'Sim Rank',
    slicerSpecs: [
      { entity: 'DimSimilarityBand', column: 'SimilarityBand', label: 'Similarity Band', syncGroup: 'Sync_SimBand' },
      { entity: 'DimRegion', column: 'Voivodeship', label: 'Peer Voivodeship', syncGroup: 'Sync_PeerRegion' },
      { entity: 'DimStoreAge', column: 'StoreAgeMonths', label: 'Store Age (Months)', mode: 'Between', syncGroup: 'Sync_StoreAge' },
      { entity: 'DimSalesArea', column: 'SalesAreaSqm', label: 'Sales Area (m²)', mode: 'Between', syncGroup: 'Sync_SalesArea' },
      { entity: 'DimLocationType', column: 'LocationType', label: 'Location Type', syncGroup: 'Sync_LocType' },
      { entity: 'DimPremisesType', column: 'PremisesType', label: 'Premises Type', syncGroup: 'Sync_PremType' },
      { entity: 'DimRentSource', column: 'RentSource', label: 'Operating Store Rent Source (Open & Similar Stores)', syncGroup: 'Sync_RentSource', buttonSlicer: true }
    ]
  },
  {
    pageId: PAGE_IDS.benchListings,
    detailTablePageId: PAGE_IDS.tableListings,
    displayName: 'Benchmark - Market Listings',
    shortBadge: 'Market Listings',
    title: 'Market Listings Benchmark - Active Commercial Asking Rents',
    subtitle: 'External commercial real estate offers within radius buffer compared against selected site',
    prefix: 'Listings',
    filterBtnMeasure: 'Listings Bench Filters Button Label',
    color: COLORS.listings,
    fgColor: COLORS.listingsFg,
    gradMax: COLORS.listingsGradMax,
    mapTable: 'DimListingsMap',
    latMeasure: 'Listings Map Lat',
    lonMeasure: 'Listings Map Lon',
    sizeMeasure: 'Listings Map Marker Size',
    factTable: 'FactMarketListings',
    binTable: 'DimListingsHistBin',
    idCol: 'ListingID',
    labelCol: 'CityListingLabel',
    extraCol: 'DistanceMeters',
    extraLabel: 'Distance (m)',
    slicerSpecs: [
      { entity: 'DimBuffer', column: 'BufferMeters', label: 'Radius Buffer (m)', mode: 'Between', syncGroup: 'Sync_Buffer' },
      { entity: 'FactMarketListings', column: 'TotalAreaSqm', label: 'Listing Area (m²)', mode: 'Between', syncGroup: 'Sync_ListingArea' },
      { entity: 'FactMarketListings', column: 'AskingRentPerSqm', label: 'Asking Rent / m²', mode: 'Between', syncGroup: 'Sync_ListingRentSqm' },
      { entity: 'FactMarketListings', column: 'AskingRentTotal', label: 'Asking Total Rent', mode: 'Between', syncGroup: 'Sync_ListingRentTot' },
      { entity: 'FactMarketListings', column: 'City', label: 'Listing City', syncGroup: 'Sync_ListingCity' },
      { entity: 'FactMarketListings', column: 'ListingID', label: 'Listing ID', syncGroup: 'Sync_ListingID' }
    ]
  },
  {
    pageId: PAGE_IDS.benchProjects,
    detailTablePageId: PAGE_IDS.tableProjects,
    displayName: 'Benchmark - Approved Projects',
    shortBadge: 'Projects',
    title: 'Approved Projects Benchmark - Post-IC Expansion Pipeline',
    subtitle: 'Recently approved expansion deals in the trade area compared against selected site',
    prefix: 'Projects',
    filterBtnMeasure: 'Projects Bench Filters Button Label',
    color: COLORS.projects,
    fgColor: COLORS.projectsFg,
    gradMax: COLORS.projectsGradMax,
    mapTable: 'DimProjectsMap',
    latMeasure: 'Projects Map Lat',
    lonMeasure: 'Projects Map Lon',
    sizeMeasure: 'Projects Map Marker Size',
    factTable: 'FactApprovedProjects',
    binTable: 'DimProjectsHistBin',
    idCol: 'ProjectCode',
    labelCol: 'CityProjectLabel',
    extraCol: 'DistanceMeters',
    extraLabel: 'Distance (m)',
    slicerSpecs: [
      { entity: 'DimBuffer', column: 'BufferMeters', label: 'Radius Buffer (m)', mode: 'Between', syncGroup: 'Sync_Buffer' },
      { entity: 'DimSalesArea', column: 'SalesAreaSqm', label: 'Sales Area (m²)', mode: 'Between', syncGroup: 'Sync_SalesArea' },
      { entity: 'FactApprovedProjects', column: 'City', label: 'Project City', syncGroup: 'Sync_ProjCity' },
      { entity: 'FactApprovedProjects', column: 'ProjectStatus', label: 'Project Status', syncGroup: 'Sync_ProjStatus' },
      { entity: 'DimLocationType', column: 'LocationType', label: 'Location Type', syncGroup: 'Sync_LocType' },
      { entity: 'DimPremisesType', column: 'PremisesType', label: 'Premises Type', syncGroup: 'Sync_PremType' }
    ]
  }
];

for (const cfg of benchmarkConfigs) {
  const p = cfg.prefix;
  const keys = BENCH_VIEW_KEYS[cfg.pageId];
  const benchDrawer = buildFilterDrawer({
    pageId: PAGE_IDS.onePager,
    labelMeasure: cfg.filterBtnMeasure,
    drawerTitle: `${cfg.displayName} Filters`,
    drawerSubtitle: 'Refine peer scope, area, and urban zone filters',
    accentHex: COLORS.frame,
    buttonPos: { x: 1480, y: 18, w: 184, h: 42 },
    buttonBgHex: COLORS.frameDark,
    buttonHoverHex: COLORS.frameHover,
    buttonFgHex: '#FFFFFF',
    buttonOutlineHex: COLORS.borderStrong,
    funnelColor: 'white',
    zBase: 20000,
    slicerSpecs: cfg.slicerSpecs
  });
  page2Drawers.push(benchDrawer);

  const visuals = [
    // Top-left dark sage notch: 1-Click Bookmark back to Executive One-Pager + cohort badge
    makeActionButton({
      x: 28,
      y: 18,
      w: 112,
      h: 42,
      label: '← One-Pager',
      actionType: 'Bookmark',
      bookmarkId: VIEW_BMS.onePager,
      bgHex: COLORS.frameDark,
      hoverBgHex: COLORS.frameHover,
      outlineHex: COLORS.borderStrong,
      roundEdge: 5,
      fontSize: 9.5,
      tooltip: 'Return to Executive One-Pager for this location'
    }),
    makeTextbox({
      x: 152,
      y: 22,
      w: 134,
      h: 38,
      title: cfg.shortBadge,
      subtitle: 'Deep Dive',
      titleSize: '13px',
      subtitleSize: '9.5px',
      titleColor: '#FFFFFF',
      subtitleColor: '#D7DEDC'
    }),

    // Top-center rising light tab: Clean Page Title + Dynamic Active Metric/Source Status (shares persistent page2RentToggle!)
    makeTextbox({
      x: 324,
      y: 14,
      w: 730,
      h: 30,
      title: cfg.title,
      titleSize: '17px'
    }),
    makeSimpleCard({
      x: 324,
      y: 44,
      w: 730,
      h: 24,
      z: 1600,
      measureName: p === 'Projects' ? 'Active Metric Status Projects' : p === 'Listings' ? 'Active Metric Status Listings' : 'Active Metric Status Operating',
      fontSize: 9.5,
      bold: false,
      fontColor: COLORS.frame,
      align: 'left',
      frameless: true
    }),

    // Top-right dark sage notch: Filters (N) + 1-Click Bookmark Full Data Table button (preserves exact LOC-xxxxx!)
    benchDrawer.openBtn,
    makeActionButton({
      x: 1680,
      y: 18,
      w: 208,
      h: 42,
      label: 'Full Data Table ->',
      actionType: 'Bookmark',
      bookmarkId: VIEW_BMS[keys.tableKey],
      bgHex: cfg.color,
      hoverBgHex: COLORS.frameHover,
      fgHex: cfg.fgColor,
      outlineHex: '#D7DEDC',
      roundEdge: 5,
      fontSize: 10,
      tooltip: `Open full peer table for ${cfg.displayName} (or right-click any Deneb histogram bar -> Drill through to inspect exact locations in that bin)`
    }),

    // Row 2: 5 Zero-Clipping KPI Cards (y=90..208, h=118! Bin-aware on left-click histogram bar selection!)
    makeSimpleCard({
      x: 32,
      y: 90,
      w: 232,
      h: 118,
      measureName: `${p} Detail Count`,
      displayLabel: 'Peers in Selection',
      showLabel: true,
      accentColor: cfg.color,
      fontSize: 26,
      align: 'left'
    }),
    makeVarianceKpiCard({
      x: 280,
      y: 90,
      w: 392,
      h: 118,
      measureName: `${p} Detail Avg Rent`,
      displayLabel: 'Mean Rent',
      refLabelMeasure: `${p} Detail Avg Ref Label`,
      diffMeasure: `${p} Detail Avg Diff`,
      accentColor: cfg.color,
      valueFontSize: 19,
      reportTooltipPageId: PAGE_IDS.tooltipInfo
    }),
    makeVarianceKpiCard({
      x: 688,
      y: 90,
      w: 392,
      h: 118,
      measureName: `${p} Detail Median Rent`,
      displayLabel: 'Median Rent',
      refLabelMeasure: `${p} Detail Median Ref Label`,
      diffMeasure: `${p} Detail Median Diff`,
      accentColor: cfg.color,
      valueFontSize: 19,
      reportTooltipPageId: PAGE_IDS.tooltipInfo
    }),
    makeVarianceKpiCard({
      x: 1096,
      y: 90,
      w: 388,
      h: 118,
      measureName: `${p} Min Rent`,
      displayLabel: 'Min Rent',
      refLabelMeasure: `${p} Min Ref Label`,
      diffMeasure: `${p} Min Diff`,
      accentColor: cfg.color,
      valueFontSize: 19
    }),
    makeVarianceKpiCard({
      x: 1500,
      y: 90,
      w: 388,
      h: 118,
      measureName: `${p} Max Rent`,
      displayLabel: 'Max Rent',
      refLabelMeasure: `${p} Max Ref Label`,
      diffMeasure: `${p} Max Diff`,
      accentColor: cfg.color,
      valueFontSize: 19
    }),

    // Row 3 (y=222..638, h=416): Selected Location Profile (TOP-LEFT!) + Interactive Deneb Histogram (CENTER) + Azure Map (RIGHT)
    makeAttributesMatrix({
      x: 32,
      y: 222,
      w: 368,
      h: 416
    }),
    makeDenebHistogramVisual({
      x: 416,
      y: 222,
      w: 720,
      h: 416,
      binTable: cfg.binTable,
      prefix: p,
      barColorHex: cfg.color,
      yAxisTitle: `${cfg.shortBadge} Count`,
      title: `${cfg.displayName} - Rent Distribution (Freedman-Diaconis)`,
      altText: `Interactive Deneb Vega Freedman-Diaconis histogram for ${cfg.displayName} with dynamic bin intervals, hover tooltips, and right-click drillthrough`
    }),
    makeConditionalAzureMap({
      x: 1152,
      y: 222,
      w: 736,
      h: 416,
      title: 'Spatial Rent Deviation Map - Peers vs. Selected Location',
      mapTable: cfg.mapTable,
      latMeasure: cfg.latMeasure,
      lonMeasure: cfg.lonMeasure,
      sizeMeasure: cfg.sizeMeasure,
      diffMeasure: `${p} Diff vs Benchmark`,
      altText: `Conditionally formatted cross-filtering Azure Map showing peers cheaper (red) or pricier (green) than selected location (orange)`
    }),

    // Row 4 (y=652..1048, h=396): Unified Cross-Filtering Scatter Chart (LEFT) + Peer Comparison Ranking Table (RIGHT)
    makeSingleCrossFilterScatter({
      x: 32,
      y: 652,
      w: 920,
      h: 396,
      title: 'Monthly Rent vs. Total Area (m²) - Peers & Selected Site',
      mapTable: cfg.mapTable,
      xMeasure: `${p} Scatter X Area`,
      yMeasure: `${p} Scatter Y Rent`,
      diffMeasure: `${p} Diff vs Benchmark`,
      maxXMeasure: `${p} Scatter Max X`,
      maxYMeasure: `${p} Scatter Max Y`,
      altText: `Unified cross-filtering scatter chart comparing selected site (orange) against peers (green/red) with ratio line`
    }),
    makeTable({
      x: 968,
      y: 652,
      w: 920,
      h: 396,
      title: p === 'Similar Stores' ? 'Peer Comparison Ranking (Sorted by Similarity Rank)' : 'Peer Comparison Ranking (Sorted by Distance)',
      altText: `Conditionally formatted table ranking peers by ${cfg.extraLabel} with diverging Var % data bars; responds to left-click on Deneb histogram bars`,
      headerBgHex: COLORS.frame,
      headerFgHex: '#FFFFFF',
      measureEqualsOneFilter: `${p} In Selected Hist Bin`,
      sortFields: [measRef(`${p} Ranking Order Value`), colRef(cfg.factTable, cfg.labelCol)],
      projections: [
        colField(cfg.factTable, cfg.labelCol, 'Peer Location'),
        measField(`${p} Ranking Peer Rent`, '_Measures', 'Peer Rent'),
        measField(`${p} Ranking Diff`, '_Measures', 'Diff vs Site'),
        measField(`${p} Ranking Var Pct`, '_Measures', 'Var %'),
        measField(`${p} Ranking Order Value`, '_Measures', cfg.extraLabel)
      ],
      extraValuesObjects: [
        makeFillRuleEntry(measRef(`${p} Ranking Peer Rent`), `_Measures.${p} Ranking Peer Rent`, cfg.gradMax),
        makeVarianceFontEntry(`${p} Ranking Diff`, `_Measures.${p} Ranking Diff`),
        makeVarianceFontEntry(`${p} Ranking Diff`, `_Measures.${p} Ranking Var Pct`)
      ],
      dataBarsMap: {
        [`_Measures.${p} Ranking Var Pct`]: {
          positiveColor: '#BBF7D0',
          negativeColor: '#FECACA',
          axisColor: '#94A3B8'
        }
      }
    })
  ];

  page2Views[keys.benchKey] = hideVisuals(visuals);
}

// ============================================================================
// PAGES 7-10: 4 Full-Width Detail Table Pages (PageNavigation + Native Histogram Bin Drillthrough!)
// ============================================================================
const detailConfigs = [
  {
    pageId: PAGE_IDS.tableOpen,
    factTable: 'FactOpenStores',
    binTable: 'DimOpenHistBin',
    displayName: 'Detail Table - Open Stores',
    shortBadge: 'Open Stores',
    title: 'Open Stores - Row-Level Lease & 6M Actual Rent Directory',
    prefix: 'Open Stores',
    filterBtnMeasure: 'Open Table Filters Button Label',
    color: COLORS.open,
    fgColor: COLORS.openFg,
    gradMax: COLORS.openGradMax,
    slicers: [
      { entity: 'DimBuffer', column: 'BufferMeters', label: 'Radius Buffer (m)', mode: 'Between', syncGroup: 'Sync_Buffer' },
      { entity: 'DimStoreAge', column: 'StoreAgeMonths', label: 'Store Age (Months)', mode: 'Between', syncGroup: 'Sync_StoreAge' },
      { entity: 'DimSalesArea', column: 'SalesAreaSqm', label: 'Sales Area (m²)', mode: 'Between', syncGroup: 'Sync_SalesArea' },
      { entity: 'FactOpenStores', column: 'ContractRentPerSqm', label: 'Contract Rent / m²', mode: 'Between', syncGroup: 'Sync_OpenRentSqm' },
      { entity: 'FactOpenStores', column: 'City', label: 'Store City', syncGroup: 'Sync_OpenCity' },
      { entity: 'DimLocationType', column: 'LocationType', label: 'Location Type', syncGroup: 'Sync_LocType' },
      { entity: 'DimPremisesType', column: 'PremisesType', label: 'Premises Type', syncGroup: 'Sync_PremType' },
      { entity: 'DimLocationFunction', column: 'Description', label: 'Urban Zone', syncGroup: 'Sync_Zone' },
      { entity: 'DimRentSource', column: 'RentSource', label: 'Operating Store Rent Source (Open & Similar Stores)', syncGroup: 'Sync_RentSource', buttonSlicer: true }
    ],
    columns: [
      colField('FactOpenStores', 'PeerStoreCode', 'Store'),
      colField('FactOpenStores', 'City', 'City'),
      colField('FactOpenStores', 'StreetAddress', 'Address'),
      colField('FactOpenStores', 'DistanceMeters', 'Dist (m)'),
      colField('FactOpenStores', 'LocationType', 'Location Type'),
      colField('DimLocationFunction', 'Description', 'Zone'),
      colField('FactOpenStores', 'ContractRentPerSqm', 'Rent / m²'),
      colField('FactOpenStores', 'ContractRentTotal', 'Total Rent'),
      measField('Open Stores Diff vs Benchmark', '_Measures', 'Diff vs Site'),
      measField('Open Stores Variance Pct', '_Measures', 'Var %'),
      measField('Open Stores L6M Rent per Sqm', '_Measures', '6M / m²'),
      measField('Open Stores L6M Avg Rent', '_Measures', '6M Total'),
      colField('FactOpenStores', 'StoreAgeMonths', 'Age (m)'),
      colField('FactOpenStores', 'TotalAreaSqm', 'Area (m²)')
    ],
    cfEntries: [
      makeFillRuleEntry(aggRef('FactOpenStores', 'ContractRentPerSqm', 1), 'FactOpenStores.ContractRentPerSqm', COLORS.openGradMax),
      makeFillRuleEntry(aggRef('FactOpenStores', 'ContractRentTotal', 1), 'FactOpenStores.ContractRentTotal', COLORS.openGradMax),
      makeFillRuleEntry(aggRef('FactOpenStores', 'TotalAreaSqm', 1), 'FactOpenStores.TotalAreaSqm', COLORS.openGradMax),
      makeVarianceFontEntry('Open Stores Diff vs Benchmark', '_Measures.Open Stores Diff vs Benchmark'),
      makeVarianceFontEntry('Open Stores Diff vs Benchmark', '_Measures.Open Stores Variance Pct')
    ]
  },
  {
    pageId: PAGE_IDS.tableSimilar,
    factTable: 'FactSimilarStores',
    binTable: 'DimSimilarHistBin',
    displayName: 'Detail Table - Similar Stores',
    shortBadge: 'Similar Stores',
    title: 'Similar Stores - Row-Level Lookalike Ranking & Rent Directory',
    prefix: 'Similar Stores',
    filterBtnMeasure: 'Similar Table Filters Button Label',
    color: COLORS.similar,
    fgColor: COLORS.similarFg,
    gradMax: COLORS.similarGradMax,
    slicers: [
      { entity: 'DimSimilarityBand', column: 'SimilarityBand', label: 'Similarity Band', syncGroup: 'Sync_SimBand' },
      { entity: 'DimRegion', column: 'Voivodeship', label: 'Voivodeship', syncGroup: 'Sync_PeerRegion' },
      { entity: 'FactSimilarStores', column: 'City', label: 'Peer City', syncGroup: 'Sync_SimCity' },
      { entity: 'DimStoreAge', column: 'StoreAgeMonths', label: 'Store Age (Months)', mode: 'Between', syncGroup: 'Sync_StoreAge' },
      { entity: 'DimSalesArea', column: 'SalesAreaSqm', label: 'Sales Area (m²)', mode: 'Between', syncGroup: 'Sync_SalesArea' },
      { entity: 'FactSimilarStores', column: 'ContractRentPerSqm', label: 'Contract Rent / m²', mode: 'Between', syncGroup: 'Sync_SimRentSqm' },
      { entity: 'DimLocationType', column: 'LocationType', label: 'Location Type', syncGroup: 'Sync_LocType' },
      { entity: 'DimPremisesType', column: 'PremisesType', label: 'Premises Type', syncGroup: 'Sync_PremType' },
      { entity: 'DimRentSource', column: 'RentSource', label: 'Operating Store Rent Source (Open & Similar Stores)', syncGroup: 'Sync_RentSource', buttonSlicer: true }
    ],
    columns: [
      colField('FactSimilarStores', 'SimilarStoreCode', 'Store'),
      colField('FactSimilarStores', 'SimilarityRank', 'Rank'),
      colField('FactSimilarStores', 'SimilarityIndex', 'Sim Index'),
      colField('FactSimilarStores', 'City', 'City'),
      colField('DimRegion', 'Voivodeship', 'Voivodeship'),
      colField('FactSimilarStores', 'LocationType', 'Location Type'),
      colField('FactSimilarStores', 'ContractRentPerSqm', 'Rent / m²'),
      colField('FactSimilarStores', 'ContractRentTotal', 'Total Rent'),
      measField('Similar Stores Diff vs Benchmark', '_Measures', 'Diff vs Site'),
      measField('Similar Stores Variance Pct', '_Measures', 'Var %'),
      measField('Similar Stores L6M Rent per Sqm', '_Measures', '6M / m²'),
      measField('Similar Stores L6M Avg Rent', '_Measures', '6M Total'),
      colField('FactSimilarStores', 'TotalAreaSqm', 'Area (m²)')
    ],
    cfEntries: [
      makeFillRuleEntry(aggRef('FactSimilarStores', 'ContractRentPerSqm', 1), 'FactSimilarStores.ContractRentPerSqm', COLORS.similarGradMax),
      makeFillRuleEntry(aggRef('FactSimilarStores', 'ContractRentTotal', 1), 'FactSimilarStores.ContractRentTotal', COLORS.similarGradMax),
      makeFillRuleEntry(aggRef('FactSimilarStores', 'TotalAreaSqm', 1), 'FactSimilarStores.TotalAreaSqm', COLORS.similarGradMax),
      makeVarianceFontEntry('Similar Stores Diff vs Benchmark', '_Measures.Similar Stores Diff vs Benchmark'),
      makeVarianceFontEntry('Similar Stores Diff vs Benchmark', '_Measures.Similar Stores Variance Pct')
    ]
  },
  {
    pageId: PAGE_IDS.tableListings,
    factTable: 'FactMarketListings',
    binTable: 'DimListingsHistBin',
    displayName: 'Detail Table - Market Listings',
    shortBadge: 'Listings',
    title: 'Market Listings - Row-Level Commercial Real Estate Offers',
    prefix: 'Listings',
    filterBtnMeasure: 'Listings Table Filters Button Label',
    color: COLORS.listings,
    fgColor: COLORS.listingsFg,
    gradMax: COLORS.listingsGradMax,
    slicers: [
      { entity: 'DimBuffer', column: 'BufferMeters', label: 'Radius Buffer (m)', mode: 'Between', syncGroup: 'Sync_Buffer' },
      { entity: 'FactMarketListings', column: 'TotalAreaSqm', label: 'Listing Area (m²)', mode: 'Between', syncGroup: 'Sync_ListingArea' },
      { entity: 'FactMarketListings', column: 'AskingRentPerSqm', label: 'Asking Rent / m²', mode: 'Between', syncGroup: 'Sync_ListingRentSqm' },
      { entity: 'FactMarketListings', column: 'AskingRentTotal', label: 'Asking Total Rent', mode: 'Between', syncGroup: 'Sync_ListingRentTot' },
      { entity: 'FactMarketListings', column: 'City', label: 'Listing City', syncGroup: 'Sync_ListingCity' },
      { entity: 'FactMarketListings', column: 'ListingID', label: 'Listing ID', syncGroup: 'Sync_ListingID' }
    ],
    columns: [
      colField('FactMarketListings', 'ListingID', 'Listing ID'),
      colField('FactMarketListings', 'City', 'City'),
      colField('FactMarketListings', 'DistanceMeters', 'Dist (m)'),
      colField('FactMarketListings', 'TotalAreaSqm', 'Area (m²)'),
      colField('FactMarketListings', 'AskingRentPerSqm', 'Asking / m²'),
      colField('FactMarketListings', 'AskingRentTotal', 'Asking Total'),
      measField('Listings Selected Rent', '_Measures', 'Active Rent'),
      measField('Listings Diff vs Benchmark', '_Measures', 'Diff vs Site'),
      measField('Listings Variance Pct', '_Measures', 'Var %')
    ],
    cfEntries: [
      makeFillRuleEntry(aggRef('FactMarketListings', 'AskingRentPerSqm', 1), 'FactMarketListings.AskingRentPerSqm', COLORS.listingsGradMax),
      makeFillRuleEntry(aggRef('FactMarketListings', 'AskingRentTotal', 1), 'FactMarketListings.AskingRentTotal', COLORS.listingsGradMax),
      makeFillRuleEntry(aggRef('FactMarketListings', 'TotalAreaSqm', 1), 'FactMarketListings.TotalAreaSqm', COLORS.listingsGradMax),
      makeVarianceFontEntry('Listings Diff vs Benchmark', '_Measures.Listings Diff vs Benchmark'),
      makeVarianceFontEntry('Listings Diff vs Benchmark', '_Measures.Listings Variance Pct')
    ]
  },
  {
    pageId: PAGE_IDS.tableProjects,
    factTable: 'FactApprovedProjects',
    binTable: 'DimProjectsHistBin',
    displayName: 'Detail Table - Approved Projects',
    shortBadge: 'Projects',
    title: 'Approved Projects - Row-Level Expansion Pipeline Directory',
    prefix: 'Projects',
    filterBtnMeasure: 'Projects Table Filters Button Label',
    color: COLORS.projects,
    fgColor: COLORS.projectsFg,
    gradMax: COLORS.projectsGradMax,
    slicers: [
      { entity: 'DimBuffer', column: 'BufferMeters', label: 'Radius Buffer (m)', mode: 'Between', syncGroup: 'Sync_Buffer' },
      { entity: 'DimSalesArea', column: 'SalesAreaSqm', label: 'Sales Area (m²)', mode: 'Between', syncGroup: 'Sync_SalesArea' },
      { entity: 'FactApprovedProjects', column: 'TotalAreaSqm', label: 'Project Area (m²)', mode: 'Between', syncGroup: 'Sync_ProjArea' },
      { entity: 'FactApprovedProjects', column: 'ContractRentPerSqm', label: 'Contract Rent / m²', mode: 'Between', syncGroup: 'Sync_ProjRentSqm' },
      { entity: 'FactApprovedProjects', column: 'City', label: 'Project City', syncGroup: 'Sync_ProjCity' },
      { entity: 'FactApprovedProjects', column: 'ProjectStatus', label: 'Project Status', syncGroup: 'Sync_ProjStatus' },
      { entity: 'DimLocationType', column: 'LocationType', label: 'Location Type', syncGroup: 'Sync_LocType' },
      { entity: 'DimPremisesType', column: 'PremisesType', label: 'Premises Type', syncGroup: 'Sync_PremType' }
    ],
    columns: [
      colField('FactApprovedProjects', 'ProjectCode', 'Project'),
      colField('FactApprovedProjects', 'City', 'City'),
      colField('FactApprovedProjects', 'StreetAddress', 'Address'),
      colField('FactApprovedProjects', 'DistanceMeters', 'Dist (m)'),
      colField('FactApprovedProjects', 'ProjectStatus', 'Status'),
      colField('FactApprovedProjects', 'RentBasis', 'Rent Basis'),
      colField('FactApprovedProjects', 'ApprovalDate', 'IC Date'),
      colField('FactApprovedProjects', 'LocationType', 'Location Type'),
      colField('FactApprovedProjects', 'ContractRentPerSqm', 'Rent / m²'),
      colField('FactApprovedProjects', 'ContractRentTotal', 'Total Rent'),
      measField('Projects Selected Rent', '_Measures', 'Active Rent'),
      measField('Projects Diff vs Benchmark', '_Measures', 'Diff vs Site'),
      measField('Projects Variance Pct', '_Measures', 'Var %'),
      colField('FactApprovedProjects', 'TotalAreaSqm', 'Area (m²)')
    ],
    cfEntries: [
      makeFillRuleEntry(aggRef('FactApprovedProjects', 'ContractRentPerSqm', 1), 'FactApprovedProjects.ContractRentPerSqm', COLORS.projectsGradMax),
      makeFillRuleEntry(aggRef('FactApprovedProjects', 'ContractRentTotal', 1), 'FactApprovedProjects.ContractRentTotal', COLORS.projectsGradMax),
      makeFillRuleEntry(aggRef('FactApprovedProjects', 'TotalAreaSqm', 1), 'FactApprovedProjects.TotalAreaSqm', COLORS.projectsGradMax),
      makeVarianceFontEntry('Projects Diff vs Benchmark', '_Measures.Projects Diff vs Benchmark'),
      makeVarianceFontEntry('Projects Diff vs Benchmark', '_Measures.Projects Variance Pct')
    ]
  }
];

const DETAIL_VIEW_KEYS = {
  [PAGE_IDS.tableOpen]: { benchKey: 'benchOpen', tableKey: 'tableOpen' },
  [PAGE_IDS.tableSimilar]: { benchKey: 'benchSimilar', tableKey: 'tableSimilar' },
  [PAGE_IDS.tableListings]: { benchKey: 'benchListings', tableKey: 'tableListings' },
  [PAGE_IDS.tableProjects]: { benchKey: 'benchProjects', tableKey: 'tableProjects' }
};

function buildDetailBodyVisuals(d, p, openBtn = null) {
  return [
    makeTextbox({
      x: 152,
      y: 22,
      w: 134,
      h: 38,
      title: d.shortBadge,
      subtitle: openBtn ? 'Detail Table' : 'Histogram Bin',
      titleSize: '13px',
      subtitleSize: '9.5px',
      titleColor: '#FFFFFF',
      subtitleColor: '#D7DEDC'
    }),
    makeTextbox({
      x: 324,
      y: 14,
      w: 730,
      h: 30,
      title: d.title,
      titleSize: '17px'
    }),
    makeSimpleCard({
      x: 324,
      y: 44,
      w: 730,
      h: 24,
      z: 1600,
      measureName: `${p} Detail Status Subtitle`,
      fontSize: 9.5,
      bold: false,
      fontColor: COLORS.frame,
      align: 'left',
      frameless: true
    }),
    ...(openBtn ? [openBtn] : []),

    // Full-Width Zero-Clipping KPI Strip (x=32..1888, y=90..208, h=118! 100% bin-aware on histogram drillthrough!)
    makeSimpleCard({ x: 32, y: 90, w: 420, h: 118, measureName: 'Benchmark Location Rent', displayLabel: 'Selected Site Rent', showLabel: true, accentColor: COLORS.benchmark, fontSize: 22 }),
    makeSimpleCard({ x: 468, y: 90, w: 360, h: 118, measureName: `${p} Detail Count`, displayLabel: 'Peers in Selection', showLabel: true, accentColor: d.color, fontSize: 22 }),
    makeVarianceKpiCard({ x: 844, y: 90, w: 514, h: 118, measureName: `${p} Detail Avg Rent`, displayLabel: 'Mean Rent', refLabelMeasure: `${p} Detail Avg Ref Label`, diffMeasure: `${p} Detail Avg Diff`, accentColor: d.color, valueFontSize: 19, reportTooltipPageId: PAGE_IDS.tooltipInfo }),
    makeVarianceKpiCard({ x: 1374, y: 90, w: 514, h: 118, measureName: `${p} Detail Median Rent`, displayLabel: 'Median Rent', refLabelMeasure: `${p} Detail Median Ref Label`, diffMeasure: `${p} Detail Median Diff`, accentColor: d.color, valueFontSize: 19, reportTooltipPageId: PAGE_IDS.tooltipInfo }),

    // Full-Width Conditionally Formatted Table (1856px wide, sorted ascending by distance / similarity rank!)
    makeTable({
      x: 32,
      y: 222,
      w: 1856,
      h: 826,
      title: openBtn ? `${d.displayName} (Full Peer Records)` : `${d.displayName} (Source Histogram Bin Records)`,
      altText: `Conditionally formatted row-level peer directory for ${d.displayName}`,
      showTotals: false,
      sortFields: [colRef(d.factTable, p === 'Similar Stores' ? 'SimilarityRank' : 'DistanceMeters'), d.columns[0].field],
      headerBgHex: COLORS.frame,
      headerFgHex: '#FFFFFF',
      projections: d.columns,
      extraValuesObjects: d.cfEntries,
      measureEqualsOneFilter: `${p} In Selected Hist Bin`
    })
  ];
}

for (const d of detailConfigs) {
  const p = d.prefix;
  const keys = DETAIL_VIEW_KEYS[d.pageId];

  // A) Page 2 Full Data Table Bookmark View (1-click from Benchmark -> Full Data Table, preserves exact LOC-xxxxx!)
  const page2TblDrawer = buildFilterDrawer({
    pageId: PAGE_IDS.onePager,
    labelMeasure: d.filterBtnMeasure,
    drawerTitle: `${d.displayName} Filters`,
    drawerSubtitle: 'Refine row-level peer table records',
    accentHex: COLORS.frame,
    buttonPos: { x: 1684, y: 18, w: 204, h: 42 },
    buttonBgHex: COLORS.frameDark,
    buttonHoverHex: COLORS.frameHover,
    buttonFgHex: '#FFFFFF',
    buttonOutlineHex: COLORS.borderStrong,
    funnelColor: 'white',
    zBase: 20000,
    slicerSpecs: d.slicers
  });
  page2Drawers.push(page2TblDrawer);

  const page2TblVisuals = [
    makeActionButton({
      x: 28,
      y: 18,
      w: 112,
      h: 42,
      label: '← Benchmark',
      actionType: 'Bookmark',
      bookmarkId: VIEW_BMS[keys.benchKey],
      bgHex: COLORS.frameDark,
      hoverBgHex: COLORS.frameHover,
      outlineHex: COLORS.borderStrong,
      roundEdge: 5,
      fontSize: 9.5,
      tooltip: `Return to ${d.shortBadge} Benchmark deep-dive`
    }),
    ...buildDetailBodyVisuals(d, p, page2TblDrawer.openBtn)
  ];
  page2Views[keys.tableKey] = hideVisuals(page2TblVisuals);

  // B) Dedicated Hidden Histogram-Bin PPM Drillthrough Page (carries LOC-xxxxx + clicked BinIndex from any Deneb bar!)
  // Local cohort slicers are intentionally omitted here so the drilled-through source bin boundaries never shift.
  const dtVisuals = [
    makeActionButton({
      x: 28,
      y: 18,
      w: 112,
      h: 42,
      label: '← Back',
      actionType: 'Back',
      bgHex: COLORS.frameDark,
      hoverBgHex: COLORS.frameHover,
      outlineHex: COLORS.borderStrong,
      roundEdge: 5,
      fontSize: 10,
      tooltip: 'Return to source chart to adjust cohort filters or pick another bin'
    }),
    makeButtonSlicer({
      x: 1068,
      y: 22,
      w: 368,
      h: 44,
      z: 2500,
      entity: 'DimRentVariantDetail',
      column: 'RentVariant',
      syncGroup: 'Sync_RentVariantDetail',
      strictSingleSelect: false
    }),
    makeTextbox({
      x: 1490,
      y: 17,
      w: 398,
      h: 46,
      title: 'Display Unit Switch Only',
      subtitle: 'Use ← Back to modify cohort filters or pick another bin',
      titleSize: '11.5px',
      subtitleSize: '9.5px',
      titleColor: '#FFFFFF',
      subtitleColor: '#D7DEDC',
      align: 'right'
    }),
    ...buildDetailBodyVisuals(d, p, null)
  ];

  const dtTableName = dtVisuals.find((v) => v.visual.visualType === 'tableEx').name;
  writePage({
    id: d.pageId,
    displayName: d.displayName,
    bgImageFile: ICON_FILES.bgNotchedStandard,
    visibility: 'HiddenInViewMode',
    drillthroughFields: [colRef(d.binTable, 'BinIndex')],
    acceptsFilterContext: 'Default',
    visualInteractions: dtVisuals
      .filter((v) => ['cardVisual', 'advancedSlicerVisual'].includes(v.visual.visualType))
      .map((v) => ({ source: dtTableName, target: v.name, type: 'NoFilter' })),
    visuals: dtVisuals
  });
}

// Register all 9 Page 2 filter drawers + all 9 Page 2 view-switching bookmarks, then write Page 2!
registerFilterDrawers('Executive One-Pager', page2Drawers);

const allPage2DrawerPanelIds = page2Drawers.flatMap((dr) => dr.panelVisualIds);
const page2ViewMeta = [
  { key: 'onePager', label: 'View: Executive One-Pager' },
  { key: 'benchOpen', label: 'View: Benchmark - Open Stores' },
  { key: 'benchSimilar', label: 'View: Benchmark - Similar Stores' },
  { key: 'benchListings', label: 'View: Benchmark - Market Listings' },
  { key: 'benchProjects', label: 'View: Benchmark - Approved Projects' },
  { key: 'tableOpen', label: 'View: Detail Table - Open Stores' },
  { key: 'tableSimilar', label: 'View: Detail Table - Similar Stores' },
  { key: 'tableListings', label: 'View: Detail Table - Market Listings' },
  { key: 'tableProjects', label: 'View: Detail Table - Approved Projects' }
];
for (const vm of page2ViewMeta) {
  const showIds = page2Views[vm.key].map((v) => v.name);
  const otherViewIds = page2ViewMeta
    .filter((other) => other.key !== vm.key)
    .flatMap((other) => page2Views[other.key].map((v) => v.name));
  allBookmarks.push({
    id: VIEW_BMS[vm.key],
    displayName: vm.label,
    groupName: 'Workspace Views',
    pageId: PAGE_IDS.onePager,
    showIds,
    hideIds: [...otherViewIds, ...allPage2DrawerPanelIds]
  });
}

const allPage2Visuals = [
  page2RentToggle,
  ...page2ViewMeta.flatMap((vm) => page2Views[vm.key]),
  ...page2Drawers.flatMap((dr) => dr.panelVisuals)
];

// Shield Page 2 filter-count buttons & summaries from record-table and ranking-table row selections
const workspaceSlicerStatusIds = page2Drawers.flatMap((dr) => dr.slicerStatusIds);
const workspaceRecordTableIds = [
  ...Object.values(DETAIL_VIEW_KEYS).map(({ tableKey }) =>
    page2Views[tableKey].find((v) => v.visual.visualType === 'tableEx').name
  ),
  ...Object.values(BENCH_VIEW_KEYS).map(({ benchKey }) =>
    page2Views[benchKey].find((v) => v.visual.visualType === 'tableEx').name
  )
];

writePage({
  id: PAGE_IDS.onePager,
  displayName: 'Executive One-Pager',
  bgImageFile: ICON_FILES.bgNotchedOnePager,
  visibility: 'HiddenInViewMode',
  drillthroughFields: [colRef('DimLocation', 'LocationIDText')],
  defaultDrillthroughValue: 'LOC-10001',
  acceptsFilterContext: 'None',
  visualInteractions: workspaceRecordTableIds.flatMap((source) =>
    workspaceSlicerStatusIds.map((target) => ({ source, target, type: 'NoFilter' }))
  ),
  visuals: allPage2Visuals
});

// ============================================================================
// PAGE 11: Tooltip - Rent Metrics Info (HiddenInViewMode, 420 x 270)
// ============================================================================
writePage({
  id: PAGE_IDS.tooltipInfo,
  displayName: 'Tooltip - Rent Metrics Info',
  width: 420,
  height: 270,
  bgColor: COLORS.surface,
  visibility: 'HiddenInViewMode',
  pageType: 'Tooltip',
  visuals: [
    makeShape({ x: 0, y: 0, w: 420, h: 42, z: 400, fillHex: COLORS.frame, showBorder: false, radiusPx: 0 }),
    makeTextbox({
      x: 14,
      y: 10,
      w: 392,
      h: 24,
      z: 600,
      title: 'Rent Benchmark Guide & Methodology',
      titleSize: '13px',
      titleColor: '#FFFFFF'
    }),
    makeTextbox({
      x: 14,
      y: 50,
      w: 392,
      h: 64,
      z: 600,
      title: '1. Variance Sign Convention (Peer - Candidate Site)',
      subtitle: 'Diff = Peer minus Candidate (% uses Candidate as denominator). Green ▲ = peer pricier (candidate favorable). Red ▼ = peer cheaper.',
      titleSize: '10.5px',
      subtitleSize: '9.5px'
    }),
    makeTextbox({
      x: 14,
      y: 120,
      w: 392,
      h: 72,
      z: 600,
      title: '2. Stage-Based Rent Basis & Operating Store Source',
      subtitle: 'Candidate uses Offer (Under Evaluation), IC Application, or Signed Contract. Open & Similar toggle Indexed Contract vs. L6M Actual; Projects & Listings use IC/Contract & Asking rent.',
      titleSize: '10.5px',
      subtitleSize: '9.5px'
    }),
    makeTextbox({
      x: 14,
      y: 198,
      w: 392,
      h: 60,
      z: 600,
      title: '3. Full-Range Distributions & Interactive Drillthrough',
      subtitle: 'Range plots adapt to each cohort scale. Equal-width Freedman-Diaconis bins span full [Min, Max]; left-click filters Benchmark ranking, right-click drills to records.',
      titleSize: '10.5px',
      subtitleSize: '9.5px'
    })
  ]
});

// ============================================================================
// 3. WRITE BOOKMARKS (Show/Hide Collapsible Filter Drawers)
// ============================================================================
const groupMap = new Map();
for (const bm of allBookmarks) {
  const visualContainers = {};
  for (const vid of bm.showIds) {
    visualContainers[vid] = { singleVisual: {} };
  }
  for (const vid of bm.hideIds) {
    visualContainers[vid] = { singleVisual: { display: { mode: 'hidden' } } };
  }
  const targetVisualNames = [...bm.showIds, ...bm.hideIds];
  writeJson(path.join(bookmarksDir, `${bm.id}.bookmark.json`), {
    $schema: SCHEMAS.bookmark,
    displayName: bm.displayName,
    name: bm.id,
    options: {
      targetVisualNames,
      suppressData: true,
      suppressDisplay: false,
      suppressActiveSection: true,
      applyOnlyToTargetVisuals: true
    },
    explorationState: {
      version: '1.3',
      activeSection: bm.pageId,
      sections: {
        [bm.pageId]: {
          visualContainers
        }
      }
    }
  });
  if (!groupMap.has(bm.groupName)) groupMap.set(bm.groupName, []);
  groupMap.get(bm.groupName).push(bm.id);
}

const bookmarkIndexItems = [];
for (const [groupDisplayName, childIds] of groupMap.entries()) {
  bookmarkIndexItems.push({
    displayName: groupDisplayName === 'Workspace Views' ? groupDisplayName : `${groupDisplayName} - Filters`,
    name: bId(),
    children: childIds
  });
}
writeJson(path.join(bookmarksDir, 'bookmarks.json'), {
  $schema: SCHEMAS.bookmarksMeta,
  items: bookmarkIndexItems
});

// 4. pages.json (Location Selector is the single visible entry point!)
const pageOrder = [
  PAGE_IDS.selector,
  PAGE_IDS.onePager,
  PAGE_IDS.tableOpen,
  PAGE_IDS.tableSimilar,
  PAGE_IDS.tableListings,
  PAGE_IDS.tableProjects,
  PAGE_IDS.tooltipInfo
];

writeJson(path.join(pagesDir, 'pages.json'), {
  $schema: SCHEMAS.pages,
  pageOrder,
  activePageName: PAGE_IDS.selector
});

console.log(`Generated 1:1 UX + Collapsible Filter Drawers PBIR (${pageOrder.length} pages, ${allBookmarks.length} bookmarks, ${registeredIconFiles.length} icons, theme ${THEME_FILE}).`);
