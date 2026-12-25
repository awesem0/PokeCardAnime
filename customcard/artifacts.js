/* Original SVG stock art for CustomCard. No trademarks. */
(function (root) {
  const codes = root.CustomCardCodes;

  function svg(body, vb) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb || "0 0 100 100"}">${body}</svg>`;
  }

  function stamp(label, color) {
    return svg(`
      <circle cx="50" cy="50" r="46" fill="none" stroke="${color}" stroke-width="4"/>
      <circle cx="50" cy="50" r="38" fill="none" stroke="${color}" stroke-width="1.5"/>
      <text x="50" y="54" text-anchor="middle" font-family="Arial, sans-serif" font-size="${label.length > 10 ? 9 : 12}" font-weight="700" fill="${color}">${label}</text>
    `);
  }

  function icon(paths, color) {
    return svg(`<g fill="none" stroke="${color || "#1b2430"}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">${paths}</g>`);
  }

  function filled(paths, color) {
    return svg(`<g fill="${color || "#1b2430"}">${paths}</g>`);
  }

  const ARTIFACTS = [];

  function add(id, name, category, tags, make) {
    ARTIFACTS.push({ id, name, category, tags: tags || [], make });
  }

  add("barcode", "Barcode", "Codes", ["code128", "scan"], (opts) => codes.code128Svg((opts && opts.text) || "ADL-1001", { color: (opts && opts.color) || "#111" }));
  add("qr", "QR code", "Codes", ["scan", "link"], (opts) => codes.qrSvg((opts && opts.text) || "https://adventureidlab.etsy.com", { color: (opts && opts.color) || "#111" }));
  add("qr-shop", "Shop QR", "Codes", ["etsy", "shop"], (opts) => codes.qrSvg("https://adventureidlab.etsy.com", { color: (opts && opts.color) || "#111" }));

  add("fingerprint", "Fingerprint", "Identity", ["bio", "id"], () => svg(`
    <g fill="none" stroke="#1b2430" stroke-width="2.2" stroke-linecap="round">
      <path d="M50 18c-16 0-28 12-28 30 0 22 8 34 8 34"/>
      <path d="M50 24c-12 0-22 10-22 26 0 18 6 30 6 30"/>
      <path d="M50 30c-9 0-16 8-16 22 0 14 5 26 5 26"/>
      <path d="M50 36c-6 0-10 6-10 18 0 12 4 22 4 22"/>
      <path d="M50 18c16 0 28 12 28 30 0 16-4 28-10 36"/>
      <path d="M50 24c12 0 22 10 22 26 0 14-4 24-8 30"/>
      <path d="M50 30c9 0 16 8 16 22 0 10-3 20-6 26"/>
      <path d="M50 42c3 0 6 4 6 12 0 10-2 18-4 24"/>
      <path d="M38 78c4 6 8 8 12 8s8-2 12-8"/>
    </g>`));

  add("emv-chip", "Gold chip", "Identity", ["emv", "smart"], () => svg(`
    <rect x="8" y="18" width="84" height="64" rx="8" fill="#d4af37"/>
    <rect x="14" y="24" width="72" height="52" rx="5" fill="#f0d78c"/>
    <path d="M14 50h72M50 24v52M32 24v20M68 24v20M32 56v20M68 56v20" stroke="#b8860b" stroke-width="3"/>
    <rect x="38" y="38" width="24" height="24" rx="3" fill="#e6c35c" stroke="#b8860b" stroke-width="2"/>
  `, "0 0 100 100"));

  add("magstripe", "Mag stripe", "Identity", ["swipe"], () => svg(`
    <rect x="0" y="20" width="100" height="60" fill="#1a1a1a"/>
    <rect x="0" y="28" width="100" height="8" fill="#2c2c2c"/>
    <rect x="0" y="64" width="100" height="6" fill="#3a2a12"/>
  `));

  add("holo-seal", "Holo seal", "Identity", ["security", "foil"], () => svg(`
    <defs>
      <linearGradient id="holo" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#7af"/>
        <stop offset="0.35" stop-color="#f7a"/>
        <stop offset="0.7" stop-color="#8f8"/>
        <stop offset="1" stop-color="#fd6"/>
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="44" fill="url(#holo)" opacity="0.9"/>
    <circle cx="50" cy="50" r="30" fill="none" stroke="#fff" stroke-width="2" opacity="0.7"/>
    <path d="M50 22l6 16h17l-14 10 5 17-14-10-14 10 5-17-14-10h17z" fill="#fff" opacity="0.85"/>
  `));

  add("holo-seal-gold", "Gold holo seal", "Identity", ["foil"], () => svg(`
    <circle cx="50" cy="50" r="44" fill="#e8c872"/>
    <circle cx="50" cy="50" r="36" fill="none" stroke="#8a6a1f" stroke-width="2"/>
    <circle cx="50" cy="50" r="28" fill="none" stroke="#fff6d0" stroke-width="1.5"/>
    <text x="50" y="55" text-anchor="middle" font-size="11" font-family="Georgia, serif" fill="#5a4310">ORIGINAL</text>
  `));

  add("signature", "Signature line", "Identity", ["sign"], () => svg(`
    <path d="M8 62c18-22 28 10 42-8 10-12 16 8 28-4 8-8 12 2 16 0" fill="none" stroke="#1b2430" stroke-width="2.4"/>
    <line x1="6" y1="78" x2="94" y2="78" stroke="#1b2430" stroke-width="2"/>
  `));

  ["APPROVED", "VIP", "STAFF", "ACCESS GRANTED", "CLASSIFIED"].forEach((label) => {
    add("stamp-" + label.toLowerCase().replace(/\s+/g, "-"), label + " stamp", "Stamps", ["stamp", label.toLowerCase()], () => stamp(label, label === "CLASSIFIED" ? "#9b1c1c" : "#1d4e89"));
  });

  add("badge-round", "Round badge", "Badges", ["badge"], () => svg(`
    <circle cx="50" cy="50" r="44" fill="#1d4e89"/>
    <circle cx="50" cy="50" r="34" fill="#f4efe6"/>
    <circle cx="50" cy="50" r="28" fill="none" stroke="#c9a227" stroke-width="3"/>
  `));
  add("badge-star", "Star badge", "Badges", ["badge"], () => svg(`
    <circle cx="50" cy="50" r="44" fill="#8b1e3f"/>
    <path d="M50 18l8 20h21l-17 13 6 21-18-12-18 12 6-21-17-13h21z" fill="#f4d06f"/>
  `));
  add("shield", "Shield", "Badges", ["security"], () => svg(`
    <path d="M50 8l36 12v28c0 22-16 36-36 44C30 84 14 70 14 48V20z" fill="#1d4e89"/>
    <path d="M50 16l28 9v23c0 17-12 28-28 35-16-7-28-18-28-35V25z" fill="#f4efe6"/>
    <path d="M50 28l6 12h13l-10 8 4 13-13-8-13 8 4-13-10-8h13z" fill="#c9a227"/>
  `));
  add("shield-plain", "Plain shield", "Badges", ["security"], () => svg(`
    <path d="M50 8l36 12v28c0 22-16 36-36 44C30 84 14 70 14 48V20z" fill="#243044"/>
  `));
  add("laurel", "Laurel", "Badges", ["award"], () => svg(`
    <g fill="#2f6b3a">
      <path d="M28 78c-10-16-12-34-4-50 8 8 12 20 10 34-4-2-8-2-10 2 6 6 10 10 4 14z"/>
      <path d="M72 78c10-16 12-34 4-50-8 8-12 20-10 34 4-2 8-2 10 2-6 6-10 10-4 14z"/>
      <ellipse cx="22" cy="40" rx="6" ry="10" transform="rotate(-30 22 40)"/>
      <ellipse cx="20" cy="54" rx="6" ry="10" transform="rotate(-18 20 54)"/>
      <ellipse cx="24" cy="68" rx="6" ry="10"/>
      <ellipse cx="78" cy="40" rx="6" ry="10" transform="rotate(30 78 40)"/>
      <ellipse cx="80" cy="54" rx="6" ry="10" transform="rotate(18 80 54)"/>
      <ellipse cx="76" cy="68" rx="6" ry="10"/>
    </g>
  `));
  add("wings", "Wings", "Badges", ["aviation"], () => svg(`
    <path d="M50 48c-8-18-28-28-46-22 10 4 16 10 18 18-12-2-20 4-22 12 16-4 30 2 38 12 4-8 8-14 12-20z" fill="#c9a227"/>
    <path d="M50 48c8-18 28-28 46-22-10 4-16 10-18 18 12-2 20 4 22 12-16-4-30 2-38 12-4-8-8-14-12-20z" fill="#c9a227"/>
    <circle cx="50" cy="52" r="8" fill="#1d4e89"/>
  `));
  add("ribbon", "Ribbon", "Badges", ["award"], () => svg(`
    <path d="M30 18h40v36l-20 12-20-12z" fill="#9b1c1c"/>
    <path d="M38 66l-10 22 22-10 22 10-10-22" fill="#c9a227"/>
  `));

  add("guilloche", "Guilloche", "Patterns", ["security", "watermark"], () => svg(`
    <g fill="none" stroke="#1d4e89" stroke-width="0.8" opacity="0.55">
      ${Array.from({ length: 18 }, (_, i) => `<ellipse cx="50" cy="50" rx="${12 + i * 2}" ry="${8 + i * 1.6}" transform="rotate(${i * 10} 50 50)"/>`).join("")}
    </g>`));
  add("watermark-grid", "Watermark grid", "Patterns", ["watermark"], () => svg(`
    <g fill="none" stroke="#1b2430" stroke-width="0.7" opacity="0.25">
      ${Array.from({ length: 11 }, (_, i) => `<path d="M${i * 10} 0v100M0 ${i * 10}h100"/>`).join("")}
    </g>`));
  add("watermark-dots", "Watermark dots", "Patterns", ["watermark"], () => svg(`
    <g fill="#1b2430" opacity="0.18">
      ${Array.from({ length: 10 }, (_, y) => Array.from({ length: 10 }, (_, x) => `<circle cx="${5 + x * 10}" cy="${5 + y * 10}" r="1.4"/>`).join("")).join("")}
    </g>`));
  add("wave-pattern", "Wave pattern", "Patterns", ["decorative"], () => svg(`
    <g fill="none" stroke="#1d4e89" stroke-width="1.4" opacity="0.4">
      ${Array.from({ length: 8 }, (_, i) => `<path d="M0 ${12 + i * 12}c12-8 24 8 36 0s24 8 36 0 24 8 28 0"/>`).join("")}
    </g>`));
  add("chevron", "Chevron band", "Patterns", ["decorative"], () => svg(`
    <path d="M0 40l50 20 50-20v20L50 80 0 60z" fill="#1d4e89"/>
    <path d="M0 28l50 20 50-20v8L50 56 0 36z" fill="#c9a227"/>
  `));

  const ICONS = [
    ["icon-calendar", "Calendar", "Events", `<rect x="18" y="22" width="64" height="58" rx="6"/><path d="M18 40h64M34 14v16M66 14v16"/>`],
    ["icon-ticket", "Ticket", "Events", `<path d="M14 34h72v12a8 8 0 000 16v12H14V62a8 8 0 000-16z"/><path d="M50 34v40"/>`],
    ["icon-rings", "Rings", "Events", `<circle cx="38" cy="54" r="18"/><circle cx="62" cy="54" r="18"/>`],
    ["icon-cake", "Cake", "Events", `<path d="M22 50h56v28H22z"/><path d="M22 50c8-10 16 0 24-10s16 10 24 0 8 10 8 10"/><path d="M50 22v18"/>`],
    ["icon-gift", "Gift", "Events", `<rect x="20" y="42" width="60" height="38"/><path d="M20 54h60M50 42v38"/><path d="M50 42c-12-16-24-4-14 0h14c10-4-2-16-14 0"/>`],
    ["icon-music", "Music note", "Music", `<path d="M38 70a10 10 0 11-8-10V28l40-8v42a10 10 0 11-8-10V28l-24 6z"/>`],
    ["icon-mic", "Microphone", "Music", `<rect x="40" y="16" width="20" height="36" rx="10"/><path d="M30 46a20 20 0 0040 0M50 66v16M38 82h24"/>`],
    ["icon-headphones", "Headphones", "Music", `<path d="M22 54a28 28 0 0156 0"/><rect x="16" y="52" width="14" height="24" rx="4"/><rect x="70" y="52" width="14" height="24" rx="4"/>`],
    ["icon-ball", "Sports ball", "Sport", `<circle cx="50" cy="50" r="30"/><path d="M20 50h60M50 20c12 10 12 50 0 60M50 20c-12 10-12 50 0 60"/>`],
    ["icon-whistle", "Whistle", "Sport", `<circle cx="38" cy="58" r="18"/><path d="M52 50h30v12H58"/><circle cx="38" cy="58" r="5"/>`],
    ["icon-trophy", "Trophy", "Sport", `<path d="M32 22h36v16a18 18 0 01-36 0z"/><path d="M32 28H20a12 12 0 0012 16M68 28h12a12 12 0 01-12 16"/><path d="M50 54v12M36 78h28M40 66h20v12H40z"/>`],
    ["icon-dumbbell", "Dumbbell", "Sport", `<path d="M18 50h64"/><rect x="10" y="36" width="12" height="28" rx="2"/><rect x="78" y="36" width="12" height="28" rx="2"/><rect x="24" y="40" width="8" height="20"/><rect x="68" y="40" width="8" height="20"/>`],
    ["icon-medcross", "Medical cross", "Medical", `<path d="M40 16h20v24h24v20H60v24H40V60H16V40h24z"/>`],
    ["icon-heartpulse", "Heart pulse", "Medical", `<path d="M50 82S16 60 16 38a18 18 0 0134-6 18 18 0 0134 6c0 22-34 44-34 44z"/><path d="M28 50h12l6-12 8 24 6-12h12"/>`],
    ["icon-pill", "Capsule", "Medical", `<rect x="22" y="38" width="56" height="24" rx="12" transform="rotate(-30 50 50)"/><path d="M40 32l20 36"/>`],
    ["icon-lock", "Lock", "Security", `<rect x="24" y="44" width="52" height="38" rx="6"/><path d="M34 44V32a16 16 0 0132 0v12"/>`],
    ["icon-key", "Key", "Security", `<circle cx="34" cy="50" r="14"/><path d="M46 50h36v10h-8v8h-8v-8H46"/>`],
    ["icon-camera-sec", "Camera", "Security", `<rect x="16" y="32" width="68" height="40" rx="6"/><circle cx="50" cy="52" r="12"/><path d="M28 32l8-10h28l8 10"/>`],
    ["icon-plane", "Aeroplane", "Aviation", `<path d="M12 54l76-28-18 28 18 8-76 8 16-10-16-6z"/>`],
    ["icon-compass", "Compass", "Aviation", `<circle cx="50" cy="50" r="32"/><path d="M50 22v8M50 70v8M22 50h8M70 50h8"/><path d="M50 50l14-18-8 22-18 8z"/>`],
    ["icon-gamepad", "Gamepad", "Gaming", `<rect x="14" y="34" width="72" height="36" rx="16"/><path d="M32 52h16M40 44v16"/><circle cx="64" cy="48" r="3"/><circle cx="72" cy="56" r="3"/>`],
    ["icon-dice", "Dice", "Gaming", `<rect x="22" y="22" width="56" height="56" rx="8"/><circle cx="38" cy="38" r="4"/><circle cx="62" cy="38" r="4"/><circle cx="50" cy="50" r="4"/><circle cx="38" cy="62" r="4"/><circle cx="62" cy="62" r="4"/>`],
    ["icon-book", "Book", "Education", `<path d="M20 22h28a12 12 0 0112 12v46H32a12 12 0 00-12 8z"/><path d="M80 22H52a12 12 0 00-12 12v46h28a12 12 0 0112 8z"/>`],
    ["icon-grad", "Mortar board", "Education", `<path d="M10 42l40-16 40 16-40 16z"/><path d="M30 50v16c8 8 32 8 40 0V50"/><path d="M86 44v22"/>`],
    ["icon-paw", "Paw", "Fun", `<circle cx="50" cy="62" r="16"/><circle cx="28" cy="42" r="8"/><circle cx="42" cy="30" r="8"/><circle cx="58" cy="30" r="8"/><circle cx="72" cy="42" r="8"/>`],
    ["icon-star", "Star", "Fun", `<path d="M50 14l10 24h26L66 54l8 26-24-16-24 16 8-26L14 38h26z"/>`],
    ["icon-moon", "Moon", "Fun", `<path d="M62 18a32 32 0 100 64 26 26 0 010-64z"/>`],
    ["icon-fish", "Fish", "Activities", `<path d="M18 50c16-20 44-20 60 0-16 20-44 20-60 0z"/><path d="M78 50l14-12v24z"/><circle cx="36" cy="46" r="3"/>`],
    ["icon-mountain", "Mountain", "Activities", `<path d="M10 78l28-44 14 20 10-14 28 38z"/>`],
    ["icon-wave", "Swim wave", "Activities", `<path d="M10 46c12-10 20 10 32 0s20 10 32 0 16 8 16 8"/><path d="M10 64c12-10 20 10 32 0s20 10 32 0 16 8 16 8"/>`],
    ["icon-chess", "Chess piece", "Activities", `<path d="M40 78h20l6-10H34z"/><path d="M38 68h24l-4-16H42z"/><circle cx="50" cy="36" r="12"/><path d="M44 24h12"/>`],
    ["icon-mask", "Dance mask", "Activities", `<path d="M22 30c10 8 46 8 56 0v28c0 18-12 28-28 28S22 76 22 58z"/><circle cx="38" cy="50" r="4"/><circle cx="62" cy="50" r="4"/><path d="M40 66c6 6 14 6 20 0"/>`],
    ["icon-leaf", "Leaf", "Activities", `<path d="M50 86c0-30 8-50 30-66-4 28-10 48-30 66z"/><path d="M50 86C50 56 42 36 20 20c4 28 10 48 30 66z"/>`],
    ["icon-building", "Building", "Work", `<rect x="24" y="16" width="52" height="68"/><path d="M36 28h8v8h-8zM56 28h8v8h-8zM36 44h8v8h-8zM56 44h8v8h-8zM44 64h12v20H44z"/>`],
    ["icon-hardhat", "Hard hat", "Work", `<path d="M18 62h64v10H18z"/><path d="M26 62c0-20 10-34 24-34s24 14 24 34"/><path d="M50 28v34"/>`],
    ["icon-idcard", "ID card", "Work", `<rect x="12" y="26" width="76" height="50" rx="6"/><circle cx="34" cy="50" r="10"/><path d="M50 42h28M50 54h20"/>`],
    ["icon-phone", "Phone", "Fun", `<rect x="32" y="12" width="36" height="76" rx="8"/><path d="M44 78h12"/>`],
    ["icon-alert", "Alert", "Medical", `<path d="M50 14l40 70H10z"/><path d="M50 40v20M50 70v4"/>`],
    ["icon-globe", "Globe", "Fun", `<circle cx="50" cy="50" r="32"/><path d="M18 50h64M50 18c12 10 12 54 0 64M50 18c-12 10-12 54 0 64"/>`],
    ["icon-rocket", "Rocket", "Fun", `<path d="M50 10c16 16 18 40 10 58H40C32 50 34 26 50 10z"/><path d="M40 68l-10 16 16-8M60 68l10 16-16-8"/><circle cx="50" cy="40" r="6"/>`],
    ["icon-wand", "Wand", "Fun", `<path d="M22 78L70 30"/><path d="M70 18l4 10 10 4-10 4-4 10-4-10-10-4 10-4z"/>`],
    ["icon-search", "Magnifier", "Fun", `<circle cx="44" cy="44" r="20"/><path d="M60 60l22 22"/>`],
    ["icon-anchor", "Anchor", "Fun", `<circle cx="50" cy="22" r="8"/><path d="M50 30v48M28 50h44M22 62c6 16 18 22 28 22s22-6 28-22"/>`],
    ["icon-crown", "Crown", "Fun", `<path d="M16 70l8-36 16 18 10-28 10 28 16-18 8 36z"/>`],
    ["icon-camera", "Photo camera", "Events", `<rect x="14" y="32" width="72" height="44" rx="6"/><circle cx="50" cy="54" r="12"/><path d="M34 32l6-10h20l6 10"/>`]
  ];

  ICONS.forEach(([id, name, category, paths]) => {
    add(id, name, category, [category.toLowerCase(), name.toLowerCase()], () => icon(paths));
  });

  add("photo-frame", "Photo frame", "Frames", ["photo"], () => svg(`
    <rect x="8" y="8" width="84" height="84" rx="6" fill="none" stroke="#1b2430" stroke-width="6"/>
    <rect x="18" y="18" width="64" height="64" fill="#d9d3c7"/>
  `));
  add("circle-frame", "Circle frame", "Frames", ["photo"], () => svg(`
    <circle cx="50" cy="50" r="42" fill="#d9d3c7" stroke="#1b2430" stroke-width="6"/>
  `));
  add("arch-frame", "Arch frame", "Frames", ["photo"], () => svg(`
    <path d="M16 90V46a34 34 0 0168 0v44z" fill="#d9d3c7" stroke="#1b2430" stroke-width="6"/>
  `));

  add("shape-rect", "Rectangle", "Shapes", ["shape"], () => svg(`<rect x="8" y="18" width="84" height="64" rx="4" fill="#1d4e89"/>`));
  add("shape-round", "Rounded bar", "Shapes", ["shape"], () => svg(`<rect x="6" y="32" width="88" height="36" rx="18" fill="#c9a227"/>`));
  add("shape-circle", "Circle", "Shapes", ["shape"], () => svg(`<circle cx="50" cy="50" r="40" fill="#8b1e3f"/>`));
  add("shape-line", "Line", "Shapes", ["shape"], () => svg(`<rect x="6" y="46" width="88" height="8" rx="4" fill="#1b2430"/>`));
  add("shape-triangle", "Triangle", "Shapes", ["shape"], () => svg(`<path d="M50 12l40 76H10z" fill="#2f6b3a"/>`));
  add("shape-diamond", "Diamond", "Shapes", ["shape"], () => svg(`<path d="M50 8l42 42-42 42L8 50z" fill="#1d4e89"/>`));

  function list() {
    return ARTIFACTS.slice();
  }

  function get(id) {
    return ARTIFACTS.find((item) => item.id === id) || null;
  }

  function render(id, opts) {
    const item = get(id);
    if (!item) return svg(`<rect width="100" height="100" fill="#ccc"/>`);
    return item.make(opts || {});
  }

  function search(query, category) {
    const q = String(query || "").trim().toLowerCase();
    return ARTIFACTS.filter((item) => {
      if (category && category !== "All" && item.category !== category) return false;
      if (!q) return true;
      return item.name.toLowerCase().includes(q) || item.id.includes(q) || item.tags.some((t) => t.includes(q)) || item.category.toLowerCase().includes(q);
    });
  }

  function categories() {
    return ["All"].concat([...new Set(ARTIFACTS.map((item) => item.category))]);
  }

  root.CustomCardArtifacts = { list, get, render, search, categories };
})(typeof window !== "undefined" ? window : globalThis);
