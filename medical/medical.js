(function () {
  'use strict';

  var fmt = window.MedicalFormat;

  function $(id) {
    return document.getElementById(id);
  }

  function setText(id, value, fallback) {
    $(id).textContent = value || fallback;
  }

  function displayList(value, fallback) {
    var items = fmt.splitList(value);
    return items.length ? items.join(', ') : fallback;
  }

  function setCall(buttonId, text) {
    var btn = $(buttonId);
    var phone = fmt.extractPhone(text);
    if (!phone) {
      btn.hidden = true;
      btn.removeAttribute('href');
      return;
    }
    btn.hidden = false;
    btn.href = 'tel:' + phone;
  }

  function setGpCall(text) {
    var btn = $('gpCallBtn');
    var phone = fmt.extractPhone(text);
    if (!phone) {
      btn.hidden = true;
      btn.removeAttribute('href');
      return;
    }
    btn.hidden = false;
    btn.href = 'tel:' + phone;
    btn.textContent = 'Call ' + phone;
  }

  function drawCard(fields) {
    setText('cardName', fields.n, 'Name not listed');
    setText('cardDob', fields.dob, 'Not listed');
    $('cardAllergies').textContent = displayList(fields.a, 'None listed');
    $('cardConditions').textContent = displayList(fields.c, 'None listed');
    setText('cardIce', fields.ice, 'Not listed');
  }

  function render() {
    var parsed = fmt.parseFragment(location.hash);
    $('emptyState').hidden = parsed.reason !== 'empty';
    $('invalidState').hidden = parsed.reason !== 'invalid';
    $('profile').hidden = !parsed.ok;
    if (!parsed.ok) return;

    var f = parsed.fields;
    setText('personName', f.n, 'Name not listed');
    setText('bloodType', f.bt, 'Not listed');
    setText('dob', f.dob, 'Not listed');

    var allergyText = displayList(f.a, '');
    $('allergyText').textContent = allergyText || 'None listed on this card';
    $('allergyText').classList.toggle('has-value', Boolean(allergyText));

    $('conditionText').textContent = displayList(f.c, 'None listed on this card');
    $('medText').textContent = displayList(f.m, 'None listed on this card');
    setText('iceText', f.ice, 'Not listed on this card');
    setText('gpText', f.gp, 'Not listed on this card');
    setCall('callBtn', f.ice);
    setGpCall(f.gp);
    drawCard(f);
    document.title = (f.n ? f.n + ' · ' : '') + 'Medical ID';
  }

  window.addEventListener('hashchange', render);
  render();

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }
})();
