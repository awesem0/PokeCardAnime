/**
 * CustomCard order endpoint.
 *
 * Deploy as a web app:
 * - Execute as: Me
 * - Who has access: Anyone
 *
 * On first run the script creates a Drive folder named "CustomCard Orders".
 * Each submission becomes a subfolder:
 *   <orderNumber>_<name>_<id>
 * holding front.png, back.png and design.json.
 *
 * Optional: paste a folder ID into DRIVE_FOLDER_ID to reuse an existing folder.
 */

var DRIVE_FOLDER_ID = "";
var NOTIFY_EMAIL = "adventureidlab@gmail.com";
var ROOT_FOLDER_NAME = "CustomCard Orders";
var RETRIEVED_FOLDER_NAME = "Retrieved";

function doGet() {
  return ContentService.createTextOutput("CustomCard order backend is ready");
}

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    return json_(saveCustomCard_(data));
  } catch (err) {
    return json_({ status: "error", message: String(err) });
  }
}

function saveCustomCard_(data) {
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    return saveCustomCardLocked_(data);
  } finally {
    lock.releaseLock();
  }
}

function saveCustomCardLocked_(data) {
  var isTest = data.testOrder === true || data.testOrder === "true";
  var orderNumber = String(data.orderNumber || data.etsyOrder || "NO-ORDER");
  var name = String(data.name || data.leftName || "buyer");
  var id = uniqueId_(isTest);
  var folderName = sanitize_(orderNumber) + "_" + sanitize_(name) + "_" + id;
  var folder = rootFolder_().createFolder(folderName);
  folder.setDescription("CustomCard submission " + id);

  var frontBlob = bytesToBlob_(data.imageBytes, data.mimeType || "image/png", "front.png");
  var backBlob = bytesToBlob_(data.originalImageBytes, data.originalMimeType || "image/png", "back.png");
  var design = data.message || JSON.stringify(data);
  folder.createFile(frontBlob);
  folder.createFile(backBlob);
  folder.createFile(Utilities.newBlob(design, "application/json", "design.json"));

  var folderUrl = folder.getUrl();
  var subject = (isTest ? "TEST " : "") + "CustomCard order " + orderNumber + " · " + id;
  var html = ""
    + "<p>CustomCard order received.</p>"
    + "<p><strong>Order number:</strong> " + escapeHtml_(orderNumber) + "<br>"
    + "<strong>Name:</strong> " + escapeHtml_(name) + "<br>"
    + "<strong>Email:</strong> " + escapeHtml_(data.email || "") + "<br>"
    + "<strong>Reference:</strong> " + escapeHtml_(id) + "<br>"
    + "<strong>Notes:</strong> " + escapeHtml_(data.notes || data.backMessage || "") + "<br>"
    + "<strong>Drive folder:</strong> <a href=\"" + folderUrl + "\">" + escapeHtml_(folderName) + "</a></p>"
    + "<p>Front<br><img src=\"cid:frontThumb\" width=\"320\"></p>"
    + "<p>Back<br><img src=\"cid:backThumb\" width=\"320\"></p>";

  MailApp.sendEmail({
    to: NOTIFY_EMAIL,
    subject: subject,
    htmlBody: html,
    body: "CustomCard order " + orderNumber + "\nName: " + name + "\nReference: " + id + "\nFolder: " + folderUrl,
    inlineImages: {
      frontThumb: frontBlob,
      backThumb: backBlob
    }
  });

  return {
    status: "success",
    orderRef: id,
    folderUrl: folderUrl,
    folderName: folderName,
    productType: "CustomCard"
  };
}

function uniqueId_(isTest) {
  var letters = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  var code = letters.charAt(Math.floor(Math.random() * letters.length)) +
    String(Math.floor(Math.random() * 10000)).padStart(4, "0");
  return isTest ? "TEST-" + code : code;
}

function bytesToBlob_(signedBytes, mimeType, filename) {
  if (!signedBytes || !signedBytes.length) {
    throw new Error("Missing image bytes for " + filename);
  }
  var bytes = [];
  for (var i = 0; i < signedBytes.length; i++) {
    var v = signedBytes[i];
    bytes.push(v < 0 ? v + 256 : v);
  }
  return Utilities.newBlob(bytes, mimeType || "image/png", filename);
}

function sanitize_(value) {
  return String(value || "")
    .replace(/[\\/:*?"<>|#%{}~&]/g, "-")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60) || "item";
}

function rootFolder_() {
  if (DRIVE_FOLDER_ID) return DriveApp.getFolderById(DRIVE_FOLDER_ID);
  var found = DriveApp.getFoldersByName(ROOT_FOLDER_NAME);
  if (found.hasNext()) return found.next();
  var folder = DriveApp.createFolder(ROOT_FOLDER_NAME);
  folder.createFolder(RETRIEVED_FOLDER_NAME);
  return folder;
}

function escapeHtml_(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
