(() => {
  const CARD_W = 637;
  const CARD_H = 1015;
  const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzYJPT6YLTYpMx0O9-T8BaDNQHFBZUw581jJrI7U9XzbuYlKYTipnpf8PQT8frRo2Bp/exec";
  const WRITE_OWN = "Write your own";

  const ZONES = {
    title: { box: [46, 36, 420, 90], font: "Fredoka", size: 44, min: 24, fill: "#121214", align: "left", valign: "middle", maxLines: 1, stroke: "#ffffff", strokeWidth: 3.5, weight: 700 },
    hp: { box: [482, 35, 558, 89], font: "Fredoka", size: 42, min: 23, fill: "#121214", align: "center", valign: "middle", maxLines: 1, stroke: "#ffffff", strokeWidth: 3.5, weight: 700 },
    inset_line1: { box: [374, 104, 594, 138], font: "Poppins", size: 18, min: 10, fill: "#ffffff", align: "center", valign: "middle", maxLines: 1, weight: 600, shadow: true },
    inset_line2: { box: [374, 138, 594, 174], font: "Fredoka", size: 24, min: 13, fill: "#f0788c", align: "center", valign: "middle", maxLines: 1, stroke: "#ffffff", strokeWidth: 2, weight: 650 },
    ability_title: { box: [172, 634, 591, 678], font: "Fredoka", size: 32, min: 17, fill: "#f0788c", align: "left", valign: "middle", maxLines: 1, stroke: "#ffffff", strokeWidth: 2.5, weight: 650 },
    ability_text: { box: [46, 682, 591, 740], font: "Poppins", size: 18, min: 10, fill: "#ffffff", align: "left", valign: "top", maxLines: 2, weight: 600, shadow: true },
    attack_title: { box: [172, 760, 591, 804], font: "Fredoka", size: 34, min: 18, fill: "#ffffff", align: "left", valign: "middle", maxLines: 1, stroke: "#0f0f12", strokeWidth: 3, weight: 650 },
    attack_text: { box: [46, 808, 591, 866], font: "Poppins", size: 18, min: 10, fill: "#ffffff", align: "left", valign: "top", maxLines: 2, weight: 600, shadow: true },
    message: { box: [328, 930, 568, 984], font: "Lato", size: 19, min: 10, fill: "#282830", align: "center", valign: "middle", maxLines: 2, weight: 700, wrapWidth: 208 }
  };

  const DEFAULTS = {
    title: "Forever Love",
    hp: "2027",
    inset_line1: "Happy Valentine's Day",
    inset_line2: "For my favourite person",
    ability_title: "Our Love Story",
    ability_text: "You're my favourite adventure, my calm, my everything. Here's to us, growing, laughing and loving endlessly.",
    attack_title: "Sweet Moments",
    attack_text: "Every ordinary day turns to magic with you. Grateful for today and all the tomorrows ahead.",
    message: "Happy Valentine's Day, my irreplaceable"
  };

  const SAMPLES = {
    title: [
      "Forever Love", "Soulmates", "My Person", "Better Together", "Partners in Crime",
      "Endgame", "My Always", "Two Hearts", "Us, Always", "True Love",
      "Lovebirds", "One and Only", "Sweet on You", "Chosen You", "Heart to Heart"
    ],
    hp: ["2027", "2026", "2025", "10", "25"],
    inset_line1: [
      "Happy Valentine's Day", "Be mine today", "Happy Anniversary", "To the one I adore",
      "Our first Valentine's", "Still falling for you", "Love you, always", "Date night forever",
      "My favourite hello", "Just you and me"
    ],
    inset_line2: [
      "For my favourite person", "You are my home", "Still choosing you", "My favourite hello",
      "Love you endlessly", "My happy place", "Just you and me", "Forever my plus-one",
      "Lucky to love you", "Always on my mind"
    ],
    ability_title: [
      "Our Love Story", "Heartfelt Promise", "Quiet Forever", "Valentine Magic",
      "Sweet Devotion", "Lucky in Love", "Perfect Match", "Growing Together",
      "Little Things", "Always Us"
    ],
    ability_text: [
      "You're my favourite adventure, my calm, my everything. Here's to us, growing, laughing and loving endlessly.",
      "Roses are red, my heart is true. I fall for you in all I do.",
      "You stole my heart, then stole a fry. I'd share my snacks, and that is why.",
      "Another year of us, my dear. I'd choose you now and every year.",
      "Your laugh is my favourite sound. With you, my feet stay on the ground.",
      "From first hello to forever more, you're the love I'm thankful for.",
      "Coffee, chaos, and your hand in mine. That's my favourite kind of time.",
      "If loving you were a job I'd keep, I'd never need a wink of sleep."
    ],
    attack_title: [
      "Sweet Moments", "Always You", "Soft Forever", "Starlit Vow",
      "Morning Light", "Hand in Hand", "Our Happy Place", "Little Sparks",
      "Forever Us", "Kindred Hearts"
    ],
    attack_text: [
      "Every ordinary day turns to magic with you. Grateful for today and all the tomorrows ahead.",
      "You are my today and all of my tomorrows.",
      "In your arms I found the place my heart was looking for.",
      "If loving you were easy, everyone would do it. Lucky me, I get to.",
      "You make the ordinary feel like a love song I never want to end.",
      "Hold my hand through every season. You're my always, for every reason.",
      "I'd choose your laugh, your mess, your heart. With you, I never want to part.",
      "New love or old, the feeling's true. My favourite place is next to you."
    ],
    message: [
      "Happy Valentine's Day, my irreplaceable",
      "Forever yours, today and always",
      "Happy anniversary, still yours",
      "Be my Valentine, always",
      "Love you more each day",
      "Yours, now and always",
      "My person, my forever",
      "Still choosing you, always"
    ]
  };

  const VALENTINE_SETS = [
    {
      title: "Soulmates",
      inset_line1: "Happy Valentine's Day",
      inset_line2: "For my favourite person",
      ability_title: "Our Love Story",
      ability_text: "Roses are red, my heart is true. I fall for you in all I do.",
      attack_title: "Sweet Moments",
      attack_text: "You are my today and all of my tomorrows.",
      message: "Happy Valentine's Day, my irreplaceable"
    },
    {
      title: "Partners in Crime",
      inset_line1: "Be mine today",
      inset_line2: "Forever my plus-one",
      ability_title: "Lucky in Love",
      ability_text: "You stole my heart, then stole a fry. I'd share my snacks, and that is why.",
      attack_title: "Little Sparks",
      attack_text: "If loving you were easy, everyone would do it. Lucky me, I get to.",
      message: "My person, my forever"
    },
    {
      title: "Better Together",
      inset_line1: "Happy Anniversary",
      inset_line2: "Still choosing you",
      ability_title: "Growing Together",
      ability_text: "Another year of us, my dear. I'd choose you now and every year.",
      attack_title: "Hand in Hand",
      attack_text: "Hold my hand through every season. You're my always, for every reason.",
      message: "Happy anniversary, still yours"
    },
    {
      title: "My Person",
      inset_line1: "Our first Valentine's",
      inset_line2: "My favourite hello",
      ability_title: "Perfect Match",
      ability_text: "From first hello to forever more, you're the love I'm thankful for.",
      attack_title: "Our Happy Place",
      attack_text: "New love or old, the feeling's true. My favourite place is next to you.",
      message: "Be my Valentine, always"
    },
    {
      title: "Endgame",
      inset_line1: "Still falling for you",
      inset_line2: "You are my home",
      ability_title: "Valentine Magic",
      ability_text: "Your laugh is my favourite sound. With you, my feet stay on the ground.",
      attack_title: "Always You",
      attack_text: "I'd choose your laugh, your mess, your heart. With you, I never want to part.",
      message: "Forever yours, today and always"
    }
  ];

  const BORDERS = [
    { id: "gold", label: "Gold", color: [206, 155, 45] },
    { id: "yellow", label: "Yellow", color: [247, 221, 79] },
    { id: "navy-blue", label: "Navy Blue", color: [2, 6, 99] },
    { id: "red", label: "Red", color: [255, 0, 0] },
    { id: "white", label: "White", color: [249, 249, 249] },
    { id: "orange", label: "Orange", color: [248, 165, 2] },
    { id: "baby-blue", label: "Baby Blue", color: [80, 227, 254] },
    { id: "black", label: "Black", color: [28, 28, 32] },
    { id: "burgundy", label: "Burgundy", color: [120, 10, 43] },
    { id: "dark-green", label: "Dark Green", color: [8, 94, 51] },
    { id: "grey", label: "Grey", color: [199, 199, 199] },
    { id: "light-green", label: "Light Green", color: [162, 199, 129] },
    { id: "mustard", label: "Mustard", color: [129, 80, 38] },
    { id: "pink", label: "Pink", color: [247, 108, 157] },
    { id: "purple", label: "Purple", color: [112, 57, 203] },
    { id: "turquoise", label: "Turquoise", color: [1, 115, 114] },
    { id: "dark", label: "Dark", color: [70, 70, 76] },
    { id: "lavender", label: "Lavender", color: [212, 187, 245] },
    { id: "peach", label: "Peach", color: [254, 197, 142] },
    { id: "forest", label: "Forest", color: [80, 149, 84] }
  ];

  const TWO_TONE_BORDERS = [
    { id: "nightfall", label: "Nightfall", twoTone: [[247, 96, 146], [120, 51, 193]] },
    { id: "orange-yellow", label: "Orange Yellow", twoTone: [[250, 225, 10], [254, 127, 30]] },
    { id: "sunrise", label: "Sunrise", twoTone: [[243, 195, 67], [98, 15, 25]] },
    { id: "wake-up", label: "Wake Up", twoTone: [[141, 219, 255], [1, 38, 91]] },
    { id: "silver-burgundy", label: "Silver Burgundy", twoTone: [[218, 218, 218], [77, 15, 28]] },
    { id: "peach-indigo", label: "Peach Indigo", twoTone: [[255, 186, 150], [52, 43, 126]] },
    { id: "lavender-teal", label: "Lavender Teal", twoTone: [[208, 180, 241], [1, 99, 112]] },
    { id: "coral-green", label: "Coral Green", twoTone: [[254, 121, 106], [23, 84, 43]] },
    { id: "ice-rust", label: "Ice Rust", twoTone: [[143, 227, 253], [155, 48, 6]] },
    { id: "gold-purple", label: "Gold Purple", twoTone: [[238, 189, 87], [53, 24, 78]] },
    { id: "pink-teal", label: "Pink Teal", twoTone: [[252, 163, 183], [1, 74, 81]] },
    { id: "pale-navy", label: "Pale Navy", twoTone: [[251, 231, 158], [6, 40, 101]] },
    { id: "lagoon", label: "Lagoon", twoTone: [[118, 234, 169], [3, 107, 110]] },
    { id: "rose-gold", label: "Rose Gold", twoTone: [[232, 140, 158], [212, 160, 74]] },
    { id: "ruby-blush", label: "Ruby Blush", twoTone: [[140, 16, 42], [255, 196, 204]] },
    { id: "lilac-silver", label: "Lilac Silver", twoTone: [[196, 164, 232], [214, 218, 224]] }
  ];

  const PANELS = [
    { id: "maroon", label: "Maroon", fill: [78, 24, 36] },
    { id: "navy", label: "Navy", fill: [18, 32, 72] },
    { id: "plum", label: "Plum", fill: [72, 28, 78] },
    { id: "forest", label: "Forest", fill: [18, 58, 40] },
    { id: "charcoal", label: "Charcoal", fill: [32, 32, 36] },
    { id: "rose", label: "Rose", fill: [110, 36, 58] },
    { id: "teal", label: "Teal", fill: [16, 64, 68] },
    { id: "wine", label: "Wine", fill: [88, 18, 32] }
  ];

  const PANEL_BOXES = [
    [362, 98, 606, 180],
    [34, 629, 603, 745],
    [34, 755, 603, 872]
  ];

  const state = {
    borderId: "gold",
    panelId: "maroon",
    text: { ...DEFAULTS },
    choice: Object.fromEntries(Object.keys(DEFAULTS).map((k) => [k, DEFAULTS[k]])),
    image: null,
    originalBlob: null,
    originalMime: "image/jpeg",
    usingSample: true,
    scale: 1,
    minScale: 1,
    tx: 0,
    ty: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
    pointers: new Map(),
    pinchStart: 0,
    pinchScale: 1
  };

  const canvas = document.getElementById("cardCanvas");
  const ctx = canvas.getContext("2d");
  const sampleImg = new Image();
  const layerImages = {};
  let chromeImg = null;
  let drawnBorder = null;
  let drawnPanel = null;
  let overlayReady = false;

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  function coverFit(img) {
    const scale = Math.max(CARD_W / img.width, CARD_H / img.height);
    state.minScale = scale;
    state.scale = scale;
    state.tx = 0;
    state.ty = 0;
  }

  let hintTimer = 0;
  let hintFadeTimer = 0;

  function cropHintCopy() {
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const touchNarrow = window.matchMedia("(hover: none) and (max-width: 859px)").matches;
    return coarse || touchNarrow ? "Drag to move · Pinch to zoom" : "Drag to move · Scroll to zoom";
  }

  function hideCropHint(immediate) {
    const hint = document.getElementById("cropHint");
    if (!hint || hint.hidden) return;
    clearTimeout(hintTimer);
    clearTimeout(hintFadeTimer);
    if (immediate) {
      hint.hidden = true;
      hint.classList.remove("is-fading");
      return;
    }
    hint.classList.add("is-fading");
    hintFadeTimer = setTimeout(() => {
      hint.hidden = true;
      hint.classList.remove("is-fading");
    }, 450);
  }

  function showCropHint() {
    const hint = document.getElementById("cropHint");
    const label = document.getElementById("cropHintText");
    if (!hint || !label) return;
    clearTimeout(hintTimer);
    clearTimeout(hintFadeTimer);
    label.textContent = cropHintCopy();
    hint.hidden = false;
    hint.classList.remove("is-fading");
    hintTimer = setTimeout(() => hideCropHint(false), 3600);
  }

  function drawArt(target) {
    const img = state.image;
    if (!img) return;
    const dw = img.width * state.scale;
    const dh = img.height * state.scale;
    const x = (CARD_W - dw) / 2 + state.tx;
    const y = (CARD_H - dh) / 2 + state.ty;
    target.drawImage(img, x, y, dw, dh);
  }

  function inBox(x, y, box) {
    return x >= box[0] && x <= box[2] && y >= box[1] && y <= box[3];
  }

  function edgeDistance(x, y) {
    const r = 38;
    const dx = Math.max(r - x, x - (CARD_W - r), 0);
    const dy = Math.max(r - y, y - (CARD_H - r), 0);
    if (dx > 0 && dy > 0) return r - Math.hypot(dx, dy);
    return Math.min(x, CARD_W - x, y, CARD_H - y);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function sampleStops(stops, t) {
    const clamped = Math.max(0, Math.min(1, t));
    const scaled = clamped * (stops.length - 1);
    const i = Math.min(stops.length - 2, Math.floor(scaled));
    const u = scaled - i;
    return [
      lerp(stops[i][0], stops[i + 1][0], u),
      lerp(stops[i][1], stops[i + 1][1], u),
      lerp(stops[i][2], stops[i + 1][2], u)
    ];
  }

  function layerKey(kind, id) {
    return kind + ":" + (id || "");
  }

  function layerSrc(kind, id) {
    if (kind === "chrome") return "assets/layers/chrome.png";
    return "assets/layers/" + kind + "_" + id + ".png";
  }

  function loadLayer(kind, id) {
    const key = layerKey(kind, id);
    if (layerImages[key]) return layerImages[key];
    const img = new Image();
    img.decoding = "async";
    const pending = new Promise((resolve, reject) => {
      img.onload = () => resolve(img);
      img.onerror = reject;
    });
    img.src = layerSrc(kind, id);
    layerImages[key] = img;
    pending.then(() => {
      if ((kind === "border" && id === state.borderId) || (kind === "panel" && id === state.panelId) || kind === "chrome") {
        scheduleRender();
      }
    }).catch(() => {});
    return img;
  }

  function drawOverlayLayers() {
    const border = loadLayer("border", state.borderId);
    const panel = loadLayer("panel", state.panelId);
    if (border.complete && border.naturalWidth) drawnBorder = border;
    if (panel.complete && panel.naturalWidth) drawnPanel = panel;
    if (drawnBorder) ctx.drawImage(drawnBorder, 0, 0, CARD_W, CARD_H);
    if (drawnPanel) ctx.drawImage(drawnPanel, 0, 0, CARD_W, CARD_H);
    if (chromeImg) ctx.drawImage(chromeImg, 0, 0, CARD_W, CARD_H);
  }

  function wrapLines(context, text, maxWidth, maxLines) {
    const words = String(text || "").split(/\s+/).filter(Boolean);
    if (!words.length) return [""];
    const lines = [];
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const trial = current + " " + words[i];
      if (context.measureText(trial).width <= maxWidth) current = trial;
      else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
    if (lines.length <= maxLines) return lines;
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = lines.slice(maxLines - 1).join(" ");
    return kept;
  }

  function drawZone(key) {
    const zone = ZONES[key];
    const text = state.text[key] || "";
    const [x0, y0, x1, y1] = zone.box;
    const maxW = zone.wrapWidth || (x1 - x0);
    const maxH = y1 - y0;
    let size = zone.size;
    let lines = [text];
    while (size >= zone.min) {
      ctx.font = `${zone.weight} ${size}px "${zone.font}"`;
      lines = wrapLines(ctx, text, maxW, zone.maxLines);
      const lineH = size * 1.15;
      const tooWide = lines.some((line) => ctx.measureText(line).width > maxW + 0.5);
      if (!tooWide && lines.length * lineH <= maxH + 1) break;
      size -= 1;
    }
    ctx.font = `${zone.weight} ${size}px "${zone.font}"`;
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    const lineH = size * 1.15;
    const blockH = lines.length * lineH;
    let y = zone.valign === "top" ? y0 + size * 0.7 : y0 + (maxH - blockH) / 2 + size * 0.55;
    lines.forEach((line) => {
      let x = x0;
      ctx.textAlign = "left";
      if (zone.align === "center") {
        x = (x0 + x1) / 2;
        ctx.textAlign = "center";
      }
      if (zone.shadow) {
        ctx.fillStyle = "rgba(0,0,30,0.78)";
        ctx.fillText(line, x + 1, y + 1);
      }
      if (zone.stroke) {
        ctx.strokeStyle = zone.stroke;
        ctx.lineWidth = zone.strokeWidth * 2;
        ctx.strokeText(line, x, y);
      }
      ctx.fillStyle = zone.fill;
      ctx.fillText(line, x, y);
      y += lineH;
    });
  }

  let renderQueued = false;
  function scheduleRender() {
    if (renderQueued) return;
    renderQueued = true;
    requestAnimationFrame(() => {
      renderQueued = false;
      render();
    });
  }

  function render() {
    ctx.clearRect(0, 0, CARD_W, CARD_H);
    ctx.save();
    roundRectPath(ctx, 0, 0, CARD_W, CARD_H, 38);
    ctx.clip();
    drawArt(ctx);
    if (overlayReady) drawOverlayLayers();
    Object.keys(ZONES).forEach(drawZone);
    ctx.restore();
  }

  function roundRectPath(context, x, y, w, h, r) {
    context.beginPath();
    context.moveTo(x + r, y);
    context.arcTo(x + w, y, x + w, y + h, r);
    context.arcTo(x + w, y + h, x, y + h, r);
    context.arcTo(x, y + h, x, y, r);
    context.arcTo(x, y, x + w, y, r);
    context.closePath();
  }

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (CARD_W / rect.width),
      y: (event.clientY - rect.top) * (CARD_H / rect.height)
    };
  }

  function clampPan() {
    const img = state.image;
    if (!img) return;
    const dw = img.width * state.scale;
    const dh = img.height * state.scale;
    const maxX = Math.max(0, (dw - CARD_W) / 2);
    const maxY = Math.max(0, (dh - CARD_H) / 2);
    state.tx = Math.max(-maxX, Math.min(maxX, state.tx));
    state.ty = Math.max(-maxY, Math.min(maxY, state.ty));
  }

  function canvasToBlob(canvas, type, quality) {
    return new Promise((resolve, reject) => {
      const finish = (blob) => blob ? resolve(blob) : reject(new Error("Could not export photo"));
      if (canvas.toBlob) {
        canvas.toBlob(finish, type, quality);
        return;
      }
      try {
        const dataUrl = canvas.toDataURL(type, quality);
        const comma = dataUrl.indexOf(",");
        const binary = atob(dataUrl.slice(comma + 1));
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        finish(new Blob([bytes], { type: type || "image/png" }));
      } catch (err) {
        reject(err);
      }
    });
  }

  function exportCropBlob() {
    const out = document.createElement("canvas");
    out.width = CARD_W;
    out.height = CARD_H;
    const octx = out.getContext("2d");
    octx.save();
    roundRectPath(octx, 0, 0, CARD_W, CARD_H, 38);
    octx.clip();
    drawArt(octx);
    octx.restore();
    return canvasToBlob(out, "image/png");
  }

  async function blobToSignedBytes(blob) {
    const buffer = await blob.arrayBuffer();
    return Array.from(new Int8Array(buffer));
  }

  function makeOrderRef(isTest) {
    return isTest ? "TEST" : "";
  }

  function buildPayload(orderRef, cropBytes, originalBytes, filenameBase) {
    const fields = {
      productType: "LovePoke Gold",
      cardStyle: "master_gold",
      orderRef,
      borderColorId: state.borderId,
      pillColorId: state.panelId,
      title: state.text.title,
      hpYear: state.text.hp,
      insetLine1: state.text.inset_line1,
      insetLine2: state.text.inset_line2,
      abilityTitle: state.text.ability_title,
      abilityText: state.text.ability_text,
      attackTitle: state.text.attack_title,
      attackText: state.text.attack_text,
      bottomMessage: state.text.message,
      crop: { scale: state.scale, tx: state.tx, ty: state.ty, width: CARD_W, height: CARD_H }
    };
    return {
      orderNumber: orderRef,
      leftName: orderRef,
      rightName: "LovePoke Gold",
      style: "LovePoke Gold",
      leftPet: "LovePoke Gold",
      rightPet: state.panelId,
      borderColor: state.borderId,
      cardBgColor: state.panelId,
      occasion: "LovePoke Gold",
      message: JSON.stringify(fields),
      backMessage: state.text.message,
      hp: state.text.hp,
      imageBytes: cropBytes,
      mimeType: "image/png",
      filename: `${filenameBase} crop.png`,
      originalImageBytes: originalBytes,
      originalMimeType: state.originalBlob ? state.originalMime || "image/jpeg" : "image/png",
      originalFilename: `${filenameBase} original.${state.originalMime === "image/png" ? "png" : "jpg"}`,
      ...fields
    };
  }

  function fillSwatches(container, items, selectedId, onPick) {
    container.innerHTML = "";
    items.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "swatch";
      btn.textContent = item.label;
      btn.setAttribute("role", "option");
      btn.setAttribute("aria-selected", item.id === selectedId ? "true" : "false");
      if (item.stops && item.gradient) {
        btn.style.background = `linear-gradient(135deg, ${item.stops.map((c) => `rgb(${c.join(",")})`).join(",")})`;
      } else if (item.stops) {
        btn.style.background = `linear-gradient(135deg, rgb(${item.stops[1].join(",")}), rgb(${item.stops[0].join(",")}))`;
      } else if (item.twoTone) {
        btn.style.background = `linear-gradient(180deg, rgb(${item.twoTone[0].join(",")}), rgb(${item.twoTone[1].join(",")}))`;
      } else if (item.color) {
        btn.style.background = `rgb(${item.color.join(",")})`;
        if (item.color[0] + item.color[1] + item.color[2] > 520) {
          btn.style.color = "#2a2118";
          btn.style.textShadow = "none";
        }
      } else if (item.fill) {
        btn.style.background = `rgba(${item.fill.join(",")}, 0.92)`;
      } else {
        btn.style.background = "linear-gradient(135deg, #f0d48a, #c4923a)";
        btn.style.color = "#2a2118";
        btn.style.textShadow = "none";
      }
      btn.addEventListener("click", () => onPick(item.id));
      container.appendChild(btn);
    });
  }

  function renderSwatches() {
    const pickBorder = (id) => {
      state.borderId = id;
      loadLayer("border", id);
      renderSwatches();
      scheduleRender();
    };
    fillSwatches(document.getElementById("borderSwatches"), BORDERS, state.borderId, pickBorder);
    fillSwatches(document.getElementById("twoToneSwatches"), TWO_TONE_BORDERS, state.borderId, pickBorder);
    fillSwatches(document.getElementById("panelSwatches"), PANELS, state.panelId, (id) => {
      state.panelId = id;
      loadLayer("panel", id);
      renderSwatches();
      scheduleRender();
    });
  }

  function fieldLabel(key) {
    return ({
      title: "Title",
      hp: "HP year",
      inset_line1: "Inset line 1",
      inset_line2: "Inset line 2",
      ability_title: "Ability title",
      ability_text: "Ability text",
      attack_title: "Attack title",
      attack_text: "Attack text",
      message: "Bottom message"
    })[key];
  }

  function buildTextFields() {
    const root = document.getElementById("textFields");
    root.innerHTML = "";
    Object.keys(DEFAULTS).forEach((key) => {
      const wrap = document.createElement("div");
      wrap.className = "field";
      const label = document.createElement("label");
      label.htmlFor = "select-" + key;
      label.textContent = fieldLabel(key);
      const select = document.createElement("select");
      select.id = "select-" + key;
      const own = document.createElement("option");
      own.value = WRITE_OWN;
      own.textContent = WRITE_OWN;
      select.appendChild(own);
      SAMPLES[key].forEach((sample) => {
        const opt = document.createElement("option");
        opt.value = sample;
        opt.textContent = sample;
        select.appendChild(opt);
      });
      select.value = SAMPLES[key].includes(state.text[key]) ? state.text[key] : WRITE_OWN;
      const input = key === "ability_text" || key === "attack_text" || key === "message"
        ? document.createElement("textarea")
        : document.createElement("input");
      input.id = "input-" + key;
      input.value = state.text[key];
      select.addEventListener("change", () => {
        state.choice[key] = select.value;
        if (select.value === WRITE_OWN) {
          input.focus();
          return;
        }
        state.text[key] = select.value;
        input.value = select.value;
        scheduleRender();
      });
      input.addEventListener("input", () => {
        state.text[key] = input.value;
        state.choice[key] = SAMPLES[key].includes(input.value) ? input.value : WRITE_OWN;
        select.value = state.choice[key];
        scheduleRender();
      });
      wrap.append(label, select, input);
      root.appendChild(wrap);
    });
  }

  const SUBMIT_WAIT_LINES = [
    "Uploading your photo…",
    "Working on your card…",
    "Nearly there…",
    "Hang tight, almost done…"
  ];

  function startSubmitWait(status) {
    let index = 0;
    const paint = () => {
      status.textContent = "";
      const wrap = document.createElement("span");
      wrap.className = "submit-wait";
      const spinner = document.createElement("span");
      spinner.className = "submit-spinner";
      spinner.setAttribute("aria-hidden", "true");
      const label = document.createElement("span");
      label.textContent = SUBMIT_WAIT_LINES[index];
      wrap.append(spinner, label);
      status.appendChild(wrap);
    };
    paint();
    const timer = setInterval(() => {
      if (index < SUBMIT_WAIT_LINES.length - 1) index += 1;
      else index = index === SUBMIT_WAIT_LINES.length - 1 ? SUBMIT_WAIT_LINES.length - 2 : SUBMIT_WAIT_LINES.length - 1;
      paint();
    }, 10000);
    return () => clearInterval(timer);
  }

  async function submitOrder() {
    const status = document.getElementById("submitStatus");
    const btn = document.getElementById("submitBtn");
    if (btn.disabled) return;
    if (!state.image || state.usingSample) {
      status.textContent = "Please upload a photo.";
      return;
    }
    btn.disabled = true;
    const stopWait = startSubmitWait(status);
    const params = new URLSearchParams(location.search);
    const isTest = params.get("test") === "1" || /test/i.test(state.text.title);
    const testFlag = makeOrderRef(isTest);
    try {
      if (!state.originalBlob) throw new Error("Photo copy missing");
      const cropBlob = await exportCropBlob();
      if (!cropBlob) throw new Error("Crop export failed");
      const cropBytes = await blobToSignedBytes(cropBlob);
      const originalBytes = await blobToSignedBytes(state.originalBlob);
      const filenameBase = `${testFlag ? "TEST " : ""}LovePoke Gold`;
      const payload = buildPayload("", cropBytes, originalBytes, filenameBase);
      payload.testOrder = Boolean(testFlag);
      payload.orderRef = "";
      const response = await fetch(SCRIPT_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload)
      });
      const result = await response.json();
      if (result.status !== "success") {
        throw new Error(result.message || "Submit failed");
      }
      stopWait();
      const shownRef = result.orderRef;
      if (!shownRef) {
        status.textContent = "Saved. The short order code needs the Apps Script redeploy before it can be shown.";
        window.__lastSubmit = { orderRef: "", result, payloadSummary: { filename: payload.filename, productType: payload.productType } };
        return;
      }
      document.getElementById("orderRef").textContent = shownRef;
      document.getElementById("confirmModal").hidden = false;
      status.textContent = result.sceneUrl
        ? "Saved. Use the order reference in your Etsy message."
        : "Saved. Use the order reference in your Etsy message.";
      window.__lastSubmit = { orderRef: shownRef, result, payloadSummary: { filename: payload.filename, productType: payload.productType } };
    } catch (err) {
      stopWait();
      status.textContent = "Please re-select your photo and try again";
    } finally {
      stopWait();
      btn.disabled = false;
    }
  }

  function readFileBuffer(file) {
    if (file.arrayBuffer) {
      return file.arrayBuffer().catch(() => readFileBufferWithReader(file));
    }
    return readFileBufferWithReader(file);
  }

  function readFileBufferWithReader(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error || new Error("Could not read photo"));
      reader.readAsArrayBuffer(file);
    });
  }

  function isHeic(file, type) {
    const name = (file && file.name) || "";
    return /image\/hei[cf]/i.test(type || "") || /\.hei[cf]$/i.test(name);
  }

  async function decodePhoto(blob) {
    if (window.createImageBitmap) {
      try {
        return await createImageBitmap(blob, { imageOrientation: "from-image" });
      } catch (err) {}
    }
    const url = URL.createObjectURL(blob);
    try {
      const img = await loadImage(url);
      if (img.decode) {
        try { await img.decode(); } catch (err) {}
      }
      return img;
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  function photoSize(img) {
    return {
      width: img.naturalWidth || img.width,
      height: img.naturalHeight || img.height
    };
  }

  async function storeChosenPhoto(file) {
    const buffer = await readFileBuffer(file);
    const sourceType = file.type || "image/jpeg";
    const sourceBlob = new Blob([buffer], { type: sourceType || "application/octet-stream" });
    const decoded = await decodePhoto(sourceBlob);
    const size = photoSize(decoded);
    const pixels = size.width * size.height;
    const longEdge = Math.max(size.width, size.height);
    const heic = isHeic(file, sourceType);
    const needsResize = longEdge > 3000 || pixels > 16000000;
    if (!heic && !needsResize) {
      return { image: decoded, blob: sourceBlob, mime: sourceType || "image/jpeg" };
    }
    let scale = 1;
    if (longEdge > 3000) scale = 3000 / longEdge;
    if (size.width * scale * size.height * scale > 16000000) {
      scale = Math.sqrt(16000000 / pixels);
    }
    const out = document.createElement("canvas");
    out.width = Math.max(1, Math.round(size.width * scale));
    out.height = Math.max(1, Math.round(size.height * scale));
    out.getContext("2d").drawImage(decoded, 0, 0, out.width, out.height);
    if (decoded.close) decoded.close();
    const blob = await canvasToBlob(out, "image/jpeg", 0.92);
    const previewUrl = URL.createObjectURL(blob);
    try {
      const image = await loadImage(previewUrl);
      return { image, blob, mime: "image/jpeg" };
    } finally {
      URL.revokeObjectURL(previewUrl);
    }
  }

  function fitMobileViewport() {
    if (!window.matchMedia("(max-width: 859px)").matches) return;
    if (window.CSS && CSS.supports && CSS.supports("height", "100svh")) {
      document.documentElement.style.removeProperty("--app-height");
      return;
    }
    document.documentElement.style.setProperty("--app-height", window.innerHeight + "px");
  }

  function bindDoubleTapGuard() {
    const DOUBLE_TAP_MS = 350;
    const DOUBLE_TAP_PX = 44;
    let lastTap = { t: 0, x: 0, y: 0 };

    function tapPoint(event) {
      const touch = event.changedTouches && event.changedTouches[0];
      if (!touch) return null;
      return { x: touch.clientX, y: touch.clientY };
    }

    function isDoubleTap(event) {
      const point = tapPoint(event);
      if (!point) return false;
      const dt = Date.now() - lastTap.t;
      const dist = Math.hypot(point.x - lastTap.x, point.y - lastTap.y);
      return dt > 0 && dt <= DOUBLE_TAP_MS && dist <= DOUBLE_TAP_PX;
    }

    document.addEventListener("touchstart", (event) => {
      if (event.touches.length === 1 && isDoubleTap(event)) event.preventDefault();
    }, { passive: false });

    document.addEventListener("touchend", (event) => {
      const point = tapPoint(event);
      if (!point) return;
      if (event.touches.length === 0 && isDoubleTap(event)) event.preventDefault();
      lastTap = { t: Date.now(), x: point.x, y: point.y };
    }, { passive: false });

    document.addEventListener("dblclick", (event) => {
      event.preventDefault();
    });
  }

  function bindCanvas() {
    const blockPageGesture = (event) => event.preventDefault();
    canvas.addEventListener("gesturestart", blockPageGesture);
    canvas.addEventListener("gesturechange", blockPageGesture);
    canvas.addEventListener("gestureend", blockPageGesture);
    document.querySelector(".preview-pane").addEventListener("gesturestart", blockPageGesture);
    document.querySelector(".preview-pane").addEventListener("gesturechange", blockPageGesture);
    document.querySelector(".preview-pane").addEventListener("gestureend", blockPageGesture);
    canvas.addEventListener("pointerdown", (event) => {
      hideCropHint(false);
      try { canvas.setPointerCapture(event.pointerId); } catch (err) {}
      state.pointers.set(event.pointerId, canvasPoint(event));
      if (state.pointers.size === 1) {
        state.dragging = true;
        const p = canvasPoint(event);
        state.lastX = p.x;
        state.lastY = p.y;
      } else if (state.pointers.size === 2) {
        const pts = [...state.pointers.values()];
        state.pinchStart = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        state.pinchScale = state.scale;
      }
    });
    canvas.addEventListener("pointermove", (event) => {
      if (!state.pointers.has(event.pointerId)) return;
      state.pointers.set(event.pointerId, canvasPoint(event));
      if (state.pointers.size === 2) {
        const pts = [...state.pointers.values()];
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (state.pinchStart > 0) {
          state.scale = Math.max(state.minScale, Math.min(state.minScale * 3, state.pinchScale * (dist / state.pinchStart)));
          clampPan();
          scheduleRender();
        }
        return;
      }
      if (!state.dragging) return;
      const p = canvasPoint(event);
      state.tx += p.x - state.lastX;
      state.ty += p.y - state.lastY;
      state.lastX = p.x;
      state.lastY = p.y;
      clampPan();
      scheduleRender();
    });
    const endPointer = (event) => {
      state.pointers.delete(event.pointerId);
      if (state.pointers.size === 0) state.dragging = false;
    };
    canvas.addEventListener("pointerup", endPointer);
    canvas.addEventListener("pointercancel", endPointer);
    canvas.addEventListener("wheel", (event) => {
      event.preventDefault();
      hideCropHint(false);
      const next = state.scale * (event.deltaY < 0 ? 1.05 : 0.95);
      state.scale = Math.max(state.minScale, Math.min(state.minScale * 3, next));
      clampPan();
      scheduleRender();
    }, { passive: false });
  }

  async function init() {
    bindDoubleTapGuard();
    fitMobileViewport();
    window.addEventListener("resize", fitMobileViewport);
    window.addEventListener("orientationchange", fitMobileViewport);
    await document.fonts.ready;
    await Promise.all([
      document.fonts.load('700 44px "Fredoka"'),
      document.fonts.load('600 18px "Poppins"'),
      document.fonts.load('700 19px "Lato"')
    ]);
    sampleImg.src = "assets/anime_couple_blossom_spin.png";
    const chrome = loadLayer("chrome");
    const gold = loadLayer("border", "gold");
    const maroon = loadLayer("panel", "maroon");
    await Promise.all([
      new Promise((res, rej) => { sampleImg.onload = res; sampleImg.onerror = rej; }),
      new Promise((res, rej) => { chrome.onload = res; chrome.onerror = rej; if (chrome.complete && chrome.naturalWidth) res(); }),
      new Promise((res, rej) => { gold.onload = res; gold.onerror = rej; if (gold.complete && gold.naturalWidth) res(); }),
      new Promise((res, rej) => { maroon.onload = res; maroon.onerror = rej; if (maroon.complete && maroon.naturalWidth) res(); })
    ]);
    chromeImg = chrome;
    drawnBorder = gold;
    drawnPanel = maroon;
    overlayReady = true;
    BORDERS.concat(TWO_TONE_BORDERS).forEach((border) => loadLayer("border", border.id));
    PANELS.forEach((panel) => loadLayer("panel", panel.id));
    state.image = sampleImg;
    coverFit(sampleImg);
    renderSwatches();
    buildTextFields();
    bindCanvas();
    render();

    document.getElementById("surpriseMe").addEventListener("click", () => {
      const pick = VALENTINE_SETS[Math.floor(Math.random() * VALENTINE_SETS.length)];
      Object.keys(pick).forEach((key) => {
        state.text[key] = pick[key];
        state.choice[key] = pick[key];
        const input = document.getElementById("input-" + key);
        const select = document.getElementById("select-" + key);
        if (input) input.value = pick[key];
        if (select) select.value = SAMPLES[key].includes(pick[key]) ? pick[key] : WRITE_OWN;
      });
      scheduleRender();
    });
    document.getElementById("resetCrop").addEventListener("click", () => {
      if (state.image) coverFit(state.image);
      scheduleRender();
    });
    document.getElementById("photoInput").addEventListener("change", async (event) => {
      const file = event.target.files && event.target.files[0];
      if (!file) return;
      const status = document.getElementById("photoStatus");
      status.textContent = "Reading photo…";
      try {
        const stored = await storeChosenPhoto(file);
        state.image = stored.image;
        state.originalBlob = stored.blob;
        state.originalMime = stored.mime;
        state.usingSample = false;
        coverFit(stored.image);
        status.textContent = "Photo loaded. Drag to move and pinch or scroll to zoom, so the faces sit clear of the text boxes.";
        showCropHint();
        scheduleRender();
      } catch (err) {
        status.textContent = "Please re-select your photo and try again";
      }
    });
    document.getElementById("submitBtn").addEventListener("click", submitOrder);
    document.getElementById("closeModal").addEventListener("click", () => {
      document.getElementById("confirmModal").hidden = true;
    });
    document.getElementById("copyRef").addEventListener("click", async () => {
      const ref = document.getElementById("orderRef").textContent;
      try { await navigator.clipboard.writeText(ref); } catch (e) {}
    });
  }

  window.LovePokeGold = { render, state, exportCropBlob, buildPayload, ZONES, DEFAULTS };
  init().catch((err) => {
    document.getElementById("submitStatus").textContent = "Could not start the designer: " + err.message;
  });
})();
