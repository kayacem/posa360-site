/* Posa 360 — site etkileşimleri (vanilla, bağımlılıksız) */
(function () {
  'use strict';
  var d = document, w = window, root = d.documentElement;
  var reduce = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = w.matchMedia && w.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var hasIO = 'IntersectionObserver' in w;
  function inView(el, cb, opts) {
    if (!hasIO) { cb(true); return; }
    new IntersectionObserver(function (es) { es.forEach(function (e) { cb(e.isIntersecting, e); }); }, opts || { threshold: 0 }).observe(el);
  }

  /* ---- Mobil menü ---- */
  var btn = $('.nav-btn'), nav = d.getElementById('site-nav');
  if (btn && nav) {
    var setOpen = function (o) {
      btn.setAttribute('aria-expanded', o ? 'true' : 'false');
      btn.setAttribute('aria-label', o ? 'Menüyü kapat' : 'Menüyü aç');
      nav.classList.toggle('open', o);
    };
    btn.addEventListener('click', function () { setOpen(btn.getAttribute('aria-expanded') !== 'true'); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { setOpen(false); btn.focus(); } });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    w.addEventListener('resize', function () { if (w.innerWidth > 960) setOpen(false); });
  }

  /* ---- Kaydırma: ilerleme çubuğu, başlık, koyu bölüm geçişi ---- */
  var header = $('header');
  var bar = d.createElement('div'); bar.className = 'scroll-progress'; bar.setAttribute('aria-hidden', 'true'); d.body.appendChild(bar);
  var darks = $$('[data-dark]');
  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = w.scrollY, vh = w.innerHeight, max = root.scrollHeight - vh;
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
    if (!header) return;
    header.classList.toggle('scrolled', y > 8);
    var hb = header.offsetHeight, over = false;
    darks.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < hb && r.bottom > hb) over = true;
      if (!reduce) {
        var p = Math.max(0, Math.min(1, (vh * .9 - r.top) / (vh * .7)));
        var base = Math.max(14, (w.innerWidth - 1480) / 2);
        if (w.innerWidth <= 720) base = 8;
        el.style.setProperty('--ci', (base * (1 - p)).toFixed(1) + 'px');
        el.style.setProperty('--cr', (36 * (1 - p)).toFixed(1) + 'px');
      }
    });
    header.classList.toggle('on-dark', over);
  }
  w.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  w.addEventListener('resize', onScroll);
  onScroll();

  /* ---- Belirme (kademeli) ---- */
  var items = $$('.reveal');
  if (reduce || !hasIO) items.forEach(function (el) { el.classList.add('in'); });
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---- Mikro etkileşimler (yalnız fare) ---- */
  if (fine && !reduce) {
    $$('.card').forEach(function (c) {
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect();
        c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        c.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
    $$('.glow').forEach(function (g) {
      g.addEventListener('pointermove', function (e) {
        var r = g.getBoundingClientRect();
        g.style.setProperty('--gx', (e.clientX - r.left) + 'px');
        g.style.setProperty('--gy', (e.clientY - r.top) + 'px');
      });
    });
    $$('.tilt, .card').forEach(function (t) {
      var raf = 0, rx = 0, ry = 0;
      t.addEventListener('pointermove', function (e) {
        var r = t.getBoundingClientRect();
        ry = ((e.clientX - r.left) / r.width - .5) * 8;
        rx = -((e.clientY - r.top) / r.height - .5) * 8;
        if (!raf) raf = requestAnimationFrame(function () { raf = 0; t.style.transform = 'perspective(900px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) translateY(-4px)'; });
      });
      t.addEventListener('pointerleave', function () { if (raf) cancelAnimationFrame(raf); raf = 0; t.style.transform = ''; });
    });
    $$('.magnetic').forEach(function (m) {
      m.addEventListener('pointermove', function (e) {
        var r = m.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) * .25, y = (e.clientY - r.top - r.height / 2) * .35;
        m.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
      });
      m.addEventListener('pointerleave', function () { m.style.transform = ''; });
    });
  }

  /* ---- Hero: paralaks, daktilo, parçacıklar ---- */
  var hero = $('[data-hero]');
  if (hero) {
    var heroVisible = true;
    inView(hero, function (v) { heroVisible = v; hero.classList.toggle('paused', !v); if (v && parts) parts.start(); });
    if (fine && !reduce) {
      var layers = $$('[data-depth]', hero), tx = 0, ty = 0, cx = 0, cy = 0, run = false;
      var loop = function () {
        cx += (tx - cx) * .08; cy += (ty - cy) * .08;
        layers.forEach(function (l) { var k = +l.getAttribute('data-depth') * 18; l.style.transform = 'translate3d(' + (cx * k).toFixed(2) + 'px,' + (cy * k).toFixed(2) + 'px,0)'; });
        if (Math.abs(tx - cx) > .001 || Math.abs(ty - cy) > .001) requestAnimationFrame(loop); else run = false;
      };
      hero.addEventListener('pointermove', function (e) {
        var r = hero.getBoundingClientRect();
        tx = (e.clientX - r.left) / r.width - .5; ty = (e.clientY - r.top) / r.height - .5;
        if (!run) { run = true; requestAnimationFrame(loop); }
      });
      hero.addEventListener('pointerleave', function () { tx = 0; ty = 0; if (!run) { run = true; requestAnimationFrame(loop); } });
    }
    var tw = $('.tw', hero);
    if (tw && !reduce) {
      var words = tw.getAttribute('data-words').split('|'), wi = 0, ci = words[0].length, del = true, wait = 1600;
      var step = function () {
        if (!heroVisible) { setTimeout(step, 500); return; }
        var word = words[wi];
        if (del) { ci--; if (ci <= 0) { del = false; wi = (wi + 1) % words.length; } }
        else { ci++; if (ci >= words[wi].length) { del = true; tw.textContent = words[wi]; setTimeout(step, wait); return; } }
        tw.textContent = words[wi].slice(0, Math.max(0, ci)) || '\u200b';
        setTimeout(step, del ? 45 : 85);
        return word;
      };
      setTimeout(step, wait);
    }
    var cv = $('.particles', hero), parts = null;
    if (cv && !reduce && cv.getContext) {
      parts = (function () {
        var ctx = cv.getContext('2d'), dpr = Math.min(2, w.devicePixelRatio || 1), W = 0, H = 0, P = [], on = false;
        function size() {
          W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          var n = Math.round(Math.min(60, W * H / 16000)); P = [];
          for (var i = 0; i < n; i++) P.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3, r: Math.random() * 1.6 + .6 });
        }
        function frame() {
          if (!heroVisible || d.hidden) { on = false; return; }
          ctx.clearRect(0, 0, W, H);
          for (var i = 0; i < P.length; i++) {
            var p = P[i]; p.x += p.vx; p.y += p.vy;
            if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
            ctx.fillStyle = 'rgba(180,200,255,.7)'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
            for (var j = i + 1; j < P.length; j++) {
              var q = P[j], dx = p.x - q.x, dy = p.y - q.y, dd = dx * dx + dy * dy;
              if (dd < 11000) { ctx.strokeStyle = 'rgba(140,170,255,' + (.16 * (1 - dd / 11000)).toFixed(3) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
            }
          }
          requestAnimationFrame(frame);
        }
        size(); w.addEventListener('resize', size);
        d.addEventListener('visibilitychange', function () { if (!d.hidden) api.start(); });
        var api = { start: function () { if (!on) { on = true; requestAnimationFrame(frame); } } };
        return api;
      })();
      parts.start();
    }
  }
  $$('.marquee').forEach(function (m) { inView(m, function (v) { m.classList.toggle('paused', !v); }); });

  /* ---- Sayaçlar ---- */
  $$('.count').forEach(function (el) {
    var to = +el.getAttribute('data-to'); if (reduce) return;
    el.textContent = '0';
    var done = false;
    inView(el, function (v) {
      if (!v || done) return; done = true;
      var t0 = performance.now(), dur = 1300;
      (function f(t) { var k = Math.min(1, (t - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); })(t0);
    }, { threshold: .6 });
  });

  /* ---- Ürün vitrini (sekmeler + otomatik geçiş) ---- */
  $$('.sc').forEach(function (sc) {
    var tabs = $$('[role=tab]', sc), panels = $$('[role=tabpanel]', sc), cur = 0;
    var dur = +sc.getAttribute('data-autoplay') || 6500, t = 0, last = 0, hover = false, vis = false, auto = !reduce, raf = 0;
    function show(i, focus) {
      cur = (i + tabs.length) % tabs.length;
      tabs.forEach(function (tb, k) {
        var on = k === cur;
        tb.setAttribute('aria-selected', on ? 'true' : 'false'); tb.tabIndex = on ? 0 : -1; tb.style.removeProperty('--p');
        panels[k].hidden = !on; panels[k].classList.toggle('on', on);
      });
      if (focus) tabs[cur].focus();
      var tb = tabs[cur], strip = tb.parentNode;
      if (strip.scrollWidth > strip.clientWidth) strip.scrollTo({ left: tb.offsetLeft - 10, behavior: reduce ? 'auto' : 'smooth' });
      t = 0;
    }
    tabs.forEach(function (tb, k) {
      tb.addEventListener('click', function () { auto = false; show(k); });
      tb.addEventListener('keydown', function (e) {
        var m = { ArrowRight: 1, ArrowLeft: -1, Home: -cur, End: tabs.length - 1 - cur }[e.key];
        if (m !== undefined) { e.preventDefault(); auto = false; show(cur + m, true); }
      });
    });
    sc.addEventListener('pointerenter', function () { hover = true; });
    sc.addEventListener('pointerleave', function () { hover = false; });
    sc.addEventListener('focusin', function () { hover = true; });
    sc.addEventListener('focusout', function () { hover = false; });
    function tick(now) {
      raf = 0; if (!vis || !auto) return;
      var dt = last ? now - last : 0; last = now;
      if (!hover && !d.hidden) { t += dt; if (t >= dur) show(cur + 1); }
      tabs[cur].style.setProperty('--p', Math.min(1, t / dur).toFixed(3));
      raf = requestAnimationFrame(tick);
    }
    inView(sc, function (v) { vis = v; last = 0; if (v && auto && !raf) raf = requestAnimationFrame(tick); }, { threshold: .25 });
  });

  /* ---- Hikâye (sticky) ---- */
  var steps = $$('.story-step'), svs = $$('.sv');
  if (steps.length) {
    var typeIt = function (sv) {
      $$('.type', sv).forEach(function (el, k) {
        var txt = el.getAttribute('data-text');
        if (reduce) { el.textContent = txt; return; }
        el.textContent = ''; clearTimeout(el._t);
        var i = 0, go = function () { el.classList.add('typing'); el.textContent = txt.slice(0, ++i); if (i < txt.length) el._t = setTimeout(go, 55); else el.classList.remove('typing'); };
        el._t = setTimeout(go, 250 + k * 900);
      });
    };
    var setStep = function (n) {
      steps.forEach(function (s, k) { s.classList.toggle('active', k === n); });
      svs.forEach(function (s, k) { var was = s.classList.contains('on'); s.classList.toggle('on', k === n); if (k === n && !was && k === 0) typeIt(s); });
    };
    typeIt(svs[0]);
    if (hasIO) {
      var sio = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) setStep(+e.target.getAttribute('data-step')); });
      }, { rootMargin: w.innerWidth <= 860 ? '-78% 0px -14% 0px' : '-45% 0px -45% 0px' });
      steps.forEach(function (s) { sio.observe(s); });
    }
  }

  /* ---- Hero canlı akış sekmeleri ---- */
  $$('[data-live]').forEach(function (box) {
    var tabs = $$('[data-live-tab]', box);
    var panes = $$('[data-live-pane]', box);
    var i = 0, timer = null, hold = false;
    function show(id) {
      tabs.forEach(function (t, k) {
        var on = t.getAttribute('data-live-tab') === id;
        t.classList.toggle('on', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        if (on) i = k;
      });
      panes.forEach(function (p) {
        var on = p.getAttribute('data-live-pane') === id;
        p.hidden = !on;
        p.classList.toggle('on', on);
      });
    }
    function tick() {
      if (hold || reduce) return;
      i = (i + 1) % tabs.length;
      show(tabs[i].getAttribute('data-live-tab'));
    }
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        hold = true;
        show(t.getAttribute('data-live-tab'));
      });
    });
    box.addEventListener('mouseenter', function () { hold = true; });
    box.addEventListener('mouseleave', function () { hold = false; });
    if (!reduce) timer = setInterval(tick, 5200);
  });

  /* ---- Sektör kartları: dokunmatik çevirme ---- */
  $$('.flip').forEach(function (f) {
    f.addEventListener('click', function (e) { if (!e.target.closest('a') && !fine) f.classList.toggle('flipped'); });
    f.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target === f) { e.preventDefault(); f.classList.toggle('flipped'); } });
  });

  /* ---- "Hangi ürün bana uygun?" testi ---- */
  var P = {
    adisyon: ['Posa Adisyon', 'https://posaadisyon.com', 'Masa, sipariş, mutfak ekranı ve kasa tek panelde; QR menü de dahil.', '#2f6bff', '#5a3df0'],
    menu: ['Posa QR Menü', 'https://menu.posa360.com', 'Masaya QR, telefonda menü. Fiyatı panelden değiştirin, kod aynı kalsın.', '#0a8bff', '#2f6bff'],
    randevu: ['Posa Randevu', 'https://randevu.posa360.com', 'Takvim, müşteri ve hizmetler aynı yerde; personel ve saate göre tek bakışta.', '#4a55ff', '#7b3fe4'],
    otel: ['Posa Konaklama', 'https://otel.posa360.com', 'Oda durumu, rezervasyon, giriş-çıkış ve ev idaresi tek ekranda.', '#0a8bff', '#6b3cff'],
    yonet: ['Posa Yönet', 'https://yonet.posa360.com', 'Müşteri, satış, stok ve kasa aynı panelde.', '#2f6bff', '#7b3fe4'],
    ajans: ['Posa Ajans', 'https://ajans.posa360.com', 'Meta ve Google kampanyaları kurala bağlı; rapor ve fatura kendi yürür.', '#5a3df0', '#8a3fe0'],
    eticaret: ['Posa E-ticaret', 'https://posa360.com/eticaret', 'Kendi alan adınızla online mağaza: ürün, sipariş, ödeme ve iade tek panelde.', '#0a8bff', '#7b3fe4']
  };
  var SECT = { restoran: 'adisyon', salon: 'randevu', otel: 'otel', ajans: 'ajans', sirket: 'yonet', butik: 'eticaret' };
  $$('[data-quiz]').forEach(function (qz) {
    var qs = $$('.q', qz), dots = $$('.quiz-dots li', qz), ans = [];
    function go(n) {
      qs.forEach(function (q, k) { q.hidden = k !== n; q.classList.toggle('on', k === n); });
      dots.forEach(function (dt, k) { dt.classList.toggle('on', k <= Math.min(n, 2)); });
      var f = $('button', qs[n]); if (f && n > 0) f.focus({ preventScroll: true });
    }
    function result() {
      var pick = ans[1] || SECT[ans[0]], alt = SECT[ans[0]];
      if (ans[0] === 'restoran' && pick === 'menu') alt = 'adisyon';
      var p = P[pick], r = qs[3];
      var icSrc = $('#t-' + pick + ' .ic svg');
      var icn = $('.q-ic', r); icn.innerHTML = icSrc ? icSrc.outerHTML : ''; icn.style.setProperty('--a', p[3]); icn.style.setProperty('--b', p[4]);
      $('.q-name', r).textContent = p[0]; $('.q-why', r).textContent = p[2];
      var goA = $('.q-go', r), wa = $('.q-wa', r);
      goA.href = p[1];
      wa.href = 'https://wa.me/905535469948?text=' + encodeURIComponent('Merhaba, ' + p[0] + ' hakkında bilgi almak istiyorum.');
      if (ans[2] === 'talk') { wa.className = 'btn-primary magnetic q-wa'; goA.className = 'btn-outline q-go'; }
      else { goA.className = 'btn-primary magnetic q-go'; wa.className = 'btn-outline q-wa'; }
      var also = $('.q-also', r);
      if (alt && alt !== pick) { also.hidden = false; also.innerHTML = 'Bunu da inceleyin: <a href="' + P[alt][1] + '">' + P[alt][0] + '</a>'; }
      else also.hidden = true;
      go(3);
    }
    qz.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.classList.contains('q-reset')) { ans = []; go(0); $('button', qs[0]).focus({ preventScroll: true }); return; }
      var q = b.closest('.q'); if (!q || !b.hasAttribute('data-v')) return;
      var n = +q.getAttribute('data-q'); ans[n] = b.getAttribute('data-v');
      if (n < 2) go(n + 1); else result();
    });
  });

  /* ---- Karşılaştırma anahtarı (mobil) ---- */
  $$('.cmp').forEach(function (c) {
    $$('.cmp-switch button', c).forEach(function (b, k, all) {
      b.addEventListener('click', function () {
        c.setAttribute('data-cmp', b.getAttribute('data-show'));
        all.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      });
    });
  });

  /* ---- Paket seçimi + başvuru ---- */
  (function () {
    var box = document.getElementById('paketler');
    var form = document.getElementById('paket-form');
    if (!box || !form) return;
    var planInput = document.getElementById('paket-plan');
    var planAdi = document.getElementById('paket-adi');
    var status = document.getElementById('paket-status');
    var names = {
      ucretsiz: 'Posa Start',
      baslangic: 'Posa Grow',
      profesyonel: 'Posa Advanced',
      kurumsal: 'Posa Enterprise',
      gecis: 'Altyapı geçişi',
      posa360: 'Posa Grow'
    };
    var billingInput = document.getElementById('paket-billing');
    function setBilling(mode) {
      if (mode !== 'yearly') mode = 'monthly';
      box.setAttribute('data-billing', mode);
      if (billingInput) billingInput.value = mode;
      $$('[data-bill]', box).forEach(function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-bill') === mode ? 'true' : 'false');
      });
    }
    // Start, Grow ve Advanced kendi kendine kayıt: kayit.posa360.com sihirbazında mağaza hemen açılır
    // (Grow/Advanced 14 gün deneme). Enterprise ve geçiş için teklif formu kalır.
    var SIGNUP = 'https://kayit.posa360.com/';
    var selfServe = { ucretsiz: 'start', baslangic: 'grow', posa360: 'grow', profesyonel: 'advanced' };
    function signupUrl(slug) {
      var mode = box.getAttribute('data-billing') === 'yearly' ? 'yearly' : 'monthly';
      return SIGNUP + '?paket=' + selfServe[slug] + '&donem=' + mode;
    }
    function pick(slug) {
      if (selfServe[slug]) { location.href = signupUrl(slug); return true; }
      if (!names[slug]) slug = 'kurumsal';
      planInput.value = slug;
      planAdi.textContent = names[slug];
      $$('.pk-card', box).forEach(function (c) {
        c.classList.toggle('on', c.getAttribute('data-slug') === slug);
      });
      form.hidden = false;
      return false;
    }
    box.addEventListener('click', function (e) {
      var more = e.target.closest('[data-more]');
      if (more) {
        e.preventDefault();
        var card = more.closest('.pk-card');
        var extra = card && card.querySelector('.pk-extra');
        if (!extra) return;
        var open = extra.hasAttribute('hidden');
        if (open) extra.removeAttribute('hidden');
        else extra.setAttribute('hidden', '');
        more.textContent = open ? 'Özellikleri gizle' : 'Tüm özellikleri gör';
        return;
      }
      var bill = e.target.closest('[data-bill]');
      if (bill) {
        e.preventDefault();
        setBilling(bill.getAttribute('data-bill'));
        return;
      }
      var btn = e.target.closest('[data-plan]');
      if (!btn) return;
      e.preventDefault();
      if (pick(btn.getAttribute('data-plan'))) return;
      form.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    });
    var bq = new URLSearchParams(location.search).get('billing');
    if (bq) setBilling(bq);
    var q = new URLSearchParams(location.search).get('plan');
    if (q) pick(q);
    if (location.hash === '#paketler' || new URLSearchParams(location.search).has('paketler')) {
      box.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      status.textContent = 'Gönderiliyor…';
      fetch('/api/basvuru', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.value,
          company: form.company.value,
          email: form.email.value,
          phone: form.phone.value,
          plan: planInput.value,
          billing: (billingInput && billingInput.value) || 'monthly',
          paymentMethod: 'havale',
          paid: false,
        }),
      })
        .then(function (r) {
          return r.json().then(function (d) { return { ok: r.ok, d: d }; });
        })
        .then(function (x) {
          if (!x.ok) throw new Error(x.d.error || 'Başvuru alınamadı');
          status.textContent = 'Başvurunuz alındı. Sizi arayıp kurulumu biz yapacağız.';
          form.reset();
          planInput.value = 'baslangic';
        })
        .catch(function (err) {
          status.textContent = err.message || 'Başvuru alınamadı';
        });
    });
  })();

  /* ---- Hediyeli geçiş talebi ---- */
  (function () {
    var form = document.getElementById('gecis-form');
    var go = document.querySelector('[data-gecis]');
    var status = document.getElementById('gecis-status');
    var bar = document.querySelector('[data-mv-bar] i');
    if (go && form) {
      go.addEventListener('click', function () {
        form.hidden = false;
        form.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
        var n = form.querySelector('[name="name"]');
        if (n) n.focus();
      });
    }
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (status) status.textContent = 'Gönderiliyor…';
        fetch('/api/basvuru', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: form.name.value,
            company: form.company.value,
            email: form.email.value,
            phone: form.phone.value,
            plan: 'gecis',
            billing: 'monthly',
            paymentMethod: 'havale',
            paid: false,
          }),
        })
          .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
          .then(function (x) {
            if (!x.ok) throw new Error(x.d.error || 'Talep alınamadı');
            if (status) status.textContent = 'Talebiniz alındı. Sizi arayıp taşımayı birlikte planlarız.';
            form.reset();
          })
          .catch(function (err) {
            if (status) status.textContent = err.message || 'Talep alınamadı';
          });
      });
    }
    if (bar) {
      function fill() { bar.style.width = '88%'; }
      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (ents) {
          ents.forEach(function (ent) {
            if (!ent.isIntersecting) return;
            fill();
            io.disconnect();
          });
        }, { threshold: 0.35 });
        io.observe(bar.parentNode);
      } else fill();
    }
  })();

  /* ---- Mobil uygulama talebi ---- */
  (function () {
    var form = document.getElementById('mobil-form');
    var status = document.getElementById('mobil-status');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (status) status.textContent = 'Gönderiliyor…';
      var note = (form.message && form.message.value) ? String(form.message.value).trim() : '';
      var company = String(form.company.value || '').trim();
      if (note) company = company ? (company + ' — ' + note) : note;
      fetch('/api/basvuru', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.value,
          company: company,
          email: form.email.value,
          phone: form.phone.value,
          plan: 'mobil',
          billing: 'monthly',
          paymentMethod: 'havale',
          paid: false,
        }),
      })
        .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
        .then(function (x) {
          if (!x.ok) throw new Error(x.d.error || 'Talep alınamadı');
          if (status) status.textContent = 'Talebiniz alındı. Sizi arayıp kapsamı birlikte netleştiririz.';
          form.reset();
        })
        .catch(function (err) {
          if (status) status.textContent = err.message || 'Talep alınamadı';
        });
    });
  })();

  /* ---- Akordeon (yumuşak aç/kapa) ---- */
  if (!reduce && Element.prototype.animate) {
    $$('details.acc').forEach(function (dt) {
      var sum = $('summary', dt), body = $('.acc-body', dt), anim = null;
      sum.addEventListener('click', function (e) {
        e.preventDefault();
        if (anim) anim.cancel();
        if (dt.open) {
          var h = body.offsetHeight;
          anim = body.animate([{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 260, easing: 'ease' });
          anim.onfinish = function () { dt.open = false; anim = null; };
        } else {
          dt.open = true;
          var h2 = body.offsetHeight;
          anim = body.animate([{ height: '0px', opacity: 0 }, { height: h2 + 'px', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.7,.2,1)' });
          anim.onfinish = function () { anim = null; };
        }
      });
    });
  }
})();
