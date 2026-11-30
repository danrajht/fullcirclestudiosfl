/* Full Circle Studios reviews: approved reviews (Google Sheet "Approved" tab, published as CSV, plus manual ones
   in work/reviews.json). Shown in three places:
   - homepage "Kind words": the FIRST 3 reviews ever (Dan 11/30: Sebastian, NJ, Pat stay there), newest of them first;
   - /reviews/ (#all-reviews): every review, newest first, full text, photo, stars, date;
   - gallery lightbox: the review under the client's own photo (long ones cut, with a link to the full one).
   Sheet columns (in order): Timestamp, Name shown, Gallery, Photo, Review, Stars. Nothing shows until Dan approves it. */
(function () {
  var me = document.currentScript && document.currentScript.src;
  var base = me ? me.replace(/reviews\.js(\?.*)?$/, '') : 'work/';            /* …/work/ */
  var TEXT_MAX = 5000, SHORT = 600;                                              /* whole review / cut-down in cards */
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function parseCSV(s) {
    var rows = [], row = [], f = '', q = false;
    for (var i = 0; i < s.length; i++) {
      var c = s[i];
      if (q) { if (c === '"') { if (s[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
      else if (c === '"') q = true;
      else if (c === ',') { row.push(f); f = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && s[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
      else f += c;
    }
    if (f || row.length) { row.push(f); rows.push(row); }
    return rows;
  }
  /* Sheet timestamps are "11/23/2026 19:27:30" in Dan's local time; manual ones "2026-11-23". Read both by hand
     (new Date() on the slash form is not reliable in every browser, and toISOString() moved evening reviews a day ahead). */
  function when(s) {
    s = String(s || '').trim(); var m, d = null;
    if ((m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s))) d = new Date(+m[1], m[2] - 1, +m[3]);
    else if ((m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:[ T]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?/.exec(s))) d = new Date(+m[3], m[1] - 1, +m[2], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0));
    else if (s) d = new Date(s);
    return d && !isNaN(d) && d.getFullYear() > 2000 ? d : null;
  }
  function clean(r) {
    var stars = Math.round(parseFloat(r.stars)); if (!(stars >= 1 && stars <= 5)) stars = 0;
    var d = when(r.date);
    return { name: String(r.name || '').trim().slice(0, 40), gallery: String(r.gallery || '').trim().toLowerCase(),
             photo: String(r.photo || '').trim().toLowerCase(), text: String(r.text || '').trim().slice(0, TEXT_MAX), stars: stars,
             ts: d ? d.getTime() : 0, date: d ? MONTHS[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear() : '' };
  }
  /* Clients can type over the prefilled gallery (Pat 11/23 wrote "Car Photo Shoot" instead of "content"), so a review whose
     gallery doesn't hold its photo moves to the one gallery that does. work/photos.json = { slug: [photo ids] }, written by
     tools/build.mjs on every build. No index, or the photo in 0 or 2+ galleries: the review stays as typed. */
  function holds(idx, slug, photo) { var a = Object.prototype.hasOwnProperty.call(idx, slug) && idx[slug]; return Array.isArray(a) && a.indexOf(photo) >= 0; }
  function fixGallery(list, idx) {
    if (!idx || typeof idx !== 'object') return list;
    list.forEach(function (r) {
      if (!r.photo || holds(idx, r.gallery, r.photo)) return;
      var hits = Object.keys(idx).filter(function (s) { return holds(idx, s, r.photo); });
      if (hits.length === 1) r.gallery = hits[0];
    });
    return list;
  }
  function load(cb) {
    var idxP = fetch(base + 'photos.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
    function done(list, cfg, ok) { idxP.then(function (idx) { cb(fixGallery(list, idx), cfg, ok); }); }
    fetch(base + 'reviews.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (cfg) {
      var list = (cfg.manual || []).map(clean);
      if (!cfg.sheetCsvUrl) return done(list, cfg, true);
      fetch(cfg.sheetCsvUrl).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) {
        parseCSV(t).slice(1).forEach(function (c) {
          if (c.length >= 5) list.push(clean({ date: c[0], name: c[1], gallery: c[2], photo: c[3], text: c[4], stars: c[5] }));
        });
        done(list, cfg, true);
      }).catch(function () { done(list, cfg, list.length > 0); });
    }).catch(function () { done([], {}, false); });
  }
  function starHTML(n) { return n ? '<span class="rv-stars" aria-label="' + n + ' out of 5 stars">' + '★★★★★'.slice(0, n) + '<i>' + '★★★★★'.slice(n) + '</i></span>' : ''; }
  function shorten(t) {
    if (t.length <= SHORT) return t;
    var cut = t.slice(0, SHORT), sp = cut.search(/\s+\S*$/);
    return (sp > SHORT * 0.7 ? cut.slice(0, sp) : cut).replace(/[\s,.;:!?-]+$/, '') + '…';
  }
  /* opts: photo = show the photo, full = whole text (else long ones are cut with a "Read the full review" link),
     wide = /reviews/ layout (photo beside the text, date, anchor id) */
  function card(r, el, opts) {
    var q = document.createElement('blockquote'); q.className = 'rv' + (opts.wide ? ' rv-wide' : '');
    if (opts.wide) q.id = r.id;
    if (opts.photo && r.gallery && r.photo) {
      var a = document.createElement('a'); a.href = base + r.gallery + '/#p=' + r.photo; a.className = 'rv-ph';
      a.setAttribute('aria-label', 'See ' + (r.name || 'the client') + '’s photo in the gallery');
      var im = document.createElement('img'); im.src = base + r.gallery + '/t/' + r.photo + '-600.jpg'; im.alt = 'Photo of ' + (r.name || 'the client'); im.loading = 'lazy';
      im.onerror = function () { a.remove(); q.classList.add('no-ph'); }; a.appendChild(im); q.appendChild(a);
    } else q.classList.add('no-ph');
    var body = document.createElement('div'); body.className = 'rv-body';
    body.innerHTML = starHTML(r.stars);
    var long = !opts.full && r.text.length > SHORT;
    var p = document.createElement('p'); p.textContent = '“' + (long ? shorten(r.text) : r.text) + '”'; body.appendChild(p);
    if (long) { var more = document.createElement('a'); more.className = 'rv-more-link'; more.href = base + '../reviews/#' + r.id; more.textContent = 'Read the full review →'; body.appendChild(more); }
    var c = document.createElement('cite'); c.textContent = '— ' + (r.name || 'Client'); body.appendChild(c);
    if (opts.wide && r.date) { var t = document.createElement('small'); t.className = 'rv-date'; t.textContent = r.date; body.appendChild(t); }
    q.appendChild(body); el.appendChild(q);
  }

  load(function (all, cfg, ok) {
    all = all.filter(function (r) { return r.text; });
    /* oldest first (undated manual ones after the dated ones; ties keep the Sheet's order) */
    all = all.map(function (r, i) { return [r, i]; }).sort(function (x, y) {
      var a = x[0].ts || Infinity, b = y[0].ts || Infinity; return a === b ? x[1] - y[1] : a - b;
    }).map(function (x) { return x[0]; });
    /* newest first for /reviews/; undated (manual) ones at the bottom */
    var newest = all.filter(function (r) { return r.ts; }).reverse().concat(all.filter(function (r) { return !r.ts; })), used = {};
    all.forEach(function (r) {                    /* anchor ids /reviews/#r-<photo>, oldest first so a new review never takes an old one's id */
      var id = 'r-' + ((r.photo || r.name || 'review').replace(/[^\w-]+/g, '-').replace(/^-+|-+$/g, '') || 'review'), n = id, k = 2;
      while (used[n]) n = id + '-' + k++;
      used[n] = 1; r.id = n;
    });

    /* homepage: the first 3 reviews ever, newest of them first */
    var home = document.getElementById('kind-words');
    if (home) {
      var box = home.querySelector('.rv-list');
      all.slice(0, 3).reverse().forEach(function (r) { card(r, box, { photo: true }); });
      home.hidden = !all.length;
    }

    /* /reviews/: every review, newest first, whole text */
    var page = document.getElementById('all-reviews');
    if (page) {
      page.innerHTML = '';
      newest.forEach(function (r) { card(r, page, { photo: true, full: true, wide: true }); });
      var count = document.getElementById('rv-count');
      if (count) count.textContent = newest.length ? newest.length + (newest.length === 1 ? ' review' : ' reviews') : 'Reviews';
      if (!newest.length) {
        var none = document.createElement('p'); none.className = 'note';
        none.textContent = ok ? 'No reviews yet. Be the first: find your photo on the site and tap Leave a review.'
                              : 'Reviews could not load right now. Please try again in a minute.';
        page.appendChild(none);
      }
      var m0 = /^#(r-[\w-]+)$/.exec(location.hash), t0 = m0 && document.getElementById(m0[1]);
      if (t0) {                                                                    /* "Read the full review" link: jump, no smooth scroll */
        var de = document.documentElement, sb = de.style.scrollBehavior;
        t0.classList.add('rv-hit'); de.style.scrollBehavior = 'auto'; t0.scrollIntoView(); de.style.scrollBehavior = sb;
      }
    }

    /* gallery page */
    var slug = document.body.getAttribute('data-slug');
    if (!slug) return;
    var mine = all.filter(function (r) { return r.gallery === slug; });
    var byPhoto = {};
    mine.forEach(function (r) { (byPhoto[r.photo] = byPhoto[r.photo] || []).push(r); });
    document.querySelectorAll('.g-grid .ph[data-b]').forEach(function (t) {
      if (byPhoto[t.getAttribute('data-b')]) { var s = document.createElement('span'); s.className = 'rv-tag'; s.textContent = '★ Review'; t.appendChild(s); t.setAttribute('aria-label', t.getAttribute('aria-label') + ' (has a client review)'); }
    });
    var lb = document.getElementById('lb'); if (!lb) return;
    var box2 = lb.querySelector('.lb-review'), rate = lb.querySelector('.lb-rate');
    var canRate = cfg.formUrl && cfg.fields && cfg.fields.gallery && cfg.fields.photo;
    function render(b) {
      box2.innerHTML = '';
      (byPhoto[b] || []).forEach(function (r) { card(r, box2, {}); });
      box2.hidden = !byPhoto[b]; lb.classList.toggle('has-review', !!byPhoto[b]);
      if (canRate) {
        rate.href = cfg.formUrl + (cfg.formUrl.indexOf('?') < 0 ? '?' : '&') + 'usp=pp_url&' + cfg.fields.gallery + '=' + encodeURIComponent(slug) + '&' + cfg.fields.photo + '=' + encodeURIComponent(b);
      } else {
        /* no Google Form yet: copy a starter message naming the photo, then open an Instagram DM (same as the booking form) */
        rate.href = 'https://ig.me/m/kodak_dann'; rate.dataset.msg = 'Review for my photo (' + slug + ' / ' + b + '):\n';
      }
      rate.hidden = false;
    }
    rate.addEventListener('click', function () {
      if (canRate || !rate.dataset.msg) return;
      var ta = document.createElement('textarea'); ta.value = rate.dataset.msg; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0;top:0';
      lb.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} lb.removeChild(ta);
    });
    document.addEventListener('lb:show', function (e) { render(e.detail.b); });
    var m = /^#p=([\w-]+)$/.exec(location.hash); if (m && !lb.hidden) render(m[1]);   /* lightbox opened before reviews loaded */
  });
})();
