#!/usr/bin/env python3
import io
import json
import subprocess
import sys
import time
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
PAGE = ROOT / "customcard"
ALLOWED = {(1011, 638), (638, 1011)}


def png_size(data: bytes):
    image = Image.open(io.BytesIO(data))
    assert image.format == "PNG"
    return image.size


def main():
    node = subprocess.run(
        ["node", "-e", """
          const fs = require('fs');
          const vm = require('vm');
          const ctx = { console, unescape, encodeURIComponent };
          ctx.globalThis = ctx;
          vm.createContext(ctx);
          vm.runInContext(fs.readFileSync('customcard/codes.js','utf8'), ctx);
          vm.runInContext(fs.readFileSync('customcard/artifacts.js','utf8'), ctx);
          vm.runInContext(fs.readFileSync('customcard/templates.js','utf8'), ctx);
          const templates = ctx.CustomCardTemplates.list();
          const arts = ctx.CustomCardArtifacts.list();
          if (templates.length < 40) throw new Error('need 40 templates, got ' + templates.length);
          const cats = new Set(templates.map(t => t.category));
          ['Work','Events','Activities','Education','Membership','Fun'].forEach(c => {
            if (![...cats].includes(c)) throw new Error('missing category ' + c);
          });
          templates.forEach(t => {
            if (!t.front || !t.back) throw new Error('template missing side ' + t.id);
          });
          const qr = ctx.CustomCardCodes.qrMatrix('https://adventureidlab.etsy.com');
          if (qr[0][0] !== 1 || qr[0][6] !== 1 || qr[3][3] !== 1) throw new Error('QR finder missing');
          const bars = ctx.CustomCardCodes.code128Values('ADL-1001');
          if (bars[0] !== 104 || bars[bars.length-1] !== 106) throw new Error('Code128 framing');
          if (arts.length < 40) throw new Error('artifact library too small');
          console.log(JSON.stringify({ templates: templates.length, artifacts: arts.length, qr: qr.length }));
        """],
        cwd=ROOT,
        check=True,
        capture_output=True,
        text=True,
    )
    print(node.stdout.strip())

    server = subprocess.Popen(
        [sys.executable, "-m", "http.server", "8765"],
        cwd=ROOT,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    time.sleep(0.4)
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(channel="chrome", headless=True)
            page = browser.new_page(viewport={"width": 390, "height": 844})
            page.goto("http://127.0.0.1:8765/customcard/?test=1&edit=1", wait_until="networkidle")
            page.wait_for_function("() => window.CustomCard && window.CustomCard.state")
            if page.locator("#tips").is_visible():
                page.click("#tipsDone")
            page.wait_for_timeout(400)

            sizes = page.evaluate("""async () => {
              const front = await window.CustomCard.exportSide('front');
              const back = await window.CustomCard.exportSide('back');
              const read = async (blob) => {
                const buf = await blob.arrayBuffer();
                const view = new DataView(buf);
                return { w: view.getUint32(16), h: view.getUint32(20), type: blob.type, bytes: buf.byteLength };
              };
              return { front: await read(front), back: await read(back), size: window.CustomCard.cardSize() };
            }""")
            assert (sizes["front"]["w"], sizes["front"]["h"]) in ALLOWED, sizes
            assert (sizes["back"]["w"], sizes["back"]["h"]) in ALLOWED, sizes
            assert sizes["front"]["type"] == "image/png"
            print("landscape export", sizes["front"], sizes["back"])

            page.click("#orientBtn")
            page.wait_for_timeout(200)
            portrait = page.evaluate("""async () => {
              const front = await window.CustomCard.exportSide('front');
              const buf = await front.arrayBuffer();
              const view = new DataView(buf);
              return { w: view.getUint32(16), h: view.getUint32(20), size: window.CustomCard.cardSize() };
            }""")
            assert (portrait["w"], portrait["h"]) == (638, 1011), portrait
            print("portrait export", portrait)

            page.click("#orientBtn")
            page.click("button[data-sheet='submit']")
            page.fill("#buyerName", "Test Buyer")
            page.fill("#buyerEmail", "buyer@example.com")
            page.fill("#etsyOrder", "1234567890")
            page.fill("#buyerNotes", "Mocked submit")
            page.evaluate("""() => {
              window.__customCardMockFetch = async (url, options) => {
                window.__mockRequest = { url, options };
                const payload = JSON.parse(options.body);
                window.__mockPayload = {
                  productType: payload.productType,
                  testOrder: payload.testOrder,
                  contentType: options.headers['Content-Type'],
                  hasFront: typeof payload.imageBase64 === "string" && payload.imageBase64.length > 100,
                  hasBack: typeof payload.originalImageBase64 === "string" && payload.originalImageBase64.length > 100,
                  signedFront: Array.isArray(payload.imageBytes),
                  signedBack: Array.isArray(payload.originalImageBytes),
                  name: payload.name,
                  orderNumber: payload.orderNumber
                };
                return { json: async () => ({ status: 'success', orderRef: 'TEST-K4821' }) };
              };
            }""")
            page.click("#submitBtn")
            page.wait_for_selector("#confirmModal:not([hidden])")
            ref = page.locator("#orderRef").inner_text()
            mock = page.evaluate("() => window.__mockPayload")
            assert ref == "TEST-K4821", ref
            assert mock["productType"] == "CustomCard"
            payload = page.evaluate("() => JSON.parse(window.__mockRequest.options.body)")
            assert payload["cardStyle"] == "master_gold"
            assert payload["originalMimeType"] == "image/png"
            assert "CustomCard" in payload["message"]
            assert mock["testOrder"] is True
            assert mock["contentType"].startswith("text/plain")
            assert mock["hasFront"] and mock["hasBack"]
            assert mock["signedFront"] is False and mock["signedBack"] is False
            front = __import__("base64").b64decode(payload["imageBase64"])
            back = __import__("base64").b64decode(payload["originalImageBase64"])
            assert png_size(front) in ALLOWED
            assert png_size(back) in ALLOWED
            print("mocked submit", mock, "ref", ref)

            browser.close()
    finally:
        server.terminate()
        server.wait(timeout=5)
    print("all checks passed")


if __name__ == "__main__":
    main()
