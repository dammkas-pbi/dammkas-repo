// Generates BackplateTheme-harmonized vector SVG icons, Dumbbell legends, anti-aliased funnel PNGs,
// and FYNSEC-inspired inverted-notch 1920x1080 architectural PNG backplates for RegisteredResources
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

export const ICON_FILES = {
  openStores: 'icon_open_stores_1712000011.svg',
  similarStores: 'icon_similar_stores_1712000012.svg',
  marketListings: 'icon_market_listings_1712000013.svg',
  approvedProjects: 'icon_approved_projects_1712000014.svg',
  cursorClick: 'icon_cursor_click_1712000005.svg',
  funnelWhite: 'icon_funnel_white_1712000006.png',
  funnelSage: 'icon_funnel_sage_1712000007.png',
  legendOpen: 'legend_open_1712000025.svg',
  legendSimilar: 'legend_similar_1712000026.svg',
  legendListings: 'legend_listings_1712000027.svg',
  legendProjects: 'legend_projects_1712000028.svg',
  bgNotchedStandard: 'bg_notched_sage_1712000032.png',
  bgNotchedOnePager: 'bg_notched_onepager_1712000033.png'
};

// Pure-Node PNG encoder (CRC32 + zlib deflate)
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  crcTable[n] = c >>> 0;
}
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.concat([t, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(crcBuf), 0);
  return Buffer.concat([len, t, data, crc]);
}
function encodePng(width, height, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  const rowBytes = 1 + width * 4;
  const raw = Buffer.alloc(height * rowBytes);
  for (let y = 0; y < height; y++) {
    raw[y * rowBytes] = 0;
    rgba.copy(raw, y * rowBytes + 1, y * width * 4, (y + 1) * width * 4);
  }
  const compressed = zlib.deflateSync(raw, { level: 6 });
  return Buffer.concat([sig, pngChunk('IHDR', ihdr), pngChunk('IDAT', compressed), pngChunk('IEND', Buffer.alloc(0))]);
}

// 4x4 supersampled anti-aliased funnel icon (96x96)
function buildFunnelPng(r, g, b) {
  const W = 96;
  const H = 96;
  const rgba = Buffer.alloc(W * H * 4);
  const poly = [
    [0.10, 0.16],
    [0.90, 0.16],
    [0.90, 0.23],
    [0.58, 0.56],
    [0.58, 0.87],
    [0.42, 0.78],
    [0.42, 0.56],
    [0.10, 0.23]
  ];
  function insidePoly(px, py) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0], yi = poly[i][1];
      const xj = poly[j][0], yj = poly[j][1];
      const intersect = ((yi > py) !== (yj > py)) && (px < ((xj - xi) * (py - yi)) / (yj - yi) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let hits = 0;
      for (let sy = 0; sy < 4; sy++) {
        for (let sx = 0; sx < 4; sx++) {
          if (insidePoly((x + (sx + 0.5) / 4) / W, (y + (sy + 0.5) / 4) / H)) hits++;
        }
      }
      const idx = (y * W + x) * 4;
      rgba[idx] = r;
      rgba[idx + 1] = g;
      rgba[idx + 2] = b;
      rgba[idx + 3] = Math.round((hits / 16) * 255);
    }
  }
  return encodePng(W, H, rgba);
}

// Signed Distance Function (SDF) for rounded rectangle: < 0 inside, > 0 outside
function sdRoundedBox(px, py, cx, cy, hx, hy, r) {
  const qx = Math.abs(px - cx) - (hx - r);
  const qy = Math.abs(py - cy) - (hy - r);
  const mx = Math.max(qx, 0);
  const my = Math.max(qy, 0);
  return Math.hypot(mx, my) + Math.min(Math.max(qx, qy), 0) - r;
}

