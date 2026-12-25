(function () {
  'use strict';

  var fmt = window.MedicalFormat;
  var form = document.getElementById('makeForm');
  var canvas = document.getElementById('qrCanvas');
  var urlBox = document.getElementById('profileUrl');
  var meta = document.getElementById('qrMeta');
  var openProfile = document.getElementById('openProfile');
  var downloadBtn = document.getElementById('downloadBtn');
  var lastUrl = '';

  function fieldsFromForm() {
    var data = new FormData(form);
    var fields = {};
    fmt.KEYS.forEach(function (key) {
      fields[key] = String(data.get(key) || '').trim();
    });
    return fields;
  }

  function profileBase() {
    var path = location.pathname.replace(/make\.html$/i, '');
    if (path.slice(-1) !== '/') path += '/';
    return location.origin + path;
  }

  function drawQr(url) {
    var qr = qrcode(0, 'L');
    qr.addData(url);
    qr.make();
    var modules = qr.getModuleCount();
    var margin = 4;
    var size = 640;
    var cells = modules + margin * 2;
    var cell = Math.floor(size / cells);
    var dim = cell * cells;
    canvas.width = dim;
    canvas.height = dim;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, dim, dim);
    ctx.fillStyle = '#000000';
    for (var r = 0; r < modules; r += 1) {
      for (var c = 0; c < modules; c += 1) {
        if (qr.isDark(r, c)) {
          ctx.fillRect((c + margin) * cell, (r + margin) * cell, cell, cell);
        }
      }
    }
    var version = (modules - 17) / 4;
    return { version: version, modules: modules };
  }

  function build() {
    var fields = fieldsFromForm();
    lastUrl = fmt.buildUrl(profileBase(), fields);
    var info = drawQr(lastUrl);
    urlBox.value = lastUrl;
    openProfile.href = lastUrl;
    downloadBtn.disabled = false;
    meta.textContent = lastUrl.length + ' characters · QR version ' + info.version + ' · error correction L';
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    build();
  });

  downloadBtn.addEventListener('click', function () {
    if (!lastUrl) return;
    var link = document.createElement('a');
    link.download = 'medical-id-qr.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  });

  build();
})();
