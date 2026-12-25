# Redeploy the PokeCardAnime Apps Script

The live designer already posts photos to this Google Apps Script:

`https://script.google.com/macros/s/AKfycbxeSJPSXAuVuCs6Ar1GXo1JPdRNmAzmj_fZu9mKaf1_ZrQQ6NbzVHc86VwgWqLuMmgo/exec`

That endpoint saves one photo to Google Drive and emails `adventureidlab@gmail.com`. It does **not** store the new LovePoke Gold fields, the original photo, or an order reference. Redeploy once so Gold orders land in the same Google account, with every builder field.

Do this from the Google account that owns the current script (`adventureidlab`).

## One redeploy

1. Open [Google Apps Script](https://script.google.com/home) and open the project whose web app URL is the link above.
2. Copy the current `Code.gs` somewhere safe.
3. In that current code, copy the spreadsheet ID and the Drive folder ID it already uses.
4. Replace `Code.gs` with `lovepoke/apps-script/Code.gs` from this repo.
5. Paste those two IDs into `SPREADSHEET_ID` and `DRIVE_FOLDER_ID` at the top of the new file. This keeps photos and rows in the same place.
6. Click **Deploy → Manage deployments**.
7. Edit the existing web app deployment, set **Version** to **New version**, and click **Deploy**. The `/exec` URL stays the same.
8. If Google asks, authorise Drive, Sheets, email, and triggers.
9. In the Apps Script editor, choose `setupCleanupTrigger` and click **Run** once. This installs the monthly cleanup. Authorise it if asked.

After that, a LovePoke Gold submit writes a `LovePoke Gold` sheet tab, saves the cropped photo and the original photo in the existing Drive folder, and returns a short order reference such as `L4827`. Test submissions use a `TEST-` prefix, for example `TEST-L4827`. The script checks only the codes still in the LovePoke Gold sheet and retries until the code is unused.

Until this redeploy, the preview page can still save the cropped photo through the current endpoint. The original photo, the extra Gold fields, and the short order code will not be available.

## Faster LovePoke Gold submit

The designer now sends the cropped PNG and the original photo as base64 (`imageBase64` and `originalImageBase64`) instead of JSON arrays of signed bytes. The images themselves stay the same print-quality files. The Apps Script change accepts both the new base64 fields and the old byte arrays, so CustomCard and any cached older page keep working.

Redeploy the LovePoke Gold web app after updating `Code.gs`:

1. Open the Apps Script project whose web app URL is `https://script.google.com/macros/s/AKfycbzYJPT6YLTYpMx0O9-T8BaDNQHFBZUw581jJrI7U9XzbuYlKYTipnpf8PQT8frRo2Bp/exec`.
2. Replace `Code.gs` with this folder's `Code.gs`. Keep the existing `SPREADSHEET_ID` and `DRIVE_FOLDER_ID` values.
3. **Deploy → Manage deployments**, edit the existing web app, set **Version** to **New version**, and deploy.

The `/exec` URL stays the same. Deploy this script **before** or **together with** the GitHub Pages update. If the new page goes live first, it will post base64 to a script that still expects byte arrays, and the photos will not be saved.

## 60-day cleanup

`cleanupOldLovePokeOrders` deletes LovePoke Gold sheet rows older than 60 days and moves that row's crop and original photos to Drive trash. It only reads the `LovePoke Gold` sheet, and it only trashes a Drive file when the file name starts with that row's order code and the file description is `LovePoke Gold order photo`. It does not touch PokéCard or PokéAnime rows or photos.

Before the first real cleanup, run `cleanupOldLovePokeOrdersDryRun`. It logs what it would delete and does not change the sheet or Drive.

`setupCleanupTrigger` installs one monthly trigger for the 1st of the month at about 03:00 Europe/London. Run it once after redeploying. Running it again replaces the existing cleanup trigger.

Freed order codes can be reused because uniqueness only looks at codes still in the sheet.

## What OSIMO should check after a TEST submit

- Drive file names look like `TEST-L4827 crop.png` and `TEST-L4827 original.jpg`
- The sheet row product is `LovePoke Gold` and the test column says `TEST`
- The confirmation page shows a short code such as `TEST-L4827`

## Accidental probe rows from setup

During backend discovery, two empty probes reached the live endpoints:

- Poke Card Maker sheet row timestamped `12/24/2026 11:04:58` with blank fields. Safe to delete.
- PokeCardAnime emails titled `Poke Card Form Completed` for `undefined & undefined` around 11:04 UTC on 24 Dec 2026.
- A later marked probe saved Drive file `TEST LovePoke Gold probe.png`.
