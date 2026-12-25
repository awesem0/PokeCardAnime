# CustomCard designer

Mobile-first PVC card designer for [AdventureIDLab](https://adventureidlab.etsy.com). Buyers design a CR80 front and back, then submit the print files.

Live path after merge: https://awesem0.github.io/PokeCardAnime/customcard/

This page is static HTML and JavaScript on GitHub Pages. Submit posts the rendered PNGs and form fields to a Google Apps Script web app. The script saves files in Google Drive and emails the shop. There is no separate server.

## Print spec

- CR80 card
- Landscape export: **1011×638** PNG
- Portrait export: **638×1011** PNG
- Lossless sRGB PNG, one front and one back
- No added borders or rims
- The editor shows a ~1.5 mm safe-area guide. That guide is not exported.

## Owner setup: Apps Script

Do this from the Google account that should own the orders (`adventureidlab`).

1. Open [Google Apps Script](https://script.google.com/home) and click **New project**.
2. Name the project `CustomCard Orders`.
3. Delete the starter `Code.gs` contents.
4. Paste in `customcard/apps-script/Code.gs` from this repo.
5. Leave `DRIVE_FOLDER_ID` blank to let the script create a Drive folder named `CustomCard Orders`. Or create that folder yourself and paste its ID.
6. Confirm `NOTIFY_EMAIL` is `adventureidlab@gmail.com`.
7. Click **Deploy → New deployment**.
8. Click the gear, choose **Web app**.
9. Set **Execute as** to **Me**.
10. Set **Who has access** to **Anyone**.
11. Click **Deploy**. Authorise Drive and email when asked.
12. Copy the web app URL. It ends in `/exec`.
13. Paste that URL into `SCRIPT_URL` in `customcard/customcard.js`, replacing `PASTE_YOUR_APPS_SCRIPT_WEB_APP_URL_HERE`.
14. Commit and publish the GitHub Pages site.

Until step 13, the page will refuse a live submit and say the URL is still a placeholder.

### Test flag

Open the designer with `?test=1`. The page sends `testOrder: true`. The script prefixes the reference with `TEST-` and the email subject with `TEST`.

### What a submit stores

Each submission creates:

```
CustomCard Orders/
  <orderNumber>_<name>_<id>/
    front.png
    back.png
    design.json
```

The buyer sees the short `id` (for example `K4821`, or `TEST-K4821`).

## Fetch new print files

`customcard/scripts/fetch_customcard.py` downloads new submissions and marks them retrieved.

### Credentials

1. Create a Google Cloud project and enable the **Google Drive API**.
2. Create a service account and download its JSON key.
3. Share the Drive folder **CustomCard Orders** with the service account email as **Editor**.
4. Install:
   ```
   pip install google-api-python-client google-auth pillow
   ```
5. Run:
   ```
   GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account.json \
     python3 customcard/scripts/fetch_customcard.py FOLDER_ID
   ```

`FOLDER_ID` is the id in the Drive folder URL. The script writes `./<order>_<id>/front.png` and `back.png`, checks the exact pixel size, then moves the Drive folder into `Retrieved`.

## Local preview

Serve the repo root and open `/customcard/`. ES modules are not used; the page loads `codes.js`, `artifacts.js`, `templates.js`, then `customcard.js`.
