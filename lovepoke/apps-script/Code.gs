/**
 * LovePoke Gold + existing PokeCardAnime order endpoint.
 *
 * Paste this over the CURRENT Apps Script that serves LovePoke Gold:
 * https://script.google.com/macros/s/AKfycbzYJPT6YLTYpMx0O9-T8BaDNQHFBZUw581jJrI7U9XzbuYlKYTipnpf8PQT8frRo2Bp/exec
 *
 * Image payloads may arrive as base64 (`imageBase64`, `originalImageBase64`)
 * or as the older signed byte arrays (`imageBytes`, `originalImageBytes`).
 *
 * Before the first LovePoke Gold order, set the two IDs below to the SAME
 * spreadsheet and Drive folder the current script already uses. Leave them
 * blank only if this project is bound to that spreadsheet and you want a new
 * "LovePoke Gold" tab plus a Drive folder named "PokeCardAnime Orders".
 *
 * Existing PokeCardAnime payloads keep working: one image is saved to Drive,
 * a row is appended, and the response stays {status, sceneUrl}.
 * LovePoke Gold payloads also save the original photo and every builder field.
 */

var SPREADSHEET_ID = ""; // paste the existing order spreadsheet ID
var DRIVE_FOLDER_ID = ""; // paste the existing photo folder ID
var NOTIFY_EMAIL = "adventureidlab@gmail.com";

var ANIME_HEADERS = [
  "Timestamp", "Order Number", "Left Name", "Right Name", "Style",
  "Left Pet", "Right Pet", "Border Color", "Card Background", "Occasion",
  "Message", "Back Message", "HP", "Photo URL", "Filename"
];

var GOLD_HEADERS = [
  "Timestamp", "Product", "Order Ref", "Title", "HP Year",
  "Inset Line 1", "Inset Line 2", "Ability Title", "Ability Text",
  "Attack Title", "Attack Text", "Bottom Message",
  "Border Colour Id", "Pill Colour Id",
  "Crop URL", "Original URL", "Crop Scale", "Crop TX", "Crop TY",
  "Crop Width", "Crop Height", "Test Order", "Full Builder JSON"
];

function doGet() {
  return ContentService.createTextOutput("PokeCardAnime order backend is ready");
}

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    if (data.productType === "LovePoke Gold" || data.cardStyle === "master_gold") {
      return json_(saveLovePokeGold_(data));
    }
    return json_(saveAnimeOrder_(data));
  } catch (err) {
    return json_({ status: "error", message: String(err) });
  }
}

function saveAnimeOrder_(data) {
  var photoUrl = "";
  photoUrl = savePayloadImage_(data, "imageBytes", "imageBase64", data.mimeType || "image/png", data.filename || "photo.png");
  var sheet = sheetByName_("Form Responses Anime", ANIME_HEADERS);
  sheet.appendRow([
    new Date(),
    data.orderNumber || "",
    data.leftName || "",
    data.rightName || "",
    data.style || "",
    data.leftPet || "",
    data.rightPet || "",
    data.borderColor || "",
    data.cardBgColor || "",
    data.occasion || "",
    data.message || "",
    data.backMessage || "",
    data.hp || "",
    photoUrl,
    data.filename || ""
  ]);
  MailApp.sendEmail(
    NOTIFY_EMAIL,
    "Poke Card Form Completed",
    "Form has been completed.\n\nCouple Names: " + (data.leftName || "") + " & " + (data.rightName || "") + "\nStyle: " + (data.style || "") + "\n"
  );
  return { status: "success", sceneUrl: photoUrl };
}

function saveLovePokeGold_(data) {
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    return saveLovePokeGoldLocked_(data);
  } finally {
    lock.releaseLock();
  }
}

function saveLovePokeGoldLocked_(data) {
  var isTest = data.testOrder === true || /^TEST/i.test(data.title || "");
  var sheet = sheetByName_("LovePoke Gold", GOLD_HEADERS);
  var orderRef = uniqueOrderRef_(sheet, isTest);
  var cropUrl = "";
  var originalUrl = "";
  cropUrl = savePayloadImage_(data, "imageBytes", "imageBase64", data.mimeType || "image/png", orderRef + " crop.png");
  originalUrl = savePayloadImage_(
    data,
    "originalImageBytes",
    "originalImageBase64",
    data.originalMimeType || "image/jpeg",
    orderRef + " original.jpg"
  );
  var crop = data.crop || {};
  sheet.appendRow([
    new Date(),
    "LovePoke Gold",
    orderRef,
    data.title || "",
    data.hpYear || data.hp || "",
    data.insetLine1 || "",
    data.insetLine2 || "",
    data.abilityTitle || "",
    data.abilityText || "",
    data.attackTitle || "",
    data.attackText || "",
    data.bottomMessage || "",
    data.borderColorId || data.borderColor || "",
    data.pillColorId || data.cardBgColor || "",
    cropUrl,
    originalUrl,
    crop.scale || "",
    crop.tx || "",
    crop.ty || "",
    crop.width || 637,
    crop.height || 1015,
    isTest ? "TEST" : "",
    data.message || JSON.stringify(data)
  ]);
  MailApp.sendEmail(
    NOTIFY_EMAIL,
    (isTest ? "TEST " : "") + "LovePoke Gold order " + orderRef,
    "LovePoke Gold order received.\n\nOrder ref: " + orderRef +
      "\nTitle: " + (data.title || "") +
      "\nCrop: " + cropUrl +
      "\nOriginal: " + originalUrl + "\n"
  );
  return {
    status: "success",
    sceneUrl: cropUrl,
    originalUrl: originalUrl,
    orderRef: orderRef,
    productType: "LovePoke Gold"
  };
}

