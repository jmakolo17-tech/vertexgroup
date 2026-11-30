/* Vertex Group — shared site behaviour */
(function () {
  'use strict';

  // Mobile navigation
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { nav.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); }
    });
  }

  // Language switch (EN / FR). Stores the choice; the Scorecard reads it.
  // Full French site copy is a separate pass — see README.
  function getLang() { try { return localStorage.getItem('vx-lang') || document.documentElement.getAttribute('data-default-lang') || 'en'; } catch (e) { return 'en'; } }
  function setLang(l) { try { localStorage.setItem('vx-lang', l); } catch (e) {} }
  var lang = getLang();
  document.querySelectorAll('.lang button').forEach(function (b) {
    b.setAttribute('aria-pressed', b.dataset.lang === lang ? 'true' : 'false');
    b.addEventListener('click', function () {
      setLang(b.dataset.lang);
      document.querySelectorAll('.lang button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      document.dispatchEvent(new CustomEvent('vx:lang', { detail: b.dataset.lang }));
    });
  });

  document.querySelectorAll('[data-start-lang]').forEach(function (a) {
    a.addEventListener('click', function () { setLang(a.dataset.startLang); });
  });

  // Role selector (home page)
  var roles = {
    donor: { fear: 'Funding a programme aimed at the wrong problem.', hear: 'We measure SME conditions in the field — and publish how.', offer: 'Programme baselines and end-lines · market and sector assessments · ESO and ecosystem mapping · Barometer data', step: 'Download free Barometer headlines', href: '#insights', second: 'Commission a baseline study', href2: 'services.html#research' },
    investor: { fear: 'Missing good deals — or backing weak ones — in markets you cannot see.', hear: 'We know the SMEs, and the ground, in the DRC and South Africa.', offer: 'Country and sector SME profiles · market intelligence · deal pipelines from our SME network · economic missions', step: 'Get Country Profile updates', href: '#insights', second: 'Join the 2027 investor mission', href2: 'services.html#missions' },
    corp: { fear: 'Picking the wrong distributor, city or price.', hear: 'We map the market — and your own numbers — before you commit money.', offer: 'Business intelligence · market-entry studies · distributor and supplier mapping · Insight Briefs', step: 'Book a 20-minute scoping call', href: 'about.html#contact', second: 'See business intelligence', href2: 'services.html#bi' },
    gov: { fear: 'Writing policy on estimates from abroad.', hear: 'Evidence from your own SMEs, on a stable method.', offer: 'SME evidence for policy design · roundtables and thematic panels · data-sharing partnerships and joint publications', step: 'Join a policy roundtable', href: 'about.html#contact', second: 'Read the Data Standard', href2: 'data-standard.html' },
    sme: { fear: 'Being invisible to banks, buyers and investors.', hear: 'Find out where your business stands — free, in 15 minutes.', offer: 'Free Vertex SME Scorecard · peer benchmarks · business analysis, strategy and market-penetration advisory', step: 'Start the Scorecard', href: 'scorecard.html#start', second: 'Talk to an advisor', href2: 'about.html#contact' }
  };
  var roleTabs = document.querySelectorAll('[data-role]');
  function showRole(id) {
    var r = roles[id]; if (!r) return;
    roleTabs.forEach(function (t) { t.setAttribute('aria-selected', t.dataset.role === id ? 'true' : 'false'); t.tabIndex = t.dataset.role === id ? 0 : -1; });
    var set = function (k, v) { var el = document.querySelector('[data-role-' + k + ']'); if (el) el.textContent = v; };
    set('fear', r.fear); set('hear', r.hear); set('offer', r.offer); set('step', r.step); set('second', r.second);
    var a = document.querySelector('[data-role-link]'); if (a) a.href = r.href;
    var b = document.querySelector('[data-role-link2]'); if (b) b.href = r.href2;
  }
  roleTabs.forEach(function (t, i) {
    t.addEventListener('click', function () { showRole(t.dataset.role); });
    t.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var n = (i + (e.key === 'ArrowRight' ? 1 : -1) + roleTabs.length) % roleTabs.length;
      roleTabs[n].focus(); showRole(roleTabs[n].dataset.role);
    });
  });

  // Accordions
  document.querySelectorAll('.acc__btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var panel = document.getElementById(btn.getAttribute('aria-controls'));
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', open ? 'false' : 'true');
      if (panel) panel.hidden = open;
    });
  });

  // Reveal on scroll
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('is-in'); });
  }

  // Forms. A form with data-endpoint is sent as JSON to the Vertex API (the same endpoints the
  // previous site used), so enquiries, subscribers and waitlist sign-ups land in the Vertex dashboard.
  // A form with only an action (e.g. Formspree) is posted there instead.
  var API_BASE = window.VERTEX_API_BASE = window.VERTEX_API_BASE ||
    (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? 'http://localhost:5001' : 'https://vertex-africa-api.onrender.com');

  function payloadFor(form) {
    var d = {};
    new FormData(form).forEach(function (v, k) { d[k] = String(v).trim(); });
    var language = String(d.language || getLang()).toLowerCase() === 'fr' ? 'fr' : 'en';
    switch (form.getAttribute('data-kind')) {
      case 'newsletter':
        return { email: d.email, language: language };
      case 'waitlist':
        return { name: d.email, email: d.email, country: d.country, service: 'SME Scorecard waitlist',
          message: 'SME Scorecard waitlist. Country: ' + d.country, language: language };
      default: // contact
        return { name: d.name, email: d.email,
          message: (d.role ? 'I am a: ' + d.role + '\n\n' : '') + d.message, language: language };
    }
  }

  document.querySelectorAll('form[data-form]').forEach(function (form) {
    var msg = form.querySelector('.form-success');
    var btn = form.querySelector('[type="submit"]');
    var okText = msg ? msg.textContent : '';
    var btnText = btn ? btn.textContent : '';
    function show(text) { if (msg) { msg.textContent = text; msg.classList.add('is-visible'); } }
    function idle() { if (btn) { btn.disabled = false; btn.textContent = btnText; } }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      if (msg) msg.classList.remove('is-visible');
      if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }
      var endpoint = form.getAttribute('data-endpoint');
      var action = form.getAttribute('action');
      var request = endpoint
        ? fetch(API_BASE + endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payloadFor(form)) })
        : action
          ? fetch(action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
          : Promise.reject(new Error('No form endpoint configured'));
      request
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          idle(); form.reset(); show(okText);
        })
        .catch(function () {
          idle(); show('Something went wrong. Please try again or email info@vertexgroup.africa.');
        });
    });
  });

  // Year
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