// Smooth union / smooth subtraction for true FYNSEC inverted fillet corners!
// Renders a 1920x1080 PNG with deep sage #485754 architectural frame and smooth-notched #F3F5F4 inner sheet!
function buildNotchedBackplatePng({ tabLeft, tabRight, bottomNotch = false }) {
  const W = 1920;
  const H = 1080;
  const rgba = Buffer.alloc(W * H * 4);

  // Exact BackplateTheme.json colors
  const frameR = 0x48, frameG = 0x57, frameB = 0x54; // #485754 Deep Editorial Sage
  const sheetR = 0xf3, sheetG = 0xf5, sheetB = 0xf4; // #F3F5F4 Soft Warm Sage-White

  // Geometry:
  // Main inner sheet: x in [16..1904], y in [78..1064], crisp corner radius R = 9
  // Rising top-center light tab: x in [tabLeft..tabRight], y in [14..110], crisp corner radius R = 9
  // Smooth subtle concave fillets at (tabLeft, 78) and (tabRight, 78) with fillet radius F = 9!
  const left = 16, right = 1904, topBody = 78, bottom = 1064, topTab = 14;
  const R = 9;
  const F = 9;

  // Optional bottom-right FYNSEC notch: x in [1616..1904], y in [1018..1064]
  const brNotchX = 1616;
  const brNotchY = 1022;

  function sheetSdf(x, y) {
    // 1. Main body rounded rect
    const dBody = sdRoundedBox(x, y, (left + right) / 2, (topBody + bottom) / 2, (right - left) / 2, (bottom - topBody) / 2, R);
    // 2. Top-center rising tab rounded rect (extends down into body to merge seamlessly)
    const dTab = sdRoundedBox(x, y, (tabLeft + tabRight) / 2, (topTab + topBody + 40) / 2, (tabRight - tabLeft) / 2, (topBody + 40 - topTab) / 2, R);
    let d = Math.min(dBody, dTab);

    // 3. Concave inverted fillet on LEFT step: box [tabLeft - F .. tabLeft, topBody - F .. topBody] minus circle at (tabLeft - F, topBody - F)
    if (x >= tabLeft - F && x <= tabLeft && y >= topBody - F && y <= topBody) {
      const dc = F - Math.hypot(x - (tabLeft - F), y - (topBody - F));
      d = Math.min(d, dc);
    }
    // 4. Concave inverted fillet on RIGHT step: box [tabRight .. tabRight + F, topBody - F .. topBody] minus circle at (tabRight + F, topBody - F)
    if (x >= tabRight && x <= tabRight + F && y >= topBody - F && y <= topBody) {
      const dc = F - Math.hypot(x - (tabRight + F), y - (topBody - F));
      d = Math.min(d, dc);
    }

    // 5. Optional FYNSEC bottom-right dark cutout notch
    if (bottomNotch) {
      const dCut = sdRoundedBox(x, y, (brNotchX + right + 40) / 2, (brNotchY + bottom + 40) / 2, (right + 40 - brNotchX) / 2, (bottom + 40 - brNotchY) / 2, R);
      d = Math.max(d, -dCut);
      // Smooth convex/concave transition fillets around bottom-right cutout
      if (x >= brNotchX - F && x <= brNotchX && y >= bottom - F && y <= bottom) {
        const dc = Math.hypot(x - (brNotchX - F), y - (bottom - F)) - F;
        d = Math.max(d, dc);
      }
      if (x >= right - F && x <= right && y >= brNotchY - F && y <= brNotchY) {
        const dc = Math.hypot(x - (right - F), y - (brNotchY - F)) - F;
        d = Math.max(d, dc);
      }
    }
    return d;
  }

  for (let y = 0; y < H; y++) {
    const rowOff = y * W * 4;
    // Fast path for middle interior rows (between topBody+R and brNotchY-F)
    if (y > topBody + R + 2 && y < (bottomNotch ? brNotchY - F - 2 : bottom - R - 2)) {
      for (let x = 0; x < W; x++) {
        const idx = rowOff + x * 4;
        if (x > left + 2 && x < right - 2) {
          rgba[idx] = sheetR; rgba[idx + 1] = sheetG; rgba[idx + 2] = sheetB; rgba[idx + 3] = 255;
        } else if (x < left - 2 || x > right + 2) {
          rgba[idx] = frameR; rgba[idx + 1] = frameG; rgba[idx + 2] = frameB; rgba[idx + 3] = 255;
        } else {
          const d = sheetSdf(x + 0.5, y + 0.5);
          const t = Math.max(0, Math.min(1, 0.5 - d));
          rgba[idx] = Math.round(frameR * (1 - t) + sheetR * t);
          rgba[idx + 1] = Math.round(frameG * (1 - t) + sheetG * t);
          rgba[idx + 2] = Math.round(frameB * (1 - t) + sheetB * t);
          rgba[idx + 3] = 255;
        }
      }
      continue;
    }

    for (let x = 0; x < W; x++) {
      const idx = rowOff + x * 4;
      const d = sheetSdf(x + 0.5, y + 0.5);
      // 1px analytical anti-aliasing from exact SDF!
      const t = Math.max(0, Math.min(1, 0.5 - d));
      rgba[idx] = Math.round(frameR * (1 - t) + sheetR * t);
      rgba[idx + 1] = Math.round(frameG * (1 - t) + sheetG * t);
      rgba[idx + 2] = Math.round(frameB * (1 - t) + sheetB * t);
      rgba[idx + 3] = 255;
    }
  }
  return encodePng(W, H, rgba);
}

