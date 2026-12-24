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
    { id: "lagoon", label: "Lagoon", twoTone: [[118, 234, 169], [3, 107, 110]] }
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
          scheduleRender();
        }
      });
      input.addEventListener("input", () => {
        state.text[key] = input.value;
        scheduleRender();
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
    const testFlag = makeOrderRef(isTest);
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
      const filenameBase = `${testFlag ? "TEST " : ""}LovePoke Gold`;
      const payload = buildPayload("", cropBytes, originalBytes, filenameBase);
      payload.testOrder = Boolean(testFlag);
      payload.orderRef = "";
      const response = await fetch(SCRIPT_URL, {
        method: "POST",
        body: JSON.stringify(payload)
      });
      const result = await response.json();
      if (result.status !== "success") {
        throw new Error(result.message || "Submit failed");
      }
      const shownRef = result.orderRef;
      if (!shownRef) throw new Error("The order was saved, but the short order code needs the Apps Script redeploy before it can be shown.");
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
      const next = state.scale * (event.deltaY < 0 ? 1.05 : 0.95);
      state.scale = Math.max(state.minScale, Math.min(state.minScale * 3, next));
      document.getElementById("zoomRange").value = String(state.scale);
      clampPan();
      scheduleRender();
    }, { passive: false });
  }

  async function init() {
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

    document.getElementById("zoomRange").addEventListener("input", (event) => {
      state.scale = Number(event.target.value);
      clampPan();
      scheduleRender();
    });
    document.getElementById("resetCrop").addEventListener("click", () => {
      if (state.image) coverFit(state.image);
      scheduleRender();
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
      scheduleRender();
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
    const sentinel = document.getElementById("pinSentinel");
    const stick = document.getElementById("previewStick");
    const scaleEl = document.getElementById("previewScale");
    const zoom = document.querySelector(".zoom-label");
    let pinned = false;
    let lockedWidth = window.innerWidth;
    let lockedVh = Math.round((window.visualViewport && window.visualViewport.height) || window.innerHeight);

    function measurePreviewMetrics() {
      if (window.innerWidth >= 860) return;
      const wasPinned = document.body.classList.contains("preview-pinned");
      if (wasPinned) document.body.classList.remove("preview-pinned");
      const fullH = Math.ceil(stick.getBoundingClientRect().height);
      const cardH = Math.ceil(scaleEl.getBoundingClientRect().height);
      const zoomH = Math.ceil(zoom.getBoundingClientRect().height);
      const cardPinH = Math.round(lockedVh * 0.42);
      const scale = Math.max(0.45, Math.min(1, cardPinH / Math.max(cardH, 1)));
      const pinH = Math.ceil(cardPinH + zoomH + 22);
      const root = document.documentElement;
      root.style.setProperty("--preview-full-h", fullH + "px");
      root.style.setProperty("--preview-pin-h", pinH + "px");
      root.style.setProperty("--preview-card-pin-h", cardPinH + "px");
      root.style.setProperty("--preview-scale", String(scale));
      if (wasPinned) document.body.classList.add("preview-pinned");
    }

    function setPinned(next) {
      if (window.innerWidth >= 860) next = false;
      if (next === pinned) return;
      pinned = next;
      document.body.classList.toggle("preview-pinned", pinned);
    }

    measurePreviewMetrics();

    const observer = new IntersectionObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      if (window.innerWidth >= 860) {
        setPinned(false);
        return;
      }
      if (!pinned && !entry.isIntersecting && window.scrollY > 36) setPinned(true);
      else if (pinned && entry.isIntersecting && window.scrollY < 12) setPinned(false);
    }, { threshold: 0, rootMargin: "0px" });
    observer.observe(sentinel);

    window.addEventListener("resize", () => {
      if (window.innerWidth === lockedWidth) return;
      lockedWidth = window.innerWidth;
      lockedVh = Math.round((window.visualViewport && window.visualViewport.height) || window.innerHeight);
      measurePreviewMetrics();
      if (lockedWidth >= 860) setPinned(false);
    }, { passive: true });
    window.addEventListener("orientationchange", () => {
      lockedWidth = window.innerWidth;
      lockedVh = Math.round((window.visualViewport && window.visualViewport.height) || window.innerHeight);
      measurePreviewMetrics();
    }, { passive: true });
  }

  window.LovePokeGold = { render, state, exportCropBlob, buildPayload, ZONES, DEFAULTS };
  init().catch((err) => {
    document.getElementById("submitStatus").textContent = "Could not start the designer: " + err.message;
  });
})();
