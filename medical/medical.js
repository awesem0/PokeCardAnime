(function () {
  'use strict';

  var fmt = window.MedicalFormat;

  function $(id) {
    return document.getElementById(id);
  }

  function setText(id, value, fallback) {
    $(id).textContent = value || fallback;
  }

  function fillList(listId, emptyId, value) {
    var list = $(listId);
    var empty = $(emptyId);
    var items = fmt.splitList(value);
    list.innerHTML = '';
    if (!items.length) {
      list.hidden = true;
      empty.hidden = false;
      return;
    }
    empty.hidden = true;
    list.hidden = false;
    items.forEach(function (item) {
      var li = document.createElement('li');
      li.textContent = item;
      list.appendChild(li);
    });
  }

  function setCall(buttonId, text, label) {
    var btn = $(buttonId);
    var phone = fmt.extractPhone(text);
    if (!phone) {
      btn.hidden = true;
      btn.removeAttribute('href');
      return;
    }
    btn.hidden = false;
    btn.href = 'tel:' + phone;
    btn.textContent = label + ' ' + phone;
  }

  function showCard(cardId) {
    var figure = $('cardFigure');
    var img = $('cardImage');
    var safe = fmt.safeCardId(cardId);
    if (!safe) {
      figure.hidden = true;
      img.removeAttribute('src');
      return;
    }
    img.onload = function () { figure.hidden = false; };
    img.onerror = function () { figure.hidden = true; };
    img.src = 'cards/' + safe + '.png';
    img.alt = 'Medical ID card ' + safe;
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
    fillList('allergyList', 'allergyEmpty', f.a);
    fillList('conditionList', 'conditionEmpty', f.c);
    fillList('medList', 'medEmpty', f.m);
    setText('iceText', f.ice, 'Not listed on this card');
    setText('gpText', f.gp, 'Not listed on this card');
    setCall('callBtn', f.ice, 'Call');
    setCall('gpCallBtn', f.gp, 'Call GP');
    showCard(f.card);
    document.title = (f.n ? f.n + ' · ' : '') + 'Medical ID';
  }

  window.addEventListener('hashchange', render);
  render();

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }
})();