// Crisp Dumbbell Legend SVG builder (replaces transparent native legend 1:1!)
function buildDumbbellLegendSvg(diamondHex) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 416 24" width="416" height="24" style="font-family:Segoe UI,Arial,sans-serif;">
  <circle cx="14" cy="12" r="5.5" fill="#D9822B" stroke="#262E2F" stroke-width="1.2"/>
  <text x="26" y="16" font-size="11.5" font-weight="600" fill="#485754">Selected location</text>
  <polygon points="154,5.5 160.5,12 154,18.5 147.5,12" fill="${diamondHex}" stroke="#262E2F" stroke-width="1.1"/>
  <text x="167" y="16" font-size="11.5" font-weight="600" fill="#485754">Median</text>
  <line x1="236" y1="12" x2="260" y2="12" stroke="#262E2F" stroke-width="2" stroke-dasharray="4,3"/>
  <text x="267" y="16" font-size="11.5" font-weight="600" fill="#485754">Mean</text>
  <line x1="322" y1="12" x2="344" y2="12" stroke="${diamondHex}" stroke-width="2.4"/>
  <line x1="322" y1="8" x2="322" y2="16" stroke="${diamondHex}" stroke-width="1.8"/>
  <line x1="344" y1="8" x2="344" y2="16" stroke="${diamondHex}" stroke-width="1.8"/>
  <text x="351" y="16" font-size="11.5" font-weight="600" fill="#485754">Min-Max</text>
</svg>`;
}

// 1:1 Clean Architectural Line Icons with user-specified 4 distinct cohort colors
const SVG_ICONS = {
  // Storefront with awning (Open Stores - #14245A Midnight Navy)
  [ICON_FILES.openStores]: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke="#14245A" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
  <path d="M10 26L14 14H50L54 26"/>
  <path d="M10 26C10 29.5 13 32 16.5 32C20 32 22.5 29.5 22.5 26C22.5 29.5 25.5 32 29 32C32.5 32 35 29.5 35 26C35 29.5 38 32 41.5 32C45 32 47.5 29.5 47.5 26C47.5 29.5 50.5 32 54 32"/>
  <path d="M14 31V52H50V31"/>
  <rect x="20" y="38" width="11" height="14" rx="1"/>
  <rect x="35" y="38" width="9" height="8" rx="1"/>
  <line x1="8" y1="52" x2="56" y2="52"/>
</svg>`,

  // Twin lookalike buildings (Similar Stores - #5CC09F Fresh Mint Emerald)
  [ICON_FILES.similarStores]: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke="#5CC09F" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
  <rect x="10" y="18" width="20" height="34" rx="2"/>
  <rect x="34" y="12" width="20" height="40" rx="2"/>
  <line x1="15" y1="25" x2="25" y2="25"/>
  <line x1="15" y1="32" x2="25" y2="32"/>
  <rect x="17" y="40" width="6" height="12"/>
  <line x1="39" y1="20" x2="49" y2="20"/>
  <line x1="39" y1="27" x2="49" y2="27"/>
  <line x1="39" y1="34" x2="49" y2="34"/>
  <rect x="41" y="40" width="6" height="12"/>
  <line x1="6" y1="52" x2="58" y2="52"/>
