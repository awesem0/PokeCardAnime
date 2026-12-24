(() => {
  const CARD_W = 637;
  const CARD_H = 1015;
  const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxeSJPSXAuVuCs6Ar1GXo1JPdRNmAzmj_fZu9mKaf1_ZrQQ6NbzVHc86VwgWqLuMmgo/exec";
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
    title: ["Forever Love", "Soulmates", "My Always", "Two Hearts", "Us, Always"],
    hp: ["2027", "2026", "2025", "10", "25"],
    inset_line1: ["Happy Valentine's Day", "Merry Christmas, my love", "Happy Anniversary", "Happy Birthday, darling", "To the one I adore"],
    inset_line2: ["For my favourite person", "You are my home", "Still choosing you", "My favourite hello", "Love you endlessly"],
    ability_title: ["Our Love Story", "Heartfelt Promise", "Quiet Forever", "Christmas Magic", "Birthday Wish"],
    ability_text: [
      "You're my favourite adventure, my calm, my everything. Here's to us, growing, laughing and loving endlessly.",
      "Roses fade, but the way you love me stays. Happy Valentine's Day, my heart.",
      "Another year of us, and I would choose you in every lifetime.",
      "Under the winter lights I found my forever. Merry Christmas, my love.",
      "Today the world celebrates you. I celebrate you every day."
    ],
    attack_title: ["Sweet Moments", "Always You", "Soft Forever", "Starlit Vow", "Morning Light"],
    attack_text: [
      "Every ordinary day turns to magic with you. Grateful for today and all the tomorrows ahead.",
      "If I had a flower for every time I thought of you, I could walk through my garden forever.",
      "You are my today and all of my tomorrows.",
      "In your arms I found the place my heart was looking for.",
      "Merry Christmas to the love that makes every season feel like home."
    ],
    message: [
      "Happy Valentine's Day, my irreplaceable",
      "Merry Christmas, my favourite person",
      "Happy anniversary, still yours",
      "Happy birthday, my love",
      "Forever yours, today and always"
    ]
  };

  const BORDERS = [
    { id: "gold", label: "Gold", stops: null },
    { id: "silver", label: "Silver", stops: [[168, 172, 180], [236, 238, 242], [120, 126, 136]] },
    { id: "rose-gold", label: "Rose gold", stops: [[184, 110, 98], [242, 196, 180], [140, 74, 68]] },
    { id: "copper", label: "Copper", stops: [[168, 84, 42], [232, 150, 92], [112, 52, 24]] },
    { id: "pink", label: "Pink", stops: [[214, 92, 132], [255, 186, 206], [156, 48, 88]] },
    { id: "red", label: "Red", stops: [[168, 28, 42], [232, 86, 92], [104, 12, 24]] },
    { id: "purple", label: "Purple", stops: [[112, 52, 156], [196, 140, 230], [68, 24, 104]] },
    { id: "lilac", label: "Lilac", stops: [[156, 124, 196], [226, 206, 242], [104, 76, 148]] },
    { id: "teal", label: "Teal", stops: [[28, 128, 128], [120, 214, 206], [12, 78, 82]] },
    { id: "ice-blue", label: "Ice blue", stops: [[92, 156, 196], [198, 230, 246], [48, 96, 140]] },
    { id: "emerald", label: "Emerald", stops: [[24, 122, 78], [110, 206, 150], [10, 74, 46]] },
    { id: "black-chrome", label: "Black chrome", stops: [[42, 42, 48], [168, 170, 178], [16, 16, 20]] },
    { id: "pink-purple", label: "Pink-purple", gradient: true, stops: [[230, 90, 150], [150, 80, 210]] },
    { id: "sunset", label: "Sunset", gradient: true, stops: [[255, 140, 70], [230, 60, 110], [120, 50, 160]] },
    { id: "rainbow-holo", label: "Rainbow holo", gradient: true, stops: [[255, 120, 160], [255, 210, 90], [90, 210, 160], [90, 160, 255], [190, 120, 255]] },
    { id: "ocean", label: "Ocean", gradient: true, stops: [[40, 170, 190], [30, 90, 180], [20, 50, 120]] }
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
    originalFile: null,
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
  const overlayImg = new Image();
  const sampleImg = new Image();
  let overlayReady = false;
  let recolorCache = { key: "", canvas: null };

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
    document.getElementById("zoomRange").min = String(scale);
    document.getElementById("zoomRange").max = String(scale * 3);
    document.getElementById("zoomRange").value = String(scale);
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

  function recolorOverlay() {
    const key = state.borderId + "|" + state.panelId;
    if (recolorCache.key === key && recolorCache.canvas) return recolorCache.canvas;
    const border = BORDERS.find((b) => b.id === state.borderId);
    const panel = PANELS.find((p) => p.id === state.panelId);
    const off = document.createElement("canvas");
    off.width = CARD_W;
    off.height = CARD_H;
    const octx = off.getContext("2d");
    octx.drawImage(overlayImg, 0, 0);
    if (border.id === "gold" && panel.id === "maroon") {
      recolorCache = { key, canvas: off };
      return off;
    }
    const image = octx.getImageData(0, 0, CARD_W, CARD_H);
    const d = image.data;
    for (let y = 0; y < CARD_H; y++) {
      for (let x = 0; x < CARD_W; x++) {
        const i = (y * CARD_W + x) * 4;
        const a = d[i + 3];
        if (a < 8) continue;
        const r = d[i], g = d[i + 1], b = d[i + 2];
        const edge = edgeDistance(x + 0.5, y + 0.5);
        const goldish = r > 90 && r >= g && g > b && (r - b) > 30;
        if (border.id !== "gold" && edge <= 28 && goldish) {
          const lum = (0.3 * r + 0.5 * g + 0.2 * b) / 255;
          let col;
          if (border.gradient) {
            const t = (x / CARD_W) * 0.55 + (y / CARD_H) * 0.45;
            col = sampleStops(border.stops, t);
          } else {
            col = sampleStops(border.stops, 1 - lum);
          }
          const shine = 0.55 + lum * 0.7;
          d[i] = Math.max(0, Math.min(255, col[0] * shine));
          d[i + 1] = Math.max(0, Math.min(255, col[1] * shine));
          d[i + 2] = Math.max(0, Math.min(255, col[2] * shine));
        } else if (panel.id !== "maroon" && PANEL_BOXES.some((box) => inBox(x, y, box))) {
          const maroonish = r > g && r > b && r < 170 && g < 90 && a < 230;
          const goldLine = r > 180 && g > 150 && b < 190 && a > 160;
          if (maroonish) {
            const lum = (r + g + b) / 3 / 50;
            d[i] = Math.max(0, Math.min(255, panel.fill[0] * (0.75 + lum * 0.4)));
            d[i + 1] = Math.max(0, Math.min(255, panel.fill[1] * (0.75 + lum * 0.4)));
            d[i + 2] = Math.max(0, Math.min(255, panel.fill[2] * (0.75 + lum * 0.4)));
          } else if (goldLine && border.id !== "gold") {
            const lum = (0.3 * r + 0.5 * g + 0.2 * b) / 255;
            const col = border.gradient ? sampleStops(border.stops, 0.4) : sampleStops(border.stops, 0.35);
            d[i] = Math.min(255, col[0] * (0.7 + lum * 0.5));
            d[i + 1] = Math.min(255, col[1] * (0.7 + lum * 0.5));
            d[i + 2] = Math.min(255, col[2] * (0.7 + lum * 0.5));
          }
        }
      }
    }
    octx.putImageData(image, 0, 0);
    recolorCache = { key, canvas: off };
    return off;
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

  function render() {
    ctx.clearRect(0, 0, CARD_W, CARD_H);
    ctx.save();
    roundRectPath(ctx, 0, 0, CARD_W, CARD_H, 38);
    ctx.clip();
    drawArt(ctx);
    if (overlayReady) ctx.drawImage(recolorOverlay(), 0, 0);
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
    return new Promise((resolve) => out.toBlob(resolve, "image/png"));
  }

  async function blobToSignedBytes(blob) {
    const buffer = await blob.arrayBuffer();
    return Array.from(new Int8Array(buffer));
  }

  function makeOrderRef(isTest) {
    const stamp = new Date().toISOString().replace(/[-:TZ.]/g, "").slice(0, 14);
    const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
    return `${isTest ? "TEST-" : ""}LG-${stamp}-${rand}`;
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
      originalMimeType: state.originalFile ? state.originalFile.type || "image/jpeg" : "image/png",
      originalFilename: `${filenameBase} original.${state.originalFile && state.originalFile.type === "image/png" ? "png" : "jpg"}`,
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
    fillSwatches(document.getElementById("borderSwatches"), BORDERS, state.borderId, (id) => {
      state.borderId = id;
      renderSwatches();
      render();
    });
    fillSwatches(document.getElementById("panelSwatches"), PANELS, state.panelId, (id) => {
      state.panelId = id;
      renderSwatches();
      render();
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
      input.hidden = select.value !== WRITE_OWN;
      select.addEventListener("change", () => {
        state.choice[key] = select.value;
        if (select.value === WRITE_OWN) {
          input.hidden = false;
          input.focus();
        } else {
          input.hidden = true;
          state.text[key] = select.value;
          input.value = select.value;
          render();
        }
      });
      input.addEventListener("input", () => {
        state.text[key] = input.value;
        render();
      });
      wrap.append(label, select, input);
      root.appendChild(wrap);
    });
  }

  async function submitOrder() {
    const status = document.getElementById("submitStatus");
    const btn = document.getElementById("submitBtn");
    if (!state.image || state.usingSample) {
      status.textContent = "Please upload a photo.";
      return;
    }
    btn.disabled = true;
    status.textContent = "Submitting…";
    const params = new URLSearchParams(location.search);
    const isTest = params.get("test") === "1" || /test/i.test(state.text.title);
    const orderRef = makeOrderRef(isTest);
    try {
      const cropBlob = await exportCropBlob();
      const cropBytes = await blobToSignedBytes(cropBlob);
      let originalBytes = cropBytes;
      if (state.originalFile) {
        originalBytes = await blobToSignedBytes(state.originalFile);
      } else {
        const sampleBlob = await fetch("assets/anime_couple_blossom_spin.png").then((r) => r.blob());
        originalBytes = await blobToSignedBytes(sampleBlob);
      }
      const filenameBase = `${orderRef} LovePoke Gold`;
      const payload = buildPayload(orderRef, cropBytes, originalBytes, filenameBase);
      const response = await fetch(SCRIPT_URL, {
        method: "POST",
        body: JSON.stringify(payload)
      });
      const result = await response.json();
      if (result.status !== "success") {
        throw new Error(result.message || "Submit failed");
      }
      const shownRef = result.orderRef || orderRef;
      document.getElementById("orderRef").textContent = shownRef;
      document.getElementById("confirmModal").hidden = false;
      status.textContent = result.sceneUrl
        ? "Saved. Use the order reference in your Etsy message."
        : "Saved. Use the order reference in your Etsy message.";
      window.__lastSubmit = { orderRef: shownRef, result, payloadSummary: { filename: payload.filename, productType: payload.productType } };
    } catch (err) {
      status.textContent = "Error: " + err.message;
    } finally {
      btn.disabled = false;
    }
  }

  function bindCanvas() {
    canvas.addEventListener("pointerdown", (event) => {
      canvas.setPointerCapture(event.pointerId);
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
          document.getElementById("zoomRange").value = String(state.scale);
          clampPan();
          render();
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
      render();
    });
    const endPointer = (event) => {
      state.pointers.delete(event.pointerId);
      if (state.pointers.size === 0) state.dragging = false;
    };
    canvas.addEventListener("pointerup", endPointer);
    canvas.addEventListener("pointercancel", endPointer);
    canvas.addEventListener("wheel", (event) => {
      event.preventDefault();
      const next = state.scale * (event.deltaY < 0 ? 1.05 : 0.95);
      state.scale = Math.max(state.minScale, Math.min(state.minScale * 3, next));
      document.getElementById("zoomRange").value = String(state.scale);
      clampPan();
      render();
    }, { passive: false });
  }

  async function init() {
    await document.fonts.ready;
    await Promise.all([
      document.fonts.load('700 44px "Fredoka"'),
      document.fonts.load('600 18px "Poppins"'),
      document.fonts.load('700 19px "Lato"')
    ]);
    overlayImg.src = "assets/overlay_master_gold.png";
    sampleImg.src = "assets/anime_couple_blossom_spin.png";
    await Promise.all([
      new Promise((res, rej) => { overlayImg.onload = res; overlayImg.onerror = rej; }),
      new Promise((res, rej) => { sampleImg.onload = res; sampleImg.onerror = rej; })
    ]);
    overlayReady = true;
    state.image = sampleImg;
    coverFit(sampleImg);
    renderSwatches();
    buildTextFields();
    bindCanvas();
    render();

    document.getElementById("zoomRange").addEventListener("input", (event) => {
      state.scale = Number(event.target.value);
      clampPan();
      render();
    });
    document.getElementById("resetCrop").addEventListener("click", () => {
      if (state.image) coverFit(state.image);
      render();
    });
    document.getElementById("photoInput").addEventListener("change", async (event) => {
      const file = event.target.files && event.target.files[0];
      if (!file) return;
      const url = URL.createObjectURL(file);
      const img = await loadImage(url);
      state.image = img;
      state.originalFile = file;
      state.usingSample = false;
      coverFit(img);
      document.getElementById("photoStatus").textContent = "Photo loaded. Drag and zoom so the faces sit clear of the text boxes.";
      render();
    });
    document.getElementById("submitBtn").addEventListener("click", submitOrder);
    document.getElementById("closeModal").addEventListener("click", () => {
      document.getElementById("confirmModal").hidden = true;
    });
    document.getElementById("copyRef").addEventListener("click", async () => {
      const ref = document.getElementById("orderRef").textContent;
      try { await navigator.clipboard.writeText(ref); } catch (e) {}
    });
    bindPinnedPreview();
  }

  function bindPinnedPreview() {
    const pane = document.querySelector(".preview-pane");
    const sync = () => {
      const mobile = window.innerWidth < 860;
      if (!mobile) {
        document.body.classList.remove("preview-pinned");
        return;
      }
      const pinned = window.scrollY > 24 && pane.getBoundingClientRect().top <= 1;
      document.body.classList.toggle("preview-pinned", pinned);
    };
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    sync();
  }

  window.LovePokeGold = { render, state, exportCropBlob, buildPayload, ZONES, DEFAULTS };
  init().catch((err) => {
    document.getElementById("submitStatus").textContent = "Could not start the designer: " + err.message;
  });
})();
