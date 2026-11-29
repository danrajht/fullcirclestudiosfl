/* Full Circle Studios Recent Runs: "This is me" picks + "Tag me".
   Picks and the tag fields stay in this browser tab (sessionStorage). Tag me (11/29) asks for a name, Instagram (optional),
   what they were wearing (so Dan knows which player is which) and whether they want the final edits. Then either:
   - no form set up: copies a message and opens an Instagram DM to @kodak_dann (same as the booking form), or
   - Dan's Google Form set up (runs.json tagForm): opens that form pre-filled; they tap Submit there (Dan gets a Sheet).
   Nothing is sent anywhere else. */
(function () {
  var runEl = document.getElementById('run');
  var run = {}; try { run = JSON.parse((runEl && runEl.textContent) || '{}'); } catch (e) {}
  var tray = document.getElementById('runTray');
  if (!run.slug || !tray) return;
  var count = document.getElementById('runCount'), send = document.getElementById('runSend'), sent = document.getElementById('runSent');
  var lb = document.getElementById('lb'), me = lb && lb.querySelector('.lb-me'), cur = null;
  var panel = document.getElementById('runTag'), form = document.getElementById('runTagForm');
  var nums = document.getElementById('runTagNums'), err = document.getElementById('runTagErr');
  var go = document.getElementById('runTagGo'), how = document.getElementById('runTagHow'), x = document.getElementById('runTagX');
  var gf = run.form && run.form.url && run.form.entries ? run.form : null;
  var KEY = 'fcs-run-picks:' + run.slug, FKEY = 'fcs-run-tag:' + run.slug;
  var valid = {};
  [].forEach.call(document.querySelectorAll('.g-grid .ph[data-b]'), function (t) { valid[t.getAttribute('data-b')] = 1; });
  var picks = [];
  try { picks = JSON.parse(sessionStorage.getItem(KEY) || '[]'); } catch (e) {}
  if (!Array.isArray(picks)) picks = [];
  picks = picks.filter(function (b, i, a) { return typeof b === 'string' && valid[b] && a.indexOf(b) === i; });

  function has(b) { return picks.indexOf(b) >= 0; }
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(picks)); } catch (e) {} }
  function numList() {
    return picks.slice().sort(function (a, b) { return (parseInt(a, 10) || 0) - (parseInt(b, 10) || 0); })
      .map(function (b) { return '#' + b; }).join(', ');
  }
  function render() {
    [].forEach.call(document.querySelectorAll('.pick[data-b]'), function (p) {
      var on = has(p.getAttribute('data-b'));
      p.setAttribute('aria-pressed', on ? 'true' : 'false');
      p.querySelector('span').textContent = on ? 'Added' : 'This is me';
    });
    if (me && cur) {
      var on = has(cur);
      me.setAttribute('aria-pressed', on ? 'true' : 'false');
      me.textContent = on ? '✓ This is me (tap to undo)' : 'This is me';
    }
    tray.hidden = !picks.length;
    document.body.classList.toggle('has-tray', !!picks.length);
    count.textContent = picks.length + (picks.length === 1 ? ' photo picked' : ' photos picked');
    if (!picks.length) { sent.hidden = true; if (panel && !panel.hidden) closePanel(); }
    if (nums) nums.textContent = numList();
  }
  function toggle(b) {
    if (!valid[b]) return;
    if (has(b)) picks.splice(picks.indexOf(b), 1); else picks.push(b);
    sent.hidden = true; save(); render();
  }
  [].forEach.call(document.querySelectorAll('.pick[data-b]'), function (p) {
    p.addEventListener('click', function () { toggle(p.getAttribute('data-b')); });
  });
  if (me) me.addEventListener('click', function () { if (cur) toggle(cur); });
  document.addEventListener('lb:show', function (e) { cur = e.detail && e.detail.b; render(); });
  var m = /^#p=([\w-]+)$/.exec(location.hash);              /* opened from a shared link before this script ran */
  if (m && lb && !lb.hidden && valid[m[1]]) cur = m[1];

  /* ---- Tag me panel ---- */
  var F = form ? { name: form.elements.name, ig: form.elements.ig, wearing: form.elements.wearing, wants: form.elements.wants } : {};
  try {
    var kept = JSON.parse(sessionStorage.getItem(FKEY) || '{}');
    if (kept && typeof kept === 'object' && form) {
      if (typeof kept.name === 'string') F.name.value = kept.name.slice(0, 60);
      if (typeof kept.ig === 'string') F.ig.value = kept.ig.slice(0, 40);
      if (typeof kept.wearing === 'string') F.wearing.value = kept.wearing.slice(0, 120);
      F.wants.checked = kept.wants === true;
    }
  } catch (e) {}
  function keepFields() {
    try { sessionStorage.setItem(FKEY, JSON.stringify({ name: F.name.value, ig: F.ig.value, wearing: F.wearing.value, wants: F.wants.checked })); } catch (e) {}
  }
  function clean(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
  function handle(s) { s = clean(s).replace(/^@+/, '').replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, '').replace(/[\/?#].*$/, '').replace(/\s/g, ''); return s ? '@' + s : ''; }
  var opener = null;
  function openPanel() {
    if (!panel || !picks.length) return;
    opener = document.activeElement;
    err.hidden = true;
    go.textContent = gf ? 'Open the form →' : 'Copy + open Instagram →';
    how.className = '';
    how.textContent = gf ? 'A Google Form opens with this filled in: tap Submit there.'
                         : 'Your tag gets copied and Instagram opens: paste it in the chat with @kodak_dann and send.';
    render();
    panel.hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(function () { (clean(F.name.value) ? (clean(F.wearing.value) ? go : F.wearing) : F.name).focus(); }, 30);
  }
  function closePanel() {
    if (!panel || panel.hidden) return;
    panel.hidden = true;
    document.body.style.overflow = '';
    if (opener && opener.focus && document.body.contains(opener)) opener.focus();
  }
  send.addEventListener('click', openPanel);
  if (x) x.addEventListener('click', closePanel);
  if (panel) panel.addEventListener('click', function (e) { if (e.target === panel) closePanel(); });
  document.addEventListener('keydown', function (e) {
    if (!panel || panel.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); closePanel(); return; }
    if (e.key === 'Tab') {                                     /* keep Tab inside the panel */
      var f = [].filter.call(form.querySelectorAll('button,input'), function (el) { return !el.disabled && el.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  }, true);
  if (form) {
    ['input', 'change'].forEach(function (ev) { form.addEventListener(ev, function () { keepFields(); err.hidden = true; }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!picks.length) { closePanel(); return; }
      var name = clean(F.name.value), wearing = clean(F.wearing.value), ig = handle(F.ig.value), wants = F.wants.checked;
      var miss = !name ? F.name : !wearing ? F.wearing : null;
      if (miss) {
        err.textContent = !name ? 'Add your name first.' : 'Add what you were wearing, so I know which one is you.';
        err.hidden = false; miss.focus(); return;
      }
      var list = numList(), runLabel = run.title + ' (' + run.dateLabel + ')';
      if (gf) {
        var q = { run: runLabel, photos: list, name: name, instagram: ig, wearing: wearing, wants: wants ? gf.yes : gf.no };
        var url = gf.url + '?usp=pp_url';
        Object.keys(gf.entries).forEach(function (k) { if (q[k]) url += '&' + gf.entries[k] + '=' + encodeURIComponent(q[k]); });
        window.open(url, '_blank', 'noopener');
        how.textContent = 'The form opened in a new tab: tap Submit there. Thanks for tagging yourself!';
      } else {
        var msg = 'Tag: ' + runLabel + "\nThat's me in: " + list + '\nName: ' + name + '\nInstagram: ' + (ig || '-') +
                  '\nWearing: ' + wearing + '\nWant the final edits: ' + (wants ? 'Yes' : 'No') + '\n' + location.origin + location.pathname;
        /* copy synchronously (still inside the tap) so phones don't block the new tab */
        var ta = document.createElement('textarea'); ta.value = msg; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0;top:0';
        form.appendChild(ta); ta.select(); ta.setSelectionRange(0, msg.length);
        try { document.execCommand('copy'); } catch (err2) {}
        form.removeChild(ta);
        window.open('https://ig.me/m/kodak_dann', '_blank', 'noopener');
        how.textContent = 'Copied! Paste it in the Instagram chat that just opened and send. Thanks for tagging yourself!';
      }
      how.className = 'run-tag-done';
      sent.textContent = gf ? 'Form opened: tap Submit there.' : 'Tag copied: paste it in the Instagram chat.';
      sent.hidden = false;
    });
  }

  /* the previews carry a mark, but don't make saving them easy either */
  document.addEventListener('contextmenu', function (e) { if (e.target && e.target.tagName === 'IMG') e.preventDefault(); });
  document.addEventListener('dragstart', function (e) { if (e.target && e.target.tagName === 'IMG') e.preventDefault(); });
  render();
})();