</svg>`,

  // Laptop with commercial listing card (Market Listings - #61C2D9 Sky Cyan)
  [ICON_FILES.marketListings]: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke="#61C2D9" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
  <rect x="12" y="14" width="40" height="28" rx="3"/>
  <path d="M6 46H58L54 50H10L6 46Z"/>
  <rect x="19" y="21" width="12" height="14" rx="1"/>
  <line x1="36" y1="24" x2="46" y2="24"/>
  <line x1="36" y1="30" x2="44" y2="30"/>
  <line x1="36" y1="35" x2="41" y2="35"/>
</svg>`,

  // Approved blueprint / deal checklist (Approved Projects - #B45309 Warm Amber-Bronze)
  [ICON_FILES.approvedProjects]: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke="#B45309" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
  <path d="M16 12H40L48 20V52H16V12Z"/>
  <path d="M40 12V20H48"/>
  <line x1="23" y1="27" x2="41" y2="27"/>
  <line x1="23" y1="34" x2="36" y2="34"/>
  <circle cx="42" cy="43" r="8" fill="#FFFFFF"/>
  <path d="M38.5 43L41 45.5L46 40.5"/>
</svg>`,

  // Click cursor with rays (mirrors 01b9019555efad6eb20f)
  [ICON_FILES.cursorClick]: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke="#485754" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">
  <line x1="24" y1="10" x2="24" y2="17"/>
  <line x1="12" y1="15" x2="17" y2="20"/>
  <line x1="36" y1="15" x2="31" y2="20"/>
  <line x1="10" y1="26" x2="16" y2="26"/>
  <path d="M24 24L49 34L38 38L34 49L24 24Z" fill="#485754"/>
  <line x1="38" y1="38" x2="48" y2="48"/>
</svg>`,

  // 4 Distinct Cohort Dumbbell Legends
  [ICON_FILES.legendOpen]: buildDumbbellLegendSvg('#14245A'),
  [ICON_FILES.legendSimilar]: buildDumbbellLegendSvg('#5CC09F'),
  [ICON_FILES.legendListings]: buildDumbbellLegendSvg('#61C2D9'),
  [ICON_FILES.legendProjects]: buildDumbbellLegendSvg('#B45309')
};

export function writeReportIcons(resDir) {
  fs.mkdirSync(resDir, { recursive: true });
  for (const f of fs.readdirSync(resDir)) {
    if ((f.startsWith('bg_notched_') && f.endsWith('.png')) || ((f.startsWith('icon_') || f.startsWith('legend_')) && f.endsWith('.svg'))) {
      fs.unlinkSync(path.join(resDir, f));
    }
  }
  for (const [fileName, svg] of Object.entries(SVG_ICONS)) {
    fs.writeFileSync(path.join(resDir, fileName), svg, 'utf8');
  }
  fs.writeFileSync(path.join(resDir, ICON_FILES.funnelWhite), buildFunnelPng(255, 255, 255));
  fs.writeFileSync(path.join(resDir, ICON_FILES.funnelSage), buildFunnelPng(0x48, 0x57, 0x54));
  fs.writeFileSync(path.join(resDir, ICON_FILES.bgNotchedStandard), buildNotchedBackplatePng({ tabLeft: 296, tabRight: 1456, bottomNotch: false }));
  fs.writeFileSync(path.join(resDir, ICON_FILES.bgNotchedOnePager), buildNotchedBackplatePng({ tabLeft: 296, tabRight: 1456, bottomNotch: false }));
  return Object.values(ICON_FILES);
}
