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
8. If Google asks, authorise Drive, Sheets, and email.

After that, a LovePoke Gold submit writes a `LovePoke Gold` sheet tab, saves the cropped photo and the original photo in the existing Drive folder, and returns an order reference.

Until this redeploy, the preview page can still save the cropped photo through the current endpoint. The original photo and the extra Gold fields will not be stored as separate sheet columns.

## What OSIMO should check after a TEST submit

- Drive file names start with `TEST-LG-`
- The sheet row product is `LovePoke Gold` and the test column says `TEST`
- The confirmation page shows an order reference beginning with `TEST-LG-`

## Accidental probe rows from setup

During backend discovery, two empty probes reached the live endpoints:

- Poke Card Maker sheet row timestamped `12/24/2026 11:04:58` with blank fields. Safe to delete.
- PokeCardAnime emails titled `Poke Card Form Completed` for `undefined & undefined` around 11:04 UTC on 24 Dec 2026.
- A later marked probe saved Drive file `TEST LovePoke Gold probe.png`.
