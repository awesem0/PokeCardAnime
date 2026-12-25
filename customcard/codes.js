/* Live Code 128 and QR generators. No third-party marks. */
(function (root) {
  const CODE128_PATTERNS = [
    "11011001100","11001101100","11001100110","10010011000","10010001100","10001001100","10011001000","10011000100","10001100100","11001001000",
    "11001000100","11000100100","10110011100","10011011100","10011001110","10111001100","10011101100","10011100110","11001110010","11001011100",
    "11001001110","11011100100","11001110100","11101101110","11101001100","11100101100","11100100110","11101100100","11100110100","11100110010",
    "11011011000","11011000110","11000110110","10100011000","10001011000","10001000110","10110001000","10001101000","10001100010","11010001000",
    "11000101000","11000100010","10110111000","10110001110","10001101110","10111011000","10111000110","10001110110","11101110110","11010001110",
    "11000101110","11011101000","11011100010","11011101110","11101011000","11101000110","11100010110","11101101000","11101100010","11100011010",
    "11101111010","11001000010","11110001010","10100110000","10100001100","10010110000","10010000110","10000101100","10000100110","10110010000",
    "10110000100","10011010000","10011000010","10000110100","10000110010","11000010010","11001010000","11110111010","11000010100","10001111010",
    "10100111100","10010111100","10010011110","10111100100","10011110100","10011110010","11110100100","11110010100","11110010010","11011011110",
    "11011110110","11110110110","10101111000","10100011110","10001011110","10111101000","10111100010","11110101000","11110100010","10111011110",
    "10111101110","11101011110","11110101110","11010000100","11010010000","11010011100","1100011101011"
  ];

  function code128Values(text) {
    const raw = String(text || "CUSTOMCARD");
    const values = [104];
    for (let i = 0; i < raw.length; i++) {
      const code = raw.charCodeAt(i);
      values.push(code >= 32 && code <= 127 ? code - 32 : 0);
    }
    let sum = values[0];
    for (let i = 1; i < values.length; i++) sum += values[i] * i;
    values.push(sum % 103);
    values.push(106);
    return values;
  }

  function code128Svg(text, opts) {
    const options = opts || {};
    const values = code128Values(text);
    const module = options.module || 2;
    const height = options.height || 80;
    const quiet = 10;
    let x = quiet;
    let bars = "";
    values.forEach((value) => {
      const pattern = CODE128_PATTERNS[value];
      for (let i = 0; i < pattern.length; i++) {
        if (pattern[i] === "1") {
          bars += `<rect x="${x}" y="0" width="${module}" height="${height}" fill="${options.color || "#111"}"/>`;
        }
        x += module;
      }
    });
    const width = x + quiet;
    const label = options.label === false ? "" : `<text x="${width / 2}" y="${height + 16}" text-anchor="middle" font-family="ui-monospace, monospace" font-size="12" fill="${options.color || "#111"}">${escapeXml(String(text || "CUSTOMCARD"))}</text>`;
    const svgH = options.label === false ? height : height + 22;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${svgH}" viewBox="0 0 ${width} ${svgH}">${bars}${label}</svg>`;
  }

  function escapeXml(value) {
    return String(value).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }[ch]));
  }

  /* Compact QR (byte mode, ECC M, versions 1-6). */
  const QR_EC = {
    1: { total: 26, data: 16, ec: 10, blocks: 1 },
    2: { total: 44, data: 28, ec: 16, blocks: 1 },
    3: { total: 70, data: 44, ec: 26, blocks: 1 },
    4: { total: 100, data: 64, ec: 18, blocks: 2 },
    5: { total: 134, data: 86, ec: 24, blocks: 2 },
    6: { total: 172, data: 108, ec: 16, blocks: 4 }
  };
  const ALIGN = { 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30], 6: [6, 34] };

  const GF_EXP = new Uint8Array(512);
  const GF_LOG = new Uint8Array(256);
  (function initGf() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
  })();

  function gfMul(a, b) {
    if (!a || !b) return 0;
    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGenerator(ecLen) {
    let poly = [1];
    for (let i = 0; i < ecLen; i++) {
      const next = new Array(poly.length + 1).fill(0);
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], GF_EXP[i]);
      }
      poly = next;
    }
    return poly;
  }

  function rsEncode(data, ecLen) {
    const gen = rsGenerator(ecLen);
    const res = data.concat(new Array(ecLen).fill(0));
    for (let i = 0; i < data.length; i++) {
      const factor = res[i];
      if (!factor) continue;
      for (let j = 0; j < gen.length; j++) res[i + j] ^= gfMul(gen[j], factor);
    }
    return res.slice(data.length);
  }

  function chooseVersion(byteLen) {
    for (let v = 1; v <= 6; v++) {
      const cap = QR_EC[v].data - 2;
      if (byteLen <= cap) return v;
    }
    return 6;
  }

  function encodeData(text, version) {
    const bytes = [];
    const raw = unescape(encodeURIComponent(String(text || "")));
    for (let i = 0; i < raw.length; i++) bytes.push(raw.charCodeAt(i) & 255);
    const info = QR_EC[version];
    const bits = [];
    function push(val, len) {
      for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    }
    push(0b0100, 4);
    push(bytes.length, 8);
    bytes.forEach((b) => push(b, 8));
    const capacity = info.data * 8;
    const remain = Math.min(4, capacity - bits.length);
    for (let i = 0; i < remain; i++) bits.push(0);
    while (bits.length % 8) bits.push(0);
    const data = [];
    for (let i = 0; i < bits.length; i += 8) {
      let v = 0;
      for (let j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
      data.push(v);
    }
    const pad = [0xec, 0x11];
    let p = 0;
    while (data.length < info.data) data.push(pad[p++ % 2]);
    return data.slice(0, info.data);
  }

  function interleave(data, version) {
    const info = QR_EC[version];
    const blockData = Math.floor(info.data / info.blocks);
    const shortBlocks = info.blocks - (info.data % info.blocks);
    const blocks = [];
    const ecs = [];
    let offset = 0;
    for (let i = 0; i < info.blocks; i++) {
      const size = blockData + (i < shortBlocks ? 0 : 1);
      const block = data.slice(offset, offset + size);
      offset += size;
      blocks.push(block);
      ecs.push(rsEncode(block, info.ec));
    }
    const out = [];
    const maxData = Math.max.apply(null, blocks.map((b) => b.length));
    for (let i = 0; i < maxData; i++) blocks.forEach((b) => { if (i < b.length) out.push(b[i]); });
    for (let i = 0; i < info.ec; i++) ecs.forEach((b) => out.push(b[i]));
    return out;
  }

  function sizeOf(version) {
    return 21 + (version - 1) * 4;
  }

  function placeFinders(mod, reserved, n) {
    function finder(x, y) {
      for (let dy = -1; dy <= 7; dy++) {
        for (let dx = -1; dx <= 7; dx++) {
          const xx = x + dx;
          const yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= n || yy >= n) continue;
          reserved[yy][xx] = true;
          const on = dx >= 0 && dx <= 6 && dy >= 0 && dy <= 6 && (dx === 0 || dx === 6 || dy === 0 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4));
          if (dx >= 0 && dx <= 6 && dy >= 0 && dy <= 6) mod[yy][xx] = on ? 1 : 0;
          else mod[yy][xx] = 0;
        }
      }
    }
    finder(0, 0);
    finder(n - 7, 0);
    finder(0, n - 7);
  }

  function placeAlign(mod, reserved, version) {
    const pos = ALIGN[version];
    if (!pos) return;
    pos.forEach((y) => {
      pos.forEach((x) => {
        if (reserved[y][x]) return;
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            reserved[y + dy][x + dx] = true;
            const d = Math.max(Math.abs(dx), Math.abs(dy));
            mod[y + dy][x + dx] = d !== 1 ? 1 : 0;
          }
        }
      });
    });
  }

  function placeTiming(mod, reserved, n) {
    for (let i = 8; i < n - 8; i++) {
      if (!reserved[6][i]) { mod[6][i] = i % 2 === 0 ? 1 : 0; reserved[6][i] = true; }
      if (!reserved[i][6]) { mod[i][6] = i % 2 === 0 ? 1 : 0; reserved[i][6] = true; }
    }
  }

  function reserveFormat(reserved, n) {
    for (let i = 0; i < 9; i++) {
      reserved[8][i] = true;
      reserved[i][8] = true;
    }
    for (let i = 0; i < 8; i++) {
      reserved[8][n - 1 - i] = true;
      reserved[n - 1 - i][8] = true;
    }
    reserved[n - 8][8] = true;
  }

  function maskFn(id, x, y) {
    switch (id) {
      case 0: return (x + y) % 2 === 0;
      case 1: return y % 2 === 0;
      case 2: return x % 3 === 0;
      case 3: return (x + y) % 3 === 0;
      case 4: return (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0;
      case 5: return ((x * y) % 2) + ((x * y) % 3) === 0;
      case 6: return (((x * y) % 2) + ((x * y) % 3)) % 2 === 0;
      default: return (((x + y) % 2) + ((x * y) % 3)) % 2 === 0;
    }
  }

  function formatBits(mask) {
    const data = (0b00 << 3) | mask; // ECC M
    let bits = data << 10;
    const gen = 0b10100110111;
    for (let i = 14; i >= 10; i--) {
      if ((bits >> i) & 1) bits ^= gen << (i - 10);
    }
    return ((data << 10) | bits) ^ 0b101010000010010;
  }

  function placeFormat(mod, n, mask) {
    const bits = formatBits(mask);
    for (let i = 0; i < 15; i++) {
      const bit = (bits >> i) & 1;
      if (i < 6) mod[i][8] = bit;
      else if (i < 8) mod[i + 1][8] = bit;
      else mod[n - 15 + i][8] = bit;
    }
    for (let i = 0; i < 15; i++) {
      const bit = (bits >> i) & 1;
      if (i < 8) mod[8][n - i - 1] = bit;
      else if (i < 9) mod[8][15 - i - 1 + 1] = bit;
      else mod[8][15 - i - 1] = bit;
    }
    mod[n - 8][8] = 1;
  }

  function placeData(mod, reserved, n, bytes, mask) {
    const bits = [];
    bytes.forEach((b) => { for (let i = 7; i >= 0; i--) bits.push((b >> i) & 1); });
    let idx = 0;
    let dir = -1;
    let y = n - 1;
    for (let x = n - 1; x > 0; x -= 2) {
      if (x === 6) x--;
      for (;;) {
        for (let dx = 0; dx < 2; dx++) {
          const xx = x - dx;
          if (!reserved[y][xx]) {
            let bit = idx < bits.length ? bits[idx++] : 0;
            if (maskFn(mask, xx, y)) bit ^= 1;
            mod[y][xx] = bit;
          }
        }
        y += dir;
        if (y < 0 || y >= n) {
          y -= dir;
          dir = -dir;
          break;
        }
      }
    }
  }

  function penalty(mod, n) {
    let score = 0;
    for (let y = 0; y < n; y++) {
      let run = 1;
      for (let x = 1; x < n; x++) {
        if (mod[y][x] === mod[y][x - 1]) run++;
        else { if (run >= 5) score += run - 2; run = 1; }
      }
      if (run >= 5) score += run - 2;
    }
    for (let x = 0; x < n; x++) {
      let run = 1;
      for (let y = 1; y < n; y++) {
        if (mod[y][x] === mod[y - 1][x]) run++;
        else { if (run >= 5) score += run - 2; run = 1; }
      }
      if (run >= 5) score += run - 2;
    }
    for (let y = 0; y < n - 1; y++) {
      for (let x = 0; x < n - 1; x++) {
        const v = mod[y][x];
        if (v === mod[y][x + 1] && v === mod[y + 1][x] && v === mod[y + 1][x + 1]) score += 3;
      }
    }
    let dark = 0;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) dark += mod[y][x];
    const pct = (dark * 100) / (n * n);
    score += Math.floor(Math.abs(pct - 50) / 5) * 10;
    return score;
  }

  function qrMatrix(text) {
    const version = chooseVersion(unescape(encodeURIComponent(String(text || ""))).length);
    const data = encodeData(text, version);
    const bytes = interleave(data, version);
    const n = sizeOf(version);
    let best = null;
    let bestScore = Infinity;
    for (let mask = 0; mask < 8; mask++) {
      const mod = Array.from({ length: n }, () => Array(n).fill(0));
      const reserved = Array.from({ length: n }, () => Array(n).fill(false));
      placeFinders(mod, reserved, n);
      placeAlign(mod, reserved, version);
      placeTiming(mod, reserved, n);
      reserveFormat(reserved, n);
      placeData(mod, reserved, n, bytes, mask);
      placeFormat(mod, n, mask);
      const score = penalty(mod, n);
      if (score < bestScore) {
        bestScore = score;
        best = mod;
      }
    }
    return best;
  }

  function qrSvg(text, opts) {
    const options = opts || {};
    const matrix = qrMatrix(text);
    const n = matrix.length;
    const quiet = 4;
    const dim = n + quiet * 2;
    const dark = options.color || "#111";
    const light = options.background || "#fff";
    let cells = `<rect width="${dim}" height="${dim}" fill="${light}"/>`;
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        if (matrix[y][x]) cells += `<rect x="${x + quiet}" y="${y + quiet}" width="1" height="1" fill="${dark}"/>`;
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dim} ${dim}" shape-rendering="crispEdges">${cells}</svg>`;
  }

  root.CustomCardCodes = { code128Svg, qrSvg, qrMatrix, code128Values };
})(typeof window !== "undefined" ? window : globalThis);
