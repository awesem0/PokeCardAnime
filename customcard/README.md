# CustomCard designer

Mobile-first PVC card designer for [AdventureIDLab](https://adventureidlab.etsy.com). Buyers design a CR80 front and back, then submit the print files.

Live page: https://awesem0.github.io/PokeCardAnime/customcard/

The page is static HTML and JavaScript on GitHub Pages. Submit reuses the already deployed LovePoke Gold Apps Script:

`https://script.google.com/macros/s/AKfycbzYJPT6YLTYpMx0O9-T8BaDNQHFBZUw581jJrI7U9XzbuYlKYTipnpf8PQT8frRo2Bp/exec`

That script only takes the LovePoke two-image path when `cardStyle` is `master_gold`. CustomCard sends `productType: "CustomCard"` plus `cardStyle: "master_gold"` so both PNGs are stored. The live script still labels the sheet row and email as LovePoke Gold, and it saves the files as `{ref} crop.png` and `{ref} original.jpg` in the existing order Drive folder.

Submit sends the front and back PNGs as base64 (`imageBase64` and `originalImageBase64`). The print files stay the same lossless PNGs. Redeploy the shared LovePoke Gold Apps Script so it accepts those base64 fields. The old signed byte-array format remains accepted. The `/exec` URL does not change.

## Print spec

- CR80 card
- Landscape export: **1011×638** PNG
- Portrait export: **638×1011** PNG
- Lossless sRGB PNG, one front and one back
- No added borders or rims
- The editor shows a ~1.5 mm safe-area guide. That guide is not exported.

## Test flag

Open the designer with `?test=1`. The page sends `testOrder: true` and a title starting with `TEST`. The live script returns a reference such as `TEST-K4821`.

## Local preview

Serve the repo root and open `/customcard/`.