function uniqueOrderRef_(sheet, isTest) {
  var existing = {};
  var last = sheet.getLastRow();
  if (last >= 2) {
    var values = sheet.getRange(2, 3, last - 1, 1).getValues();
    for (var i = 0; i < values.length; i++) {
      var raw = String(values[i][0] || "").replace(/^TEST-?/i, "");
      if (raw) existing[raw] = true;
    }
  }
  var letters = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  for (var attempt = 0; attempt < 200; attempt++) {
    var code = letters.charAt(Math.floor(Math.random() * letters.length)) +
      String(Math.floor(Math.random() * 10000)).padStart(4, "0");
    if (!existing[code]) return isTest ? "TEST-" + code : code;
  }
  throw new Error("Could not allocate a unique order reference");
}

function savePayloadImage_(data, bytesKey, base64Key, mimeType, filename) {
  if (data[base64Key]) {
    return saveBlob_(Utilities.newBlob(Utilities.base64Decode(data[base64Key]), mimeType, filename), filename);
  }
  if (data[bytesKey] && data[bytesKey].length) {
    return saveImage_(data[bytesKey], mimeType, filename);
  }
  return "";
}

function saveImage_(signedBytes, mimeType, filename) {
  var bytes = [];
  for (var i = 0; i < signedBytes.length; i++) {
    var v = signedBytes[i];
    bytes.push(v < 0 ? v + 256 : v);
  }
  var blob = Utilities.newBlob(bytes, mimeType, filename);
  return saveBlob_(blob, filename);
}

function saveBlob_(blob, filename) {
  var file = driveFolder_().createFile(blob);
  if (/^(TEST-)?[A-HJ-NP-Z][0-9]{4} (crop|original)\./.test(filename)) {
    file.setDescription("LovePoke Gold order photo");
  }
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return file.getUrl();
}

function cleanupOldLovePokeOrders() {
  cleanupOldLovePokeOrders_(false);
}

function cleanupOldLovePokeOrdersDryRun() {
  cleanupOldLovePokeOrders_(true);
}

function setupCleanupTrigger() {
  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === "cleanupOldLovePokeOrders") {
      ScriptApp.deleteTrigger(triggers[i]);
    }
  }
  ScriptApp.newTrigger("cleanupOldLovePokeOrders")
    .timeBased()
    .onMonthDay(1)
    .atHour(3)
    .inTimezone("Europe/London")
    .create();
}

function cleanupOldLovePokeOrders_(dryRun) {
  var sheet = spreadsheet_().getSheetByName("LovePoke Gold");
  if (!sheet || sheet.getLastRow() < 2) {
    Logger.log("No LovePoke Gold rows to clean.");
    return;
  }
  var cutoff = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000);
  var values = sheet.getRange(2, 1, sheet.getLastRow() - 1, GOLD_HEADERS.length).getValues();
  var removed = 0;
  for (var i = values.length - 1; i >= 0; i--) {
    var row = values[i];
    if (String(row[1] || "") !== "LovePoke Gold") continue;
    var stamp = row[0] instanceof Date ? row[0] : new Date(row[0]);
    if (!(stamp instanceof Date) || isNaN(stamp.getTime()) || stamp >= cutoff) continue;
    var orderRef = String(row[2] || "");
    var cropUrl = String(row[14] || "");
    var originalUrl = String(row[15] || "");
    Logger.log((dryRun ? "DRY RUN would delete " : "Deleting ") + orderRef + " from " + stamp.toISOString());
    trashGoldPhoto_(cropUrl, orderRef, dryRun);
    trashGoldPhoto_(originalUrl, orderRef, dryRun);
    if (!dryRun) sheet.deleteRow(i + 2);
    removed++;
  }
  Logger.log((dryRun ? "Dry run matched " : "Deleted ") + removed + " LovePoke Gold rows older than 60 days.");
}

function trashGoldPhoto_(url, orderRef, dryRun) {
  var id = fileIdFromUrl_(url);
  if (!id) return;
  var file;
  try {
    file = DriveApp.getFileById(id);
  } catch (err) {
    Logger.log("Could not open Drive file for " + orderRef + ": " + err);
    return;
  }
  var name = file.getName();
  var desc = file.getDescription() || "";
  var owned = desc.indexOf("LovePoke Gold") !== -1 && name.indexOf(orderRef) === 0;
  if (!owned) {
    Logger.log("Skipped file not created as a LovePoke Gold photo: " + name);
    return;
  }
  Logger.log((dryRun ? "DRY RUN would trash " : "Trashing ") + name);
  if (!dryRun) file.setTrashed(true);
}

function fileIdFromUrl_(url) {
  var match = String(url || "").match(/[-\w]{25,}/);
  return match ? match[0] : "";
}

function driveFolder_() {
  if (DRIVE_FOLDER_ID) return DriveApp.getFolderById(DRIVE_FOLDER_ID);
  var name = "PokeCardAnime Orders";
  var found = DriveApp.getFoldersByName(name);
  if (found.hasNext()) return found.next();
  return DriveApp.createFolder(name);
}

function spreadsheet_() {
  if (SPREADSHEET_ID) return SpreadsheetApp.openById(SPREADSHEET_ID);
  var active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  var name = "PokeCardAnime Orders";
  var files = DriveApp.getFilesByName(name);
  if (files.hasNext()) return SpreadsheetApp.open(files.next());
  return SpreadsheetApp.create(name);
}

function sheetByName_(name, headers) {
  var ss = spreadsheet_();
  var sheet = ss.getSheetByName(name);
  if (!sheet) sheet = ss.insertSheet(name);
  if (sheet.getLastRow() === 0) sheet.appendRow(headers);
  return sheet;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
