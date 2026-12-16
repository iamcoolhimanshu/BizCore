/**
 * Code 128B Barcode SVG Generator
 * Generates standards-compliant, physically scannable Code-128 barcodes.
 */

// Code 128 module patterns (widths of bars and spaces: 6 elements, total 11 modules each)
const PATTERNS = [
  "212222", "222122", "222221", "121223", "121322", "131222", "122213", "122312", "132212", "221213", // 0-9
  "221312", "231212", "112232", "122132", "122231", "113222", "123122", "123221", "223211", "221132", // 10-19
  "221231", "213212", "223112", "312131", "311222", "321122", "321221", "312212", "322112", "322211", // 20-29
  "212123", "212321", "232121", "111323", "131123", "131321", "112313", "132113", "132311", "211313", // 30-39
  "231113", "231311", "112133", "112331", "132131", "113123", "113321", "133121", "313121", "211331", // 40-49
  "231131", "213113", "213311", "213131", "311123", "311321", "331121", "312113", "312311", "332111", // 50-59
  "314111", "221411", "431111", "111224", "111422", "121124", "121421", "141122", "141221", "112214", // 60-69
  "112412", "122114", "122411", "142112", "142211", "241211", "221114", "413111", "241112", "134111", // 70-79
  "111242", "121142", "121241", "114212", "124112", "124211", "411212", "421112", "421211", "212141", // 80-89
  "214121", "412121", "111143", "111341", "131141", "114113", "114311", "411113", "411311", "113141", // 90-99
  "114131", "311141", "411131", "211412", "211214", "211232", "2331112" // 100-106 (106 is Stop with 13 modules)
];

const START_CODE_B = 104;
const STOP_CODE = 106;

/**
 * Encode string into Code-128B module sequence (array of 1s and 0s)
 */
export function encodeCode128B(text) {
  if (!text) text = "000000";
  const clean = String(text).slice(0, 48); // limit max length for thermal labels

  // Start with Start Code B
  const indices = [START_CODE_B];
  let checkSum = START_CODE_B;

  for (let i = 0; i < clean.length; i++) {
    const code = clean.charCodeAt(i);
    // Code 128B character set: ASCII 32 - 127
    const val = code >= 32 && code <= 127 ? code - 32 : 0;
    indices.push(val);
    checkSum += val * (i + 1);
  }

  // Check character
  const checkDigit = checkSum % 103;
  indices.push(checkDigit);
  indices.push(STOP_CODE);

  // Convert to binary modules (1 = bar, 0 = space)
  const modules = [];
  // Quiet zone: 10 modules
  for (let q = 0; q < 10; q++) modules.push(0);

  indices.forEach((idx) => {
    const pattern = PATTERNS[idx] || PATTERNS[0];
    let isBar = true;
    for (let c = 0; c < pattern.length; c++) {
      const width = parseInt(pattern[c], 10);
      for (let w = 0; w < width; w++) {
        modules.push(isBar ? 1 : 0);
      }
      isBar = !isBar;
    }
  });

  // End quiet zone: 10 modules
  for (let q = 0; q < 10; q++) modules.push(0);

  return modules;
}

/**
 * Render Barcode as SVG String or JSX
 */
export function generateBarcodeSvgString(text, height = 36, barColor = "#0F172A") {
  const modules = encodeCode128B(text);
  const totalWidth = modules.length;
  
  // Group adjacent 1s into bars for cleaner SVG
  const bars = [];
  let currentStart = null;

  modules.forEach((val, idx) => {
    if (val === 1 && currentStart === null) {
      currentStart = idx;
    } else if (val === 0 && currentStart !== null) {
      bars.push({ x: currentStart, w: idx - currentStart });
      currentStart = null;
    }
  });
  if (currentStart !== null) {
    bars.push({ x: currentStart, w: modules.length - currentStart });
  }

  const rects = bars.map(b => `<rect x="${b.x}" y="0" width="${b.w}" height="${height}" fill="${barColor}" />`).join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalWidth} ${height}" width="100%" height="${height}" preserveAspectRatio="none">${rects}</svg>`;
}

export default {
  encodeCode128B,
  generateBarcodeSvgString,
};
