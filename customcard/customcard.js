(() => {
  const LAND_W = 1011;
  const LAND_H = 638;
  const PORT_W = 638;
  const PORT_H = 1011;
  const SAFE_MM = 1.5;
  const CARD_MM_LONG = 85.6;
  const AUTOSAVE_KEY = "customcard-draft-v1";
  const TIPS_KEY = "customcard-tips-seen";
  // Live LovePoke Gold Apps Script. CustomCard reuses this deployed web app.
  const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzYJPT6YLTYpMx0O9-T8BaDNQHFBZUw581jJrI7U9XzbuYlKYTipnpf8PQT8frRo2Bp/exec";

  const FONTS = [
    { id: "Inter", group: "Sans" }, { id: "Roboto", group: "Sans" }, { id: "Montserrat", group: "Sans" },
    { id: "Poppins", group: "Sans" }, { id: "Nunito", group: "Sans" }, { id: "Oswald", group: "Sans" },
    { id: "Source Sans 3", group: "Sans" }, { id: "Work Sans", group: "Sans" }, { id: "Fredoka", group: "Sans" },
    { id: "Playfair Display", group: "Serif" }, { id: "Merriweather", group: "Serif" }, { id: "Lora", group: "Serif" },
    { id: "Libre Baskerville", group: "Serif" }, { id: "EB Garamond", group: "Serif" }, { id: "Cormorant Garamond", group: "Serif" },
    { id: "Roboto Mono", group: "Mono" }, { id: "Space Mono", group: "Mono" }, { id: "IBM Plex Mono", group: "Mono" },
    { id: "Source Code Pro", group: "Mono" }, { id: "Share Tech Mono", group: "Mono" },
    { id: "Pacifico", group: "Handwriting" }, { id: "Dancing Script", group: "Handwriting" }, { id: "Great Vibes", group: "Handwriting" },
    { id: "Caveat", group: "Handwriting" }, { id: "Satisfy", group: "Handwriting" }, { id: "Sacramento", group: "Handwriting" },
    { id: "Bebas Neue", group: "Display" }, { id: "Anton", group: "Display" }, { id: "Abril Fatface", group: "Display" },
    { id: "Righteous", group: "Display" }, { id: "Bungee", group: "Display" }, { id: "Cinzel", group: "Display" },
    { id: "Black Ops One", group: "Stencil" }, { id: "Allerta Stencil", group: "Stencil" }, { id: "Stardos Stencil", group: "Stencil" },
    { id: "Orbitron", group: "Sci-fi" }, { id: "Audiowide", group: "Sci-fi" }, { id: "Exo 2", group: "Sci-fi" },
    { id: "Rajdhani", group: "Sci-fi" }, { id: "Special Elite", group: "Display" }, { id: "Pirata One", group: "Display" }
  ];

  const canvas = document.getElementById("cardCanvas");
  const ctx = canvas.getContext("2d", { colorSpace: "srgb", alpha: true });
  const imageCache = new Map();
  const svgCache = new Map();

  const state = {
    orientation: "landscape",
    side: "front",
    selectedId: null,
    front: emptySide(),
    back: emptySide(),
    history: [],
    future: [],
    pointers: new Map(),
    gesture: null,
    snap: { x: null, y: null }
  };

  function emptySide() {
    return {
      bg: { mode: "solid", color1: "#ffffff", color2: "#1d4e89", angle: 135, split: 0.38, opacity: 1, imageSrc: "" },
      layers: []
    };
  }

  function cardSize() {
    return state.orientation === "portrait" ? { w: PORT_W, h: PORT_H } : { w: LAND_W, h: LAND_H };
  }

  function currentSide() {
    return state.side === "back" ? state.back : state.front;
  }

  function uid(prefix) {
    return prefix + "-" + Math.random().toString(36).slice(2, 9);
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function snapshot() {
    return clone({
      orientation: state.orientation,
      side: state.side,
      selectedId: state.selectedId,
      front: state.front,
      back: state.back
    });
  }

  function restore(snap) {
    state.orientation = snap.orientation;
    state.side = snap.side;
    state.selectedId = snap.selectedId;
    state.front = snap.front;
    state.back = snap.back;
    syncCanvasSize();
    render();
    updateChrome();
  }

  function pushHistory() {
    state.history.push(snapshot());
    if (state.history.length > 60) state.history.shift();
    state.future = [];
    autosave();
  }

  function undo() {
    if (!state.history.length) return;
    state.future.push(snapshot());
    restore(state.history.pop());
    autosave();
  }

  function redo() {
    if (!state.future.length) return;
    state.history.push(snapshot());
    restore(state.future.pop());
    autosave();
  }

  function selectedLayer() {
    return currentSide().layers.find((layer) => layer.id === state.selectedId) || null;
  }

  function syncCanvasSize() {
    const size = cardSize();
    canvas.width = size.w;
    canvas.height = size.h;
    document.getElementById("cardStage").classList.toggle("is-portrait", state.orientation === "portrait");
    document.getElementById("orientBtn").textContent = state.orientation === "portrait" ? "Portrait" : "Landscape";
  }

  function loadHtmlImage(src) {
    const cached = imageCache.get(src);
    if (cached && cached.tagName === "IMG") return Promise.resolve(cached);
    if (cached && typeof cached.then === "function") return cached;
    const pending = new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        imageCache.set(src, img);
        resolve(img);
      };
      img.onerror = reject;
      img.src = src;
    });
    imageCache.set(src, pending);
    pending.catch(() => imageCache.delete(src));
    return pending;
  }

  function svgToImage(svg, key) {
    const cached = svgCache.get(key);
    if (cached && cached.tagName === "IMG") return Promise.resolve(cached);
    if (cached && typeof cached.then === "function") return cached;
    const url = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    const pending = loadHtmlImage(url).then((img) => {
      svgCache.set(key, img);
      return img;
    });
    svgCache.set(key, pending);
    return pending;
  }

  function hexToRgb(hex) {
    const raw = String(hex || "#000000").replace("#", "");
    const full = raw.length === 3 ? raw.split("").map((c) => c + c).join("") : raw;
    return {
      r: parseInt(full.slice(0, 2), 16) || 0,
      g: parseInt(full.slice(2, 4), 16) || 0,
      b: parseInt(full.slice(4, 6), 16) || 0
    };
  }

  function drawBackground(target, side, w, h) {
    const bg = side.bg;
    target.save();
    target.globalAlpha = bg.opacity == null ? 1 : bg.opacity;
    if (bg.mode === "transparent") {
      target.restore();
      return;
    }
    if (bg.mode === "image" && bg.imageSrc) {
      const img = imageCache.get(bg.imageSrc);
      if (img && img.tagName === "IMG" && (img.naturalWidth || img.width)) {
        const iw = img.naturalWidth || img.width;
        const ih = img.naturalHeight || img.height;
        const scale = Math.max(w / iw, h / ih);
        const dw = iw * scale;
        const dh = ih * scale;
        target.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
      } else {
        loadHtmlImage(bg.imageSrc).then((loaded) => {
          imageCache.set(bg.imageSrc, loaded);
          scheduleRender();
        }).catch(() => {});
        target.fillStyle = bg.color1 || "#ffffff";
        target.fillRect(0, 0, w, h);
      }
      target.restore();
      return;
    }
    if (bg.mode === "gradient") {
      const rad = ((bg.angle || 0) * Math.PI) / 180;
      const x = Math.cos(rad);
      const y = Math.sin(rad);
      const grd = target.createLinearGradient(w / 2 - x * w, h / 2 - y * h, w / 2 + x * w, h / 2 + y * h);
      grd.addColorStop(0, bg.color1);
      grd.addColorStop(1, bg.color2);
      target.fillStyle = grd;
      target.fillRect(0, 0, w, h);
    } else if (bg.mode === "split" || bg.mode === "diagonal") {
      target.fillStyle = bg.color1;
      target.fillRect(0, 0, w, h);
      target.save();
      target.beginPath();
      const split = Math.max(0.05, Math.min(0.95, bg.split == null ? 0.4 : bg.split));
      if (bg.mode === "split") {
        const rad = ((bg.angle || 90) * Math.PI) / 180;
        target.translate(w / 2, h / 2);
        target.rotate(rad);
        target.rect(-w, -h, w * 2, h * 2 * split);
      } else {
        const rad = ((bg.angle || 35) * Math.PI) / 180;
        target.translate(w / 2, h / 2);
        target.rotate(rad);
        target.rect(-w * 2, -h * 2, w * 4, h * 2 * split * 2);
      }
      target.fillStyle = bg.color2;
      target.fill();
      target.restore();
    } else {
      target.fillStyle = bg.color1 || "#ffffff";
      target.fillRect(0, 0, w, h);
    }
    target.restore();
  }

  function wrapText(context, text, maxWidth) {
    const paragraphs = String(text || "").split("\n");
    const lines = [];
    paragraphs.forEach((para) => {
      const words = para.split(/\s+/).filter(Boolean);
      if (!words.length) {
        lines.push("");
        return;
      }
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
    });
    return lines;
  }

  function drawText(target, layer) {
    const weight = layer.bold ? "700" : "500";
    const italic = layer.italic ? "italic " : "";
    target.font = `${italic}${weight} ${layer.size}px "${layer.font}", sans-serif`;
    target.textBaseline = "top";
    target.textAlign = layer.align || "left";
    if (layer.letterSpacing) target.letterSpacing = layer.letterSpacing + "px";
    const lines = wrapText(target, layer.text, layer.w);
    const lineH = layer.size * (layer.lineHeight || 1.15);
    let x = 0;
    if (layer.align === "center") x = layer.w / 2;
    if (layer.align === "right") x = layer.w;
    lines.forEach((line, i) => {
      const y = i * lineH;
      if (layer.shadow) {
        target.fillStyle = "rgba(0,0,0,0.35)";
        target.fillText(line, x + 2, y + 2);
      }
      if (layer.outlineWidth) {
        target.lineJoin = "round";
        target.strokeStyle = layer.outlineColor || "#ffffff";
        target.lineWidth = layer.outlineWidth * 2;
        target.strokeText(line, x, y);
      }
      target.fillStyle = layer.color || "#142033";
      target.fillText(line, x, y);
    });
    target.letterSpacing = "0px";
  }

  function clipFrame(target, layer) {
    target.beginPath();
    if (layer.frame === "circle") {
      target.ellipse(layer.w / 2, layer.h / 2, layer.w / 2, layer.h / 2, 0, 0, Math.PI * 2);
    } else if (layer.frame === "arch") {
      const r = layer.w / 2;
      target.moveTo(0, layer.h);
      target.lineTo(0, r);
      target.arc(r, r, r, Math.PI, 0);
      target.lineTo(layer.w, layer.h);
      target.closePath();
    } else {
      target.rect(0, 0, layer.w, layer.h);
    }
    target.clip();
  }

  async function ensureLayerAsset(layer) {
    if (layer.type === "image" && layer.src) await loadHtmlImage(layer.src);
    if (layer.type === "frame" && layer.src) await loadHtmlImage(layer.src);
    if (layer.type === "artifact") {
      const svg = window.CustomCardArtifacts.render(layer.artifactId, { text: layer.artifactText, color: layer.color });
      await svgToImage(svg, layer.artifactId + "|" + (layer.artifactText || "") + "|" + (layer.color || ""));
    }
  }

  function drawLayer(target, layer) {
    target.save();
    target.globalAlpha = layer.opacity == null ? 1 : layer.opacity;
    target.translate(layer.x + layer.w / 2, layer.y + layer.h / 2);
    target.rotate(((layer.rotation || 0) * Math.PI) / 180);
    target.translate(-layer.w / 2, -layer.h / 2);
    if (layer.type === "shape") {
      target.fillStyle = layer.fill || "#1d4e89";
      target.strokeStyle = layer.stroke || "transparent";
      target.lineWidth = layer.strokeWidth || 0;
      target.beginPath();
      if (layer.shape === "circle") target.ellipse(layer.w / 2, layer.h / 2, layer.w / 2, layer.h / 2, 0, 0, Math.PI * 2);
      else if (layer.shape === "triangle") {
        target.moveTo(layer.w / 2, 0);
        target.lineTo(layer.w, layer.h);
        target.lineTo(0, layer.h);
        target.closePath();
      } else if (layer.shape === "diamond") {
        target.moveTo(layer.w / 2, 0);
        target.lineTo(layer.w, layer.h / 2);
        target.lineTo(layer.w / 2, layer.h);
        target.lineTo(0, layer.h / 2);
        target.closePath();
      } else if (layer.shape === "round") {
        roundRect(target, 0, 0, layer.w, layer.h, Math.min(layer.w, layer.h) / 2);
      } else {
        target.rect(0, 0, layer.w, layer.h);
      }
      target.fill();
      if (layer.strokeWidth) target.stroke();
    } else if (layer.type === "text") {
      drawText(target, layer);
    } else if (layer.type === "image" && layer.src) {
      const img = resolvedImage(layer.src);
      if (img) target.drawImage(img, 0, 0, layer.w, layer.h);
    } else if (layer.type === "frame") {
      target.save();
      clipFrame(target, layer);
      target.fillStyle = layer.fill || "#d9d3c7";
      target.fillRect(0, 0, layer.w, layer.h);
      if (layer.src) {
        const img = resolvedImage(layer.src);
        if (img) {
          const iw = img.naturalWidth || img.width;
          const ih = img.naturalHeight || img.height;
          const scale = Math.max(layer.w / iw, layer.h / ih);
          const dw = iw * scale;
          const dh = ih * scale;
          target.drawImage(img, (layer.w - dw) / 2, (layer.h - dh) / 2, dw, dh);
        }
      }
      target.restore();
      target.strokeStyle = "#142033";
      target.lineWidth = 6;
      target.save();
      clipFrame(target, layer);
      target.stroke();
      target.restore();
    } else if (layer.type === "artifact") {
      const key = layer.artifactId + "|" + (layer.artifactText || "") + "|" + (layer.color || "");
      const cached = svgCache.get(key);
      if (cached && cached.tagName === "IMG") target.drawImage(cached, 0, 0, layer.w, layer.h);
      else {
        const svg = window.CustomCardArtifacts.render(layer.artifactId, { text: layer.artifactText, color: layer.color });
        svgToImage(svg, key).then(() => scheduleRender()).catch(() => {});
      }
    }
    target.restore();
  }

  function resolvedImage(src) {
    const cached = imageCache.get(src);
    if (cached && cached.tagName === "IMG") return cached;
    loadHtmlImage(src).then(() => scheduleRender()).catch(() => {});
    return null;
  }

  function roundRect(context, x, y, w, h, r) {
    context.moveTo(x + r, y);
    context.arcTo(x + w, y, x + w, y + h, r);
    context.arcTo(x + w, y + h, x, y + h, r);
    context.arcTo(x, y + h, x, y, r);
    context.arcTo(x, y, x + w, y, r);
    context.closePath();
  }

  function renderSide(target, side, w, h, guides) {
    target.clearRect(0, 0, w, h);
    drawBackground(target, side, w, h);
    side.layers.forEach((layer) => drawLayer(target, layer));
    if (guides) {
      const padX = Math.round((SAFE_MM / (w >= h ? 85.6 : 53.98)) * w);
      const padY = Math.round((SAFE_MM / (w >= h ? 53.98 : 85.6)) * h);
      target.save();
      target.strokeStyle = "rgba(29,78,137,0.85)";
      target.setLineDash([8, 6]);
      target.strokeRect(padX, padY, w - padX * 2, h - padY * 2);
      if (state.snap.x != null) {
        target.strokeStyle = "#d4af37";
        target.beginPath();
        target.moveTo(state.snap.x, 0);
        target.lineTo(state.snap.x, h);
        target.stroke();
      }
      if (state.snap.y != null) {
        target.beginPath();
        target.moveTo(0, state.snap.y);
        target.lineTo(w, state.snap.y);
        target.stroke();
      }
      target.restore();
    }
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
    const size = cardSize();
    renderSide(ctx, currentSide(), size.w, size.h, true);
    updateHandles();
  }

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    const size = cardSize();
    return {
      x: (event.clientX - rect.left) * (size.w / rect.width),
      y: (event.clientY - rect.top) * (size.h / rect.height)
    };
  }

  function hitLayer(x, y) {
    const layers = currentSide().layers;
    for (let i = layers.length - 1; i >= 0; i--) {
      const layer = layers[i];
      const cx = layer.x + layer.w / 2;
      const cy = layer.y + layer.h / 2;
      const rad = (-(layer.rotation || 0) * Math.PI) / 180;
      const dx = x - cx;
      const dy = y - cy;
      const lx = dx * Math.cos(rad) - dy * Math.sin(rad) + layer.w / 2;
      const ly = dx * Math.sin(rad) + dy * Math.cos(rad) + layer.h / 2;
      if (lx >= 0 && ly >= 0 && lx <= layer.w && ly <= layer.h) return layer;
    }
    return null;
  }

  function snapValue(value, targets, threshold) {
    let best = value;
    let guide = null;
    targets.forEach((t) => {
      if (Math.abs(value - t) <= threshold) {
        best = t;
        guide = t;
      }
    });
    return { value: best, guide };
  }

  function applySnap(layer) {
    const size = cardSize();
    const threshold = 8;
    const xs = [0, size.w / 2, size.w, size.w * 0.018, size.w * 0.982];
    const ys = [0, size.h / 2, size.h, size.h * 0.018, size.h * 0.982];
    currentSide().layers.forEach((other) => {
      if (other.id === layer.id) return;
      xs.push(other.x, other.x + other.w / 2, other.x + other.w);
      ys.push(other.y, other.y + other.h / 2, other.y + other.h);
    });
    const left = snapValue(layer.x, xs, threshold);
    const cx = snapValue(layer.x + layer.w / 2, xs, threshold);
    const right = snapValue(layer.x + layer.w, xs, threshold);
    if (left.guide != null) { layer.x = left.value; state.snap.x = left.guide; }
    else if (cx.guide != null) { layer.x = cx.value - layer.w / 2; state.snap.x = cx.guide; }
    else if (right.guide != null) { layer.x = right.value - layer.w; state.snap.x = right.guide; }
    else state.snap.x = null;
    const top = snapValue(layer.y, ys, threshold);
    const cy = snapValue(layer.y + layer.h / 2, ys, threshold);
    const bottom = snapValue(layer.y + layer.h, ys, threshold);
    if (top.guide != null) { layer.y = top.value; state.snap.y = top.guide; }
    else if (cy.guide != null) { layer.y = cy.value - layer.h / 2; state.snap.y = cy.guide; }
    else if (bottom.guide != null) { layer.y = bottom.value - layer.h; state.snap.y = bottom.guide; }
    else state.snap.y = null;
  }

  function updateHandles() {
    const box = document.getElementById("handles");
    const layer = selectedLayer();
    if (!layer) {
      box.hidden = true;
      return;
    }
    box.hidden = false;
    const size = cardSize();
    const place = (el, x, y) => {
      el.style.left = (x / size.w) * 100 + "%";
      el.style.top = (y / size.h) * 100 + "%";
    };
    place(box.querySelector(".nw"), layer.x, layer.y);
    place(box.querySelector(".ne"), layer.x + layer.w, layer.y);
    place(box.querySelector(".sw"), layer.x, layer.y + layer.h);
    place(box.querySelector(".se"), layer.x + layer.w, layer.y + layer.h);
    place(box.querySelector(".rot"), layer.x + layer.w / 2, layer.y - 22);
  }

  function pointerAngle(a, b) {
    return Math.atan2(b.y - a.y, b.x - a.x);
  }

  function bindCanvas() {
    const block = (event) => event.preventDefault();
    canvas.addEventListener("gesturestart", block);
    canvas.addEventListener("gesturechange", block);
    canvas.addEventListener("pointerdown", (event) => {
      canvas.setPointerCapture(event.pointerId);
      const p = canvasPoint(event);
      state.pointers.set(event.pointerId, p);
      const handle = event.target.closest && event.target.closest(".handle");
      if (handle && selectedLayer()) {
        pushHistory();
        state.gesture = { type: "handle", handle: handle.dataset.h, start: p, orig: clone(selectedLayer()) };
        return;
      }
      if (state.pointers.size === 1) {
        const hit = hitLayer(p.x, p.y);
        state.selectedId = hit ? hit.id : null;
        if (hit && !hit.locked) {
          pushHistory();
          state.gesture = { type: "drag", start: p, orig: clone(hit) };
        } else {
          state.gesture = null;
        }
        updateChrome();
        scheduleRender();
      } else if (state.pointers.size === 2 && selectedLayer() && !selectedLayer().locked) {
        const pts = [...state.pointers.values()];
        pushHistory();
        state.gesture = {
          type: "pinch",
          dist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y),
          angle: pointerAngle(pts[0], pts[1]),
          orig: clone(selectedLayer())
        };
      }
    });
    canvas.addEventListener("pointermove", (event) => {
      if (!state.pointers.has(event.pointerId)) return;
      const p = canvasPoint(event);
      state.pointers.set(event.pointerId, p);
      const layer = selectedLayer();
      if (!layer || !state.gesture) return;
      if (state.gesture.type === "drag" && state.pointers.size === 1) {
        layer.x = state.gesture.orig.x + (p.x - state.gesture.start.x);
        layer.y = state.gesture.orig.y + (p.y - state.gesture.start.y);
        applySnap(layer);
        scheduleRender();
      } else if (state.gesture.type === "pinch" && state.pointers.size === 2) {
        const pts = [...state.pointers.values()];
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        const angle = pointerAngle(pts[0], pts[1]);
        const scale = dist / Math.max(1, state.gesture.dist);
        const cx = state.gesture.orig.x + state.gesture.orig.w / 2;
        const cy = state.gesture.orig.y + state.gesture.orig.h / 2;
        layer.w = Math.max(24, state.gesture.orig.w * scale);
        layer.h = Math.max(24, state.gesture.orig.h * scale);
        layer.x = cx - layer.w / 2;
        layer.y = cy - layer.h / 2;
        layer.rotation = (state.gesture.orig.rotation || 0) + ((angle - state.gesture.angle) * 180) / Math.PI;
        scheduleRender();
      } else if (state.gesture.type === "handle") {
        const orig = state.gesture.orig;
        if (state.gesture.handle === "rot") {
          const cx = orig.x + orig.w / 2;
          const cy = orig.y + orig.h / 2;
          layer.rotation = (Math.atan2(p.y - cy, p.x - cx) * 180) / Math.PI + 90;
        } else {
          const dx = p.x - state.gesture.start.x;
          const dy = p.y - state.gesture.start.y;
          if (state.gesture.handle.includes("e")) layer.w = Math.max(24, orig.w + dx);
          if (state.gesture.handle.includes("s")) layer.h = Math.max(24, orig.h + dy);
          if (state.gesture.handle.includes("w")) {
            layer.w = Math.max(24, orig.w - dx);
            layer.x = orig.x + dx;
          }
          if (state.gesture.handle.includes("n")) {
            layer.h = Math.max(24, orig.h - dy);
            layer.y = orig.y + dy;
          }
        }
        scheduleRender();
      }
    });
    const end = (event) => {
      state.pointers.delete(event.pointerId);
      if (state.pointers.size === 0) {
        state.gesture = null;
        state.snap = { x: null, y: null };
        autosave();
        scheduleRender();
      }
    };
    canvas.addEventListener("pointerup", end);
    canvas.addEventListener("pointercancel", end);
    document.getElementById("handles").addEventListener("pointerdown", (event) => {
      const handle = event.target.closest(".handle");
      if (!handle || !selectedLayer()) return;
      event.preventDefault();
      const p = canvasPoint(event);
      pushHistory();
      state.gesture = { type: "handle", handle: handle.dataset.h, start: p, orig: clone(selectedLayer()) };
      const move = (ev) => {
        const layer = selectedLayer();
        if (!layer || !state.gesture || state.gesture.type !== "handle") return;
        const pt = canvasPoint(ev);
        const orig = state.gesture.orig;
        if (state.gesture.handle === "rot") {
          const cx = orig.x + orig.w / 2;
          const cy = orig.y + orig.h / 2;
          layer.rotation = (Math.atan2(pt.y - cy, pt.x - cx) * 180) / Math.PI + 90;
        } else {
          const dx = pt.x - state.gesture.start.x;
          const dy = pt.y - state.gesture.start.y;
          if (state.gesture.handle.includes("e")) layer.w = Math.max(24, orig.w + dx);
          if (state.gesture.handle.includes("s")) layer.h = Math.max(24, orig.h + dy);
          if (state.gesture.handle.includes("w")) {
            layer.w = Math.max(24, orig.w - dx);
            layer.x = orig.x + dx;
          }
          if (state.gesture.handle.includes("n")) {
            layer.h = Math.max(24, orig.h - dy);
            layer.y = orig.y + dy;
          }
        }
        scheduleRender();
      };
      const up = () => {
        state.gesture = null;
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
        autosave();
        scheduleRender();
      };
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
    });
  }

  function addLayer(layer) {
    pushHistory();
    currentSide().layers.push(layer);
    state.selectedId = layer.id;
    scheduleRender();
    updateChrome();
  }

  function defaultText() {
    const size = cardSize();
    return {
      id: uid("t"), type: "text", text: "Your text",
      x: size.w * 0.12, y: size.h * 0.4, w: size.w * 0.76, h: 80,
      rotation: 0, opacity: 1, locked: false, font: "Montserrat", size: 36,
      color: "#142033", bold: true, italic: false, align: "center",
      letterSpacing: 0, lineHeight: 1.15, outlineColor: "#ffffff", outlineWidth: 0, shadow: false
    };
  }

  function applyTemplate(id) {
    const tpl = window.CustomCardTemplates.cloneTemplate(id);
    pushHistory();
    state.orientation = tpl.orientation || "landscape";
    state.front = tpl.front;
    state.back = tpl.back;
    state.selectedId = null;
    state.side = "front";
    syncCanvasSize();
    render();
    updateChrome();
    autosave();
  }

  function scaleDesign(from, to) {
    const sx = to.w / from.w;
    const sy = to.h / from.h;
    ["front", "back"].forEach((key) => {
      state[key].layers.forEach((layer) => {
        layer.x *= sx;
        layer.y *= sy;
        layer.w *= sx;
        layer.h *= sy;
        if (layer.size) layer.size *= (sx + sy) / 2;
      });
    });
  }

  function setOrientation(next) {
    if (next === state.orientation) return;
    const from = cardSize();
    pushHistory();
    state.orientation = next;
    scaleDesign(from, cardSize());
    syncCanvasSize();
    render();
    autosave();
  }

  function autosave() {
    try {
      localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(snapshot()));
    } catch (err) {}
  }

  function loadAutosave() {
    try {
      const raw = localStorage.getItem(AUTOSAVE_KEY);
      if (!raw) return false;
      restore(JSON.parse(raw));
      return true;
    } catch (err) {
      return false;
    }
  }

  function updateChrome() {
    document.getElementById("tabFront").classList.toggle("is-on", state.side === "front");
    document.getElementById("tabBack").classList.toggle("is-on", state.side === "back");
    const sideLabel = document.getElementById("sideLabel");
    if (sideLabel) sideLabel.textContent = state.side === "back" ? "Back" : "Front";
    document.getElementById("tabFront").setAttribute("aria-selected", state.side === "front" ? "true" : "false");
    document.getElementById("tabBack").setAttribute("aria-selected", state.side === "back" ? "true" : "false");
    document.getElementById("undoBtn").disabled = !state.history.length;
    document.getElementById("redoBtn").disabled = !state.future.length;
  }

  function openSheet(name) {
    const sheet = document.getElementById("sheet");
    const title = document.getElementById("sheetTitle");
    const body = document.getElementById("sheetBody");
    sheet.hidden = false;
    body.innerHTML = "";
    if (name === "templates") {
      title.textContent = "Templates";
      renderTemplates(body);
    } else if (name === "add") {
      title.textContent = "Add";
      renderAdd(body);
    } else if (name === "style") {
      title.textContent = "Style";
      renderStyle(body);
    } else if (name === "layers") {
      title.textContent = "Layers";
      renderLayers(body);
    } else if (name === "colour") {
      title.textContent = "Card colour";
      renderColour(body);
    } else if (name === "submit") {
      title.textContent = "Submit";
      renderSubmit(body);
    }
  }

  function renderTemplates(body) {
    const chips = document.createElement("div");
    chips.className = "chips";
    let category = "All";
    const grid = document.createElement("div");
    grid.className = "grid";
    function paint() {
      chips.innerHTML = "";
      window.CustomCardTemplates.categories().forEach((cat) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chip" + (cat === category ? " is-on" : "");
        btn.textContent = cat;
        btn.onclick = () => { category = cat; paint(); };
        chips.appendChild(btn);
      });
      grid.innerHTML = "";
      window.CustomCardTemplates.list().filter((tpl) => category === "All" || tpl.category === category).forEach((tpl) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tile";
        const thumb = document.createElement("canvas");
        thumb.width = 320;
        thumb.height = tpl.orientation === "portrait" ? 506 : 202;
        btn.append(thumb);
        const title = document.createElement("strong");
        title.textContent = tpl.name;
        const meta = document.createElement("span");
        meta.textContent = `${tpl.category} · ${tpl.orientation}`;
        btn.append(title, meta);
        paintTemplateThumb(tpl, thumb);
        btn.onclick = () => { applyTemplate(tpl.id); document.getElementById("sheet").hidden = true; showEditor(); };
        grid.appendChild(btn);
      });
    }
    paint();
    body.append(chips, grid);
  }

  function renderAdd(body) {
    const row = document.createElement("div");
    row.className = "row";
    const textBtn = document.createElement("button");
    textBtn.className = "submit";
    textBtn.textContent = "Add text";
    textBtn.onclick = () => { addLayer(defaultText()); document.getElementById("sheet").hidden = true; };
    const photoBtn = document.createElement("button");
    photoBtn.className = "ghost";
    photoBtn.textContent = "Upload photo";
    photoBtn.onclick = () => document.getElementById("photoInput").click();
    row.append(textBtn, photoBtn);
    const search = document.createElement("input");
    search.placeholder = "Search stock art";
    search.className = "field";
    search.style.width = "100%";
    search.style.minHeight = "44px";
    search.style.margin = "10px 0";
    const chips = document.createElement("div");
    chips.className = "chips";
    const grid = document.createElement("div");
    grid.className = "art-grid";
    let category = "All";
    function paint() {
      chips.innerHTML = "";
      window.CustomCardArtifacts.categories().forEach((cat) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chip" + (cat === category ? " is-on" : "");
        btn.textContent = cat;
        btn.onclick = () => { category = cat; paint(); };
        chips.appendChild(btn);
      });
      grid.innerHTML = "";
      window.CustomCardArtifacts.search(search.value, category).forEach((item) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "art";
        btn.innerHTML = window.CustomCardArtifacts.render(item.id) + `<span>${item.name}</span>`;
        btn.onclick = () => {
          const size = cardSize();
          const isCode = item.category === "Codes";
          addLayer({
            id: uid("a"),
            type: item.category === "Shapes" ? "shape" : item.category === "Frames" ? "frame" : "artifact",
            artifactId: item.id,
            artifactText: item.id === "barcode" ? "ADL-1001" : item.id.indexOf("qr") === 0 ? "https://adventureidlab.etsy.com" : "",
            shape: item.id.replace("shape-", "") === "rect" ? "rect" : item.id.replace("shape-", ""),
            frame: item.id === "circle-frame" ? "circle" : item.id === "arch-frame" ? "arch" : "rect",
            src: "",
            x: size.w * 0.3,
            y: size.h * 0.3,
            w: isCode ? size.w * 0.4 : 160,
            h: item.id === "barcode" || item.id === "magstripe" ? 110 : 160,
            rotation: 0,
            opacity: 1,
            locked: false,
            fill: "#1d4e89",
            stroke: "transparent",
            strokeWidth: 0,
            color: "#142033"
          });
          document.getElementById("sheet").hidden = true;
        };
        grid.appendChild(btn);
      });
    }
    search.addEventListener("input", paint);
    paint();
    body.append(row, search, chips, grid);
  }

  function field(label, input) {
    const wrap = document.createElement("div");
    wrap.className = "field";
    const lab = document.createElement("label");
    lab.textContent = label;
    wrap.append(lab, input);
    return wrap;
  }

  function renderStyle(body) {
    const layer = selectedLayer();
    if (!layer) {
      body.innerHTML = "<p class='status'>Select an object on the card first.</p>";
      return;
    }
    if (layer.type === "text") {
      const text = document.createElement("textarea");
      text.value = layer.text;
      text.oninput = () => { layer.text = text.value; scheduleRender(); autosave(); };
      const font = document.createElement("select");
      FONTS.forEach((item) => {
        const opt = document.createElement("option");
        opt.value = item.id;
        opt.textContent = item.group + " · " + item.id;
        font.appendChild(opt);
      });
      font.value = layer.font;
      font.onchange = () => { layer.font = font.value; scheduleRender(); autosave(); };
      const size = document.createElement("input");
      size.type = "range"; size.min = "10"; size.max = "120"; size.value = layer.size;
      size.oninput = () => { layer.size = Number(size.value); scheduleRender(); };
      const color = document.createElement("input");
      color.type = "color"; color.value = layer.color;
      color.oninput = () => { layer.color = color.value; scheduleRender(); };
      const align = document.createElement("select");
      ["left", "center", "right"].forEach((v) => {
        const opt = document.createElement("option");
        opt.value = v; opt.textContent = v; align.appendChild(opt);
      });
      align.value = layer.align;
      align.onchange = () => { layer.align = align.value; scheduleRender(); };
      const spacing = document.createElement("input");
      spacing.type = "range"; spacing.min = "-2"; spacing.max = "16"; spacing.value = layer.letterSpacing || 0;
      spacing.oninput = () => { layer.letterSpacing = Number(spacing.value); scheduleRender(); };
      const outline = document.createElement("input");
      outline.type = "range"; outline.min = "0"; outline.max = "8"; outline.value = layer.outlineWidth || 0;
      outline.oninput = () => { layer.outlineWidth = Number(outline.value); scheduleRender(); };
      const bold = document.createElement("button");
      bold.className = "ghost"; bold.textContent = layer.bold ? "Bold on" : "Bold off";
      bold.onclick = () => { layer.bold = !layer.bold; renderStyle(body); scheduleRender(); };
      const italic = document.createElement("button");
      italic.className = "ghost"; italic.textContent = layer.italic ? "Italic on" : "Italic off";
      italic.onclick = () => { layer.italic = !layer.italic; renderStyle(body); scheduleRender(); };
      const shadow = document.createElement("button");
      shadow.className = "ghost"; shadow.textContent = layer.shadow ? "Shadow on" : "Shadow off";
      shadow.onclick = () => { layer.shadow = !layer.shadow; renderStyle(body); scheduleRender(); };
      body.append(
        field("Text", text), field("Font", font), field("Size", size), field("Colour", color),
        field("Align", align), field("Letter spacing", spacing), field("Outline", outline),
        bold, italic, shadow
      );
    }
    if (layer.type === "artifact" && (layer.artifactId === "barcode" || layer.artifactId === "qr")) {
      const text = document.createElement("input");
      text.value = layer.artifactText || "";
      text.oninput = () => { layer.artifactText = text.value; scheduleRender(); autosave(); };
      body.append(field("Code text", text));
    }
    if (layer.type === "shape") {
      const fill = document.createElement("input");
      fill.type = "color"; fill.value = layer.fill || "#1d4e89";
      fill.oninput = () => { layer.fill = fill.value; scheduleRender(); };
      body.append(field("Fill", fill));
    }
    const opacity = document.createElement("input");
    opacity.type = "range"; opacity.min = "0.05"; opacity.max = "1"; opacity.step = "0.05";
    opacity.value = layer.opacity == null ? 1 : layer.opacity;
    opacity.oninput = () => { layer.opacity = Number(opacity.value); scheduleRender(); };
    body.append(field("Layer opacity", opacity));
  }

  function renderLayers(body) {
    const layers = currentSide().layers;
    if (!layers.length) {
      body.innerHTML = "<p class='status'>No layers on this side yet.</p>";
      return;
    }
    layers.slice().reverse().forEach((layer, revIndex) => {
      const index = layers.length - 1 - revIndex;
      const row = document.createElement("div");
      row.className = "layer-row" + (layer.id === state.selectedId ? " is-on" : "");
      const label = document.createElement("button");
      label.type = "button";
      label.className = "ghost";
      label.style.margin = "0";
      label.textContent = (layer.locked ? "Locked · " : "") + (layer.type === "text" ? layer.text : layer.artifactId || layer.type);
      label.onclick = () => { state.selectedId = layer.id; renderLayers(body); scheduleRender(); };
      const actions = document.createElement("div");
      actions.className = "row";
      const mk = (text, fn) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "ghost"; b.style.margin = "0"; b.textContent = text; b.onclick = fn;
        return b;
      };
      actions.append(
        mk("Up", () => { if (index < layers.length - 1) { pushHistory(); layers.splice(index, 1); layers.splice(index + 1, 0, layer); renderLayers(body); scheduleRender(); } }),
        mk("Down", () => { if (index > 0) { pushHistory(); layers.splice(index, 1); layers.splice(index - 1, 0, layer); renderLayers(body); scheduleRender(); } }),
        mk(layer.locked ? "Unlock" : "Lock", () => { pushHistory(); layer.locked = !layer.locked; renderLayers(body); }),
        mk("Copy", () => { const copy = clone(layer); copy.id = uid(layer.type[0]); copy.x += 16; copy.y += 16; addLayer(copy); renderLayers(body); }),
        mk("Delete", () => { pushHistory(); currentSide().layers = layers.filter((item) => item.id !== layer.id); state.selectedId = null; renderLayers(body); scheduleRender(); })
      );
      row.append(label, actions);
      body.append(row);
    });
  }

  function renderColour(body) {
    const bg = currentSide().bg;
    const mode = document.createElement("select");
    [["solid", "Solid"], ["split", "Two-tone split"], ["diagonal", "Two-tone diagonal"], ["gradient", "Gradient"], ["image", "Image"], ["transparent", "Transparent"]].forEach(([v, l]) => {
      const opt = document.createElement("option");
      opt.value = v; opt.textContent = l; mode.appendChild(opt);
    });
    mode.value = bg.mode;
    mode.onchange = () => { pushHistory(); bg.mode = mode.value; renderColour(body); scheduleRender(); };
    const c1 = document.createElement("input"); c1.type = "color"; c1.value = bg.color1 || "#ffffff";
    c1.oninput = () => { bg.color1 = c1.value; scheduleRender(); };
    const c2 = document.createElement("input"); c2.type = "color"; c2.value = bg.color2 || "#1d4e89";
    c2.oninput = () => { bg.color2 = c2.value; scheduleRender(); };
    const angle = document.createElement("input"); angle.type = "range"; angle.min = "0"; angle.max = "360"; angle.value = bg.angle || 0;
    angle.oninput = () => { bg.angle = Number(angle.value); scheduleRender(); };
    const split = document.createElement("input"); split.type = "range"; split.min = "0.05"; split.max = "0.95"; split.step = "0.01"; split.value = bg.split || 0.4;
    split.oninput = () => { bg.split = Number(split.value); scheduleRender(); };
    const opacity = document.createElement("input"); opacity.type = "range"; opacity.min = "0"; opacity.max = "1"; opacity.step = "0.05"; opacity.value = bg.opacity == null ? 1 : bg.opacity;
    opacity.oninput = () => { bg.opacity = Number(opacity.value); scheduleRender(); };
    const imgBtn = document.createElement("button");
    imgBtn.className = "ghost"; imgBtn.textContent = "Upload background image";
    imgBtn.onclick = () => document.getElementById("bgInput").click();
    body.append(field("Mode", mode), field("Colour 1", c1), field("Colour 2", c2), field("Angle", angle), field("Split", split), field("Background opacity", opacity), imgBtn);
  }

  function renderSubmit(body) {
    body.innerHTML = `
      <div class="field"><label for="buyerName">Name</label><input id="buyerName" autocomplete="name"></div>
      <div class="field"><label for="buyerEmail">Email</label><input id="buyerEmail" type="email" autocomplete="email"></div>
      <div class="field"><label for="etsyOrder">Etsy order number</label><input id="etsyOrder"></div>
      <div class="field"><label for="buyerNotes">Notes</label><textarea id="buyerNotes"></textarea></div>
      <button type="button" id="submitBtn" class="submit">Submit card</button>
      <p id="submitStatus" class="status" role="status"></p>
    `;
    document.getElementById("submitBtn").onclick = submitOrder;
  }

  function canvasToBlob(target) {
    return new Promise((resolve, reject) => {
      const finish = (blob) => blob ? resolve(blob) : reject(new Error("Could not export card"));
      if (target.toBlob) {
        target.toBlob(finish, "image/png");
        return;
      }
      try {
        const dataUrl = target.toDataURL("image/png");
        const comma = dataUrl.indexOf(",");
        const binary = atob(dataUrl.slice(comma + 1));
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        finish(new Blob([bytes], { type: "image/png" }));
      } catch (err) {
        reject(err);
      }
    });
  }

  async function exportSide(sideKey) {
    const size = cardSize();
    const side = sideKey === "back" ? state.back : state.front;
    for (const layer of side.layers) await ensureLayerAsset(layer);
    if (side.bg.imageSrc) {
      try {
        const img = await loadHtmlImage(side.bg.imageSrc);
        imageCache.set(side.bg.imageSrc, img);
      } catch (err) {}
    }
    const out = document.createElement("canvas");
    out.width = size.w;
    out.height = size.h;
    const octx = out.getContext("2d", { colorSpace: "srgb", alpha: true });
    renderSide(octx, side, size.w, size.h, false);
    return canvasToBlob(out);
  }

  function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = String(reader.result || "");
        const comma = result.indexOf(",");
        resolve(comma >= 0 ? result.slice(comma + 1) : result);
      };
      reader.onerror = () => reject(reader.error || new Error("Could not encode card"));
      reader.readAsDataURL(blob);
    });
  }

  function startSubmitWait(status) {
    let line = "Preparing print files…";
    const paint = () => {
      status.textContent = "";
      const wrap = document.createElement("span");
      wrap.className = "submit-wait";
      const spinner = document.createElement("span");
      spinner.className = "submit-spinner";
      spinner.setAttribute("aria-hidden", "true");
      const label = document.createElement("span");
      label.textContent = line;
      wrap.append(spinner, label);
      status.appendChild(wrap);
    };
    paint();
    return {
      set(text) {
        line = text;
        paint();
      },
      stop() {}
    };
  }

  async function submitOrder() {
    const status = document.getElementById("submitStatus");
    const btn = document.getElementById("submitBtn");
    if (!status || !btn || btn.disabled) return;
    const name = document.getElementById("buyerName").value.trim();
    const email = document.getElementById("buyerEmail").value.trim();
    const orderNumber = document.getElementById("etsyOrder").value.trim();
    const notes = document.getElementById("buyerNotes").value.trim();
    if (!name || !email || !orderNumber) {
      status.textContent = "Please add your name, email and Etsy order number.";
      return;
    }
    btn.disabled = true;
    const wait = startSubmitWait(status);
    const params = new URLSearchParams(location.search);
    const isTest = params.get("test") === "1";
    try {
      wait.set("Preparing print files…");
      const frontBlob = await exportSide("front");
      const backBlob = await exportSide("back");
      const frontBase64 = await blobToBase64(frontBlob);
      const backBase64 = await blobToBase64(backBlob);
      const size = cardSize();
      const designJson = JSON.stringify({
        productType: "CustomCard",
        name,
        email,
        orderNumber,
        notes,
        orientation: state.orientation,
        width: size.w,
        height: size.h,
        design: snapshot()
      });
      const payload = {
        productType: "CustomCard",
        cardStyle: "master_gold",
        orderNumber,
        leftName: name,
        rightName: email,
        style: "CustomCard",
        occasion: orderNumber,
        title: `${isTest ? "TEST " : ""}CustomCard · ${name}`,
        hpYear: orderNumber,
        insetLine1: email,
        insetLine2: orderNumber,
        abilityTitle: state.orientation,
        abilityText: notes || "CustomCard order",
        attackTitle: "CustomCard",
        attackText: `${name} · ${email}`,
        bottomMessage: notes,
        message: designJson,
        backMessage: notes,
        name,
        email,
        notes,
        orientation: state.orientation,
        testOrder: isTest,
        crop: { width: size.w, height: size.h },
        imageBase64: frontBase64,
        mimeType: "image/png",
        filename: `${isTest ? "TEST " : ""}front.png`,
        originalImageBase64: backBase64,
        originalMimeType: "image/png",
        originalFilename: `${isTest ? "TEST " : ""}back.png`
      };
      const endpoint = window.CUSTOMCARD_SCRIPT_URL || SCRIPT_URL;
      const fetcher = window.__customCardMockFetch || fetch;
      wait.set("Uploading and saving your order…");
      const response = await fetcher(endpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload)
      });
      wait.set("Finishing your confirmation…");
      const result = await response.json();
      if (result.status !== "success") throw new Error(result.message || "Submit failed");
      wait.stop();
      const shownRef = result.orderRef || result.sceneUrl || "";
      document.getElementById("orderRef").textContent = shownRef;
      document.getElementById("confirmModal").hidden = false;
      status.textContent = "Saved. Keep the order reference with your Etsy order.";
      window.__lastSubmit = { result, payloadSummary: { filename: payload.filename, productType: payload.productType, testOrder: payload.testOrder, width: size.w, height: size.h } };
    } catch (err) {
      wait.stop();
      status.textContent = "Please try submitting again.";
    } finally {
      wait.stop();
      btn.disabled = false;
    }
  }

  function readFileBuffer(file) {
    if (file.arrayBuffer) return file.arrayBuffer().catch(() => readFileBufferWithReader(file));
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
      const img = await loadHtmlImage(url);
      return img;
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  function photoSize(img) {
    return { width: img.naturalWidth || img.width, height: img.naturalHeight || img.height };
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
    const keepPng = /png|webp/i.test(sourceType) && !heic && !needsResize;
    if (!heic && !needsResize) {
      const url = URL.createObjectURL(sourceBlob);
      try {
        const image = await loadHtmlImage(url);
        const dataUrl = await blobToDataUrl(sourceBlob);
        return { image, dataUrl, mime: sourceType };
      } finally {
        URL.revokeObjectURL(url);
      }
    }
    let scale = 1;
    if (longEdge > 3000) scale = 3000 / longEdge;
    if (size.width * scale * size.height * scale > 16000000) scale = Math.sqrt(16000000 / pixels);
    const out = document.createElement("canvas");
    out.width = Math.max(1, Math.round(size.width * scale));
    out.height = Math.max(1, Math.round(size.height * scale));
    out.getContext("2d").drawImage(decoded, 0, 0, out.width, out.height);
    if (decoded.close) decoded.close();
    const blob = await new Promise((resolve, reject) => {
      out.toBlob((b) => b ? resolve(b) : reject(new Error("resize failed")), keepPng ? "image/png" : "image/jpeg", 0.92);
    });
    const dataUrl = await blobToDataUrl(blob);
    const image = await loadHtmlImage(dataUrl);
    return { image, dataUrl, mime: blob.type };
  }

  function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  async function onPhoto(file, asBackground) {
    const stored = await storeChosenPhoto(file);
    imageCache.set(stored.dataUrl, stored.image);
    if (asBackground) {
      pushHistory();
      currentSide().bg.mode = "image";
      currentSide().bg.imageSrc = stored.dataUrl;
      scheduleRender();
      autosave();
      return;
    }
    const size = cardSize();
    const layer = selectedLayer();
    if (layer && layer.type === "frame") {
      pushHistory();
      layer.src = stored.dataUrl;
      scheduleRender();
      autosave();
      return;
    }
    addLayer({
      id: uid("i"),
      type: "image",
      src: stored.dataUrl,
      x: size.w * 0.2,
      y: size.h * 0.2,
      w: size.w * 0.4,
      h: size.h * 0.5,
      rotation: 0,
      opacity: 1,
      locked: false
    });
  }

  function bindUi() {
    document.getElementById("tabFront").onclick = () => { state.side = "front"; state.selectedId = null; updateChrome(); scheduleRender(); };
    document.getElementById("tabBack").onclick = () => { state.side = "back"; state.selectedId = null; updateChrome(); scheduleRender(); };
    document.getElementById("flipBtn").onclick = () => {
      const stage = document.getElementById("cardStage");
      stage.classList.toggle("is-flipped");
      setTimeout(() => {
        state.side = state.side === "front" ? "back" : "front";
        stage.classList.remove("is-flipped");
        updateChrome();
        scheduleRender();
      }, 280);
    };
    document.getElementById("undoBtn").onclick = undo;
    document.getElementById("redoBtn").onclick = redo;
    document.getElementById("orientBtn").onclick = () => setOrientation(state.orientation === "landscape" ? "portrait" : "landscape");
    document.querySelectorAll(".toolbar button").forEach((btn) => {
      btn.onclick = () => openSheet(btn.dataset.sheet);
    });
    document.getElementById("closeSheet").onclick = () => { document.getElementById("sheet").hidden = true; };
    document.getElementById("photoInput").onchange = async (event) => {
      const file = event.target.files && event.target.files[0];
      if (!file) return;
      try { await onPhoto(file, false); } catch (err) { alert("Please re-select your photo and try again"); }
      event.target.value = "";
    };
    document.getElementById("bgInput").onchange = async (event) => {
      const file = event.target.files && event.target.files[0];
      if (!file) return;
      try { await onPhoto(file, true); } catch (err) { alert("Please re-select your photo and try again"); }
      event.target.value = "";
    };
    document.getElementById("closeModal").onclick = () => { document.getElementById("confirmModal").hidden = true; };
    document.getElementById("copyRef").onclick = async () => {
      try { await navigator.clipboard.writeText(document.getElementById("orderRef").textContent); } catch (err) {}
    };
    document.getElementById("tipsDone").onclick = () => {
      document.getElementById("tips").hidden = true;
      try { localStorage.setItem(TIPS_KEY, "1"); } catch (err) {}
    };
    document.getElementById("startDesign").onclick = () => {
      showEditor();
      try {
        if (!localStorage.getItem(TIPS_KEY)) document.getElementById("tips").hidden = false;
      } catch (err) {
        document.getElementById("tips").hidden = false;
      }
    };
    document.getElementById("browseTemplates").onclick = () => {
      showEditor();
      openSheet("templates");
    };
    document.getElementById("homeBtn").onclick = showLanding;
    window.addEventListener("keydown", (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "z") {
        event.preventDefault();
        if (event.shiftKey) redo(); else undo();
      }
    });
  }

  function showEditor() {
    document.getElementById("landing").hidden = true;
    document.getElementById("app").hidden = false;
    scheduleRender();
  }

  function showLanding() {
    document.getElementById("app").hidden = true;
    document.getElementById("landing").hidden = false;
    paintHero();
  }

  async function paintSide(target, side, orientation, guides) {
    const w = orientation === "portrait" ? PORT_W : LAND_W;
    const h = orientation === "portrait" ? PORT_H : LAND_H;
    target.width = w;
    target.height = h;
    for (const layer of side.layers) await ensureLayerAsset(layer);
    if (side.bg && side.bg.imageSrc) {
      try { imageCache.set(side.bg.imageSrc, await loadHtmlImage(side.bg.imageSrc)); } catch (err) {}
    }
    renderSide(target.getContext("2d"), side, w, h, !!guides);
  }

  async function paintTemplateThumb(tpl, canvas) {
    try {
      const off = document.createElement("canvas");
      await paintSide(off, tpl.front, tpl.orientation || "landscape", false);
      const ctxThumb = canvas.getContext("2d");
      ctxThumb.clearRect(0, 0, canvas.width, canvas.height);
      ctxThumb.drawImage(off, 0, 0, canvas.width, canvas.height);
    } catch (err) {}
  }

  async function paintHero() {
    const canvas = document.getElementById("heroCanvas");
    if (!canvas) return;
    const tpl = window.CustomCardTemplates.cloneTemplate("staff-id");
    await paintSide(canvas, tpl.front, "landscape", false);
  }

  async function init() {
    bindCanvas();
    bindUi();
    const restored = loadAutosave();
    if (!restored) applyTemplate("staff-id");
    else {
      syncCanvasSize();
      render();
      updateChrome();
    }
    await document.fonts.ready;
    await paintHero();
    const params = new URLSearchParams(location.search);
    if (params.get("edit") === "1" || restored) showEditor();
    else showLanding();
    try {
      if (!localStorage.getItem(TIPS_KEY) && !document.getElementById("app").hidden) {
        document.getElementById("tips").hidden = false;
      }
    } catch (err) {}
  }

  window.CustomCard = {
    state,
    render,
    exportSide,
    submitOrder,
    applyTemplate,
    setOrientation,
    cardSize,
    SCRIPT_URL,
    snapshot,
    showEditor,
    paintTemplateThumb
  };

  init().catch((err) => {
    console.error(err);
  });
})();
