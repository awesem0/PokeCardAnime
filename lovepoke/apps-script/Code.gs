/**
 * LovePoke Gold + existing PokeCardAnime order endpoint.
 *
 * Paste this over the CURRENT Apps Script that serves:
 * https://script.google.com/macros/s/AKfycbxeSJPSXAuVuCs6Ar1GXo1JPdRNmAzmj_fZu9mKaf1_ZrQQ6NbzVHc86VwgWqLuMmgo/exec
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
  if (data.imageBytes && data.imageBytes.length) {
    photoUrl = saveImage_(data.imageBytes, data.mimeType || "image/png", data.filename || "photo.png");
  }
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
  var orderRef = data.orderRef || data.orderNumber || ("LG-" + new Date().getTime());
  var cropUrl = "";
  var originalUrl = "";
  if (data.imageBytes && data.imageBytes.length) {
    cropUrl = saveImage_(data.imageBytes, data.mimeType || "image/png", data.filename || (orderRef + " crop.png"));
  }
  if (data.originalImageBytes && data.originalImageBytes.length) {
    originalUrl = saveImage_(
      data.originalImageBytes,
      data.originalMimeType || "image/jpeg",
      data.originalFilename || (orderRef + " original.jpg")
    );
  }
  var crop = data.crop || {};
  var isTest = /^TEST/i.test(orderRef) || /^TEST/i.test(data.title || "") ? "TEST" : "";
  var sheet = sheetByName_("LovePoke Gold", GOLD_HEADERS);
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
    isTest,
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

function saveImage_(signedBytes, mimeType, filename) {
  var bytes = [];
  for (var i = 0; i < signedBytes.length; i++) {
    var v = signedBytes[i];
    bytes.push(v < 0 ? v + 256 : v);
  }
  var blob = Utilities.newBlob(bytes, mimeType, filename);
  var file = driveFolder_().createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return file.getUrl();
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
