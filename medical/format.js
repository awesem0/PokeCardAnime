(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.MedicalFormat = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var PREFIX = 'MEDICAL-ID';
  var KEYS = ['n', 'dob', 'bt', 'c', 'a', 'm', 'ice', 'gp', 'card'];

  function emptyFields() {
    var fields = {};
    KEYS.forEach(function (key) {
      fields[key] = '';
    });
    return fields;
  }

  function decodeValue(value) {
    var text = String(value == null ? '' : value).replace(/\+/g, '%2B');
    try {
      return decodeURIComponent(text);
    } catch (err) {
      return String(value == null ? '' : value);
    }
  }

  function encodeValue(value) {
    return encodeURIComponent(String(value == null ? '' : value).trim())
      .replace(/%2F/g, '/')
      .replace(/%2B/g, '+')
      .replace(/%2C/g, ',')
      .replace(/%28/g, '(')
      .replace(/%29/g, ')');
  }

  function parseFragment(hash) {
    var raw = String(hash == null ? '' : hash);
    if (raw.charAt(0) === '#') raw = raw.slice(1);
    raw = raw.trim();
    if (!raw) {
      return { ok: false, reason: 'empty', fields: emptyFields() };
    }

    var parts = raw.split('~');
    if (!parts.length || parts[0].toUpperCase() !== PREFIX) {
      return { ok: false, reason: 'invalid', fields: emptyFields() };
    }

    var fields = emptyFields();
    var seen = 0;
    for (var i = 1; i < parts.length; i += 1) {
      var part = parts[i];
      if (!part) continue;
      var eq = part.indexOf('=');
      if (eq <= 0) continue;
      var key = part.slice(0, eq).trim().toLowerCase();
      if (KEYS.indexOf(key) === -1) continue;
      fields[key] = decodeValue(part.slice(eq + 1)).trim();
      seen += 1;
    }

    if (!seen && parts.length === 1) {
      return { ok: false, reason: 'invalid', fields: fields };
    }

    return { ok: true, reason: '', fields: fields };
  }

  function compactValue(key, value) {
    var text = String(value == null ? '' : value).trim();
    if (key === 'c' || key === 'a' || key === 'm') {
      return splitList(text).join(',');
    }
    return text;
  }

  function buildFragment(fields) {
    var src = fields || {};
    var parts = [PREFIX];
    KEYS.forEach(function (key) {
      var value = compactValue(key, src[key]);
      if (!value) return;
      parts.push(key + '=' + encodeValue(value));
    });
    return parts.join('~');
  }

  function buildUrl(base, fields) {
    var root = String(base || '').replace(/#.*$/, '');
    if (root.slice(-1) !== '/') root += '/';
    return root + '#' + buildFragment(fields);
  }

  function extractPhone(text) {
    var match = String(text || '').match(/(\+?\d[\d\s().-]{6,}\d)/);
    if (!match) return '';
    return match[1].replace(/[^\d+]/g, '');
  }

  function safeCardId(id) {
    var value = String(id || '').trim();
    return /^[a-z0-9][a-z0-9_-]{0,40}$/i.test(value) ? value : '';
  }

  function splitList(text) {
    return String(text || '')
      .split(',')
      .map(function (item) { return item.trim(); })
      .filter(Boolean);
  }

  return {
    PREFIX: PREFIX,
    KEYS: KEYS,
    parseFragment: parseFragment,
    buildFragment: buildFragment,
    buildUrl: buildUrl,
    extractPhone: extractPhone,
    safeCardId: safeCardId,
    splitList: splitList
  };
});
