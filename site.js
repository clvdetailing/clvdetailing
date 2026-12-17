/* CLV Detailing — shared behaviour */
(function () {
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  var page = document.body.dataset.page;
  var KEY = 'clvQuote';
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || { k: [], m: 1 }; } catch (e) { return { k: [], m: 1 }; } }
  function save(q) { try { localStorage.setItem(KEY, JSON.stringify(q)); } catch (e) {} }
  var round5 = function (n) { return Math.round(n / 5) * 5; };

  // Old links to clvdetailing.nz/#signup go to the booking page
  if (location.hash === '#signup') { location.replace('book.html'); return; }

  var yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  // ---------- header ----------
  var hdr = $('#hdr');
  function onScroll() { hdr && hdr.classList.toggle('scrolled', window.scrollY > 20); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  var burger = $('#burger');
  if (burger) burger.addEventListener('click', function () {
    document.documentElement.style.setProperty('--navtop', hdr.getBoundingClientRect().bottom + 'px');
    var open = document.body.classList.toggle('nav-open');
    burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  $$('#nav a').forEach(function (a) { a.addEventListener('click', function () { document.body.classList.remove('nav-open'); burger && burger.setAttribute('aria-expanded', 'false'); }); });

  $$('.dd-btn').forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      var li = b.parentNode, open = li.classList.toggle('open'); b.setAttribute('aria-expanded', open);
    });
  });
  document.addEventListener('click', function (e) {
    $$('.has-dd.open').forEach(function (li) { if (!li.contains(e.target)) { li.classList.remove('open'); $('.dd-btn', li).setAttribute('aria-expanded', 'false'); } });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    $$('.has-dd.open').forEach(function (li) { li.classList.remove('open'); });
    document.body.classList.remove('nav-open'); fab && fab.classList.remove('open');
  });

  // ---------- floating social button ----------
  var fab = $('#fab');
  if (fab) $('.fab-main', fab).addEventListener('click', function () {
    var o = fab.classList.toggle('open'); this.setAttribute('aria-expanded', o);
  });

  // ---------- reveal on scroll ----------
  var rv = $$('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }); }, { threshold: .1, rootMargin: '0px 0px -40px 0px' });
    rv.forEach(function (e) { io.observe(e); });
  } else rv.forEach(function (e) { e.classList.add('in'); });

  // ---------- today status ----------
  var td = $('#today');
  if (td) try {
    var wd = new Date().toLocaleDateString('en-NZ', { weekday: 'long', timeZone: 'Pacific/Auckland' });
    td.innerHTML = (wd === 'Saturday' || wd === 'Sunday') ? '<b>We’re detailing today.</b> Book your spot.' : '<b>Next detailing day:</b> this Saturday';
  } catch (e) {}

  // ---------- before / after (photos) ----------
  var r = $('#wipe'), st = $('#ba');
  if (r && st) {
    var set = function (v) { st.style.setProperty('--x', v + '%'); };
    var touched = false;
    r.addEventListener('input', function () { touched = true; set(r.value); }); set(r.value);
    var jobs = {
      wheel: { t: 'Wheels & tyres', p: 'Dull, dusty wheels and tyres cleaned back to a deep, glossy black.', k: 'ext', a: 'Gloss black wheel after a CLV detail', b: 'Dusty wheel before a CLV detail' },
      interior: { t: 'Interior', p: 'Dirt, leaves and grit cleaned out of the floor mats, carpet and door sill.', k: 'int', a: 'Clean Ford Ranger floor mat after a CLV detail', b: 'Dirty Ford Ranger floor mat before a CLV detail' }
    };
    ['wheel', 'interior'].forEach(function (k) { ['after', 'before'].forEach(function (t) { var i = new Image(); i.src = k + '-' + t + '.jpg'; }); });
    var bs = $$('#chips .chip'), cur = null;
    var pick = function (k) {
      var j = jobs[k];
      bs.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.set === k ? 'true' : 'false'); });
      $('#ph').textContent = j.t; $('#pp').textContent = j.p; $('#pl').href = 'services.html#' + j.k;
      if (cur === null) { cur = k; return; }
      if (cur === k) return; cur = k;
      st.classList.add('swap');
      setTimeout(function () {
        $('#baA').src = k + '-after.jpg'; $('#baA').alt = j.a; $('#baBi').src = k + '-before.jpg'; $('#baBi').alt = j.b;
        r.value = 50; set(50); st.classList.remove('swap');
      }, 300);
    };
    bs.forEach(function (b) { b.addEventListener('click', function () { pick(b.dataset.set); }); }); pick('wheel');
    // one gentle demo sweep the first time it scrolls into view
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduce && 'IntersectionObserver' in window) {
      var seen = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return; seen.disconnect();
        var keys = [[0, 50], [700, 22], [1500, 78], [2200, 50]], t0 = null;
        (function step(ts) {
          if (touched) return; if (t0 === null) t0 = ts; var t = ts - t0, i = 1;
          while (i < keys.length - 1 && t > keys[i][0]) i++;
          var a = keys[i - 1], b = keys[i], k = Math.min(Math.max((t - a[0]) / (b[0] - a[0]), 0), 1), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
          var v = a[1] + (b[1] - a[1]) * e; r.value = v; set(v);
          if (t < keys[keys.length - 1][0]) requestAnimationFrame(step);
        })(performance.now());
      }, { threshold: .5 });
      seen.observe(st);
    }
  }

  // ---------- services page ----------
  if (page === 'services') {
    var q = load();
    var pkgs = $$('.pkg'), adds = $$('.add'), tray = $('#tray'), tamt = $('#tamt'), tlst = $('#tlst'), shown = 0;
    var tween = function (to) {
      var from = shown, t0 = null;
      (function step(ts) { if (t0 === null) t0 = ts; var k = Math.min((ts - t0) / 350, 1); shown = Math.round(from + (to - from) * k); tamt.textContent = '$' + shown; if (k < 1) requestAnimationFrame(step); })(performance.now());
    };
    var render = function () {
      var sum = 0, names = [];
      adds.forEach(function (b) {
        var on = q.k.indexOf(b.dataset.k) > -1;
        b.setAttribute('aria-pressed', on); b.textContent = on ? '✓ Added' : 'Add to quote';
        b.closest('.pkg').classList.toggle('sel', on);
        if (on) { sum += +b.dataset.p; names.push(b.dataset.name); }
      });
      $$('.price', $('#plist')).forEach(function (p) {
        var v = round5(+p.dataset.base * q.m);
        p.textContent = (p.dataset.add === '1' ? '+' : '') + '$' + v;
        p.nextElementSibling.querySelector('.lg-note').textContent = q.m > 1 ? ' · large vehicle' : '';
      });
      $$('#size button').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.m === q.m); });
      tween(round5(sum * q.m)); tlst.textContent = names.join(' + ') + (q.m > 1 ? ' · large vehicle' : '');
      var any = names.length > 0; tray.classList.toggle('show', any); document.body.classList.toggle('has-tray', any);
      save(q);
    };
    adds.forEach(function (b) {
      b.addEventListener('click', function () {
        var i = q.k.indexOf(b.dataset.k);
        if (i > -1) q.k.splice(i, 1); else q.k.push(b.dataset.k);
        render();
      });
    });
    $$('#size button').forEach(function (b) {
      b.addEventListener('click', function () {
        q.m = +b.dataset.m; render();
        $$('.price', $('#plist')).forEach(function (p) { p.classList.add('bump'); setTimeout(function () { p.classList.remove('bump'); }, 200); });
      });
    });
    $('#clr').addEventListener('click', function () { q.k = []; render(); });

    $$('.more-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        var o = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', o);
        b.nextElementSibling.classList.toggle('open', o); b.firstChild.textContent = o ? 'Less info ' : 'More info ';
      });
    });

    var tabs = $$('.tab');
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        var f = t.dataset.f;
        if (f === 'compare') { $('#compare').scrollIntoView({ behavior: 'smooth' }); return; }
        tabs.forEach(function (x) { x.setAttribute('aria-pressed', x === t); });
        pkgs.forEach(function (p) {
          var show = f === 'all' || p.dataset.cat === f || (f === 'protect' && p.dataset.k === 'wax');
          p.classList.toggle('hide', !show); if (show) p.classList.add('in');
        });
        $('#plist').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    // Highlight a service linked from elsewhere
    var flash = function () {
      var el = location.hash && document.getElementById(location.hash.slice(1));
      if (el && el.classList.contains('pkg')) {
        el.classList.add('in');
        var mb = $('.more-btn', el); if (mb && mb.getAttribute('aria-expanded') !== 'true') mb.click();
      }
    };
    window.addEventListener('hashchange', flash); flash();
    render();
  }

  // ---------- book page ----------
  if (page === 'book') {
    var bq = load(), params = new URLSearchParams(location.search), pre = params.get('s');
    if (pre) bq = { k: [pre], m: bq.m || 1 };
    var boxes = $$('input[name=svc]'), best = $('#best');
    boxes.forEach(function (b) { b.checked = bq.k.indexOf(b.dataset.k) > -1; });
    var calc = function () {
      var sum = 0; bq.k = [];
      boxes.forEach(function (b) { if (b.checked) { sum += +b.dataset.p; bq.k.push(b.dataset.k); } });
      $$('#bsize button').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.m === bq.m); });
      best.textContent = '$' + round5(sum * bq.m); save(bq);
    };
    boxes.forEach(function (b) { b.addEventListener('change', calc); });
    $$('#bsize button').forEach(function (b) { b.addEventListener('click', function () { bq.m = +b.dataset.m; calc(); }); });
    calc();

    $('#f').addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = $('#msg'); msg.textContent = '';
      var v = function (id) { return document.getElementById(id).value.trim(); };
      var miss = ['fname', 'fphone', 'fcar', 'fsub'].filter(function (id) { return !v(id); });
      if (miss.length) { msg.textContent = 'Please fill in your name, phone, car and suburb.'; document.getElementById(miss[0]).focus(); return; }
      var d = v('fdate');
      if (d) { var day = new Date(d + 'T12:00:00').getDay(); if (day !== 0 && day !== 6) { msg.textContent = 'Please choose a Saturday or Sunday.'; $('#fdate').focus(); return; } }
      var s = boxes.filter(function (b) { return b.checked; }).map(function (b) { return b.value; }).join(', ') || 'Not sure yet';
      var body = 'Name: ' + v('fname') + '\nPhone: ' + v('fphone') + '\nEmail: ' + (v('femail') || '-') + '\nCar: ' + v('fcar') +
        ' (' + (bq.m > 1 ? 'large vehicle' : 'small / medium') + ')\nSuburb: ' + v('fsub') + '\nServices: ' + s +
        '\nWebsite estimate: ' + best.textContent + ' excl. GST\nPreferred date: ' + (d || 'Flexible (Saturday or Sunday)') +
        '\nPreferred time: ' + v('ftime') + '\nNotes: ' + (v('fnotes') || '-');
      location.href = 'mailto:clvdetailing0@gmail.com?subject=' + encodeURIComponent('Booking request - ' + v('fname')) + '&body=' + encodeURIComponent(body);
    });
  }
})();
